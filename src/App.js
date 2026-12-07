import React, { Component } from 'react';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import NavBar from './components/view/NavBar';
import { home as archiveHome } from './archive/v1/routes';
import Footer from './components/view/Footer';
import Theme, { accents, ThemeConfig } from './Theme'
import styled from 'styled-components';
import Content from './components/layout/Content';


const Archive = React.lazy(() => import('./archive/v1/Archive'));

const Container = styled.div`
  font-family: ${ ({ theme }) => theme.font };
  @media (max-width: 600px) {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    min-height: 100svh;
  }
`;

class App extends Component {
  constructor(props) {
    super(props);

    this.state = {
      colorIndex: 0,
    };

    document.body.style.backgroundColor = ThemeConfig.colors.background;

    this.changeColor = this.changeColor.bind(this);
  }

  changeColor() {
    this.setState(({ colorIndex }) => ({ colorIndex: (colorIndex + 1) % accents.length }));
  }

  render() {
    return (
      <Theme accent={accents[this.state.colorIndex]}>
        <BrowserRouter>
          <Container className="app">
            <Switch>
              <Route path={archiveHome} render={props => (
                <React.Suspense fallback={null}><Archive {...props} /></React.Suspense>
              )} />
              <Route render={() => <><NavBar /><Content /></>} />
            </Switch>

            <Footer colorChange={this.changeColor} accentName={accents[this.state.colorIndex].name} />
          </Container>
        </BrowserRouter>
      </Theme>
    );
  }
}

export default App;
