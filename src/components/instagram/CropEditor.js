import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import CroppedPhoto from './CroppedPhoto';
import { centered, clampView, cropOf, maxZoom } from '../../util/InstagramPlan';

export const editorWidth = 320;

const Frame = styled.div`
  position: relative; width: 100%; height: 0; cursor: move; touch-action: none; outline: none;
  > span { position: absolute; top: 0; left: 0; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.current}; outline-offset: 3px; }
  &[data-moving='true']::after {
    content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; pointer-events: none;
    background:
      linear-gradient(to right, transparent 33.2%, rgba(255,255,255,.65) 33.2%, rgba(255,255,255,.65) 33.5%, transparent 33.5%, transparent 66.5%, rgba(255,255,255,.65) 66.5%, rgba(255,255,255,.65) 66.8%, transparent 66.8%),
      linear-gradient(to bottom, transparent 33.2%, rgba(255,255,255,.65) 33.2%, rgba(255,255,255,.65) 33.5%, transparent 33.5%, transparent 66.5%, rgba(255,255,255,.65) 66.5%, rgba(255,255,255,.65) 66.8%, transparent 66.8%);
  }
`;
const Zoom = styled.div`
  display: flex; align-items: center; gap: 12px; height: 44px; font-size: 13px; color: #777;
  input { flex: 1; min-width: 0; accent-color: ${({ theme }) => theme.colors.current}; }
  button:disabled { visibility: hidden; }
`;

// Drag to move the photo in its frame; pinch or use the slider to zoom.
export default function CropEditor({ name, folder, size, ratio, view = centered, onChange, label, children }) {
  const frame = useRef(null);
  const pointers = useRef(new Map());
  const [moving, setMoving] = useState(false);
  const current = clampView(view, size, ratio);
  const crop = cropOf(current, size, ratio);
  const furthest = maxZoom(size, ratio);
  const latest = useRef(null);
  latest.current = { view: current, change: next => onChange(clampView(next, size, ratio)) };
  // Several pointer events can arrive before React redraws, so build on the newest view.
  const apply = next => {
    const view = clampView({ ...latest.current.view, ...next }, size, ratio);
    latest.current.view = view;
    onChange(view);
  };

  useEffect(() => {
    // A trackpad pinch arrives as a wheel event with ctrlKey set; plain scrolling is left alone.
    const element = frame.current;
    const wheel = event => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      const { view: from, change } = latest.current;
      change({ ...from, zoom: from.zoom * Math.exp(-event.deltaY / 100) });
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);

  const down = event => {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setMoving(true);
  };
  const move = event => {
    const all = pointers.current;
    const before = all.get(event.pointerId);
    if (!before) return;
    const after = { x: event.clientX, y: event.clientY };
    const other = Array.from(all.entries()).find(([id]) => id !== event.pointerId);
    all.set(event.pointerId, after);
    const from = latest.current.view;
    const next = {};
    if (other) {
      const apart = point => Math.hypot(point.x - other[1].x, point.y - other[1].y) || 1;
      next.zoom = from.zoom * apart(after) / apart(before);
    }
    // The photo follows the pointer, so its crop moves the other way.
    const share = 1 / frame.current.clientWidth * cropOf(from, size, ratio).width / (all.size || 1);
    next.x = from.x - (after.x - before.x) * share / size[0];
    next.y = from.y - (after.y - before.y) * share / size[1];
    apply(next);
  };
  const up = event => {
    pointers.current.delete(event.pointerId);
    if (!pointers.current.size) setMoving(false);
  };
  const key = event => {
    const step = .02 / current.zoom;
    const next = {
      ArrowLeft: { x: current.x - step }, ArrowRight: { x: current.x + step },
      ArrowUp: { y: current.y - step }, ArrowDown: { y: current.y + step },
      '+': { zoom: current.zoom * 1.05 }, '=': { zoom: current.zoom * 1.05 }, '-': { zoom: current.zoom / 1.05 },
    }[event.key];
    if (!next || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    apply(next);
  };
  const untouched = Math.abs(current.x - .5) + Math.abs(current.y - .5) + current.zoom - 1 < .001;

  return (
    <div>
      <Frame ref={frame} style={{ paddingTop: `${100 / ratio}%` }} data-moving={moving} tabIndex={0} role="group"
        aria-label={`Crop of ${label}. Arrow keys move it, plus and minus zoom.`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
        <CroppedPhoto name={name} folder={folder} size={size} crop={crop} displayWidth={editorWidth} alt={label} />
      </Frame>
      <Zoom>
        <input type="range" min="1" max={furthest} step="0.01" value={current.zoom} aria-label="Zoom"
          onChange={event => apply({ zoom: Number(event.target.value) })} />
        <button type="button" disabled={untouched} onClick={() => apply(centered)}>Reset</button>
        {children}
      </Zoom>
    </div>
  );
}
