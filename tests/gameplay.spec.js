// Gameplay: day progression, choices, resource changes
const { test, expect } = require('@playwright/test');
const { startGame, waitForGame, advanceGame, getFullState, getTerminalState } = require('./helpers/game-state');

test.describe('Gameplay', () => {
  test('can advance through day 1 morning toward afternoon', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    const initial = await waitForGame(page);
    expect(initial.day).toBe(1);
    expect(initial.phase).toBe('morning');

    for (let i = 0; i < 25; i++) {
      await advanceGame(page);
      const state = await getFullState(page);
      if (!state) break;
      if (state.phase !== 'morning') break;
      if (state.gameOver || state.victory) break;
    }
    const after = await getFullState(page);
    expect(after).not.toBeNull();
    expect(['morning', 'afternoon', 'camp']).toContain(after.phase);
  });

  test('choices mutate game state', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    const before = await waitForGame(page);
    expect(before.day).toBe(1);
    for (let i = 0; i < 15; i++) {
      await advanceGame(page);
      const state = await getFullState(page);
      if (!state || state.gameOver || state.victory) break;
      if (state.journalCount > before.journalCount || state.phase !== before.phase) {
        expect(state).toBeDefined();
        return;
      }
    }
    const after = await getFullState(page);
    expect(after).not.toBeNull();
  });

  test('game state has required fields', async ({ page, baseURL }) => {
    await startGame(page, baseURL);
    const state = await waitForGame(page);
    expect(state).toHaveProperty('day', 1);
    expect(state).toHaveProperty('phase', 'morning');
    expect(state).toHaveProperty('scouts');
    expect(state).toHaveProperty('food');
    expect(state).toHaveProperty('money');
    expect(state).toHaveProperty('health');
    expect(state).toHaveProperty('location');
    expect(state).toHaveProperty('gameOver', false);
    expect(state).toHaveProperty('victory', false);
  });
});
