import React from 'react';
import { CSSTransition, SwitchTransition } from 'react-transition-group';
import styled from 'styled-components';

const duration = 200;
const Layer = styled.div`
  &.v1-fade-enter, &.v1-fade-exit-active { opacity: 0; }
  &.v1-fade-enter-active { opacity: 1; transition: opacity ${duration}ms ease-out; }
  &.v1-fade-exit-active { pointer-events: none; transition: opacity ${duration}ms ease-in; }
`;

export default function Fade({ identity, children, className }) {
  const layer = <Layer className={className}>{children}</Layer>;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return <React.Fragment key={identity}>{layer}</React.Fragment>;
  }
  return (
    <SwitchTransition mode="out-in">
      <CSSTransition key={identity} timeout={duration} classNames="v1-fade">
        {layer}
      </CSSTransition>
    </SwitchTransition>
  );
}
