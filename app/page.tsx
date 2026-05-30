'use client';

import { useState } from 'react';
import { theme, gradients } from '@/styles/theme';

import { FiniquitoAgenteV2 }   from '@/components/v2/FiniquitoAgenteV2';
import { LiquidacionAgenteV2 } from '@/components/v2/LiquidacionAgenteV2';
import { PlanillasWizard }   from '@/components/planillas/PlanillasWizard';
import { PlanillasResult }   from '@/components/planillas/PlanillasResult';
import { useCalculator }     from '@/context/CalculatorContext';
import type { PlanillasResult as TPla } from '@/types/calculator';

// ─── Constante interna — código de administración ─────────────────────────────
const ADMIN_CODE = 'NEWEN2025';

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
  const [view, setView]       = useState<AppView>(null);
  const [hovered, setHovered] = useState<AppView>(null);

  // Admin mode
  const [isAdminMode, setIsAdminMode]       = useState(false);
  const [showAdminInput, setShowAdminInput] = useState(false);
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [adminError, setAdminError]         = useState('');

  const { state, restart } = useCalculator();
  const { type, result }   = state;

  const handleRestart = () => { setView(null); restart(); };

  const handleAdminSubmit = () => {
    if (adminCodeInput === ADMIN_CODE) {
      setIsAdminMode(true);
      setShowAdminInput(false);
      setAdminCodeInput('');
      setAdminError('');
    } else {
      setAdminError('Código incorrecto');
    }
  };

  // ── Planillas resultado ────────────────────────────────────────────────────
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

  // ── Planillas wizard ───────────────────────────────────────────────────────
  if (view === 'planillas') {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          <PlanillasWizard />
          <button onClick={() => setView(null)} style={backLinkStyle}>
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
          <FiniquitoAgenteV2 onRestart={handleRestart} isAdmin={isAdminMode} />
        </div>
      </main>
    );
  }

  // ── Liquidación V2 ─────────────────────────────────────────────────────────
  if (view === 'liquidacion') {
    return (
      <main style={mainStyle}>
        <div style={cardStyle}>
          <LiquidacionAgenteV2 onRestart={handleRestart} isAdmin={isAdminMode} />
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
          <div style={{
            width: 64, height: 64, margin: '0 auto',
            marginBottom: theme.spacing.md,
            borderRadius: theme.borderRadius.xl,
            background: 'linear-gradient(135deg,#1E3A8A,#2563EB)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '32px',
            boxShadow: '0 8px 24px rgba(30,64,175,0.25)',
          }}>⚖️</div>
          <h1 style={{
            fontSize:   theme.fontSize.xl,
            fontWeight: theme.fontWeight.extrabold,
            color:      theme.colors.text.primary,
            margin:     `0 0 ${theme.spacing.xs}`,
          }}>
            Calculadora Laboral
          </h1>
          <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.secondary, margin: `0 0 ${theme.spacing.md}` }}>
            Conoce tus derechos en minutos
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: theme.spacing.sm, flexWrap: 'wrap' }}>
            {['✓ Gratuito', '✓ Sin registro', '✓ Confidencial'].map(badge => (
              <span key={badge} style={{
                fontSize: theme.fontSize.xs,
                color: theme.colors.success,
                background: theme.colors.successLight,
                padding: '3px 10px',
                borderRadius: theme.borderRadius.full,
                fontWeight: theme.fontWeight.medium,
              }}>{badge}</span>
            ))}
          </div>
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
                <div style={{
                  width: '48px', height: '48px',
                  borderRadius: theme.borderRadius.full,
                  background: isHov ? 'rgba(255,255,255,0.2)' : theme.colors.neutral[100],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px', flexShrink: 0, transition: theme.transitions.fast,
                }}>
                  {opt.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs, marginBottom: theme.spacing['2xs'] }}>
                    <p style={{ fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold, margin: 0 }}>
                      {opt.title}
                    </p>
                    {opt.badge && (
                      <span style={{
                        fontSize: '10px', fontWeight: 700,
                        background: isHov ? 'rgba(255,255,255,0.25)' : theme.colors.primary,
                        color: '#fff',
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
                <span style={{ fontSize: theme.fontSize.lg, opacity: isHov ? 1 : 0.4, flexShrink: 0, transition: theme.transitions.fast }}>
                  →
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Modo Admin ──────────────────────────────────────────────────────── */}
        <div style={{
          marginTop:  theme.spacing.lg,
          paddingTop: theme.spacing.md,
          borderTop:  `1px solid ${theme.colors.neutral[100]}`,
        }}>
          {isAdminMode ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.sm }}>
              <span style={{ fontSize: theme.fontSize.xs, color: theme.colors.success, fontWeight: 700 }}>
                ✓ Modo administrador activo — verá el desglose completo en los resultados
              </span>
              <button
                onClick={() => setIsAdminMode(false)}
                style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Cerrar sesión
              </button>
            </div>
          ) : showAdminInput ? (
            <div>
              <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.secondary, margin: `0 0 ${theme.spacing.xs}` }}>
                Ingrese el código de administración:
              </p>
              <div style={{ display: 'flex', gap: theme.spacing.xs }}>
                <input
                  type="password"
                  value={adminCodeInput}
                  onChange={e => { setAdminCodeInput(e.target.value); setAdminError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleAdminSubmit()}
                  placeholder="Código"
                  style={{
                    flex: 1,
                    padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
                    border: `1.5px solid ${adminError ? theme.colors.error : theme.colors.neutral[200]}`,
                    borderRadius: theme.borderRadius.lg,
                    fontSize: theme.fontSize.sm,
                    fontFamily: 'inherit',
                    outline: 'none',
                  }}
                />
                <button
                  onClick={handleAdminSubmit}
                  style={{
                    padding: `${theme.spacing.xs} ${theme.spacing.md}`,
                    background: theme.colors.primary,
                    color: '#fff',
                    border: 'none',
                    borderRadius: theme.borderRadius.lg,
                    fontSize: theme.fontSize.sm,
                    fontWeight: theme.fontWeight.bold,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Ingresar
                </button>
                <button
                  onClick={() => { setShowAdminInput(false); setAdminCodeInput(''); setAdminError(''); }}
                  style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Cancelar
                </button>
              </div>
              {adminError && <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.error, margin: `${theme.spacing.xs} 0 0` }}>{adminError}</p>}
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <button
                onClick={() => setShowAdminInput(true)}
                style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                ¿Eres administrador?
              </button>
            </div>
          )}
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

const backLinkStyle: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.sm,
  padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none',
  fontSize: theme.fontSize.sm, color: theme.colors.text.muted,
  cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
