import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import mosaicLayout from './mosaicLayout';

const Wall = styled.div`
  position: relative;
  width: 100%;
`;
const Cell = styled.div`
  position: absolute;
`;

// ratios: width / height of each item's image. caption: fixed height of the text under it, in px.
// children(index, box) renders an item; box is its image's { width, height } once measured.
export default function Mosaic({ ratios, caption, children }) {
  const wall = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = wall.current;
    const update = () => setWidth(element.clientWidth);
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (observer) observer.observe(element);
    window.addEventListener('resize', update);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  const { boxes, height } = useMemo(() => mosaicLayout(ratios, width, caption), [ratios, width, caption]);
  return (
    <Wall ref={wall} style={{ height }}>
      {ratios.map((_, index) => {
        const box = boxes[index];
        return (
          <Cell key={index} style={box && { left: box.left, top: box.top, width: box.width }}>
            {children(index, box)}
          </Cell>
        );
      })}
    </Wall>
  );
}
