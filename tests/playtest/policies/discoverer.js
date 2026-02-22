// Discoverer / Explorer: open tabs, pick exploration options (mine, raft, etc.).
function nextAction(state, domSnapshot) {
  if (state && (state.gameOver || state.victory)) return { type: 'none' };
  if (domSnapshot && domSnapshot.continueVisible) return { type: 'click', selector: '#continue-btn' };
  if (domSnapshot && domSnapshot.choiceCount > 0) {
    const choices = (domSnapshot.choices || []).map(c => (c || '').toLowerCase());
    const i = preferExploration(choices);
    return { type: 'choice', index: i };
  }
  return { type: 'click', selector: '#continue-btn' };
}

function preferExploration(choices) {
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    if (c.includes('explorer') || c.includes('visiter') || c.includes('traversée') || c.includes('radeau') || c.includes('mine') || c.includes('cascade')) return i;
    if (c.includes('observer') || c.includes('étoiles')) return i;
  }
  return 0;
}

module.exports = { nextAction };
