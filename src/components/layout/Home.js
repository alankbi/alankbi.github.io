import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import projects from '../../data/Projects';
import { IndexShell, PageHeading } from '../photos/PhotoStyles';

const stops = [
  { city: 'Seattle', place: 'Mercer Island High School', years: '2015–2019', projects: ['teamscode', 'expedia'] },
  { city: 'Durham', place: 'Duke University', years: '2019–2023', projects: ['hackduke', 'detecto', 'codejoust'] },
  { city: 'Chicago', place: '2023–present', projects: ['optiver'] },
];

const Name = styled(PageHeading)`
  font-weight: 500; margin-bottom: 18px;
`;

const Introduction = styled.p`
  margin: 0; color: #777; font-size: 15px; line-height: 1.65;
`;

const Journey = styled.div`
  position: relative; isolation: isolate; margin: clamp(116px, 16vh, 184px) 0 0; padding-bottom: clamp(100px, 15vh, 180px);
  ol { margin: 0; padding: 0; list-style: none; }
  li {
    position: relative; padding: 22px 0 clamp(32px, 4vw, 64px);
  }
  .caption { position: relative; z-index: 1; top: var(--offset-y, 0px); text-align: right; width: max-content; max-width: calc(var(--x) + var(--page-inset, 0px) - 16px); margin-left: var(--x); transform: translateX(-100%); }
  li:last-child { padding-bottom: 0; }
  .waypoint { position: absolute; left: var(--x); top: var(--offset-y, 0px);
    width: 8px; height: 8px; border-radius: 50%; transform: translate(-50%, -50%);
    background: ${({ theme }) => theme.colors.current}; z-index: 1;
  }
  h2 { margin: 0 0 10px; font-size: 21px; font-weight: 400; letter-spacing: -.035em; }
  p { margin: 0 0 7px; font-size: 13px; line-height: 1.65; color: #777; }
  p span { white-space: nowrap; }
  @media (max-width: 700px) {
    --start: 8px; --lane: 28px; margin-left: 4px; margin-top: 108px;
    li { padding: 0 0 40px 48px; }
    .waypoint { top: 12px; left: calc(var(--start) + var(--lane) * var(--gutter-position)); }
    .caption { top: 0; text-align: left; width: auto; max-width: none; margin: 0; transform: none; }
  }
`;

const Trail = styled.svg`
  position: absolute; top: -72px; height: calc(100% + 72px); pointer-events: none;
  overflow: hidden; fill: none; stroke: ${({ theme }) => theme.colors.lightgray};
  stroke-width: 1.5; stroke-linecap: round; stroke-dasharray: .1 4.5;
  @media (max-width: 700px) { top: -52px; height: calc(100% + 52px); stroke-width: 1.35; stroke-dasharray: .1 3.5; }
`;

const HomeLink = styled(Link)`
  color: inherit; text-decoration: none;
  &:hover, &:focus-visible { color: ${({ theme }) => theme.colors.current}; }
`;

const Links = styled.div`
  font-size: 13px; line-height: 1.8;
  span { display: inline-block; }
  span + span::before { content: '·'; margin: 0 7px; color: #888; }
`;

// The reference silhouette, in fractions of its width and drop. Each span
// has two cubic control heights; their x positions divide that span in thirds.
const desktopSpans = [
  // end x, control y, control y, end y
  [0.125, -0.00408, 0.01279, 0.05034],
  [0.212,  0.07648, 0.11263, 0.16312],
  [0.31,   0.22000, 0.29507, 0.36703],
  [0.55, 0.54326, 0.70084, 0.79187],
  [0.70, 0.84875, 0.87965, 0.90831],
  [1.00, 0.96565, 1.01405, 1.05772],
];

