import React from 'react';
import { Route, Switch } from 'react-router-dom';
import styled from 'styled-components';
import NavBar from './NavBar';
import Home from './Home';
import About from './About';
import ProjectPage from './ProjectPage';
import NotFound from '../../components/layout/NotFound';

const Content = styled.main`
  display: flow-root;
  margin: 80px auto;
  width: 80%;
  @media (max-width: 600px) { flex: 1; margin-bottom: 32px; }
  @media (max-width: 500px) { width: 90%; }
`;

export default function Archive({ location }) {
  React.useLayoutEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return (
    <>
      <NavBar />
      <Content>
        <Switch>
          <Route exact path={['/v1', '/v1/projects']} component={Home} />
          <Route exact path="/v1/about" component={About} />
          <Route exact path="/v1/projects/:project" component={ProjectPage} />
          <Route component={NotFound} />
        </Switch>
      </Content>
    </>
  );
}
