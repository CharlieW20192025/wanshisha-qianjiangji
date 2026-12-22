/* Use completed clicks so touch, mouse and the original hand drag all share one path. */
const QuickCard = (() => {
  const interval = 360;
  const quietTime = 220;
  let enabled = true;
  let previous = null;
  let block = null;
  let pressStart = null;

  function clear() { previous = null; }
  function configure(value) {
    enabled = value !== false;
    clear();
  }
  function tap(event, context, cardId, turn, selected) {
    if (!enabled || !event.isTrusted || event.detail === 0 || event.button !== 0) {
      clear();
      return 'single';
    }
    const held = pressStart!==null&&event.timeStamp-pressStart>310;
    pressStart=null;
    if(held){clear();return 'single';}
    const now = performance.now();
    if (block?.context === context && block.turn === turn && now < block.until) {
      return 'ignore';
    }
    const kind = event.pointerType || 'mouse';
    if (selected && previous?.context === context && previous.turn === turn &&
        previous.cardId === cardId && previous.kind === kind && now - previous.time <= interval) {
      clear();
      return 'double';
    }
    previous = {context, cardId, turn, kind, time:now};
    return 'single';
  }
  function commit(context, turn) {
    clear();
    block = {context, turn, until:performance.now() + quietTime};
  }
  document.addEventListener('pointerdown', event => {
    const card=event.target.closest?.('#player-hand [data-card-uid],#pavilion67 [data-act^="c:"]');
    pressStart=card?event.timeStamp:null;
    if(!card)clear();
  }, true);
  for (const event of ['pointercancel','handdragstart','visibilitychange']) {
    document.addEventListener(event,()=>{pressStart=null;clear()},true);
  }
  window.addEventListener('blur', clear);
  window.addEventListener('resize', clear);
  return {tap,commit,configure,clear};
})();
