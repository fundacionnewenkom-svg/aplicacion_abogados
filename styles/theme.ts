// ─────────────────────────────────────────────
// Design tokens — fuente única de estilos
// Cambiar aquí actualiza toda la UI
// ─────────────────────────────────────────────

export const theme = {
  colors: {
    // Marca principal
    primary:      '#1E40AF',
    primaryLight: '#3B82F6',
    primaryDark:  '#1E3A8A',

    // Semánticos
    success:      '#16A34A',
    successLight: '#DCFCE7',
    successDark:  '#14532D',

    error:        '#DC2626',
    errorLight:   '#FEE2E2',
    errorDark:    '#7F1D1D',

    warning:      '#D97706',
    warningLight: '#FEF3C7',
    warningDark:  '#92400E',

    info:         '#0891B2',
    infoLight:    '#CFFAFE',
    infoDark:     '#164E63',

    // Grises neutros
    neutral: {
      50:  '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },

    // Texto
    text: {
      primary:   '#111827',
      secondary: '#6B7280',
      inverse:   '#FFFFFF',
      muted:     '#9CA3AF',
    },

    // Fondos
    background: {
      page:     '#F1F5F9',
      card:     '#FFFFFF',
      elevated: '#FFFFFF',
      overlay:  'rgba(0,0,0,0.4)',
    },

    // Por tipo de cálculo
    finiquito: { from: '#1E3A8A', to: '#3B82F6' },
    liquidacion: { from: '#14532D', to: '#22C55E' },
    planillas:  { from: '#4C1D95', to: '#8B5CF6' },
  },

  spacing: {
    '2xs': '2px',
    xs:    '4px',
    sm:    '8px',
    md:    '16px',
    lg:    '24px',
    xl:    '32px',
    '2xl': '48px',
    '3xl': '64px',
  },

  borderRadius: {
    sm:   '6px',
    md:   '10px',
    lg:   '14px',
    xl:   '20px',
    '2xl':'28px',
    full: '9999px',
  },

  fontSize: {
    '2xs': '10px',
    xs:    '12px',
    sm:    '13px',
    base:  '15px',
    md:    '17px',
    lg:    '20px',
    xl:    '24px',
    '2xl': '30px',
    '3xl': '38px',
    hero:  '44px',
  },

  fontWeight: {
    normal:    '400',
    medium:    '500',
    semibold:  '600',
    bold:      '700',
    extrabold: '800',
  },

  lineHeight: {
    tight:  '1.25',
    normal: '1.5',
    relaxed:'1.75',
  },

  shadows: {
    xs:       '0 1px 2px rgba(0,0,0,0.05)',
    sm:       '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
    md:       '0 4px 16px rgba(0,0,0,0.10)',
    lg:       '0 8px 30px rgba(0,0,0,0.14)',
    floating: '0 12px 40px rgba(0,0,0,0.20)',
    inner:    'inset 0 2px 4px rgba(0,0,0,0.06)',
  },

  transitions: {
    fast:   '150ms ease',
    normal: '250ms ease',
    slow:   '400ms cubic-bezier(0.4, 0, 0.2, 1)',
  },

  zIndex: {
    base:     1,
    dropdown: 50,
    sticky:   80,
    floating: 100,
    modal:    200,
    toast:    300,
  },

  // Ancho máximo del wizard en mobile
  maxWidth: '480px',
} as const;

export type Theme = typeof theme;

// Gradientes reutilizables
export const gradients = {
  finiquito:  `linear-gradient(135deg, ${theme.colors.finiquito.from}, ${theme.colors.finiquito.to})`,
  liquidacion:`linear-gradient(135deg, ${theme.colors.liquidacion.from}, ${theme.colors.liquidacion.to})`,
  planillas:  `linear-gradient(135deg, ${theme.colors.planillas.from}, ${theme.colors.planillas.to})`,
  contact:    `linear-gradient(135deg, #1E3A8A, #2563EB)`,
} as const;
