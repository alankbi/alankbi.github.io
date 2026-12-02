import React from 'react';
import { ThemeProvider } from 'styled-components';

export const accents = [
  { name: 'Juniper', color: '#477368' },
  { name: 'Terracotta', color: '#A55F49' },
  { name: 'Iris', color: '#736A93' },
];

export const ThemeConfig = {
  colors: {
    text: '#444',
    white: 'white',
    gray: 'gray',
    lightgray: '#c0c0c0',
    background: '#FCFCFC',
    current: accents[0].color,
  },
  gradients: {
    logoShadow: '0 3px 22px -5px rgba(0, 0, 0, .025)',
    itemshadow: '0 1px 30px rgba(0, 0, 0, 0.12)',
    largeitemshadow: '0 2px 40px rgba(0, 0, 0, 0.20)',
    itemshadowhover: '0 1px 40px rgba(0, 0, 0, 0.24)',
    colorshadow: '0 0px 8px rgba(0, 0, 0, 0.16)',
  },
  font: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontSizes: {
    extrasmall: '12px',
    small: '15px',
    normal: '18px',
    large: '24px',
    title: '28px',
    header: '50px',
    headermobile: '40px',
    itemtitle: '40px',
    itemtitlemobile: '32px',
    itemdesc: '22px',
    navbar: '15px',
    navbartitle: '18px',
  },
};

function Theme({ children, accent = accents[0] }) {
  const theme = React.useMemo(() => ({
    ...ThemeConfig, colors: { ...ThemeConfig.colors, current: accent.color },
  }), [accent]);
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}

export default Theme;
