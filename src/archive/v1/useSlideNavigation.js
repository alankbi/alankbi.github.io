import { useEffect } from 'react';

// Consume one wheel gesture per slide, including its trailing momentum.
export default function useSlideNavigation(stage, move) {
  useEffect(() => {
    const element = stage.current;
    let lastWheel = -Infinity;
    let distance = 0;
    let advanced = false;
    let touchY = null;

    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel > 160) {
        distance = 0;
        advanced = false;
      }
      lastWheel = event.timeStamp;
      distance += event.deltaY * (event.deltaMode === 0 ? 1 : 16);
      if (!advanced && Math.abs(distance) >= 18) {
        advanced = true;
        move(Math.sign(distance));
      }
    }
    function key(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        move(event.key === 'ArrowDown' ? 1 : -1);
      }
    }
    function touchStart(event) {
      touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
    }
    function touchEnd(event) {
      if (touchY === null) return;
      const delta = touchY - event.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(delta) >= 48) move(Math.sign(delta));
    }
    function cancelTouch() { touchY = null; }

    window.addEventListener('keydown', key);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('touchstart', touchStart);
    element.addEventListener('touchend', touchEnd);
    element.addEventListener('touchcancel', cancelTouch);
    return () => {
      window.removeEventListener('keydown', key);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('touchstart', touchStart);
      element.removeEventListener('touchend', touchEnd);
      element.removeEventListener('touchcancel', cancelTouch);
    };
  }, [stage, move]);
}
