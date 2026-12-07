import React from 'react';
import { Route, Switch } from 'react-router-dom';
import styled from 'styled-components';
import Fade from './Fade';
import NavBar from './NavBar';
import Home from './Home';
import About from './About';
import ProjectPage from './ProjectPage';
import NotFound from './NotFound';
import Photos from './Photos';
import PhotoCollection from './PhotoCollection';
import * as routes from './routes';

const Content = styled.main`
  display: flow-root;
  margin: 80px auto;
  width: 80%;
  @media (max-width: 600px) { flex: 1; margin-bottom: 32px; }
  @media (max-width: 500px) { width: 90%; }
`;

function ArchivePage({ location }) {
  React.useLayoutEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return (
    <Switch location={location}>
      <Route exact path={[routes.home, routes.projects]} component={Home} />
      <Route exact path={routes.about} component={About} />
      <Route exact path={routes.projectPath(':project')} component={ProjectPage} />
      <Route exact path={routes.photos} component={Photos} />
      <Route exact path={routes.collectionPath(':collectionUrl+')} component={PhotoCollection} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function Archive({ location }) {
  return (
    <>
      <NavBar />
      <Content>
        <Fade identity={location.pathname}><ArchivePage location={location} /></Fade>
      </Content>
    </>
  );
}
