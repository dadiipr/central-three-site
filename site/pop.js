/* Raised game marks: lean toward the pointer, can be dragged, spring back when released */
const LAYERS = 12;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* A team with a logo file shows that file, untouched. Without one, the game's name stands up in our own lettering. */
export function mark(t) {
  if (t.logo) return `<span class="pop"><img src="${esc(t.logo)}" style="--k:${+t.logoSize || 1}" alt="" draggable="false"></span>`;
  const lines = [];
  for (const w of t.name.replace('-', '- ').split(' ')) lines.length && w.length < 3 ? lines[lines.length - 1] += ' ' + w : lines.push(w);
  const size = Math.min(17, 84 / (Math.max(...lines.map(l => l.length)) * .76)).toFixed(2), text = lines.map(esc).join('<br>');
  return `<span class="pop word" style="--fs:${size}cqw" aria-hidden="true">${Array.from({ length: LAYERS }, (_, i) => `<span style="--z:${i - LAYERS / 2}"${i === LAYERS - 1 ? ' class="face"' : ''}>${text}</span>`).join('')}</span>`;
}

export function movable(box, calm) {
  const el = box.querySelector('.pop'); if (!el) return;
  const REST = { rx: 7, ry: -17, x: 0, y: 0, s: 1 }, keys = Object.keys(REST);
  const now = { ...REST }, goal = { ...REST }, vel = { rx: 0, ry: 0, x: 0, y: 0, s: 0 };
  let raf = 0, last = 0, down = null, dragged = false;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const draw = () => { el.style.transform = `translate3d(${now.x.toFixed(2)}px,${now.y.toFixed(2)}px,0) rotateX(${now.rx.toFixed(2)}deg) rotateY(${now.ry.toFixed(2)}deg) scale(${now.s.toFixed(3)})`; };
  const step = t => {
    let left = Math.min(.05, (t - (last || t - 16)) / 1000), busy = false; last = t;
    while (left > 0) { const h = Math.min(.008, left); left -= h; for (const k of keys) { vel[k] += ((goal[k] - now[k]) * 190 - vel[k] * 17) * h; now[k] += vel[k] * h; } }
    for (const k of keys) { const e = k === 's' ? .001 : .03; if (Math.abs(goal[k] - now[k]) > e || Math.abs(vel[k]) > e * 10) busy = true; }
    if (!busy) { Object.assign(now, goal); for (const k of keys) vel[k] = 0; }
    draw(); raf = busy ? requestAnimationFrame(step) : 0;
  };
  const to = g => { Object.assign(goal, g); if (calm) { Object.assign(now, goal); draw(); } else if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
  const rest = () => { down = null; box.classList.remove('up', 'held'); to(REST); };
  const lean = e => { const r = box.getBoundingClientRect(); return { rx: -((e.clientY - r.top) / r.height - .5) * 34, ry: ((e.clientX - r.left) / r.width - .5) * 46 }; };

  /* Fingers: a logo leans the moment it's touched. Sideways drags move it at once; press for a moment and it moves any way.
     A quick swipe up or down still scrolls the page, and only a clean tap opens the team. */
  let hold = 0, grabbed = false;
  const letGo = () => { clearTimeout(hold); grabbed = false; };
  box.addEventListener('pointerdown', e => {
    if (e.button || down) return; dragged = grabbed = false; down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (e.pointerType === 'mouse') return;
    box.classList.add('up'); to({ ...lean(e), x: 0, y: 0, s: 1.1 });
    clearTimeout(hold); hold = setTimeout(() => { if (down) { grabbed = true; to({ s: 1.2 }); } }, 180);
  });
  box.addEventListener('touchmove', e => { if ((grabbed || dragged) && e.cancelable) e.preventDefault(); }, { passive: false });
  box.addEventListener('contextmenu', e => { if (down && (grabbed || dragged)) e.preventDefault(); });
  box.addEventListener('pointermove', e => {
    if (down && e.pointerId === down.id) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!dragged && Math.hypot(dx, dy) > 7) { dragged = true; box.classList.add('held'); try { box.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
      if (dragged) { const m = box.clientWidth * .34; box.classList.add('up'); to({ x: clamp(dx, m), y: clamp(dy, m), rx: clamp(-dy * .3, 38), ry: clamp(dx * .4, 52), s: 1.14 }); }
    } else if (e.pointerType === 'mouse') { box.classList.add('up'); to({ ...lean(e), x: 0, y: 0, s: 1.14 }); }
  });
  box.addEventListener('pointerup', e => { if (down && e.pointerId !== down.id) return; if (grabbed) dragged = true; letGo(); down = null; box.classList.remove('held'); if (e.pointerType !== 'mouse' || dragged) rest(); });
  box.addEventListener('pointercancel', () => { letGo(); rest(); });
  box.addEventListener('pointerleave', () => { if (!down) rest(); });
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  box.addEventListener('focus', () => { if (box.matches(':focus-visible')) { box.classList.add('up'); to({ rx: 0, ry: 0, s: 1.14 }); } });
  box.addEventListener('blur', rest);
  draw();
}
