import React from 'react';
import styled from 'styled-components';
import { getFullUrlForHeaderImage, getPhotoSrcSet } from '../../util/PhotoActions';

const Window = styled.span`
  display: block; position: relative; overflow: hidden; width: 100%; height: 100%;
  background: #f0f0ed;
  img { position: absolute; display: block; max-width: none; user-select: none; -webkit-user-drag: none; -webkit-touch-callout: none; }
`;

// Shows only the cropped part of a photo, filling its parent. displayWidth picks the image size.
export default function CroppedPhoto({ name, folder, size: [width, height], crop, displayWidth, alt = '' }) {
  return (
    <Window>
      <img src={getFullUrlForHeaderImage(name, folder)} srcSet={getPhotoSrcSet(name, folder)}
        sizes={`${Math.ceil(displayWidth * width / crop.width)}px`} alt={alt} draggable={false}
        style={{
          width: `${100 * width / crop.width}%`, height: `${100 * height / crop.height}%`,
          left: `${-100 * crop.x / crop.width}%`, top: `${-100 * crop.y / crop.height}%`,
        }} />
    </Window>
  );
}
