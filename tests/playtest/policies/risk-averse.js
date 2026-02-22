// Risk Averse / Safe: relaxed pace, filling rations, always safest option.
function nextAction(state, domSnapshot) {
  if (state && (state.gameOver || state.victory)) return { type: 'none' };
  if (domSnapshot && domSnapshot.continueVisible) return { type: 'click', selector: '#continue-btn' };
  if (domSnapshot && domSnapshot.choiceCount > 0) {
    const choices = (domSnapshot.choices || []).map(c => (c || '').toLowerCase());
    const i = preferSafest(choices);
    return { type: 'choice', index: i };
  }
  return { type: 'click', selector: '#continue-btn' };
}

function preferSafest(choices) {
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    if (c.includes('attendre') || c.includes('repos') || c.includes('dormir') || c.includes('sans risque') || c.includes('prudent')) return i;
    if (c.includes('corde') || c.includes('retour') || c.includes('quitter')) return i;
  }
  return 0;
}

module.exports = { nextAction };
