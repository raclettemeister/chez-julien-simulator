// Aggregates multiple playtest runs into eventCoverage, balance, emotional; writes JSON + MD.

function aggregate(runs) {
  const eventCoverage = { byPlaystyle: {}, allEventIds: new Set(), byLocationType: {} };
  const balance = { byPlaystyle: {}, conditionChains: [], shopUsage: [] };
  const emotional = { byPlaystyle: {}, nearDeath: 0, recovery: 0, milestones: 0 };

  for (const run of runs) {
    eventCoverage.byPlaystyle[run.playstyle] = (run.eventsTriggered || []).map(e => e.eventId || e).filter(Boolean);
    (run.eventsTriggered || []).forEach(e => {
      if (e.eventId) eventCoverage.allEventIds.add(e.eventId);
    });
    const lastSnap = (run.balanceSnapshots || []).slice(-1)[0];
    if (lastSnap) {
      const scoutsN = (run.balanceSnapshots || []).map(s => s.scouts).filter(n => typeof n === 'number');
      const foodN = (run.balanceSnapshots || []).map(s => s.food).filter(n => typeof n === 'number');
      balance.byPlaystyle[run.playstyle] = {
        finalDay: run.finalDay,
        finalScouts: run.finalScouts,
        minScouts: scoutsN.length ? Math.min(...scoutsN, run.finalScouts ?? 16) : run.finalScouts,
        maxFood: foodN.length ? Math.max(...foodN, 0) : 0,
      };
    }
    (run.emotionalMoments || []).forEach(m => {
      if (m.type === 'near_death') emotional.nearDeath++;
      if (m.type === 'recovery') emotional.recovery++;
      if (m.type === 'milestone') emotional.milestones++;
    });
    emotional.byPlaystyle[run.playstyle] = run.emotionalMoments || [];
  }

  return {
    eventCoverage: {
      byPlaystyle: Object.fromEntries(Object.entries(eventCoverage.byPlaystyle)),
      allEventIds: Array.from(eventCoverage.allEventIds),
    },
    balance: {
      byPlaystyle: balance.byPlaystyle,
      conditionChains: balance.conditionChains,
      shopUsage: balance.shopUsage,
    },
    emotional: {
      byPlaystyle: emotional.byPlaystyle,
      nearDeath: emotional.nearDeath,
      recovery: emotional.recovery,
      milestones: emotional.milestones,
    },
    bugs: [],
  };
}

function toMarkdown(report) {
  const lines = [
    '# Playtest Report',
    '',
    `**Run:** ${report.meta.startedAt} – ${report.meta.finishedAt}`,
    `**Playstyles:** ${(report.config.playstyles || []).join(', ')}`,
    '',
    '## Per-run summary',
    '',
  ];
  for (const run of report.runs || []) {
    lines.push(`- **${run.playstyle}:** ${run.outcome} | Day ${run.finalDay} | Scouts ${run.finalScouts} | Segments ${run.totalSegments}`);
  }
  lines.push('');
  lines.push('## Balance (per run)');
  for (const run of report.runs || []) {
    const snap = (run.balanceSnapshots || []).slice(-1)[0];
    if (snap) lines.push(`- **${run.playstyle}:** day ${snap.day}, scouts ${snap.scouts}, food ${snap.food}, outcome ${run.outcome}`);
  }
  lines.push('');
  if (report.aggregated) {
    lines.push('## Event coverage');
    lines.push('');
    lines.push('Event IDs seen: ' + (report.aggregated.eventCoverage.allEventIds || []).join(', ') || '(none)');
    lines.push('');
    lines.push('## Balance');
    lines.push('');
    lines.push('| Playstyle | Final day | Final scouts |');
    lines.push('|-----------|-----------|--------------|');
    for (const [name, b] of Object.entries(report.aggregated.balance.byPlaystyle || {})) {
      lines.push(`| ${name} | ${b.finalDay} | ${b.finalScouts} |`);
    }
    lines.push('');
    lines.push('## Emotional moments');
    lines.push('');
    lines.push(`Near-death: ${report.aggregated.emotional.nearDeath}, Recovery: ${report.aggregated.emotional.recovery}, Milestones: ${report.aggregated.emotional.milestones}`);
  }
  lines.push('');
  return lines.join('\n');
}

function openReport() {
  const path = require('path');
  const fs = require('fs');
  const config = require('./config');
  const reportDir = path.resolve(process.cwd(), config.reportDir);
  const mdPath = path.join(reportDir, config.reportFilename + '.md');
  if (!fs.existsSync(mdPath)) {
    console.error('No report found at', mdPath);
    process.exit(1);
  }
  console.log(fs.readFileSync(mdPath, 'utf8'));
  if (process.argv.includes('--open')) {
    const { execSync } = require('child_process');
    try {
      execSync(process.platform === 'darwin' ? `open "${mdPath}"` : `xdg-open "${mdPath}"`, { stdio: 'inherit' });
    } catch (e) {
      console.log('Report path:', mdPath);
    }
  }
}

if (require.main === module) openReport();
module.exports = { aggregate, toMarkdown, openReport };
