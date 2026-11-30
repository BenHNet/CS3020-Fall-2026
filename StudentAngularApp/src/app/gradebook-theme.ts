import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export const PRIMARY_OPTIONS = [
  { name: 'noir', label: 'Noir' },
  { name: 'blue', label: 'Blue', lightShade: 600 },
  { name: 'teal', label: 'Teal', lightShade: 700 },
  { name: 'violet', label: 'Violet', lightShade: 600 },
  { name: 'amber', label: 'Amber', lightShade: 700 },
] as const;

export const SURFACE_OPTIONS = [
  { name: 'zinc', label: 'Zinc' },
  { name: 'slate', label: 'Slate' },
  { name: 'gray', label: 'Gray' },
  { name: 'neutral', label: 'Neutral' },
  { name: 'stone', label: 'Stone' },
] as const;

export type PrimaryName = (typeof PRIMARY_OPTIONS)[number]['name'];
export type SurfaceName = (typeof SURFACE_OPTIONS)[number]['name'];

export interface PaletteChoice {
  primary: PrimaryName;
  surface: SurfaceName;
}

export const DEFAULT_PALETTE: PaletteChoice = { primary: 'noir', surface: 'zinc' };

const PALETTE_STORAGE_KEY = 'gradebook-palette';

function ramp(color: string): Record<number, string> {
  return Object.fromEntries(SHADES.map((shade) => [shade, `{${color}.${shade}}`]));
}

function surfaceRamp(surface: SurfaceName): Record<number, string> {
  return { 0: '#ffffff', ...ramp(surface) };
}

/** Semantic tokens for a palette choice. Light-mode primary shades are picked to keep white text at WCAG AA. */
export function paletteSemantic({ primary, surface }: PaletteChoice) {
  const option = PRIMARY_OPTIONS.find((item) => item.name === primary) ?? PRIMARY_OPTIONS[0];
  const surfaces = surfaceRamp(surface);

  if (!('lightShade' in option)) {
    return {
      primary: ramp(surface),
      colorScheme: {
        light: {
          surface: surfaces,
          primary: { color: '{primary.950}', contrastColor: '#ffffff', hoverColor: '{primary.800}', activeColor: '{primary.700}' },
          highlight: { background: '{primary.950}', focusBackground: '{primary.700}', color: '#ffffff', focusColor: '#ffffff' },
        },
        dark: {
          surface: surfaces,
          primary: { color: '{primary.50}', contrastColor: '{primary.950}', hoverColor: '{primary.200}', activeColor: '{primary.300}' },
          highlight: { background: 'rgba(250, 250, 250, .16)', focusBackground: 'rgba(250, 250, 250, .24)', color: 'rgba(255, 255, 255, .87)', focusColor: 'rgba(255, 255, 255, .87)' },
        },
      },
    };
  }

  const shade = option.lightShade;
  return {
    primary: ramp(primary),
    colorScheme: {
      light: {
        surface: surfaces,
        primary: { color: `{primary.${shade}}`, contrastColor: '#ffffff', hoverColor: `{primary.${shade + 100}}`, activeColor: `{primary.${shade + 200}}` },
        highlight: { background: '{primary.50}', focusBackground: '{primary.100}', color: '{primary.700}', focusColor: '{primary.800}' },
      },
      dark: {
        surface: surfaces,
        primary: { color: '{primary.400}', contrastColor: '{surface.950}', hoverColor: '{primary.300}', activeColor: '{primary.200}' },
        highlight: { background: 'color-mix(in srgb, {primary.400}, transparent 84%)', focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)', color: 'rgba(255, 255, 255, .87)', focusColor: 'rgba(255, 255, 255, .87)' },
      },
    },
  };
}

export function readPaletteChoice(): PaletteChoice {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(PALETTE_STORAGE_KEY) ?? 'null');
    if (stored && typeof stored === 'object') {
      const { primary, surface } = stored as Record<string, unknown>;
      const validPrimary = PRIMARY_OPTIONS.find((item) => item.name === primary)?.name;
      const validSurface = SURFACE_OPTIONS.find((item) => item.name === surface)?.name;
      if (validPrimary && validSurface) {
        return { primary: validPrimary, surface: validSurface };
      }
    }
  } catch {
    // Unavailable or malformed storage falls back to the default palette.
  }

  return DEFAULT_PALETTE;
}

export function savePaletteChoice(choice: PaletteChoice): void {
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Storage can be unavailable (private mode); the choice still applies for this session.
  }
}

export function createGradebookPreset(choice: PaletteChoice = DEFAULT_PALETTE) {
  return definePreset(Aura, {
    primitive: {
      borderRadius: { none: '0', xs: '2px', sm: '4px', md: '0.5rem', lg: '0.5rem', xl: '0.5rem' },
    },
    semantic: paletteSemantic(choice),
    components: {
      card: {
        root: { shadow: 'none' },
        body: { padding: '1.25rem', gap: '0.75rem' },
        title: { fontSize: '1rem', fontWeight: '600' },
      },
      datatable: {
        headerCell: {
          padding: '0.625rem 1rem',
          selectedBackground: '{content.hover.background}',
          selectedColor: '{text.color}',
        },
        bodyCell: { padding: '0.625rem 1rem' },
        columnTitle: { fontWeight: '600' },
      },
      tag: {
        root: { fontSize: '0.75rem', fontWeight: '600', padding: '0.125rem 0.5rem' },
      },
      progressbar: {
        root: { height: '0.375rem' },
      },
      togglebutton: {
        colorScheme: {
          light: {
            root: { color: '{surface.600}' },
            icon: { color: '{surface.600}' },
          },
        },
      },
      dialog: {
        root: { shadow: '0 8px 24px rgba(0, 0, 0, 0.12)' },
      },
    },
  });
}
