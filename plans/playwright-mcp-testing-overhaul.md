# Playwright + MCP Autonomous Testing — Overhaul Plan

## Current State Diagnosis

### What Actually Exists

| File | Engine | Target | Format |
|------|--------|--------|--------|
| `test-gallery.js` | `@playwright/test` chromium direct | `pixel-art-gallery.html` | Raw script, no `test()` |
| `test-gallery-puppeteer.js` | Puppeteer | `pixel-art-gallery.html` | Raw script |
| `test-visual-regression.js` | `@playwright/test` chromium direct | `pixel-art-gallery.html` | Raw script |
| `test-game-playthrough.js` | **Puppeteer** | `index.html` | Raw script, 10 interactions |
| `test-game-diagnostic.js` | **Puppeteer** | `index.html` | Raw script |

### Critical Gaps

1. **No `playwright.config.js`** — `@playwright/test` is a dev dependency but the test runner is never used. All scripts call `chromium.launch()` manually, bypassing assertions, retries, HTML reports, and parallelism.

2. **No HTTP server** — All tests use `file:///` URLs. This causes silent CORS failures in Chromium headless (security policy blocks some JS APIs), and the Windows-style path replacement (`__dirname.replace(/\\/g, '/')`) breaks on macOS.

3. **Puppeteer for game tests** — `test-game-playthrough.js` uses Puppeteer while the declared dependency is Playwright. Two different browser engines, two APIs, duplicated complexity.

4. **No `.cursor/mcp.json`** — The MCP config was documented for Windows (`C:\Users\julien\.cursor\mcp.json`). On macOS the file lives at `~/.cursor/mcp.json` or `.cursor/mcp.json` in the project root. Neither exists in the current workspace (confirmed by search).

5. **MCP was not actually working** — `BROWSER_TESTING_LIMITATIONS.md` explicitly records: *"MCP browser server returns 'No MCP resources found'"*. The MCP feedback loop therefore never completed a real cycle.

6. **No assertions** — `test-game-playthrough.js` only screenshots and logs. There is no `expect(scouts).toBe(16)` or `expect(page.locator('#hud-scouts')).toContainText('16')`. No test can fail.

7. **Only 10 interactions** — The game has 42 segments (14 days × 3 phases). 10 interactions covers < 25% of content.

8. **`window.Game` reliability** — `const Game = {}` in a non-module script is global-accessible. But under `file://` in headless Chromium, timing and the order scripts execute can cause the state read to return `null`. An HTTP server eliminates this.

---

## Two-Layer Testing Architecture

The "Playwright + MCP feedback loop" is actually **two distinct systems** that complement each other:

```mermaid
graph TD
    A[AI in Cursor Chat] -->|MCP tools| B[MCP Playwright Server]
    B -->|screenshot + DOM| A
    A -->|observes + decides| B

    C[npm test] -->|npx playwright test| D[playwright.config.js]
    D -->|starts| E[HTTP Server localhost:3000]
    D -->|runs| F[tests/*.spec.js]
    F -->|Playwright API| E
    F -->|expect assertions| G[Pass/Fail Report]
```

### Layer 1 — Playwright Test Runner (Deterministic CI)
- `playwright.config.js` with `webServer` that auto-starts an HTTP server
- `tests/` directory with `.spec.js` files
- `test()` + `expect()` assertions, retries on flaky selectors
- HTML report with screenshots on failure
- Runs via `npm test` — no human needed

### Layer 2 — MCP Browser (AI Exploratory)
- `.cursor/mcp.json` properly configured for macOS
- AI (Claude) in a Cursor chat can: navigate to `http://localhost:3000`, click through game days, take screenshots, read DOM, compare states
- Creates a feedback loop: AI sees the game → makes decisions → reports observations
- Complements Layer 1 by catching things specs don't cover (visual oddities, narrative quality)

---

## Files to Create / Modify

### New Files

```
playwright.config.js          — test runner config with webServer
tests/
  helpers/
    game-state.js             — window.Game access + wait helpers
  smoke.spec.js               — game loads, canvas renders, HUD visible
  gameplay.spec.js            — day progression, choices, resource changes
  ui.spec.js                  — tabs, HUD values, event dialogs, continue button
  gallery.spec.js             — migrate existing gallery tests
.cursor/
  mcp.json                    — macOS MCP config for @playwright/mcp
```

### Modified Files

```
package.json                  — replace npm scripts to use playwright test runner
```

---

## Implementation Details

