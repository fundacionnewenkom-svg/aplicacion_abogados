'use client';

import { useState } from 'react';
import { theme, gradients } from '@/styles/theme';

// V2 wizards (nuevos agentes con documentos + cálculo completo)
import { FiniquitoAgenteV2 }   from '@/components/v2/FiniquitoAgenteV2';
import { LiquidacionAgenteV2 } from '@/components/v2/LiquidacionAgenteV2';

// V1 — planillas (sin cambios)
import { PlanillasWizard }   from '@/components/planillas/PlanillasWizard';
import { PlanillasResult }   from '@/components/planillas/PlanillasResult';
import { useCalculator }     from '@/context/CalculatorContext';
import type { PlanillasResult as TPla } from '@/types/calculator';

// ─── Opciones del selector principal ─────────────────────────────────────────

type AppView = 'finiquito' | 'liquidacion' | 'planillas' | null;

const OPTIONS: {
  view: AppView;
  emoji: string;
  title: string;
  desc: string;
  gradient: string;
  badge?: string;
}[] = [
  {
    view: 'finiquito',
    emoji: '💼',
    title: 'Calcular Finiquito',
    desc: 'Suba sus documentos y calculamos todo: feriado, indemnización, recargo, nulidad.',
    gradient: gradients.finiquito,
    badge: 'V2 IA',
  },
  {
    view: 'liquidacion',
    emoji: '🧾',
    title: 'Verificar Liquidación',
    desc: 'Suba su liquidación y comprobante — detectamos errores al instante.',
    gradient: gradients.liquidacion,
    badge: 'V2 IA',
  },
  {
    view: 'planillas',
    emoji: '🔍',
    title: 'Revisar Cotizaciones',
    desc: 'Detecta si te cotizaron mal en AFP, salud o si hay nulidad del despido.',
    gradient: gradients.planillas,
  },
];

// ─── Página principal ─────────────────────────────────────────────────────────

