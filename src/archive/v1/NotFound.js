import React from 'react';
import { HeaderText, NormalText } from '../../components/view/Text';
import { home } from './routes';
import { CenteredContainer } from '../../components/view/Container';
import { UnderlinedLink } from './Link';


export default function NotFound() {
  return (
    <CenteredContainer className="not-found-page">
      <HeaderText>Page not found</HeaderText>
      <NormalText>Click <UnderlinedLink to={home}>here</UnderlinedLink> to return home.</NormalText>
    </CenteredContainer>
  );
}
