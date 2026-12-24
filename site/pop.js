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

const boxes = new WeakMap();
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
  const lean = e => { const r = box.getBoundingClientRect(); return { rx: clamp(-((e.clientY - r.top) / r.height - .5) * 34, 24), ry: clamp(((e.clientX - r.left) / r.width - .5) * 46, 30) }; };

  box.addEventListener('pointerdown', e => { if (e.button || e.pointerType !== 'mouse') return; dragged = false; down = { x: e.clientX, y: e.clientY, id: e.pointerId }; });

  /* A finger works like a cursor: the logo under it leans toward it, and sliding onto the next logo moves that one.
     Sideways slides, or a short press first, keep the page still. A quick swipe up or down scrolls as usual. Only a clean tap opens the team. */
  boxes.set(box, { over: t => { box.classList.add('up'); to({ ...lean(t), x: 0, y: 0, s: 1.14 }); }, rest });
  let at = null, on = null, lock = false, moved = false, hold = 0;
  const point = t => { const b = boxes.get(document.elementFromPoint(t.clientX, t.clientY)?.closest('.game,#team-mark')); if (b !== on) on?.rest(); on = b; on?.over(t); };
  box.addEventListener('touchstart', e => {
    const t = e.touches[0]; clearTimeout(hold); if (e.touches.length > 1) { lock = false; return; }
    at = { x: t.clientX, y: t.clientY, time: e.timeStamp }; lock = moved = dragged = false; point(t);
    hold = setTimeout(() => { if (!moved) lock = true; }, 180);
  }, { passive: true });
  box.addEventListener('touchmove', e => {
    const t = e.touches[0], dx = Math.abs(t.clientX - at.x), dy = Math.abs(t.clientY - at.y);
    if (!moved && Math.hypot(dx, dy) > 7) { moved = true; clearTimeout(hold); if (dx > dy && e.touches.length === 1) lock = true; }
    if (lock && e.cancelable) e.preventDefault(); point(t);
  }, { passive: false });
  const lift = e => { clearTimeout(hold); on?.rest(); on = null; dragged = moved || e.timeStamp - at.time > 450; if (dragged) setTimeout(() => dragged = false, 400); };
  box.addEventListener('touchend', lift); box.addEventListener('touchcancel', lift);
  box.addEventListener('contextmenu', e => { if (on) e.preventDefault(); });

  box.addEventListener('pointermove', e => {
    if (down && e.pointerId === down.id) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!dragged && Math.hypot(dx, dy) > 7) { dragged = true; box.classList.add('held'); try { box.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
      if (dragged) { const m = box.clientWidth * .34; box.classList.add('up'); to({ x: clamp(dx, m), y: clamp(dy, m), rx: clamp(-dy * .3, 38), ry: clamp(dx * .4, 52), s: 1.14 }); }
    } else if (e.pointerType === 'mouse') { box.classList.add('up'); to({ ...lean(e), x: 0, y: 0, s: 1.14 }); }
  });
  box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return; down = null; box.classList.remove('held'); if (dragged) rest(); });
  box.addEventListener('pointercancel', e => { if (e.pointerType === 'mouse') rest(); });
  box.addEventListener('pointerleave', e => { if (!down && e.pointerType === 'mouse') rest(); });
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  box.addEventListener('focus', () => { if (box.matches(':focus-visible')) { box.classList.add('up'); to({ rx: 0, ry: 0, s: 1.14 }); } });
  box.addEventListener('blur', rest);
  draw();
}
