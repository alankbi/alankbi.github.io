import React from 'react';
import { HeaderText, NormalText, TitleText } from '../../components/view/Text';
import { ProjectLink } from './Link';
import { BasePageContainer, CenteredContainer, HeaderContainer, LeftAlignedContainer } from '../../components/view/Container';
import { Row, Column } from '../../components/view/Grid';
import { SquareImage } from '../../components/view/Image';
import Projects from '../../data/Projects';
import NotFound from './NotFound'
import { withTheme } from 'styled-components';
import { useParams } from 'react-router-dom';
import Tag from '../../components/view/Tag';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLink } from '@fortawesome/free-solid-svg-icons'

function ProjectPage(props) {
  const { project: id } = useParams();
  if (!Object.prototype.hasOwnProperty.call(Projects, id)) return <NotFound />;
  const project = Projects[id];

  return (
    <BasePageContainer className="project-page">
      <HeaderContainer margin={"55px"}>
        {project.link && project.link !== '/' ? <>
          <ProjectLink href={project.link} target="_blank" rel="noopener noreferrer">
            <HeaderText color={props.theme.colors.current}>{project.title}</HeaderText>
          </ProjectLink>
          <FontAwesomeIcon icon={faLink} style={{verticalAlign: "super", marginLeft: "10px"}} />
        </> : <HeaderText>{project.title}</HeaderText>}
      </HeaderContainer>

      <CenteredContainer>
        <Row style={{marginTop: "20px"}}>
          <Column>
            <SquareImage src={project.image} alt={project.title} />
          </Column>

          <Column style={{padding: "0px 40px"}}>
            <LeftAlignedContainer className="project-info">
              <TitleText>Description</TitleText>
              <NormalText>{project.longdescription ? project.longdescription : project.description}</NormalText>

              {project.tags &&
                <div>
                  <TitleText>Tags</TitleText>
                  {project.tags.map((tag) => <Tag key={tag} tag={tag}/>)}
                </div>
              }
            </LeftAlignedContainer>
          </Column>
        </Row>
      </CenteredContainer>
    </BasePageContainer>
  );
}

export default withTheme(ProjectPage);
