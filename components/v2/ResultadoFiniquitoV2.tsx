'use client';

import { theme } from '@/styles/theme';
import type { ResultadoFiniquitoV2 as TResult } from '@/types/v2';

const clp = (n: number) => `$${Math.round(n).toLocaleString('es-CL')}`;

interface Props {
  result: TResult;
  onRestart: () => void;
}

export function ResultadoFiniquitoV2({ result: r, onRestart }: Props) {
  const hayReclamar = r.totalReclamar > 0;

  return (
    <div className="animate-scale-in" style={{ fontSize: theme.fontSize.sm }}>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <div style={{
        background: hayReclamar
          ? 'linear-gradient(135deg,#1E40AF,#1D4ED8)'
          : 'linear-gradient(135deg,#16A34A,#15803D)',
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        textAlign: 'center',
        marginBottom: theme.spacing.md,
        color: '#fff',
      }}>
        <p style={{ fontSize: theme.fontSize.xs, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.85, margin: `0 0 ${theme.spacing.xs}` }}>
          {hayReclamar ? 'PODRÍA RECUPERAR' : 'FINIQUITO CORRECTO'}
        </p>
        <p style={{ fontSize: '36px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}`, lineHeight: 1.1 }}>
          {clp(r.totalReclamar || r.totalNeto)}
        </p>
        <p style={{ fontSize: theme.fontSize.xs, opacity: 0.8, margin: 0 }}>
          {hayReclamar
            ? 'Suma de diferencia + recargo + AFC + nulidad según datos ingresados'
            : 'Estimación según datos ingresados · Sujeto a verificación de documentos'}
        </p>
      </div>

      {/* ── Comparativo si firmó finiquito ───────────────────────────────────── */}
      {r.montoFiniquitoFirmado > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
          <InfoBox label="Debería recibir" value={clp(r.totalNeto)} color={theme.colors.primary} />
          <InfoBox label="Finiquito presentado" value={clp(r.montoFiniquitoFirmado)} color={theme.colors.text.secondary} />
        </div>
      )}

      {/* ── Desglose base ────────────────────────────────────────────────────── */}
      <Section title="REMUNERACIÓN BASE">
        <Row label="Sueldo base imponible" value={clp(r.imponibleBase)} />
        {r.gratificacionMensual > 0 && (
          <Row label="Gratificación mensual 25%" value={clp(r.gratificacionMensual)}
            sub={`Tope legal $202.467/mes`} />
        )}
        <Row label="Imponible total" value={clp(r.imponibleTotal)} bold />
        <Row label="Valor diario" value={clp(r.valorDiario)} sub="Imponible ÷ 30" />
      </Section>

      {/* ── Haberes del finiquito ─────────────────────────────────────────────── */}
      <Section title="CONCEPTOS DEL FINIQUITO">
        {r.pagoUltimoMes > 0 && (
          <Row label={`Días trabajados (${r.diasTrabajadosUltimoMes} días)`}
            value={clp(r.pagoUltimoMes)} color="pos" />
        )}
        {r.pagoHorasExtraSueltas > 0 && (
          <Row label="Horas extra adeudadas"
            value={clp(r.pagoHorasExtraSueltas)} color="pos"
            sub={`${clp(r.valorHoraExtra)}/hora`} />
        )}
        {r.diasFeriadoGanados > 0 && (
          <Row label={`Feriado proporcional (${r.diasFeriadoGanados.toFixed(1)} días)`}
            value={clp(r.pagoFeriado)} color="pos" />
        )}
        {r.anosServicio > 0 && (
          <Row label={`Indemnización por años de servicio (${r.anosServicio} año${r.anosServicio !== 1 ? 's' : ''})`}
            value={clp(r.indemnizacionBase)} color="pos"
            sub={`${r.anosServicio} × ${clp(r.montoPorAno)}/año`} />
        )}
        {r.mesAviso > 0 && (
          <Row label="Mes de aviso (sin carta con 30 días)" value={clp(r.mesAviso)} color="pos" />
        )}
        {r.lucroCesante > 0 && (
          <Row label={`Lucro cesante (${r.diasLucroCesante} días restantes de faena)`}
            value={clp(r.lucroCesante)} color="pos" />
        )}
        <Divider />
        <Row label="Total bruto" value={clp(r.totalBruto)} bold />
      </Section>

      {/* ── Descuentos ───────────────────────────────────────────────────────── */}
      <Section title="DESCUENTOS LEGALES">
        <Row label="Descuento AFP" value={`−${clp(r.descuentoAfp)}`} color="neg" />
        <Row label={r.descuentoSalud === Math.round(r.imponibleTotal * 0.07)
          ? 'Descuento Fonasa (7%)' : 'Descuento Isapre'}
          value={`−${clp(r.descuentoSalud)}`} color="neg" />
        {r.descuentoAfc > 0 && (
          <Row label="AFC trabajador (0.6%)" value={`−${clp(r.descuentoAfc)}`} color="neg" />
        )}
        {r.impuestoRenta > 0 && (
          <Row label="Impuesto a la renta (2a categoría)" value={`−${clp(r.impuestoRenta)}`} color="neg" />
        )}
        <Divider />
        <Row label="Total descuentos" value={`−${clp(r.totalDescuentos)}`} bold />
        <Row label="TOTAL NETO" value={clp(r.totalNeto)} bold />
      </Section>

      {/* ── Lo que puede reclamar ─────────────────────────────────────────────── */}
      {(r.montoRecargo > 0 || r.afcEmpleadorPendiente > 0 || r.montoNulidad > 0 || r.diferencia > 0) && (
        <Section title="LO QUE PODRÍA RECLAMAR">
          {r.diferencia > 0 && (
            <Row label="Diferencia finiquito (lo que falta)" value={clp(r.diferencia)} color="pos" />
          )}
          {r.montoRecargo > 0 && (
            <Row label={`Recargo Art. 168 (${r.recargoPorcentaje}% sobre indemnización)`}
              value={clp(r.montoRecargo)} color="pos" />
          )}
          {r.afcEmpleadorPendiente > 0 && (
            <Row label="AFC empleador (debe sumarla al finiquito)"
              value={clp(r.afcEmpleadorPendiente)} color="pos" />
          )}
          {r.montoNulidad > 0 && (
            <Row label={`Nulidad del despido (${r.diasNulidad} días × ${clp(r.valorDiario)}/día)`}
              value={clp(r.montoNulidad)} color="pos" />
          )}
          <Divider />
          <Row label="TOTAL A RECLAMAR" value={clp(r.totalReclamar)} bold />
        </Section>
      )}

      {/* ── Alertas ──────────────────────────────────────────────────────────── */}
      {r.alertas.length > 0 && (
        <div style={{ marginBottom: theme.spacing.md }}>
          {r.alertas.map((a, i) => (
            <Alert key={i} type="error" msg={a} />
          ))}
        </div>
      )}

      {/* ── Recomendaciones ──────────────────────────────────────────────────── */}
      {r.recomendaciones.length > 0 && (
        <div style={{ marginBottom: theme.spacing.md }}>
          {r.recomendaciones.map((rec, i) => (
            <Alert key={i} type="info" msg={rec} />
          ))}
        </div>
      )}

      {/* ── CTA Contacto ─────────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg,#1E3A8A,#1E40AF)',
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.lg,
        textAlign: 'center',
        marginBottom: theme.spacing.md,
        color: '#fff',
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
      padding: theme.spacing.md,
      marginBottom: theme.spacing.sm,
    }}>
      <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: theme.colors.text.muted, margin: `0 0 ${theme.spacing.sm}` }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function Row({ label, value, sub, bold, color }: {
  label: string; value: string; sub?: string;
  bold?: boolean; color?: 'pos' | 'neg';
}) {
  const valColor = color === 'pos' ? theme.colors.primary : color === 'neg' ? theme.colors.error : theme.colors.text.primary;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: `${theme.spacing.xs} 0`, borderBottom: `1px solid ${theme.colors.neutral[50]}` }}>
      <div>
        <span style={{ color: theme.colors.text.secondary, fontWeight: bold ? 700 : 400 }}>{label}</span>
        {sub && <p style={{ fontSize: '11px', color: theme.colors.text.muted, margin: '1px 0 0' }}>{sub}</p>}
      </div>
      <span style={{ fontWeight: bold ? 900 : 600, color: valColor, whiteSpace: 'nowrap', marginLeft: 8 }}>
        {value}
      </span>
    </div>
  );
}

function InfoBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{
      background: theme.colors.neutral[50], borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md, textAlign: 'center',
    }}>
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
      borderRadius: theme.borderRadius.lg,
      marginBottom: theme.spacing.xs,
      fontSize: theme.fontSize.sm,
      color: isErr ? theme.colors.error : theme.colors.infoDark,
    }}>
      <span>{isErr ? '🚨' : '💡'}</span>
      <span>{msg}</span>
    </div>
  );
}