function desktopTrail(points, width, left, pathMeasure) {
  const startY = points[0][1] - 60;
  // Leave the flatter final stretch beyond the last city, as in the sketch.
  const drop = (points[points.length - 1][1] - startY) / 0.86;
  const xPixel = fraction => -8 + (width + 16) * fraction;
  const yPixel = fraction => startY + drop * fraction;
  // Enter slightly higher at the left edge and ease into the first city.
  let path = `M -8 ${yPixel(-0.022)}`;
  let startX = 0;
  for (const [endX, control1, control2, endY] of desktopSpans) {
    const third = (endX - startX) / 3;
    path += ` C ${xPixel(startX + third)} ${yPixel(control1)}, ${xPixel(endX - third)} ${yPixel(control2)}, ${xPixel(endX)} ${yPixel(endY)}`;
    startX = endX;
  }

  pathMeasure.setAttribute('d', path);
  const length = pathMeasure.getTotalLength();
  function distanceAtX(x) {
    let low = 0;
    let high = length;
    while (high - low > 0.1) {
      const mid = (low + high) / 2;
      if (pathMeasure.getPointAtLength(mid).x < x) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  }

  // Balance the outer cities across the viewport, then divide the route between them.
  const inset = width * 0.24;
  const first = distanceAtX(inset);
  const last = distanceAtX(width - inset);
  const spacing = (last - first) / Math.max(1, points.length - 1);
  const positions = points.map(([, rowY], i) => {
    const point = pathMeasure.getPointAtLength(first + i * spacing);
    return { x: point.x - left, offsetY: point.y - rowY };
  });
  return { path, positions };
}

function mobilePath(points, width, bottom, captionBottom) {
  if (!points.length) return '';
  const first = points[0];
  const last = points[points.length - 1];
  const waypoints = [[-8, first[1] - 46], ...points];
  waypoints.push([last[0] + 6, captionBottom + 14]);
  waypoints.push([width + 8, bottom - 6]);

  const directions = waypoints.map(([x, y], i) => {
    // Turn out of the narrow gutter gradually below the final caption.
    if (i === waypoints.length - 2) return [0.40, 0.92];
    if (i === waypoints.length - 1) return [0.995, 0.10];
    const before = waypoints[i - 1] || [x, y];
    const after = waypoints[i + 1] || [x, y];
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const length = Math.hypot(dx, dy) || 1;
    return [dx / length, dy / length];
  });
  let path = `M ${waypoints[0].join(' ')}`;
  for (let i = 1; i < waypoints.length; i++) {
    const [x, y] = waypoints[i - 1];
    const [endX, endY] = waypoints[i];
    const [dx, dy] = directions[i - 1];
    const [endDx, endDy] = directions[i];
    const reach = Math.min(Math.hypot(endX - x, endY - y) / 3, (endY - y) / (dy + endDy || 1));
    path += ` C ${x + reach * dx} ${y + reach * dy}, ${endX - reach * endDx} ${endY - reach * endDy}, ${endX} ${endY}`;
  }
  return path;
}

export default function Home() {
  const journey = useRef(null);
  const [trail, setTrail] = useState({ path: '', positions: [], width: 0, left: 0 });
  useLayoutEffect(() => {
    const element = journey.current;
    const markers = Array.from(element.querySelectorAll('.waypoint'));
    const pathMeasure = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    function measure() {
      const bounds = element.getBoundingClientRect();
      const top = element.querySelector('svg').getBoundingClientRect().top;
      const mobile = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
      const points = markers.map(marker => {
        const rect = marker.getBoundingClientRect();
        const rowY = mobile ? rect.top + rect.height / 2 : marker.parentElement.getBoundingClientRect().top;
        return [rect.left + rect.width / 2, rowY - top];
      });
      const width = document.documentElement.clientWidth;
      const captionBottom = element.querySelector('ol').getBoundingClientRect().bottom - top;
      const bottom = bounds.bottom - top;
      const curve = mobile
        ? { path: mobilePath(points, width, bottom, captionBottom), positions: [] }
        : desktopTrail(points, width, bounds.left, pathMeasure);
      setTrail({ ...curve, width, left: -bounds.left });
    }
    measure();
    const observer = window.ResizeObserver && new window.ResizeObserver(measure);
    if (observer) markers.forEach(marker => observer.observe(marker.parentElement));
    window.addEventListener('resize', measure);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <IndexShell>
      <Name>Alan Bi</Name>
      <Introduction>Software engineer in Chicago. Taking travel photos for fun.</Introduction>
      <Journey ref={journey} style={{ '--page-inset': `${-trail.left}px` }}>
        <Trail style={{ left: trail.left }} width={trail.width} aria-hidden="true" focusable="false"><path d={trail.path} /></Trail>
        <ol aria-label="Places and software">
          {stops.map((stop, i) => (
            <li key={stop.city} style={{
              '--x': trail.positions[i] ? `${trail.positions[i].x}px` : '50%',
              '--offset-y': trail.positions[i] ? `${trail.positions[i].offsetY}px` : '0px',
              '--gutter-position': i % 2,
            }}>
              <span className="waypoint" aria-hidden="true" />
              <div className="caption">
                <h2>{stop.city}</h2>
                <p>{stop.place}{stop.years && <> · <span>{stop.years}</span></>}</p>
                <Links>{stop.projects.map(id => (
                  <span key={id}><HomeLink to={'/software/' + id}>{projects[id].title}</HomeLink></span>
                ))}</Links>
              </div>
            </li>
          ))}
        </ol>
      </Journey>
    </IndexShell>
  );
}
