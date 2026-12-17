window.tailwind = window.tailwind || {};
window.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif']
      },
      colors: {
        ink: {
          DEFAULT: '#111111',
          muted: '#6B6B6B',
          subtle: '#9A9A9A'
        },
        surface: {
          light: '#FAFAFA',
          card: '#FFFFFF',
          dark: '#0A0A0A',
          darkCard: '#121212'
        },
        line: {
          light: '#E6E6E6',
          dark: '#222222'
        }
      }
    }
  }
};
