'use client';

import { useState } from 'react';
import { theme, gradients } from '@/styles/theme';
import { useCalculator }    from '@/context/CalculatorContext';
import { FiniquitoResult }  from '@/components/finiquito/FiniquitoResult';
import { LiquidacionResult } from '@/components/liquidacion/LiquidacionResult';
import { PlanillasResult }  from '@/components/planillas/PlanillasResult';
import type { CalculationType } from '@/types/calculator';

// ─────────────────────────────────────────────
// Selector del tipo de cálculo
// ─────────────────────────────────────────────

interface CalculatorOption {
  type:    CalculationType;
  emoji:   string;
  title:   string;
  desc:    string;
  gradient:string;
}

const OPTIONS: CalculatorOption[] = [
  {
    type:     'finiquito',
    emoji:    '💼',
    title:    'Calcular Finiquito',
    desc:     'Estima lo que te deben al terminar un trabajo: feriados, indemnización, horas extra y más.',
    gradient: gradients.finiquito,
  },
  {
    type:     'liquidacion',
    emoji:    '🧾',
    title:    'Verificar Liquidación',
    desc:     'Comprueba si tu liquidación de sueldo tiene errores en descuentos o montos.',
    gradient: gradients.liquidacion,
  },
  {
    type:     'planillas',
    emoji:    '🔍',
    title:    'Revisar Cotizaciones',
    desc:     'Detecta si tu empleador pagó correctamente AFP, salud y si hay nulidad del despido.',
    gradient: gradients.planillas,
  },
];

// ─────────────────────────────────────────────
// Página principal del wizard
// ─────────────────────────────────────────────

export default function HomePage() {
  const { state, setType, restart } = useCalculator();
  const [hovered, setHovered]       = useState<CalculationType | null>(null);

  // Si ya hay resultado, mostrarlo
  if (state.result !== null && state.type !== null) {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          {state.type === 'finiquito' && (
            <FiniquitoResult
              result={state.result as any}
              recargo={(state.data as any).recargo}
              onRestart={restart}
            />
          )}
          {state.type === 'liquidacion' && (
            <LiquidacionResult
              result={state.result as any}
              afpNombre={(state.data as any).liqAfp ?? ''}
              prevision={(state.data as any).liqPrev ?? 'fonasa'}
              movilizacion={(state.data as any).liqMov}
              colacion={(state.data as any).liqCol}
              onRestart={restart}
            />
          )}
          {state.type === 'planillas' && (
            <PlanillasResult
              result={state.result as any}
              afpNombre={(state.data as any).plaAfp ?? ''}
              prevision={(state.data as any).plaPrev ?? 'fonasa'}
              fueDespedido={(state.data as any).plaDesp}
              onRestart={restart}
            />
          )}
        </div>
      </main>
    );
  }

  // Pantalla de selección de tipo
  return (
    <main style={mainStyle}>
      <div style={cardStyle}>
        {/* Encabezado */}
        <div style={{ textAlign: 'center', marginBottom: theme.spacing.xl }}>
          <div style={{ fontSize: '40px', marginBottom: theme.spacing.sm }}>⚖️</div>
          <h1 style={{
            fontSize:     theme.fontSize.xl,
            fontWeight:   theme.fontWeight.extrabold,
            color:        theme.colors.text.primary,
            marginBottom: theme.spacing.xs,
            margin:       `0 0 ${theme.spacing.xs}`,
          }}>
            Calculadora Laboral
          </h1>
          <p style={{
            fontSize: theme.fontSize.sm,
            color:    theme.colors.text.secondary,
            margin:   0,
          }}>
            Conoce tus derechos · Asesoría gratuita
          </p>
        </div>

        {/* Opciones de cálculo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
          {OPTIONS.map(opt => (
            <button
              key={opt.type}
              onClick={() => setType(opt.type)}
              onMouseEnter={() => setHovered(opt.type)}
              onMouseLeave={() => setHovered(null)}
              style={{
                display:       'flex',
                alignItems:    'center',
                gap:           theme.spacing.md,
                width:         '100%',
                padding:       theme.spacing.lg,
                background:    hovered === opt.type ? opt.gradient : theme.colors.background.card,
                border:        `2px solid ${hovered === opt.type ? 'transparent' : theme.colors.neutral[100]}`,
                borderRadius:  theme.borderRadius.xl,
                cursor:        'pointer',
                textAlign:     'left',
                transition:    theme.transitions.normal,
                boxShadow:     hovered === opt.type ? theme.shadows.md : theme.shadows.xs,
                color:         hovered === opt.type ? '#FFFFFF' : theme.colors.text.primary,
              }}
            >
              <span style={{ fontSize: '28px', flexShrink: 0 }}>{opt.emoji}</span>
              <div>
                <p style={{
                  fontSize:   theme.fontSize.base,
                  fontWeight: theme.fontWeight.bold,
                  margin:     `0 0 ${theme.spacing['2xs']}`,
                }}>
                  {opt.title}
                </p>
                <p style={{
                  fontSize: theme.fontSize.sm,
                  opacity:  hovered === opt.type ? 0.9 : undefined,
                  color:    hovered === opt.type ? 'inherit' : theme.colors.text.secondary,
                  margin:   0,
                }}>
                  {opt.desc}
                </p>
              </div>
              <span style={{
                marginLeft: 'auto',
                fontSize:   theme.fontSize.lg,
                opacity:    0.6,
                flexShrink: 0,
              }}>
                →
              </span>
            </button>
          ))}
        </div>

        {/* Pie de contacto */}
        <div style={{
          marginTop:   theme.spacing.xl,
          textAlign:   'center',
          padding:     `${theme.spacing.md} 0 0`,
          borderTop:   `1px solid ${theme.colors.neutral[100]}`,
        }}>
          <p style={{
            fontSize: theme.fontSize.xs,
            color:    theme.colors.text.muted,
            margin:   `0 0 ${theme.spacing.xs}`,
          }}>
            ¿Prefieres asesoría personalizada?
          </p>
          <a
            href="tel:+56944044004"
            style={{
              fontSize:      theme.fontSize.md,
              fontWeight:    theme.fontWeight.bold,
              color:         theme.colors.primary,
              textDecoration:'none',
            }}
          >
            +56 9 4404 4004
          </a>
        </div>
      </div>
    </main>
  );
}

// ─────────────────────────────────────────────
// Estilos de layout base
// ─────────────────────────────────────────────

const mainStyle: React.CSSProperties = {
  minHeight:      '100dvh',
  display:        'flex',
  alignItems:     'flex-start',
  justifyContent: 'center',
  padding:        `${theme.spacing.lg} ${theme.spacing.md} ${theme.spacing['3xl']}`,
  background:     theme.colors.background.page,
};

const cardStyle: React.CSSProperties = {
  width:        '100%',
  maxWidth:     theme.maxWidth,
  background:   theme.colors.background.card,
  borderRadius: theme.borderRadius['2xl'],
  padding:      theme.spacing.xl,
  boxShadow:    theme.shadows.lg,
};
