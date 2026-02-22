// Smoke: game loads, canvas renders, HUD visible
const { test, expect } = require('@playwright/test');
const { startGame, waitForGame } = require('./helpers/game-state');

test.describe('Smoke', () => {
  test('game loads and canvas has content after start', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    await waitForGame(page);
    await expect(page.locator('#game-canvas')).toBeVisible();
    const hasContent = await page.evaluate(() => {
      const canvas = document.getElementById('game-canvas');
      if (!canvas) return false;
      const ctx = canvas.getContext('2d');
      const data = ctx.getImageData(0, 0, 200, 200).data;
      return data.some((v, i) => i % 4 !== 3 && v > 10);
    });
    expect(hasContent).toBe(true);
  });

  test('HUD shows initial scout count', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    const state = await waitForGame(page);
    expect(state.scouts).toBe(16);
    await expect(page.locator('#stat-scouts')).toContainText('16');
  });

  test('no JS errors on load and first frame', async ({ page, baseURL }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await startGame(page, baseURL);
    await waitForGame(page);
    await page.waitForTimeout(500);
    expect(errors.filter(e => !e.includes('favicon') && !e.includes('404'))).toEqual([]);
  });
});
