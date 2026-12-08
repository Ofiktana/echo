import { extendTheme } from '@chakra-ui/react';

const brand = {
  green: '#008A45',
  greenD: '#006B35',
  greenL: '#E3F4EA',
  orange: '#F05A28',
  orangeL: '#FDE6DD',
  blue: '#234A99',
  blueL: '#E2E9F6',
  red: '#ED1C24',
  redD: '#B3121A',
  redL: '#FCE1E2',
  amber: '#FFB719',
  amberL: '#FFF2D1',
  teal: '#50B7B2',
  tealL: '#DDF1F0',
  ink: '#1B2430',
  muted: '#4F5B69',
  line: '#D5DBE2',
  bg: '#F3F5F7',
};

const field = {
  borderColor: '#AEB8C3',
  borderRadius: '10px',
  minH: '48px',
  bg: 'white',
  color: 'brand.ink',
  _hover: { borderColor: '#8E9BAB' },
  _focus: {
    borderColor: 'brand.green',
    boxShadow: '0 0 0 4px rgba(0,138,69,.18)',
  },
  _disabled: { opacity: 0.6, cursor: 'not-allowed' },
};

const theme = extendTheme({
  config: { initialColorMode: 'light', useSystemColorMode: false },
  colors: { brand },
  fonts: {
    heading: '"Plus Jakarta Sans", system-ui, sans-serif',
    body: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  styles: {
    global: {
      'html, body, #root': { minHeight: '100%' },
      body: {
        bg: 'brand.bg',
        color: 'brand.ink',
        lineHeight: 1.45,
        backgroundImage: 'linear-gradient(180deg, #e2f2e9 0, #F3F5F7 340px)',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      },
      '::selection': { background: '#C5E8D2' },
      '@media (prefers-reduced-motion: reduce)': {
        '*, *::before, *::after': {
          transition: 'none !important',
          animation: 'none !important',
        },
        '.sticky-note': { transform: 'none !important' },
      },
    },
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: 600,
        borderRadius: '12px',
        transition: 'background .15s, border-color .15s, box-shadow .15s, transform .08s',
        _active: { transform: 'translateY(1px)' },
        _disabled: { opacity: 0.5, cursor: 'not-allowed' },
      },
      sizes: {
        md: { minH: '48px', h: 'auto', px: '18px', py: 2, fontSize: 'md' },
        sm: { minH: '40px', h: 'auto', px: '12px', py: 1, fontSize: '0.9rem' },
      },
      variants: {
        primary: {
          bg: 'brand.green',
          color: 'white',
          boxShadow: '0 2px 6px rgba(0,100,50,.28)',
          _hover: { bg: 'brand.greenD', boxShadow: '0 4px 12px rgba(16,24,40,.12)' },
        },
        secondary: {
          bg: 'white',
          color: 'brand.ink',
          border: '1.5px solid',
          borderColor: 'brand.line',
          _hover: { borderColor: '#9aa6b2', boxShadow: '0 4px 12px rgba(16,24,40,.12)' },
        },
        blue: {
          bg: 'brand.blue',
          color: 'white',
          _hover: { bg: '#1a3878' },
        },
        danger: {
          bg: 'white',
          color: 'brand.redD',
          border: '1.5px solid',
          borderColor: 'brand.redD',
          _hover: { bg: 'brand.redL' },
        },
        dangerSolid: {
          bg: 'brand.redD',
          color: 'white',
          _hover: { bg: '#8e0e14' },
        },
        ghost: {
          bg: 'transparent',
          color: 'brand.ink',
          _hover: { bg: 'blackAlpha.50' },
        },
      },
      defaultProps: { variant: 'secondary', size: 'md' },
    },
    Input: { variants: { outline: { field } } },
    NumberInput: { variants: { outline: { field } } },
    Select: { variants: { outline: { field } } },
    Textarea: {
      variants: {
        outline: {
          ...field,
          minH: '84px',
          py: '10px',
        },
      },
    },
    FormLabel: { baseStyle: { fontWeight: 600, mb: '6px', fontSize: '0.95rem' } },
    FormControl: { baseStyle: { mb: 3.5 } },
    Switch: {
      baseStyle: {
        track: { _checked: { bg: '#008A45' } },
      },
    },
    Heading: { baseStyle: { letterSpacing: '-0.01em', color: 'brand.ink' } },
  },
});

export default theme;
