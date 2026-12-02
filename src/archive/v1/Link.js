import styled from 'styled-components';
import { Link } from 'react-router-dom';
export { UnstyledLink } from '../../components/view/Link';

export const UnderlinedLink = styled(Link)`
  display: inline-block;
  position: relative;
  text-decoration: none;
  color: ${({ theme }) => theme.colors.text};
  &::after {
    content: '';
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    border-bottom: 3px solid ${({ theme }) => theme.colors.current};
    transition: left .3s, width .3s;
  }
  &:hover::after { left: 50%; width: 0; }
`;

export const NavbarLink = styled(UnderlinedLink)`
  &::after { bottom: -4px; left: ${({ active }) => active ? '0' : '50%'}; width: ${({ active }) => active ? '100%' : '0'}; }
  &:hover::after { left: 0; width: 100%; }
`;

export const ProjectLink = styled(UnderlinedLink).attrs({ as: 'a' })`
  &::after { border-bottom-width: 5px; }
`;
