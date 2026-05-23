'use client';

import { theme, gradients } from '@/styles/theme';
import { formatCLP } from '@/utils/formatters';
import { useCalculator } from '@/context/CalculatorContext';

export function FloatingSummary() {
  const { state } = useCalculator();

  // Solo visible durante el wizard, con total parcial calculado
  const shouldShow = state.runningTotal > 0 && state.result === null && state.type !== null;

  if (!shouldShow) return null;

  return (
    <div
      className="animate-slide-in"
      style={{
        position:     'fixed',
        bottom:       '24px',
        right:        '16px',
        left:         '16px',
        maxWidth:     '300px',
        marginLeft:   'auto',
        background:   gradients.finiquito,
        color:        theme.colors.text.inverse,
        borderRadius: theme.borderRadius.xl,
        padding:      `${theme.spacing.sm} ${theme.spacing.lg}`,
        boxShadow:    theme.shadows.floating,
        zIndex:       theme.zIndex.floating,
        display:      'flex',
        alignItems:   'center',
        justifyContent:'space-between',
        gap:          theme.spacing.md,
      }}
    >
      <div>
        <p style={{
          fontSize:      theme.fontSize.xs,
          opacity:       0.8,
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          margin:        '0 0 2px',
        }}>
          Estimación parcial
        </p>
        <p style={{
          fontSize:   theme.fontSize.xl,
          fontWeight: theme.fontWeight.bold,
          margin:     0,
        }}>
          {formatCLP(state.runningTotal)}
        </p>
      </div>

      <div style={{
        width:          '44px',
        height:         '44px',
        borderRadius:   theme.borderRadius.full,
        background:     'rgba(255,255,255,0.15)',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       '22px',
        flexShrink:     0,
      }}>
        💰
      </div>
    </div>
  );
}
