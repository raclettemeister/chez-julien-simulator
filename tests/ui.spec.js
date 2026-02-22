// UI: tabs, HUD values, event dialogs, continue button
const { test, expect } = require('@playwright/test');
const { startGame, waitForGame, advanceGame } = require('./helpers/game-state');

test.describe('UI', () => {
  test('continue or choice buttons appear after start', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    await waitForGame(page);
    const hasContinue = await page.locator('#continue-btn').isVisible().catch(() => false);
    const hasChoice = await page.locator('#choice-buttons .choice-btn').first().isVisible().catch(() => false);
    expect(hasContinue || hasChoice).toBe(true);
  });

  test('tab buttons exist and open overlay', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    await waitForGame(page);
    const mapBtn = page.locator('.tab-btn[data-tab="map"]');
    await expect(mapBtn).toBeVisible();
    await mapBtn.click();
    await expect(page.locator('#tab-overlay')).toBeVisible();
    await expect(page.locator('.close-tab')).toBeVisible();
    await page.locator('.close-tab').click();
    await expect(page.locator('#tab-overlay')).toHaveClass(/hidden/);
  });

  test('HUD day and phase update', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    await waitForGame(page);
    await expect(page.locator('#day-info')).toContainText('1');
    await expect(page.locator('#phase-info')).toBeVisible();
    await expect(page.locator('#location-info')).toContainText('Stockholm');
  });
});