### `playwright.config.js`

```js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 2,
  reporter: [['html', { outputFolder: 'playwright-report' }], ['line']],
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npx serve . -p 3000 -s',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### `tests/helpers/game-state.js`

```js
// Wait for window.Game to be fully initialised, then return state
export async function waitForGame(page) {
  await page.waitForFunction(() => window.Game?.state?.day !== undefined, { timeout: 10_000 });
  return page.evaluate(() => ({ ...window.Game.state }));
}

// Advance game by clicking the visible primary action (continue or first choice)
export async function advanceGame(page) {
  const continueBtn = page.locator('#continue-btn:visible');
  const choiceBtn   = page.locator('.choice-btn:visible').first();
  if (await continueBtn.count() > 0) {
    await continueBtn.click();
  } else if (await choiceBtn.count() > 0) {
    await choiceBtn.click();
  }
  await page.waitForTimeout(500);
}
```

### `tests/smoke.spec.js`

```js
test('game loads and canvas has content', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game-canvas')).toBeVisible();
  // canvas has non-black pixels
  const hasContent = await page.evaluate(() => {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const data = ctx.getImageData(0, 0, 200, 200).data;
    return data.some((v, i) => i % 4 !== 3 && v > 10);
  });
  expect(hasContent).toBe(true);
});

test('HUD shows initial scout count', async ({ page }) => {
  await page.goto('/');
  await waitForGame(page);
  await expect(page.locator('#hud-scouts, .hud-scouts')).toContainText('16');
});
```

### `tests/gameplay.spec.js`

```js
test('can advance through day 1 morning → afternoon → camp', async ({ page }) => {
  await page.goto('/');
  const initial = await waitForGame(page);
  expect(initial.day).toBe(1);
  expect(initial.phase).toBe('morning');

  // Advance until phase changes
  for (let i = 0; i < 20; i++) {
    await advanceGame(page);
    const state = await page.evaluate(() => window.Game.state);
    if (state.phase !== 'morning') break;
  }
  const afterMorning = await page.evaluate(() => window.Game.state);
  expect(['afternoon', 'camp']).toContain(afterMorning.phase);
});

test('choices mutate game state', async ({ page }) => {
  await page.goto('/');
  await waitForGame(page);
  const before = await page.evaluate(() => ({ ...window.Game.state }));
  // Click through until a choice appears, pick it
  // ... assertion: state changes after choice
});
```

### `.cursor/mcp.json` (macOS)

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

### Updated `package.json` scripts

```json
{
  "scripts": {
    "test":              "playwright test",
    "test:ui":           "playwright test --ui",
    "test:smoke":        "playwright test tests/smoke.spec.js",
    "test:gameplay":     "playwright test tests/gameplay.spec.js",
    "test:gallery":      "playwright test tests/gallery.spec.js",
    "test:headed":       "playwright test --headed",
    "test:report":       "playwright show-report",
    "test:update-snaps": "playwright test --update-snapshots",
    "serve":             "npx serve . -p 3000 -s"
  }
}
```

---

## MCP Feedback Loop — How It Works When Correct

Once `.cursor/mcp.json` is in place and Cursor is restarted:

1. Run `npm run serve` (or let the test config start it automatically)
2. In a Cursor chat, say: *"Navigate to http://localhost:3000 and play through day 1"*
3. Playwright MCP tools available to the AI:
   - `browser_navigate` — go to the game URL
   - `browser_screenshot` — AI sees the current frame
   - `browser_click` — click a choice or continue button
   - `browser_evaluate` — read `window.Game.state` directly
4. AI observes state → picks a choice → takes screenshot → loops
5. Findings reported back in chat (bugs, visual issues, narrative gaps)

This creates a **true AI playtest loop** — the AI plays the game as a human would and narrates what it finds.

---

## Dependency Additions Needed

```bash
npm install --save-dev serve
npm install @playwright/test  # already present — just need browsers installed
npx playwright install chromium
```

---

## Test Coverage Target

| Spec | Scenarios | Assertions |
|------|-----------|------------|
| `smoke.spec.js` | 5 | Load, canvas, HUD, no JS errors, audio system |
| `gameplay.spec.js` | 10 | Phase progression, choices change state, death, victory |
| `ui.spec.js` | 8 | All 4 tabs, HUD values update, event modal, continue btn |
| `gallery.spec.js` | 17 | All scenes × phases (migrated from test-gallery.js) |
| **Total** | **40** | Full game coverage |
