// First-choice policy: always click continue or first choice (Tier 1 default).
// nextAction(state, domSnapshot) -> { type, selector?, index? }

function nextAction(state, domSnapshot) {
  if (state && (state.gameOver || state.victory)) return { type: 'none' };
  if (domSnapshot && domSnapshot.continueVisible) return { type: 'click', selector: '#continue-btn' };
  if (domSnapshot && domSnapshot.choiceCount > 0) return { type: 'choice', index: 0 };
  return { type: 'click', selector: '#continue-btn' };
}

module.exports = { nextAction };
