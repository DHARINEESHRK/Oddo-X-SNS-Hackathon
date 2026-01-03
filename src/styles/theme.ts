/**
 * GlobeTrotter Theme Configuration
 * Cohesive design system for a premium travel app experience
 */

// Color Palette
export const colors = {
    // Primary - Ocean Blue (Trust, Adventure)
    primary: {
        50: '#EEF6FF',
        100: '#D9EBFF',
        200: '#BCE0FF',
        300: '#8ECFFF',
        400: '#58B4FF',
        500: '#3B82F6',  // Main
        600: '#2563EB',
        700: '#1D4ED8',
        800: '#1E40AF',
        900: '#1E3A8A',
    },

    // Secondary - Coral Sunset (Warmth, Excitement)
    secondary: {
        50: '#FFF5F3',
        100: '#FFE8E3',
        200: '#FFD5CC',
        300: '#FFB5A3',
        400: '#FF8A6B',
        500: '#F97316',  // Main
        600: '#EA580C',
        700: '#C2410C',
        800: '#9A3412',
        900: '#7C2D12',
    },

    // Accent - Emerald (Success, Nature, Growth)
    accent: {
        50: '#ECFDF5',
        100: '#D1FAE5',
        200: '#A7F3D0',
        300: '#6EE7B7',
        400: '#34D399',
        500: '#10B981',  // Main
        600: '#059669',
        700: '#047857',
        800: '#065F46',
        900: '#064E3B',
    },

    // Neutral - Slate Gray
    neutral: {
        50: '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
    },

    // Semantic colors
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Gradients
    gradients: {
        primary: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
        sunset: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
        ocean: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
        aurora: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
        nature: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        dark: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
        glass: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    }
};

// Typography Scale
export const typography = {
    fontFamily: {
        sans: '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        display: '"Outfit", "Inter", sans-serif',
        mono: '"JetBrains Mono", "Fira Code", monospace',
    },
    fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1.16' }],
        '6xl': ['3.75rem', { lineHeight: '1.1' }],
    },
    fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
        extrabold: 800,
    }
};

// Spacing & Sizing
export const spacing = {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
};

// Border Radius
export const borderRadius = {
    none: '0',
    sm: '0.25rem',   // 4px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    '2xl': '1.5rem', // 24px
    full: '9999px',
};

// Shadows
export const shadows = {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)',
    glow: {
        primary: '0 0 20px rgba(59, 130, 246, 0.5)',
        secondary: '0 0 20px rgba(249, 115, 22, 0.5)',
        accent: '0 0 20px rgba(16, 185, 129, 0.5)',
    },
    card: '0 4px 20px rgba(0, 0, 0, 0.08)',
    cardHover: '0 8px 30px rgba(0, 0, 0, 0.12)',
};

// Animations
export const animations = {
    transition: {
        fast: '150ms ease',
        normal: '200ms ease',
        slow: '300ms ease',
        spring: '400ms cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
    keyframes: {
        fadeIn: {
            from: { opacity: 0 },
            to: { opacity: 1 },
        },
        slideUp: {
            from: { opacity: 0, transform: 'translateY(20px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
        },
        slideDown: {
            from: { opacity: 0, transform: 'translateY(-20px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
        },
        scaleIn: {
            from: { opacity: 0, transform: 'scale(0.95)' },
            to: { opacity: 1, transform: 'scale(1)' },
        },
        shimmer: {
            from: { backgroundPosition: '-200% 0' },
            to: { backgroundPosition: '200% 0' },
        },
        pulse: {
            '0%, 100%': { opacity: 1 },
            '50%': { opacity: 0.5 },
        },
        bounce: {
            '0%, 100%': { transform: 'translateY(-5%)' },
            '50%': { transform: 'translateY(0)' },
        },
    },
};

// Breakpoints
export const breakpoints = {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
};

// Z-Index Scale
export const zIndex = {
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    modal: 1200,
    popover: 1300,
    tooltip: 1400,
    toast: 1500,
};

// Component-specific styles
export const components = {
    button: {
        base: `
            inline-flex items-center justify-center gap-2 
            font-medium transition-all duration-200 
            focus:outline-none focus:ring-2 focus:ring-offset-2
            disabled:opacity-50 disabled:cursor-not-allowed
        `,
        sizes: {
            sm: 'px-3 py-1.5 text-sm rounded-lg',
            md: 'px-4 py-2 text-base rounded-xl',
            lg: 'px-6 py-3 text-lg rounded-xl',
        },
        variants: {
            primary: `
                bg-gradient-to-r from-blue-500 to-blue-600 text-white
                hover:from-blue-600 hover:to-blue-700 
                focus:ring-blue-500 shadow-md hover:shadow-lg
            `,
            secondary: `
                bg-white text-gray-900 border border-gray-200
                hover:bg-gray-50 hover:border-gray-300
                focus:ring-gray-500
            `,
            accent: `
                bg-gradient-to-r from-orange-500 to-orange-600 text-white
                hover:from-orange-600 hover:to-orange-700
                focus:ring-orange-500 shadow-md hover:shadow-lg
            `,
            ghost: `
                bg-transparent text-gray-600 
                hover:bg-gray-100 hover:text-gray-900
                focus:ring-gray-500
            `,
        },
    },
    card: {
        base: `
            bg-white rounded-2xl border border-gray-100
            shadow-card transition-all duration-300
            hover:shadow-cardHover hover:border-gray-200
        `,
        glass: `
            bg-white/80 backdrop-blur-xl rounded-2xl 
            border border-white/20 shadow-xl
        `,
    },
    input: {
        base: `
            w-full px-4 py-2.5 rounded-xl border border-gray-200
            bg-white text-gray-900 placeholder-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-all duration-200
        `,
    },
};

// Export combined theme
export const theme = {
    colors,
    typography,
    spacing,
    borderRadius,
    shadows,
    animations,
    breakpoints,
    zIndex,
    components,
};

export default theme;
