import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const UnderlinedLink = styled(Link)`
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  &:hover, &:focus-visible { color: ${({ theme }) => theme.colors.current}; }
`;

export const UnderlinedExternalLink = styled(UnderlinedLink).attrs({ as: 'a' })``;

export const NavbarLink = styled(UnderlinedLink)`
  color: ${({ active, theme }) => active ? theme.colors.current : theme.colors.text};
  font-weight: ${({ active }) => active ? 500 : 400};
`;

export const UnstyledLink = styled.a`
  text-decoration: none;
  color: ${({ color, theme }) => color || theme.colors.text};
`;
