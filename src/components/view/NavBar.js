import React from 'react';
import styled from 'styled-components'
import { NavbarLink } from './Link';
import { withRouter } from 'react-router-dom';


const Absolute = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50px;
  padding: 10px;
  nav { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; }
`;

const LeftHeader = styled(NavbarLink)`
  grid-area: 1 / 1; justify-self: start;
  margin-left: 50px;
  @media (max-width: 600px) { margin-left: 12px; }
  font-size: ${ ({ theme: { fontSizes } }) => fontSizes.navbar };
`;

const RightHeader = styled(NavbarLink)`
  grid-area: 1 / 3; justify-self: end;
  margin-right: 50px;
  @media (max-width: 600px) { margin-right: 12px; }
  font-size: ${ ({ theme: { fontSizes } }) => fontSizes.navbar };
`;

const CenterHeader = styled(NavbarLink)`
  grid-area: 1 / 2;
  margin: 0 auto;
  margin-top: -2px;
  font-weight: 700;
  font-size: ${ ({ theme: { fontSizes } }) => fontSizes.navbartitle };
`;

const NavBar = withRouter(function (props) {
  const url = props.location.pathname;

  return (
    <Absolute className="navbar">
      <nav>
        <LeftHeader to="/photos" active={url.startsWith("/photos") ? 1 : undefined}>
          Photos
        </LeftHeader>
        <RightHeader to="/software" active={url.startsWith("/software") ? 1 : undefined}>
          Software
        </RightHeader>
        {url !== "/" && <CenterHeader to="/">
          ALAN BI
        </CenterHeader>}
      </nav>
    </Absolute>
  );
});

export default NavBar;
