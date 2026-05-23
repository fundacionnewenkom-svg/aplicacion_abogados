'use client';

import { theme } from '@/styles/theme';
import type { ResultadoLiquidacionV2 as TResult } from '@/types/v2';

const clp = (n: number) => `$${Math.round(n).toLocaleString('es-CL')}`;

interface Props {
  result: TResult;
  onRestart: () => void;
}

export function ResultadoLiquidacionV2({ result: r, onRestart }: Props) {
  const falta  = r.diferencia > 1_000;
  const sobra  = r.diferencia < -1_000;
  const ok     = !falta && !sobra;

  const heroGradient = falta
    ? 'linear-gradient(135deg,#DC2626,#B91C1C)'   // rojo — le deben
    : ok
      ? 'linear-gradient(135deg,#16A34A,#15803D)' // verde — correcto
      : 'linear-gradient(135deg,#D97706,#B45309)'; // naranja — pagaron de más

  const heroTitle = falta
    ? 'Le faltan'
    : ok
      ? '¡Liquidación correcta!'
      : 'Recibió de más';

  const heroMonto = falta
    ? clp(r.diferencia)
    : ok
      ? clp(r.liquidoCalculado)
      : clp(Math.abs(r.diferencia));

  const heroSub = falta
    ? 'El empleador debe pagarle la diferencia'
    : ok
      ? 'El monto recibido coincide con el cálculo'
      : 'Verifique si hay conceptos adicionales no ingresados';

  return (
    <div className="animate-scale-in" style={{ fontSize: theme.fontSize.sm }}>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <div style={{
        background: heroGradient, borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl, textAlign: 'center',
        marginBottom: theme.spacing.md, color: '#fff',
      }}>
        {falta && (
          <p style={{ fontSize: theme.fontSize.xs, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.85, margin: `0 0 ${theme.spacing.xs}` }}>
            ERROR DETECTADO EN SU LIQUIDACIÓN
          </p>
        )}
        <p style={{ fontSize: '32px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}`, lineHeight: 1.1 }}>
          {heroTitle}
        </p>
        {falta && (
          <p style={{ fontSize: '36px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}`, lineHeight: 1 }}>
            {heroMonto}
          </p>
        )}
        <p style={{ fontSize: theme.fontSize.xs, opacity: 0.85, margin: 0 }}>{heroSub}</p>
      </div>

      {/* ── Comparativo ──────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        <InfoBox label="Debería recibir" value={clp(r.liquidoCalculado)}
          color={theme.colors.primary} />
        <InfoBox label="Recibió efectivamente" value={clp(r.liquidoRecibido)}
          color={falta ? theme.colors.error : theme.colors.text.primary} />
      </div>

      {/* ── Haberes ──────────────────────────────────────────────────────────── */}
      <Section title="HABERES">
        <Row label="Sueldo base" value={clp(r.sueldoBase)} color="pos" />
        {r.gratificacion > 0 && (
          <Row label="Gratificación mensual 25%" value={clp(r.gratificacion)} color="pos"
            sub="Con tope legal $202.467/mes" />
        )}
        {r.bonos > 0 && <Row label="Bonos fijos" value={clp(r.bonos)} color="pos" />}
        {r.pagoHorasExtra > 0 && <Row label="Horas extra" value={clp(r.pagoHorasExtra)} color="pos" />}
        {r.pagoDiasFestivos > 0 && <Row label="Días festivos trabajados" value={clp(r.pagoDiasFestivos)} color="pos" />}
        {r.pagoDomingos > 0 && <Row label="Domingos no contractuales" value={clp(r.pagoDomingos)} color="pos" />}
        <Divider />
        <Row label="Imponible total" value={clp(r.imponibleTotal)} bold />
        {r.movilizacion > 0 && <Row label="Movilización (no imponible)" value={clp(r.movilizacion)} color="pos" />}
        {r.colacion > 0 && <Row label="Colación (no imponible)" value={clp(r.colacion)} color="pos" />}
        {r.otrosNoImponibles > 0 && <Row label="Otros no imponibles" value={clp(r.otrosNoImponibles)} color="pos" />}
        <Divider />
        <Row label="Total haberes" value={clp(r.totalHaberes)} bold />
      </Section>

      {/* ── Descuentos correctos ──────────────────────────────────────────────── */}
      <Section title="DESCUENTOS QUE CORRESPONDEN">
        <Row label="Descuento AFP" value={`−${clp(r.afpCorrecto)}`} color="neg" />
        <Row label={r.saludCorrecto === Math.round(r.imponibleTotal * 0.07) ? 'Fonasa (7%)' : 'Isapre'}
          value={`−${clp(r.saludCorrecto)}`} color="neg" />
        {r.afcCorrecto > 0 && (
          <Row label="AFC trabajador (0.6%)" value={`−${clp(r.afcCorrecto)}`} color="neg" />
        )}
        {r.impuestoRenta > 0 && (
          <Row label="Impuesto a la renta (2a categoría)" value={`−${clp(r.impuestoRenta)}`} color="neg" />
        )}
        <Divider />
        <Row label="Total descuentos" value={`−${clp(r.totalDescuentosCorrecto)}`} bold />
        <Row label="LÍQUIDO QUE CORRESPONDE" value={clp(r.liquidoCalculado)} bold />
      </Section>

      {/* ── Errores ──────────────────────────────────────────────────────────── */}
      {r.errores.length > 0 && (
        <div style={{ marginBottom: theme.spacing.md }}>
          {r.errores.map((e, i) => (
            <Alert key={i} type="error" msg={e} />
          ))}
        </div>
      )}

      {/* ── Observaciones ────────────────────────────────────────────────────── */}
      {r.observaciones.length > 0 && (
        <div style={{ marginBottom: theme.spacing.md }}>
          {r.observaciones.map((o, i) => (
            <Alert key={i} type="info" msg={o} />
          ))}
        </div>
      )}

      {falta && (
        <div style={{ marginBottom: theme.spacing.md }}>
          <Alert type="info" msg="Solicite al empleador una reliquidación por escrito. Conserve todas sus liquidaciones y comprobantes de transferencia." />
          <Alert type="info" msg="Si el empleador se niega, puede acudir a la Inspección del Trabajo (gratuito) o demandar ante el Juzgado de Letras del Trabajo." />
        </div>
      )}

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg,#1E3A8A,#1E40AF)',
        borderRadius: theme.borderRadius.xl, padding: theme.spacing.lg,
        textAlign: 'center', marginBottom: theme.spacing.md, color: '#fff',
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: theme.colors.background.card,
      border: `1px solid ${theme.colors.neutral[100]}`,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md, marginBottom: theme.spacing.sm,
    }}>
      <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: theme.colors.text.muted, margin: `0 0 ${theme.spacing.sm}` }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function Row({ label, value, sub, bold, color }: {
  label: string; value: string; sub?: string; bold?: boolean; color?: 'pos' | 'neg';
}) {
  const valColor = color === 'pos' ? theme.colors.primary : color === 'neg' ? theme.colors.error : theme.colors.text.primary;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: `${theme.spacing.xs} 0`, borderBottom: `1px solid ${theme.colors.neutral[50]}` }}>
      <div>
        <span style={{ color: theme.colors.text.secondary, fontWeight: bold ? 700 : 400 }}>{label}</span>
        {sub && <p style={{ fontSize: '11px', color: theme.colors.text.muted, margin: '1px 0 0' }}>{sub}</p>}
      </div>
      <span style={{ fontWeight: bold ? 900 : 600, color: valColor, whiteSpace: 'nowrap', marginLeft: 8 }}>{value}</span>
    </div>
  );
}

function InfoBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: theme.colors.neutral[50], borderRadius: theme.borderRadius.lg, padding: theme.spacing.md, textAlign: 'center' }}>
      <p style={{ fontSize: '11px', color: theme.colors.text.muted, margin: `0 0 ${theme.spacing.xs}` }}>{label}</p>
      <p style={{ fontSize: theme.fontSize.lg, fontWeight: 900, color, margin: 0 }}>{value}</p>
    </div>
  );
}

function Divider() {
  return <div style={{ borderTop: `1px solid ${theme.colors.neutral[100]}`, margin: `${theme.spacing.xs} 0` }} />;
}

function Alert({ type, msg }: { type: 'error' | 'info'; msg: string }) {
  const isErr = type === 'error';
  return (
    <div style={{
      display: 'flex', gap: theme.spacing.sm, alignItems: 'flex-start',
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      background: isErr ? theme.colors.errorLight : theme.colors.infoLight,
      borderRadius: theme.borderRadius.lg, marginBottom: theme.spacing.xs,
      fontSize: theme.fontSize.sm, color: isErr ? theme.colors.error : theme.colors.infoDark,
    }}>
      <span>{isErr ? '🚨' : '💡'}</span>
      <span>{msg}</span>
    </div>
  );
}
