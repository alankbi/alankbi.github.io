import React from 'react';
import { UnstyledLink } from '../../components/view/Link';
import Projects from './projects'
import { ItemTitleText, ItemDescriptionText } from '../../components/view/Text';
import { ItemContainer, ItemBottomTitle, ItemDescription } from '../../components/view/Container'
import { Link } from 'react-router-dom';


function Item(props) {
  const project = Projects[props.project];
  return (
    <UnstyledLink as={Link} to={"/v1/projects/" + props.project}>
      <ItemContainer image={project.image}>
        <ItemDescription>
          <ItemDescriptionText>{project.description}</ItemDescriptionText>
        </ItemDescription>

        <ItemBottomTitle>
          <ItemTitleText>{project.title}</ItemTitleText>
        </ItemBottomTitle>
      </ItemContainer>
    </UnstyledLink>
  );
}

export default Item;
