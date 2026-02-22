// Speed Runner: grueling pace, meager rations, skip optional content, first/continue.
function nextAction(state, domSnapshot) {
  if (state && (state.gameOver || state.victory)) return { type: 'none' };
  if (domSnapshot && domSnapshot.continueVisible) return { type: 'click', selector: '#continue-btn' };
  if (domSnapshot && domSnapshot.choiceCount > 0) return { type: 'choice', index: 0 };
  return { type: 'click', selector: '#continue-btn' };
}

module.exports = { nextAction };
