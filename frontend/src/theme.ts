import { createTheme } from '@mui/material/styles';
import type { Shadows } from '@mui/material/styles';

const fontFamily = '"MD IO", "Roboto Mono", "Courier New", monospace';

// Mirrors MUI's default elevation shadows (see @mui/material/styles/shadows.js)
// but with the blur radius zeroed out and every layer offset 1.5px down and right.
const shadowKeyUmbraOpacity = 0.2;
const shadowKeyPenumbraOpacity = 0.14;
const shadowAmbientShadowOpacity = 0.12;

function createHardShadow(umbraSpread: number, penumbraSpread: number, ambientSpread: number) {
  return [
    `1.5px 1.5px 0px ${umbraSpread}px rgba(0,0,0,${shadowKeyUmbraOpacity})`,
    `1.5px 1.5px 0px ${penumbraSpread}px rgba(0,0,0,${shadowKeyPenumbraOpacity})`,
    `1.5px 1.5px 0px ${ambientSpread}px rgba(0,0,0,${shadowAmbientShadowOpacity})`,
  ].join(',');
}

const shadows: Shadows = [
  'none',
  createHardShadow(-1, 0, 0),
  createHardShadow(-2, 0, 0),
  createHardShadow(-2, 0, 0),
  createHardShadow(-1, 0, 0),
  createHardShadow(-1, 0, 0),
  createHardShadow(-1, 0, 0),
  createHardShadow(-2, 1, 1),
  createHardShadow(-3, 1, 2),
  createHardShadow(-3, 1, 2),
  createHardShadow(-3, 1, 3),
  createHardShadow(-4, 1, 3),
  createHardShadow(-4, 2, 4),
  createHardShadow(-4, 2, 4),
  createHardShadow(-4, 2, 4),
  createHardShadow(-5, 2, 5),
  createHardShadow(-5, 2, 5),
  createHardShadow(-5, 2, 5),
  createHardShadow(-5, 2, 6),
  createHardShadow(-6, 2, 6),
  createHardShadow(-6, 3, 7),
  createHardShadow(-6, 3, 7),
  createHardShadow(-6, 3, 7),
  createHardShadow(-7, 3, 8),
  createHardShadow(-7, 3, 8),
];

export function buildTheme(mode: 'light' | 'dark') {
  return createTheme({
    shadows,
    palette: {
      mode,
      primary: {
        main: mode === 'dark' ? '#e4ff33' : '#000000',
        contrastText: mode === 'dark' ? '#1a1a1a' : '#ffffff',
      },
      secondary: { main: '#9c27b0' },
    },
    typography: {
      fontFamily,
      h1: { fontWeight: 700 },
      h2: { fontWeight: 700 },
      h3: { fontWeight: 600 },
      h4: { fontWeight: 600 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500 },
      button: { fontWeight: 600, letterSpacing: '0.02em' },
    },
  });
}
