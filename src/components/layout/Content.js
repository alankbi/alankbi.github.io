import React from 'react';
import { Redirect, Route, Switch, withRouter } from 'react-router-dom';
import { CSSTransition, SwitchTransition } from 'react-transition-group';
import Home from './Home';
import Blog from './Blog';
import Photos from './Photos';
import About from './About';
import Projects from './Projects';
import ProjectPage from './ProjectPage';
import NotFound from './NotFound';
import styled from 'styled-components';
import BlogPage from './BlogPage';
import PhotosPage from './PhotosPage';


// A private tool, so visitors don't download it with the site.
const InstagramPage = React.lazy(() => import('./InstagramPage'));

const fade = { exit: 140, enter: 180 };

const StyledContent = styled.div`
  margin: 80px auto;
  width: 80%;
  .fade-enter, .fade-exit-active { opacity: 0; }
  .fade-enter-active { opacity: 1; transition: opacity ${fade.enter}ms ease-out; }
  .fade-exit-active { pointer-events: none; transition: opacity ${fade.exit}ms ease-in; }
  @media (prefers-reduced-motion: reduce) {
    .fade-enter-active, .fade-exit-active { transition: none; }
  }
  @media (max-width: 600px) { flex: 1; margin-bottom: 32px; }
  @media (max-width: 500px) { width: 90%; }
`;

function RoutePage({ location }) {
  React.useLayoutEffect(() => {
    if (location.pathname === '/' || /^\/software(?:\/|$)/.test(location.pathname)) window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <section>
      <Switch location={location}>
        <Route exact path="/" component={Home} />
        <Route exact path="/blog" component={Blog} />
        <Route exact path="/photos" component={Photos} />
        <Route exact path="/about" component={About} />
        <Route path="/projects" render={({ location: legacy }) => (
          <Redirect to={{ ...legacy, pathname: legacy.pathname.replace(/^\/projects/i, '/software') }} />
        )} />
        <Route exact path="/software" component={Projects} />
        <Route path="/software/:project" component={ProjectPage} />
        <Route path="/photos/:collectionUrl+/instagram" render={props => (
          <React.Suspense fallback={null}><InstagramPage {...props} /></React.Suspense>
        )} />
        <Route path="/photos/:collectionUrl+" component={PhotosPage} />
        <Route path="/blog/:blog+" component={BlogPage} />
        <Route component={NotFound} />
      </Switch>
    </section>
  );
}

function Content({ location }) {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <StyledContent>
      <SwitchTransition mode="out-in">
        <CSSTransition key={location.pathname} timeout={reduceMotion ? 0 : fade} classNames="fade">
          <RoutePage location={location} />
        </CSSTransition>
      </SwitchTransition>
    </StyledContent>
  );
}

export default withRouter(Content);
