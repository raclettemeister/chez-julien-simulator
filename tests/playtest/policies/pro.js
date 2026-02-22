// Pro / Optimal: buy key items, steady pace, filling rations, safe choices.
function nextAction(state, domSnapshot) {
  if (state && (state.gameOver || state.victory)) return { type: 'none' };
  if (domSnapshot && domSnapshot.continueVisible) return { type: 'click', selector: '#continue-btn' };
  if (domSnapshot && domSnapshot.choiceCount > 0) {
    const choices = (domSnapshot.choices || []).map(c => (c || '').toLowerCase());
    const i = preferSafeChoice(choices);
    return { type: 'choice', index: i };
  }
  return { type: 'click', selector: '#continue-btn' };
}

function preferSafeChoice(choices) {
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    if (c.includes('attendre') || c.includes('dormir') || c.includes('repos') || c.includes('retour') || c.includes('corde') || c.includes('prudent')) return i;
    if (c.includes('continuer') || c.includes('partir')) return i;
  }
  return 0;
}

module.exports = { nextAction };
