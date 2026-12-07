import React from 'react';
import Projects from '../../data/Projects';
import Item from './Item';
import { HeaderText, NormalText } from '../../components/view/Text';
import { HeaderContainer, CenteredContainer, BasePageContainer } from '../../components/view/Container';
import { withTheme } from 'styled-components'


function Home(props) {
  return (
    <BasePageContainer className="home-page">

      <HeaderContainer>
        <HeaderText color={props.theme.colors.current}>Hi, I'm Alan.</HeaderText>
        <NormalText>I'm a software engineer living in Chicago, previously in Durham and Seattle.</NormalText>
      </HeaderContainer>

      <CenteredContainer>
        {Object.entries(Projects).map(([id, project]) => <Item key={id} id={id} project={project} />)}
      </CenteredContainer>
    </BasePageContainer>
  );
}

export default withTheme(Home);
