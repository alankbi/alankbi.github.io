# Collection design alternatives

## Saved hover overlay

Alan asked to retain this option while trying small captions below the covers.
The title and photo count fade in over a dark bottom gradient on hover or keyboard focus; touch devices keep them visible.
To restore it, use this saved `PhotoItem.js` component.

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import PhotoCollections from '../../data/PhotoCollections';
import { getFullUrlForCollectionCover, getPhotoSizes, getPhotoSrcSet } from '../../util/PhotoActions';
import { ImageFrame } from '../photos/PhotoStyles';

export const captionHeight = 0; // the caption sits on the photo
const Card = styled(Link)`
  display: block;
  text-decoration: none;
  color: inherit;
`;
const Caption = styled.div`
  position: absolute; bottom: 0; left: 0; right: 0; z-index: 1;
  display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
  padding: 72px 22px 22px;
  color: #fff;
  background: linear-gradient(to bottom, transparent, rgba(0, 0, 0, .42) 48%, rgba(0, 0, 0, .84));
  pointer-events: none;
  transition: opacity 240ms ease, transform 240ms ease;
  h2 { font-size: 21px; font-weight: 500; line-height: 1.2; margin: 0; letter-spacing: -.02em; }
  span { font-size: 12px; line-height: 1.6; color: #fff; white-space: nowrap; }
  @media (hover: hover) and (pointer: fine) { opacity: 0; transform: translateY(6px); }
  ${Card}:hover &, ${Card}:focus-visible & { opacity: 1; transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) { transition: none; transform: none; }
`;

export default function PhotoItem({ collectionUrl, index, box }) {
  const collection = PhotoCollections[collectionUrl];
  return (
    <Card to={'/photos/' + collectionUrl} aria-label={`${collection.title}, ${collection.content.length} photos`}>
      <ImageFrame style={box && { height: box.height }}>
        <img src={getFullUrlForCollectionCover(collection.content[0], collection.imageFolder)}
          srcSet={getPhotoSrcSet(collection.content[0], collection.imageFolder, true)} sizes={getPhotoSizes(box)}
          alt="" loading={index < 2 ? 'eager' : 'lazy'} />
        <Caption>
          <h2>{collection.title}</h2>
          <span>{String(collection.content.length).padStart(2, '0')} photos →</span>
        </Caption>
      </ImageFrame>
    </Card>
  );
}
```
