/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Apple iOS Primary Blue (#007AFF) & harmonic shades for depth & contrast
        ios: {
          blue: {
            50:  '#F0F7FF',   // Ultra soft ice tint for card backgrounds
            100: '#E1EFFF',   // Soft pill & active chip background
            200: '#BAE0FF',   // Subtle borders
            300: '#7CC4FA',   // Secondary accents
            400: '#38A7F6',   // Bright blue highlights
            500: '#007AFF',   // Canonical Apple System Blue (Buttons, CTAs)
            600: '#0062CC',   // Pressed & deep hover state
            700: '#004EA3',   // High-contrast text on soft backgrounds
            800: '#003B7B',   // Deep headers
            900: '#002554',   // Midnight blue contrast
          },
          // iOS Light Mode System Grays
          bg: '#F2F2F7',          // Apple System Grouped Background (Light)
          surface: '#FFFFFF',     // Pure White card surface
          secondaryBg: '#E5E5EA', // Secondary system fill
          tertiaryBg: '#F2F2F7',
          // Label hierarchy
          label: '#000000',       // Primary Black
          secondary: '#3C3C43',   // Secondary Dark Gray
          tertiary: '#8E8E93',    // Tertiary System Gray
          quaternary: '#C7C7CC',  // Border line gray
          // Semantic statuses
          green: '#34C759',
          red: '#FF3B30',
          orange: '#FF9500',
          purple: '#AF52DE',
          yellow: '#FFCC00',
        }
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Helvetica Neue"',
          'system-ui',
          'sans-serif'
        ],
      },
      borderRadius: {
        'ios': '14px',
        'ios-lg': '20px',
        'ios-xl': '28px',
      },
      boxShadow: {
        'ios-card': '0 2px 10px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'ios-elevated': '0 12px 32px rgba(0, 122, 255, 0.12), 0 2px 8px rgba(0, 0, 0, 0.04)',
        'ios-btn': '0 4px 14px rgba(0, 122, 255, 0.28)',
      }
    },
  },
  plugins: [
    function({ addUtilities }) {
      addUtilities({
        '.scrollbar-hide': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': { display: 'none' }
        },
        '.safe-area-pb': {
          'padding-bottom': 'env(safe-area-inset-bottom, 12px)'
        },
      });
    }
  ],
}
