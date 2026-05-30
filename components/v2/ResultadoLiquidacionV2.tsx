'use client';

import { theme } from '@/styles/theme';
import type { ResultadoLiquidacionV2 as TResult } from '@/types/v2';

const clp = (n: number) => `$${Math.round(n).toLocaleString('es-CL')}`;

interface Props {
  result: TResult;
  onRestart: () => void;
  isAdmin?: boolean;
}

export function ResultadoLiquidacionV2({ result: r, onRestart, isAdmin = false }: Props) {
  const falta = r.diferencia > 1_000;
  const sobra = r.diferencia < -1_000;
  const ok    = !falta && !sobra;

  const heroGradient = falta
    ? 'linear-gradient(135deg,#DC2626,#B91C1C)'
    : ok
      ? 'linear-gradient(135deg,#16A34A,#15803D)'
      : 'linear-gradient(135deg,#D97706,#B45309)';

  return (
    <div className="animate-scale-in" style={{ fontSize: theme.fontSize.sm }}>

      {/* ── Hero ──────────────────────────────────────────────────────────────── */}
      <div style={{
        background: heroGradient, borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl, textAlign: 'center',
        marginBottom: theme.spacing.md, color: '#fff',
      }}>
        {falta && (
          <>
            <p style={{ fontSize: theme.fontSize.xs, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.85, margin: `0 0 ${theme.spacing.xs}` }}>
              ERROR DETECTADO EN SU LIQUIDACIÓN
            </p>
            <p style={{ fontSize: theme.fontSize.sm, opacity: 0.9, margin: `0 0 ${theme.spacing.xs}` }}>
              A su liquidación le falta
            </p>
            <p style={{ fontSize: '42px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}`, lineHeight: 1 }}>
              {clp(r.diferencia)}
            </p>
            <p style={{ fontSize: theme.fontSize.xs, opacity: 0.8, margin: 0 }}>
              El empleador debe pagarle esta diferencia
            </p>
          </>
        )}
        {ok && (
          <>
            <p style={{ fontSize: '28px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}` }}>
              ¡Liquidación correcta!
            </p>
            <p style={{ fontSize: theme.fontSize.xs, opacity: 0.85, margin: 0 }}>
              El monto recibido coincide con el cálculo
            </p>
          </>
        )}
        {sobra && (
          <>
            <p style={{ fontSize: '24px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}` }}>
              Recibió {clp(Math.abs(r.diferencia))} de más
            </p>
            <p style={{ fontSize: theme.fontSize.xs, opacity: 0.85, margin: 0 }}>
              Verifique si hay conceptos adicionales no ingresados
            </p>
          </>
        )}
      </div>

      {/* ── Alertas de evasión visibles al cliente ────────────────────────────── */}
      {r.errores.filter(e => e.startsWith('⚠️')).map((e, i) => (
        <Alert key={i} type="warning" msg={e} />
      ))}

      {/* ── Recomendaciones si hay diferencia ────────────────────────────────── */}
      {falta && (
        <>
          <Alert type="info" msg="Solicite al empleador una reliquidación por escrito. Conserve todas sus liquidaciones y comprobantes de transferencia." />
          <Alert type="info" msg="Si el empleador se niega, puede acudir a la Inspección del Trabajo (gratuito) o demandar ante el Juzgado de Letras del Trabajo." />
        </>
      )}

      {/* ── Desglose interno — solo admin ────────────────────────────────────── */}
      {isAdmin && (
        <div style={{
          background: '#F8FAFC',
          border: '1px solid #CBD5E1',
          borderRadius: theme.borderRadius.xl,
          padding: theme.spacing.md,
          marginBottom: theme.spacing.md,
        }}>
          <p style={{ fontSize: theme.fontSize.xs, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', margin: `0 0 ${theme.spacing.sm}` }}>
            Desglose interno (Admin)
          </p>

          <AdminSection title="Haberes imponibles">
            <AdminRow label="Sueldo base" value={clp(r.sueldoBase)} />
            {r.gratificacion > 0 && <AdminRow label="Gratificación" value={clp(r.gratificacion)} />}
            {r.bonos > 0 && <AdminRow label="Bonos" value={clp(r.bonos)} />}
            {r.pagoHorasExtra > 0 && <AdminRow label="Horas extra" value={clp(r.pagoHorasExtra)} />}
            {r.pagoDiasFestivos > 0 && <AdminRow label="Días festivos" value={clp(r.pagoDiasFestivos)} />}
            {r.pagoDomingos > 0 && <AdminRow label="Domingos" value={clp(r.pagoDomingos)} />}
            <AdminRow label="Total imponible" value={clp(r.imponibleTotal)} bold />
          </AdminSection>

          <AdminSection title="Haberes no imponibles">
            {r.asignacionFamiliar > 0 && <AdminRow label="Asignación familiar" value={clp(r.asignacionFamiliar)} />}
            {r.movilizacion > 0 && <AdminRow label="Movilización" value={clp(r.movilizacion)} />}
            {r.colacion > 0 && <AdminRow label="Colación" value={clp(r.colacion)} />}
            {r.otrosNoImponibles > 0 && <AdminRow label="Otros no imponibles" value={clp(r.otrosNoImponibles)} />}
            <AdminRow label="Total haberes" value={clp(r.totalHaberes)} bold />
          </AdminSection>

          <AdminSection title="Descuentos">
            <AdminRow label="AFP" value={`−${clp(r.afpCorrecto)}`} />
            <AdminRow label="Salud" value={`−${clp(r.saludCorrecto)}`} />
            {r.afcCorrecto > 0 && <AdminRow label="AFC" value={`−${clp(r.afcCorrecto)}`} />}
            {r.impuestoRenta > 0 && <AdminRow label="Impuesto renta" value={`−${clp(r.impuestoRenta)}`} />}
            {r.anticipo > 0 && <AdminRow label="Anticipo" value={`−${clp(r.anticipo)}`} />}
            {r.otrosDescuentos > 0 && <AdminRow label="Otros descuentos" value={`−${clp(r.otrosDescuentos)}`} />}
            <AdminRow label="Total descuentos" value={`−${clp(r.totalDescuentosCorrecto)}`} bold />
          </AdminSection>

          <div style={{ borderTop: '2px solid #334155', paddingTop: theme.spacing.sm }}>
            <AdminRow label="Líquido calculado" value={clp(r.liquidoCalculado)} bold />
            <AdminRow label="Líquido recibido" value={clp(r.liquidoRecibido)} />
            <AdminRow
              label={r.diferencia >= 0 ? 'Diferencia a favor trabajador' : 'Diferencia a favor empleador'}
              value={clp(Math.abs(r.diferencia))}
              bold
            />
          </div>

          {r.alertasInternas.length > 0 && (
            <div style={{ marginTop: theme.spacing.sm }}>
              {r.alertasInternas.map((a, i) => (
                <Alert key={i} type="warning" msg={a} />
              ))}
            </div>
          )}
          {r.observaciones.length > 0 && (
            <div style={{ marginTop: theme.spacing.xs }}>
              {r.observaciones.map((o, i) => (
                <Alert key={i} type="info" msg={o} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Observaciones cliente ─────────────────────────────────────────────── */}
      {!isAdmin && r.observaciones.filter(o => o.startsWith('La liquidación cuadra')).map((o, i) => (
        <Alert key={i} type="info" msg={o} />
      ))}

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg,#1E3A8A,#1E40AF)',
        borderRadius: theme.borderRadius.xl, padding: theme.spacing.lg,
        textAlign: 'center', marginTop: theme.spacing.md,
        marginBottom: theme.spacing.md, color: '#fff',
      }}>
        <p style={{ fontSize: theme.fontSize.xs, opacity: 0.85, margin: `0 0 ${theme.spacing.xs}` }}>
          ¿Tiene dudas? Asesoría personalizada gratuita
        </p>
        <a href="tel:+56944044004" style={{ fontSize: theme.fontSize.xl, fontWeight: 900, color: '#fff', textDecoration: 'none' }}>
          +56 9 4404 4004
        </a>
        <p style={{ fontSize: theme.fontSize.xs, opacity: 0.7, margin: `${theme.spacing.xs} 0 0` }}>
          www.ayudalaboralgratis.com
        </p>
      </div>

      <button onClick={onRestart} style={{
        width: '100%', padding: theme.spacing.md,
        background: theme.colors.background.card,
        border: `1px solid ${theme.colors.neutral[200]}`,
        borderRadius: theme.borderRadius.xl,
        fontSize: theme.fontSize.sm, color: theme.colors.text.secondary,
        cursor: 'pointer', fontFamily: 'inherit',
      }}>
        ← Hacer otro cálculo
      </button>
    </div>
  );
}

// ─── Sub-componentes ─────────────────────────────────────────────────────────

function AdminSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: theme.spacing.sm }}>
      <p style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', margin: `${theme.spacing.sm} 0 4px` }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function AdminRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', gap: 8 }}>
      <span style={{ fontSize: theme.fontSize.xs, color: '#475569' }}>{label}</span>
      <span style={{ fontSize: theme.fontSize.xs, fontWeight: bold ? 700 : 500, color: '#0F172A', whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}

function Alert({ type, msg }: { type: 'error' | 'info' | 'warning'; msg: string }) {
  const styles = {
    error:   { bg: theme.colors.errorLight,  color: theme.colors.error,    icon: '🚨', border: theme.colors.error },
    info:    { bg: theme.colors.infoLight,   color: theme.colors.infoDark, icon: '💡', border: theme.colors.info },
    warning: { bg: '#FEF9C3',               color: '#92400E',             icon: '⚠️', border: '#D97706' },
  }[type];

  return (
    <div style={{
      display: 'flex', gap: theme.spacing.sm, alignItems: 'flex-start',
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      background: styles.bg,
      borderLeft: `3px solid ${styles.border}`,
      borderRadius: theme.borderRadius.lg,
      marginBottom: theme.spacing.xs,
      fontSize: theme.fontSize.sm,
      color: styles.color,
    }}>
      <span>{styles.icon}</span>
      <span>{msg}</span>
    </div>
  );
}
