// Game state and navigation helpers for Playwright tests and playtest runner.
// Uses window.Game.state after game is past splash + intro.

const GAME_READY_TIMEOUT = 15_000;

/**
 * Click splash "Commencer l'Aventure" then wait for game container.
 * @param {import('@playwright/test').Page} page
 */
async function clickSplashStart(page) {
  const splashBtn = page.locator('#splash-start');
  await splashBtn.waitFor({ state: 'visible', timeout: 10_000 });
  await splashBtn.click();
  await page.waitForTimeout(800);
  await page.waitForSelector('#game-container:not(.hidden)', { timeout: 10_000 });
}

/**
 * From intro screen, click the single "Commencer l'odyssée" button to call startDay().
 * @param {import('@playwright/test').Page} page
 */
async function clickIntroStart(page) {
  // Intro typewriter is ~10s; optionally skip so choice appears sooner
  const skipBtn = page.locator('#skip-typing');
  if (await skipBtn.isVisible().catch(() => false)) await skipBtn.click({ force: true }).catch(() => {});
  await page.waitForTimeout(400);
  const introBtn = page.locator('#choice-buttons .choice-btn').first();
  await introBtn.waitFor({ state: 'visible', timeout: 35_000 });
  await introBtn.click({ force: true });
}

/**
 * Full start: goto, splash, intro, then game is on day 1 morning.
 * @param {import('@playwright/test').Page} page
 * @param {string} baseURL
 */
async function startGame(page, baseURL = 'http://localhost:3000') {
  await page.goto(baseURL.replace(/\/$/, '') + '/');
  await clickSplashStart(page);
  await page.waitForTimeout(1000);
  await clickIntroStart(page);
  await page.waitForTimeout(600);
}

/**
 * Wait for window.Game.state to have day set (game past intro).
 * @param {import('@playwright/test').Page} page
 * @param {number} timeout
 * @returns {Promise<Object>} shallow copy of window.Game.state
 */
async function waitForGame(page, timeout = GAME_READY_TIMEOUT) {
  await page.waitForFunction(
    () => typeof window.Game !== 'undefined' && window.Game.state && window.Game.state.day !== undefined,
    { timeout }
  );
  return page.evaluate(() => {
    const s = window.Game.state;
    return {
      day: s.day,
      phase: s.phase,
      location: s.location,
      locationType: s.locationType,
      scouts: s.scouts,
      maxScouts: s.maxScouts,
      health: s.health,
      food: s.food,
      money: s.money,
      weather: s.weather,
      pace: s.pace,
      rations: s.rations,
      distanceToNext: s.distanceToNext,
      distanceCovered: s.distanceCovered,
      gameOver: s.gameOver,
      victory: s.victory,
      currentEvent: s.currentEvent ? (s.currentEvent.id || s.currentEvent.name || 'event') : null,
      journalEntries: (s.journalEntries || []).length,
    };
  });
}

/**
 * Get full state snapshot for playtest reporting.
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<Object|null>}
 */
async function getFullState(page) {
  return page.evaluate(() => {
    if (!window.Game || !window.Game.state) return null;
    const s = window.Game.state;
    return {
      day: s.day,
      phase: s.phase,
      location: s.location,
      locationType: s.locationType,
      scouts: s.scouts,
      maxScouts: s.maxScouts,
      health: s.health,
      food: s.food,
      money: s.money,
      weather: s.weather,
      pace: s.pace,
      rations: s.rations,
      distanceToNext: s.distanceToNext,
      distanceCovered: s.distanceCovered,
      gameOver: s.gameOver,
      victory: s.victory,
      currentEvent: s.currentEvent ? (s.currentEvent.id || s.currentEvent.name || 'event') : null,
      journalCount: (s.journalEntries || []).length,
    };
  });
}

/**
 * Get visible choice button texts (for policy decisions).
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string[]>}
 */
async function getVisibleChoices(page) {
  return page.evaluate(() => {
    const buttons = document.querySelectorAll('#choice-buttons .choice-btn');
    return Array.from(buttons).map(b => (b.textContent || '').trim()).filter(Boolean);
  });
}

/**
 * Advance game: click visible continue button or first visible choice.
 * @param {import('@playwright/test').Page} page
 * @param {number} delayAfterMs
 */
async function advanceGame(page, delayAfterMs = 500) {
  const continueBtn = page.locator('#continue-btn');
  const choiceBtn = page.locator('#choice-buttons .choice-btn').first();
  if (await continueBtn.isVisible().catch(() => false)) {
    await continueBtn.click();
  } else if (await choiceBtn.isVisible().catch(() => false)) {
    await choiceBtn.click();
  } else if (await choiceBtn.count() > 0) {
    await choiceBtn.click();
  }
  await page.waitForTimeout(delayAfterMs);
}

/**
 * Click a choice by 0-based index.
 * @param {import('@playwright/test').Page} page
 * @param {number} index
 * @param {number} delayAfterMs
 */
async function clickChoice(page, index, delayAfterMs = 500) {
  const btn = page.locator('#choice-buttons .choice-btn').nth(index);
  await btn.click();
  await page.waitForTimeout(delayAfterMs);
}

/**
 * Check if game is in terminal state.
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<'victory'|'game_over'|null>}
 */
async function getTerminalState(page) {
  return page.evaluate(() => {
    if (!window.Game || !window.Game.state) return null;
    const s = window.Game.state;
    if (s.victory) return 'victory';
    if (s.gameOver) return 'game_over';
    return null;
  });
}

module.exports = {
  clickSplashStart,
  clickIntroStart,
  startGame,
  waitForGame,
  getFullState,
  getVisibleChoices,
  advanceGame,
  clickChoice,
  getTerminalState,
};
