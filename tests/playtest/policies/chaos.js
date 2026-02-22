// Chaos / YOLO: random or risky choices to maximize variance.
function nextAction(state, domSnapshot) {
  if (state && (state.gameOver || state.victory)) return { type: 'none' };
  if (domSnapshot && domSnapshot.continueVisible) return { type: 'click', selector: '#continue-btn' };
  if (domSnapshot && domSnapshot.choiceCount > 0) {
    const n = domSnapshot.choiceCount;
    const i = n > 1 ? Math.floor(Math.random() * n) : 0;
    return { type: 'choice', index: i };
  }
  return { type: 'click', selector: '#continue-btn' };
}

module.exports = { nextAction };
