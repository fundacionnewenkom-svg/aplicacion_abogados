'use client';

import { useState } from 'react';
import { theme, gradients } from '@/styles/theme';

interface ContactFooterProps {
  onRestart: () => void;
}

export function ContactFooter({ onRestart }: ContactFooterProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ marginTop: theme.spacing.lg }}>
      {/* Tarjeta de contacto */}
      <div style={{
        background:   gradients.contact,
        borderRadius: theme.borderRadius['2xl'],
        padding:      theme.spacing.xl,
        textAlign:    'center',
        color:        theme.colors.text.inverse,
        marginBottom: theme.spacing.md,
        boxShadow:    theme.shadows.md,
      }}>
        <p style={{
          fontSize:    theme.fontSize.xs,
          opacity:     0.8,
          letterSpacing:'0.5px',
          margin:      `0 0 ${theme.spacing.xs}`,
        }}>
          ¿Tiene dudas? Asesoría personalizada gratuita
        </p>

        <a
          href="tel:+56944044004"
          style={{
            display:       'block',
            fontSize:      theme.fontSize['2xl'],
            fontWeight:    theme.fontWeight.bold,
            letterSpacing: '-0.5px',
            color:         theme.colors.text.inverse,
            textDecoration:'none',
            margin:        `0 0 ${theme.spacing['2xs']}`,
          }}
        >
          +56 9 4404 4004
        </a>

        <p style={{
          fontSize: theme.fontSize.sm,
          opacity:  0.7,
          margin:   0,
        }}>
          www.ayudalaboralgratis.com
        </p>
      </div>

      {/* Botón reiniciar */}
      <button
        onClick={onRestart}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width:        '100%',
          padding:      `${theme.spacing.md} ${theme.spacing.lg}`,
          background:   hovered ? theme.colors.neutral[100] : 'transparent',
          border:       `2px solid ${theme.colors.neutral[200]}`,
          borderRadius: theme.borderRadius.lg,
          fontSize:     theme.fontSize.base,
          fontWeight:   theme.fontWeight.medium,
          color:        theme.colors.text.secondary,
          cursor:       'pointer',
          transition:   theme.transitions.fast,
        }}
      >
        ← Hacer otro cálculo
      </button>
    </div>
  );
}
