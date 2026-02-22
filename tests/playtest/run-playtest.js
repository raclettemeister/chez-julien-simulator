#!/usr/bin/env node
// Playtest runner: starts server, runs one or more playstyle agents in parallel, writes report.
// Tier 1: single policy (first). Tier 2: multiple policies, aggregation.

const path = require('path');
const fs = require('fs');
const { chromium } = require('@playwright/test');
const { startGame, waitForGame, getFullState, getVisibleChoices, getTerminalState } = require('../helpers/game-state');
const config = require('./config');

const baseURL = process.env.PLAYTEST_BASE_URL || config.baseURL;
const reportDir = path.resolve(process.cwd(), config.reportDir);

function parseArgs() {
  const args = process.argv.slice(2);
  const playstyles = [];
  let onlyFirst = false;
  for (const a of args) {
    if (a === '--first' || a === '--tier1') onlyFirst = true;
    else if (a.startsWith('--playstyles=')) playstyles.push(...a.split('=')[1].split(','));
  }
  const list = playstyles.length ? playstyles : (onlyFirst ? ['first'] : config.defaultPlaystyles);
  return { playstyles: list };
}

async function runOneAgent(playstyleId, page, maxSteps) {
  const run = {
    playstyle: playstyleId,
    outcome: null,
    finalDay: null,
    finalScouts: null,
    totalSegments: 0,
    eventsTriggered: [],
    balanceSnapshots: [],
    emotionalMoments: [],
    playstyleNotes: '',
    suggestions: [],
    steps: [],
  };

  let policy;
  try {
    policy = require(path.join(__dirname, 'policies', playstyleId + '.js'));
  } catch (e) {
    policy = require(path.join(__dirname, 'policies', 'first.js'));
  }

  await page.goto(baseURL.replace(/\/$/, '') + '/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  try {
    await startGame(page, baseURL);
    var state = await waitForGame(page, 60_000);
    run.balanceSnapshots.push(snapshotState(state));
  } catch (e) {
    run.outcome = 'error';
    run.playstyleNotes = (e && e.message) || 'Failed to start game (intro or waitForGame)';
    run.finalDay = 0;
    run.finalScouts = 16;
    return run;
  }

  for (let step = 0; step < maxSteps && state; step++) {
    const terminal = await getTerminalState(page);
    if (terminal === 'victory') {
      run.outcome = 'victory';
      run.finalDay = state.day;
      run.finalScouts = state.scouts;
      run.totalSegments = step;
      break;
    }
    if (terminal === 'game_over') {
      run.outcome = 'game_over';
      run.finalDay = state.day;
      run.finalScouts = state ? state.scouts : null;
      run.totalSegments = step;
      break;
    }

    const choices = await getVisibleChoices(page);
    const continueVisible = await page.locator('#continue-btn').isVisible().catch(() => false);
    const domSnapshot = { choiceCount: choices.length, choices, continueVisible };
    const action = policy.nextAction ? policy.nextAction(state, domSnapshot) : { type: 'choice', index: 0 };

    if (action.type === 'none') break;
    if (action.type === 'click' && action.selector) {
      await page.locator(action.selector).first().click().catch(() => {});
    } else if (action.type === 'choice' && typeof action.index === 'number') {
      const btn = page.locator('#choice-buttons .choice-btn').nth(action.index);
      await btn.click().catch(() => {});
    } else {
      const hasContinue = await page.locator('#continue-btn').isVisible().catch(() => false);
      if (hasContinue) await page.locator('#continue-btn').click();
      else await page.locator('#choice-buttons .choice-btn').first().click().catch(() => {});
    }
    await page.waitForTimeout(400);

    state = await getFullState(page);
    if (state) {
      run.balanceSnapshots.push(snapshotState(state));
      if (state.currentEvent) run.eventsTriggered.push({ day: state.day, phase: state.phase, eventId: state.currentEvent });
      if (state.scouts < 8 && state.scouts >= 5) run.emotionalMoments.push({ type: 'near_death', day: state.day, scouts: state.scouts });
    }
  }

  if (!run.outcome && state) {
    run.outcome = 'timeout';
    run.finalDay = state.day;
    run.finalScouts = state.scouts;
    run.totalSegments = maxSteps;
  }
  return run;
}

function snapshotState(s) {
  if (!s) return {};
  return {
    day: s.day,
    phase: s.phase,
    scouts: s.scouts,
    health: s.health,
    food: s.food,
    money: s.money,
    distanceCovered: s.distanceCovered,
  };
}

async function main() {
  const { playstyles } = parseArgs();
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

  const startedAt = new Date().toISOString();
  let serverProcess = null;
  if (!process.env.PLAYTEST_BASE_URL) {
    try {
      const { spawn } = require('child_process');
      serverProcess = spawn('npx', ['serve', '.', '-p', '3000', '-s'], {
        cwd: process.cwd(),
        stdio: 'ignore',
        detached: true,
      });
      serverProcess.unref();
      await new Promise(r => setTimeout(r, 5000));
    } catch (e) {
      console.warn('Assume server already running on', baseURL);
    }
  }

  const browser = await chromium.launch({ headless: true });
  const runAgent = async (playstyleId) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(90_000);
    page.on('console', msg => { if (msg.type() === 'error') console.error('[%s]', playstyleId, msg.text()); });
    const run = await runOneAgent(playstyleId, page, config.maxStepsPerAgent);
    await context.close();
    return run;
  };
  const runs = await Promise.all(playstyles.map(playstyleId => runAgent(playstyleId)));
  await browser.close();

  if (serverProcess && serverProcess.pid) {
    try { process.kill(-serverProcess.pid, 'SIGTERM'); } catch (_) {}
  }

  const finishedAt = new Date().toISOString();
  const aggregator = require('./report-aggregator');
  const report = {
    meta: { runId: startedAt, startedAt, finishedAt, serverUrl: baseURL },
    config: { playstyles, maxStepsPerAgent: config.maxStepsPerAgent, timeoutPerAgent: config.timeoutPerAgent },
    runs,
    aggregated: runs.length > 1 ? aggregator.aggregate(runs) : undefined,
  };

  const jsonPath = path.join(reportDir, config.reportFilename + '.json');
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('Wrote', jsonPath);

  const mdPath = path.join(reportDir, config.reportFilename + '.md');
  fs.writeFileSync(mdPath, aggregator.toMarkdown(report), 'utf8');
  console.log('Wrote', mdPath);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
