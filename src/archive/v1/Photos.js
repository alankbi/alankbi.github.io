import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import collections from '../../data/PhotoCollections';
import { getFullUrlForHeaderImage, getPhotoSrcSet } from '../../util/PhotoActions';
import { BasePageContainer, CenteredContainer, HeaderContainer } from '../../components/view/Container';
import { HeaderText, PhotoItemHoverText, PhotoItemSubtitleHoverText } from '../../components/view/Text';
import { collectionPath } from './routes';

const Cover = styled(Link)`
  display: inline-grid;
  vertical-align: top;
  position: relative;
  width: min(800px, calc(100% - 30px));
  margin: 15px 15px 40px;
  aspect-ratio: 5 / 4;
  color: white;
  text-decoration: none;
  box-shadow: ${({ theme }) => theme.gradients.largeitemshadow};
  img { width: 100%; height: 100%; object-fit: cover; }
  div {
    position: absolute; inset: 0; display: grid; align-content: center;
    padding: 12px; background: ${({ theme }) => theme.colors.current}e6;
    opacity: 0; transition: opacity .3s ease;
  }
  &:hover div, &:focus-visible div { opacity: 1; }
  @media (max-width: 1200px) { max-width: 600px; }
  @media (max-width: 899px) { max-width: 450px; }
  @media (max-width: 749px) { max-width: 350px; }
  @media (max-width: 599px) { max-width: 250px; }
  @media (prefers-reduced-motion: reduce) { div { transition: none; } }
`;

export default function Photos() {
  return (
    <BasePageContainer>
      <HeaderContainer><HeaderText>Photo Collections</HeaderText></HeaderContainer>
      <CenteredContainer>
        {Object.entries(collections).map(([id, { title, subtitle, content, imageFolder }]) => (
          <Cover key={id} to={collectionPath(id)}>
            <img src={getFullUrlForHeaderImage(content[0], imageFolder)}
              srcSet={getPhotoSrcSet(content[0], imageFolder)}
              sizes="(max-width: 599px) 250px, (max-width: 749px) 350px, (max-width: 899px) 450px, (max-width: 1200px) 600px, 800px"
              loading="lazy" alt="" />
            <div><PhotoItemHoverText>{title}</PhotoItemHoverText><PhotoItemSubtitleHoverText>{subtitle}</PhotoItemSubtitleHoverText></div>
          </Cover>
        ))}
      </CenteredContainer>
    </BasePageContainer>
  );
}
