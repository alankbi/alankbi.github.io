import { useCallback, useEffect, useRef, useState } from 'react';

const threshold = 6;
const longPress = 220;
const scrollEdge = 90;

// Where a photo would land: the [data-post] area under the pointer, before the first [data-photo]
// that comes after the pointer in reading order.
function findTarget(x, y) {
  const under = document.elementFromPoint(x, y);
  const area = under && under.closest('[data-post]');
  if (!area) return null;
  const passed = Array.from(area.querySelectorAll('[data-photo]')).filter(photo => {
    const box = photo.getBoundingClientRect();
    return y > box.bottom || (y >= box.top && x > box.left + box.width / 2);
  });
  return { post: area.dataset.post, index: passed.length };
}

// Dragging for mouse, pen and touch. A touch starts dragging after a short hold so that swiping
// over photos still scrolls. Returns the drag in progress and a pointerdown handler factory.
export default function useDragPhoto(onDrop) {
  const [drag, setDrag] = useState(null);
  const active = useRef(false);
  const cleanup = useRef(null);
  const drop = useRef(onDrop);
  drop.current = onDrop;

  useEffect(() => {
    // Safari only honours this if the listener exists before the touch begins.
    const holdScroll = event => { if (active.current && event.cancelable) event.preventDefault(); };
    document.addEventListener('touchmove', holdScroll, { passive: false });
    return () => {
      document.removeEventListener('touchmove', holdScroll);
      if (cleanup.current) cleanup.current();
    };
  }, []);

  const start = useCallback(name => event => {
    if (event.button || cleanup.current) return;
    const { pointerId, pointerType, clientX, clientY } = event;
    const point = { x: clientX, y: clientY };
    let timer = null;
    let frame = null;
    let target = null;

    const update = () => {
      target = findTarget(point.x, point.y);
      setDrag({ name, x: point.x, y: point.y, target });
    };
    const scroll = () => {
      const up = Math.max(0, scrollEdge - point.y);
      const down = Math.max(0, point.y - window.innerHeight + scrollEdge);
      if (up || down) { window.scrollBy(0, (down - up) / 5); update(); }
      frame = requestAnimationFrame(scroll);
    };
    const begin = () => {
      active.current = true;
      document.body.style.cursor = 'grabbing';
      update();
      frame = requestAnimationFrame(scroll);
    };
    const move = moved => {
      if (moved.pointerId !== pointerId) return;
      point.x = moved.clientX;
      point.y = moved.clientY;
      if (active.current) update();
      else if (Math.hypot(point.x - clientX, point.y - clientY) > threshold) {
        if (pointerType === 'touch') finish();
        else begin();
      }
    };
    const finish = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', escape);
      window.removeEventListener('contextmenu', noMenu);
      document.body.style.cursor = '';
      active.current = false;
      cleanup.current = null;
      setDrag(null);
    };
    const up = released => {
      if (released.pointerId !== pointerId) return;
      const dropped = active.current && target;
      finish();
      if (dropped) drop.current(name, dropped);
    };
    const cancel = cancelled => { if (cancelled.pointerId === pointerId) finish(); };
    const escape = pressed => { if (pressed.key === 'Escape') finish(); };
    const noMenu = menu => { if (pointerType === 'touch') menu.preventDefault(); };

    cleanup.current = finish;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', escape);
    window.addEventListener('contextmenu', noMenu);
    if (pointerType === 'touch') timer = setTimeout(begin, longPress);
  }, []);

  return [drag, start];
}
