import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import projects from '../../data/Projects';
import { IndexShell } from '../photos/PhotoStyles';

const List = styled.ul`
  margin: 0; padding: 0; list-style: none;
  li { border-top: 1px solid rgba(68,68,68,.13); }
  li:last-child { border-bottom: 1px solid rgba(68,68,68,.13); }
  a {
    display: grid; grid-template-columns: 40px minmax(145px, .6fr) 1.4fr auto;
    align-items: center; gap: clamp(16px, 3vw, 48px); padding: 24px 0;
    color: inherit; text-decoration: none;
  }
  img { width: 36px; height: 36px; object-fit: contain; }
  strong {
    position: relative;
    justify-self: start; width: fit-content;
    font-size: clamp(17px, 1.7vw, 24px); letter-spacing: -.035em; font-weight: 400; }
  p { margin: 0; max-width: 56ch; font-size: 14px; line-height: 1.65; color: #777; }
  span { color: #888; }
  a:hover strong, a:focus-visible strong { color: ${({theme}) => theme.colors.current}; }
  @media (max-width: 700px) {
    a { grid-template-columns: 32px 1fr auto; gap: 4px 14px; padding: 18px 0; }
    img { grid-row: 1 / 3; width: 28px; height: 28px; }
    p { grid-area: 2 / 2; }
    span { grid-area: 1 / 3 / 3 / 4; }
  }
`;

const Spread = styled(List)`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: clamp(32px, 6vw, 96px);
  li:last-child { border-bottom: 0; }
  a { grid-template-columns: 48px 1fr; align-content: center; gap: 8px 24px; padding: 30px 0; min-height: 100px; }
  img { grid-area: 1 / 1 / 3 / 2; width: 44px; height: 44px; align-self: start; }
  p { grid-area: 2 / 2; max-width: 38ch; }
  span { display: none; }
  @media (max-width: 700px) { grid-template-columns: 1fr; }
`;

const Gallery = styled(List)`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 48px 32px;
  li, li:last-child { border: 0; }
  a { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 0; }
  img { background: white; box-sizing: border-box; width: 100%; height: auto; aspect-ratio: 5 / 4; padding: 19% 26%; box-shadow: ${({theme}) => theme.gradients.logoShadow}; }
  @media (hover: hover) and (pointer: fine) {
    img { transition: filter 220ms ease; }
    a:hover img { filter: brightness(.97); }
  }
  @media (prefers-reduced-motion: reduce) { img { transition: none; } }
  strong { font-size: 18px; }
  p { max-width: 38ch; }
  span { display: none; }
`;

const Notebook = styled(List)`
  max-width: 660px; margin-inline: auto;
  li, li:last-child { border: 0; }
  li + li { border-top: 1px solid rgba(68,68,68,.13); }
  a { grid-template-columns: minmax(0, 1fr) 64px; gap: 10px 40px; padding: 42px 0; }
  strong { grid-area: 1 / 1; }
  p { grid-area: 2 / 1; max-width: 44ch; }
  img { grid-area: 1 / 2 / 3 / 3; width: 60px; height: 60px; }
  span { display: none; }
`;

const layouts = { spread: Spread, gallery: Gallery, notebook: Notebook };

export default function Projects() {
  const { search } = useLocation();
  const layout = new URLSearchParams(search).get('layout');
  const ProjectList = Object.prototype.hasOwnProperty.call(layouts, layout) ? layouts[layout] : Gallery;
  return (
    <IndexShell aria-label="Software">
      <ProjectList>{Object.entries(projects).map(([id, project]) => (
        <li key={id}><Link to={'/software/' + id}>
          <img src={project.image} alt="" loading="lazy" />
          <strong>{project.title}</strong><p>{project.description}</p><span aria-hidden="true">→</span>
        </Link></li>
      ))}</ProjectList>
    </IndexShell>
  );
}
