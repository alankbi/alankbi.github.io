import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEnvelope } from '@fortawesome/free-solid-svg-icons'
import { faGithub, faTwitter } from '@fortawesome/free-brands-svg-icons'
import { UnstyledLink } from './Link';


function Social(props) {
  const color = props.color ? props.color : undefined;
  return (
    <div>
      <UnstyledLink aria-label="Email" href={"mailto:alan.bi326@gmail.com"} color={color} target={"_blank"}>
        <FontAwesomeIcon icon={faEnvelope}/>
      </UnstyledLink>
      <UnstyledLink aria-label="GitHub" href={"https://github.com/alankbi"} color={color} target={"_blank"}>
        <FontAwesomeIcon icon={faGithub}/>
      </UnstyledLink>
      {props.includeTwitter && <UnstyledLink aria-label="Twitter" href={"https://twitter.com/alankbi"} color={color} target={"_blank"}>
        <FontAwesomeIcon icon={faTwitter}/>
      </UnstyledLink>}
    </div>
  );
}

export default Social;
