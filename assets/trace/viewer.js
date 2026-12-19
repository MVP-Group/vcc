'use strict';

const embedded = parent !== window;
const main = document.querySelector('main');
let viewport, lastHeight = 0;

function reportSize() {
  const height = Math.ceil(main.getBoundingClientRect().height);
  if (height > 0 && embedded && height !== lastHeight) {
    lastHeight = height;
    parent.postMessage({vccHeight:height}, '*');
  }
}

function updateDialogBounds() {
  const top = Math.max(0,viewport?.top || 0);
  const bottom = Math.min(innerHeight, viewport?.bottom ?? innerHeight);
  if (embedded && !document.querySelector('dialog[open]')) parent.postMessage({vccFocus:true}, '*');
  positionDialogs(top, bottom);
}

function positionDialogs(top,bottom) {
  const height = Math.max(300, Math.min(bottom, innerHeight)-Math.max(0,top));
  const root = document.documentElement;
  root.style.setProperty('--dialog-height', Math.min(innerHeight, height)+'px');
  root.style.setProperty('--dialog-top', Math.max(0, Math.min(top, innerHeight-height))+'px');
}

function showSport(sport, focus) {
  activeSport = sport;
  renderCompare();
  if (focus) document.querySelector('.case-picker .on').focus({preventScroll:true});
  reportSize();
}

document.addEventListener('click', event => {
  const sport = event.target.closest('[data-sport]')?.dataset.sport;
  if (sport && sport !== activeSport) showSport(sport,true);
});
window.addEventListener('message', event => {
  if (!embedded || event.source !== parent) return;
  if (event.data === 'vcc-visible') TraceExplorer.visible();
  const bounds = event.data?.vccViewport;
  if (bounds && Number.isFinite(bounds.top) && Number.isFinite(bounds.bottom)) {
    viewport = bounds;
    positionDialogs(viewport.top,viewport.bottom);
  }
});
window.addEventListener('resize', () => {
  if (document.querySelector('dialog[open]')) updateDialogBounds();
});
showSport('basketball',false);
new ResizeObserver(reportSize).observe(main);
if (embedded) {
  new IntersectionObserver(entries=>{
    if (viewport) return;
    const rect = entries[0].intersectionRect;
    if (rect.height > 0) positionDialogs(rect.top,rect.bottom);
  },{threshold:Array.from({length:21},(_,i)=>i/20)}).observe(main);
}
document.fonts.ready.then(reportSize);


document.addEventListener('close', event => {
  if (embedded && event.target.id === 'trace-agent-dialog') parent.postMessage({vccClosed:true}, '*');
}, true);