export default function HomePage() {
  const [view, setView]     = useState<AppView>(null);
  const [hovered, setHovered] = useState<AppView>(null);

  // Planillas sigue usando contexto V1
  const { state, restart } = useCalculator();
  const { type, result }   = state;

  const handleRestart = () => {
    setView(null);
    restart();
  };

  // ── Planillas resultado (V1) ───────────────────────────────────────────────
  if (view === 'planillas' && type === 'planillas' && result !== null) {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          <PlanillasResult
            result={result as TPla}
            afpNombre={(state.data as any).plaAfp ?? ''}
            prevision={(state.data as any).plaPrev ?? 'fonasa'}
            fueDespedido={(state.data as any).plaDesp}
            onRestart={handleRestart}
          />
        </div>
      </main>
    );
  }

  // ── Planillas wizard (V1) ──────────────────────────────────────────────────
  if (view === 'planillas') {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          <PlanillasWizard />
          <button
            onClick={() => setView(null)}
            style={{
              width: '100%', marginTop: theme.spacing.sm,
              padding: `${theme.spacing.sm} 0`,
              background: 'transparent', border: 'none',
              fontSize: theme.fontSize.sm, color: theme.colors.text.muted,
              cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
            }}
          >
            ← Cambiar tipo de cálculo
          </button>
        </div>
      </main>
    );
  }

  // ── Finiquito V2 ───────────────────────────────────────────────────────────
  if (view === 'finiquito') {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          <FiniquitoAgenteV2 onRestart={handleRestart} />
        </div>
      </main>
    );
  }

  // ── Liquidación V2 ─────────────────────────────────────────────────────────
  if (view === 'liquidacion') {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          <LiquidacionAgenteV2 onRestart={handleRestart} />
        </div>
      </main>
    );
  }

  // ── Selector inicial ───────────────────────────────────────────────────────
  return (
    <main style={mainStyle}>
      <div style={cardStyle}>

        {/* Encabezado */}
        <div style={{ textAlign: 'center', marginBottom: theme.spacing.xl }}>
          <div style={{ fontSize: '44px', marginBottom: theme.spacing.sm }}>⚖️</div>
          <h1 style={{
            fontSize:   theme.fontSize.xl,
            fontWeight: theme.fontWeight.extrabold,
            color:      theme.colors.text.primary,
            margin:     `0 0 ${theme.spacing.xs}`,
          }}>
            Calculadora Laboral
          </h1>
          <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.secondary, margin: 0 }}>
            Conoce tus derechos · Asesoría gratuita
          </p>
        </div>

        {/* Opciones */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
          {OPTIONS.map(opt => {
            const isHov = hovered === opt.view;
            return (
              <button
                key={opt.view}
                onClick={() => setView(opt.view)}
                onMouseEnter={() => setHovered(opt.view)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: theme.spacing.md,
                  width: '100%', padding: theme.spacing.lg,
                  background:   isHov ? opt.gradient : theme.colors.background.card,
                  border:       `2px solid ${isHov ? 'transparent' : theme.colors.neutral[100]}`,
                  borderRadius: theme.borderRadius.xl,
                  cursor: 'pointer', textAlign: 'left',
                  transition: theme.transitions.normal,
                  boxShadow:  isHov ? theme.shadows.md : theme.shadows.xs,
                  color:      isHov ? '#FFFFFF' : theme.colors.text.primary,
                  transform:  isHov ? 'translateY(-2px)' : 'none',
                  fontFamily: 'inherit',
                }}
              >
                {/* Icono */}
                <div style={{
                  width: '48px', height: '48px',
                  borderRadius: theme.borderRadius.full,
                  background: isHov ? 'rgba(255,255,255,0.2)' : theme.colors.neutral[100],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px', flexShrink: 0, transition: theme.transitions.fast,
                }}>
                  {opt.emoji}
                </div>

                {/* Texto */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs, marginBottom: theme.spacing['2xs'] }}>
                    <p style={{ fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold, margin: 0 }}>
                      {opt.title}
                    </p>
                    {opt.badge && (
                      <span style={{
                        fontSize: '10px', fontWeight: 700,
                        background: isHov ? 'rgba(255,255,255,0.25)' : theme.colors.primary,
                        color: isHov ? '#fff' : '#fff',
                        padding: '1px 6px', borderRadius: '99px',
                        letterSpacing: '0.5px',
                      }}>
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  <p style={{
                    fontSize: theme.fontSize.sm,
                    opacity: isHov ? 0.9 : undefined,
                    color: isHov ? 'inherit' : theme.colors.text.secondary,
                    margin: 0,
                  }}>
                    {opt.desc}
                  </p>
                </div>

                {/* Flecha */}
                <span style={{ fontSize: theme.fontSize.lg, opacity: isHov ? 1 : 0.4, flexShrink: 0, transition: theme.transitions.fast }}>
                  →
                </span>
              </button>
            );
          })}
        </div>

        {/* Pie de contacto */}
        <div style={{
          marginTop:  theme.spacing.xl,
          paddingTop: theme.spacing.lg,
          borderTop:  `1px solid ${theme.colors.neutral[100]}`,
          textAlign:  'center',
        }}>
          <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, margin: `0 0 ${theme.spacing.xs}` }}>
            ¿Prefieres asesoría personalizada?
          </p>
          <a href="tel:+56944044004" style={{
            fontSize: theme.fontSize.md, fontWeight: theme.fontWeight.bold,
            color: theme.colors.primary, textDecoration: 'none',
          }}>
            +56 9 4404 4004
          </a>
        </div>
      </div>
    </main>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const mainStyle: React.CSSProperties = {
  minHeight: '100dvh', display: 'flex',
  alignItems: 'flex-start', justifyContent: 'center',
  padding: `${theme.spacing.lg} ${theme.spacing.md} ${theme.spacing['3xl']}`,
  background: theme.colors.background.page,
};

const cardStyle: React.CSSProperties = {
  width: '100%', maxWidth: theme.maxWidth,
  background: theme.colors.background.card,
  borderRadius: theme.borderRadius['2xl'],
  padding: theme.spacing.xl,
  boxShadow: theme.shadows.lg,
};
