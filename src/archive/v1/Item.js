import React from 'react';
import { UnstyledLink } from '../../components/view/Link';
import { projectPath } from './routes';
import { ItemTitleText, ItemDescriptionText } from '../../components/view/Text';
import { ItemContainer, ItemBottomTitle, ItemDescription } from '../../components/view/Container'
import { Link } from 'react-router-dom';


function Item({ id, project }) {
  return (
    <UnstyledLink as={Link} to={projectPath(id)}>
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
