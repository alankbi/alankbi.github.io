import React from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import projects from '../../data/Projects';
import { BackLink, IndexShell, PageHeading } from '../photos/PhotoStyles';
import NotFound from './NotFound';

const Detail = styled.article`
  display: grid; grid-template-columns: minmax(170px, 1fr) minmax(0, 2fr);
  gap: clamp(32px, 6vw, 96px); align-items: start;
  figure {
    margin: 0; background: ${({theme}) => theme.colors.white}; aspect-ratio: 5 / 4;
    display: grid; place-items: center;
    box-shadow: ${({theme}) => theme.gradients.logoShadow};
  }
  img { width: 50%; height: 52%; object-fit: contain; }
  p { margin: 22px 0; max-width: 58ch; line-height: 1.75; font-size: 16px; }
  small { display: block; color: ${({theme}) => theme.colors.current}; font-size: 12px; letter-spacing: .04em; }
  a { color: inherit; font-size: 14px; text-decoration: none; }
  a:hover { color: ${({theme}) => theme.colors.current}; }
  @media (max-width: 700px) {
    grid-template-columns: 1fr; gap: 24px;
    figure { width: 96px; }
  }
`;

export default function ProjectPage() {
  const { project: id } = useParams();
  if (!Object.prototype.hasOwnProperty.call(projects, id)) return <NotFound />;
  const project = projects[id];
  return (
    <IndexShell>
      <BackLink to="/software">← All software</BackLink>
      <Detail>
        <figure><img src={project.image} alt="" /></figure>
        <div>
          <PageHeading>{project.title}</PageHeading>
          <small>{project.tags.join(' · ')}</small>
          <p>{project.longdescription || project.description}</p>
          {project.link && project.link !== '/' && (
            <a href={project.link} target="_blank" rel="noopener noreferrer">{project.title} ↗</a>
          )}
        </div>
      </Detail>
    </IndexShell>
  );
}
