import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import PhotoCollections from '../../data/PhotoCollections';
import { getFullUrlForCollectionCover, getPhotoSizes, getPhotoSrcSet } from '../../util/PhotoActions';
import { ImageFrame } from '../photos/PhotoStyles';

export const captionHeight = 34;
const Card = styled(Link)`
  display: block;
  text-decoration: none;
  color: inherit;
  @media (hover: hover) and (pointer: fine) {
    img { transition: filter 220ms ease; }
    &:hover img { filter: brightness(.91); }
  }
  @media (prefers-reduced-motion: reduce) { img { transition: none; } }
`;
const Caption = styled.div`
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
  box-sizing: border-box; height: ${captionHeight}px; padding-top: 12px;
  color: #888; font-size: 11px; letter-spacing: .08em; line-height: 18px;
  h2 { font: inherit; margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  span { white-space: nowrap; color: ${({ theme }) => theme.colors.current}; }
`;

export default function PhotoItem({ collectionUrl, index, box }) {
  const collection = PhotoCollections[collectionUrl];
  return (
    <Card to={'/photos/' + collectionUrl} aria-label={`${collection.title}, ${collection.content.length} photos`}>
      <ImageFrame style={box && { height: box.height }}>
        <img src={getFullUrlForCollectionCover(collection.content[0], collection.imageFolder)}
          srcSet={getPhotoSrcSet(collection.content[0], collection.imageFolder, true)} sizes={getPhotoSizes(box)}
          alt="" loading={index < 2 ? 'eager' : 'lazy'} />
      </ImageFrame>
      <Caption>
        <h2>{collection.title}</h2>
        <span>{String(collection.content.length).padStart(2, '0')}{box && box.width < 220 ? '' : ' photos'} →</span>
      </Caption>
    </Card>
  );
}
