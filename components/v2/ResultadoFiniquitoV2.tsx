'use client';

import { theme } from '@/styles/theme';
import type { ResultadoFiniquitoV2 as TResult } from '@/types/v2';

const clp = (n: number) => `$${Math.round(n).toLocaleString('es-CL')}`;

interface Props {
  result: TResult;
  onRestart: () => void;
  isAdmin?: boolean;
}

export function ResultadoFiniquitoV2({ result: r, onRestart, isAdmin = false }: Props) {
  const hayReclamar = r.totalReclamar > 0;
  const hayNulidad  = r.montoNulidad > 0;
  const montoFinal  = hayReclamar ? r.totalReclamar : r.totalNeto;

  return (
    <div className="animate-scale-in" style={{ fontSize: theme.fontSize.sm }}>

      {/* ── Hero ──────────────────────────────────────────────────────────────── */}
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
          {hayReclamar ? 'PODRÍA RECUPERAR' : 'FINIQUITO ESTIMADO'}
        </p>
        <p style={{ fontSize: '42px', fontWeight: 900, margin: `0 0 ${theme.spacing.xs}`, lineHeight: 1 }}>
          {clp(montoFinal)}
        </p>
        <p style={{ fontSize: theme.fontSize.xs, opacity: 0.8, margin: 0 }}>
          {hayReclamar
            ? `Estimación total según datos ingresados${hayNulidad ? ' · incluye nulidad del despido' : ''}`
            : 'Estimación según datos ingresados · Sujeto a verificación de documentos'}
        </p>
      </div>

      {/* ── Comparativo solo si firmó finiquito ─────────────────────────────── */}
      {r.montoFiniquitoFirmado > 0 && r.diferencia > 1_000 && (
        <div style={{
          background: theme.colors.errorLight,
          borderRadius: theme.borderRadius.lg,
          padding: theme.spacing.md,
          marginBottom: theme.spacing.md,
          textAlign: 'center',
        }}>
          <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.error, fontWeight: 700, margin: `0 0 ${theme.spacing.xs}` }}>
            El finiquito presentado le paga {clp(r.diferencia)} menos de lo que corresponde
          </p>
          <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.error, margin: 0, opacity: 0.85 }}>
            Le ofrecieron {clp(r.montoFiniquitoFirmado)} — debería recibir al menos {clp(r.totalNeto)}
          </p>
        </div>
      )}

      {/* ── Desglose — solo admin ────────────────────────────────────────────── */}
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

          <Section title="Remuneración">
            <Row label="Sueldo base + bonos" value={clp(r.imponibleBase)} />
            {r.gratificacionMensual > 0 && <Row label="Gratificación mensual" value={clp(r.gratificacionMensual)} />}
            <Row label="Total imponible mensual" value={clp(r.imponibleTotal)} bold />
            <Row label="Valor diario" value={clp(r.valorDiario)} />
          </Section>

          {!r.remuneracionYaPagada && (
            <Section title="Último mes">
              <Row label={`Días trabajados (${r.diasTrabajadosUltimoMes} días)`} value={clp(r.pagoUltimoMes)} />
              {r.descuentosProporcionales > 0 && (
                <Row label="Descuentos proporcionales (AFP+salud+AFC)" value={`−${clp(r.descuentosProporcionales)}`} />
              )}
              <Row label="Pago neto último mes" value={clp(r.pagoUltimoMesNeto)} bold />
            </Section>
          )}

          {r.pagoHorasExtraSueltas > 0 && (
            <Section title="Horas extra">
              <Row label="Valor hora extra" value={clp(r.valorHoraExtra)} />
              <Row label="Horas extra adeudadas" value={clp(r.pagoHorasExtraSueltas)} bold />
            </Section>
          )}

          <Section title="Feriado proporcional">
            <Row label="Días hábiles ganados" value={`${r.diasFeriadoGanados.toFixed(2)} días`} />
            <Row label="Días corridos (proyección calendario)" value={`${r.diasFeriadoCorridos} días`} />
            <Row label="Pago feriado" value={clp(r.pagoFeriado)} bold />
          </Section>

          {r.anosServicio > 0 && (
            <Section title="Indemnización">
              <Row label={`${r.anosServicio} año(s) × ${clp(r.montoPorAno)}`} value={clp(r.indemnizacionBase)} bold />
            </Section>
          )}

          {r.mesAviso > 0 && (
            <Section title="Mes de aviso">
              <Row label="Sin carta 30 días" value={clp(r.mesAviso)} bold />
            </Section>
          )}

          {r.lucroCesante > 0 && (
            <Section title="Lucro cesante">
              <Row label={`${r.diasLucroCesante} días restantes faena`} value={clp(r.lucroCesante)} bold />
            </Section>
          )}

          <Section title="Descuentos">
            <Row label="AFP" value={`−${clp(r.descuentoAfp)}`} />
            <Row label="Salud" value={`−${clp(r.descuentoSalud)}`} />
            {r.descuentoAfc > 0 && <Row label="AFC trabajador" value={`−${clp(r.descuentoAfc)}`} />}
            {r.impuestoRenta > 0 && <Row label="Impuesto renta" value={`−${clp(r.impuestoRenta)}`} />}
            <Row label="Total descuentos" value={`−${clp(r.totalDescuentos)}`} bold />
          </Section>

          <div style={{ borderTop: '2px solid #334155', paddingTop: theme.spacing.sm, marginTop: theme.spacing.xs }}>
            <Row label="Total bruto" value={clp(r.totalBruto)} />
            <Row label="Total neto" value={clp(r.totalNeto)} bold />
          </div>

          {r.montoRecargo > 0 && (
            <div style={{ marginTop: theme.spacing.sm, background: '#EFF6FF', borderRadius: theme.borderRadius.md, padding: theme.spacing.sm }}>
              <Row label={`Recargo Art. 168 (${r.recargoPorcentaje}%)`} value={clp(r.montoRecargo)} />
            </div>
          )}
          {r.afcEmpleadorPendiente > 0 && (
            <Row label="AFC empleador pendiente" value={clp(r.afcEmpleadorPendiente)} />
          )}
          {r.montoNulidad > 0 && (
            <Row label={`Nulidad (${r.diasNulidad} días)`} value={clp(r.montoNulidad)} />
          )}
          {hayReclamar && (
            <div style={{ borderTop: '2px solid #334155', paddingTop: theme.spacing.sm, marginTop: theme.spacing.xs }}>
              <Row label="TOTAL A RECLAMAR" value={clp(r.totalReclamar)} bold />
            </div>
          )}
        </div>
      )}

      {/* ── Indicadores clave (admin y cliente con hayReclamar) ──────────────── */}
      {(isAdmin || hayReclamar) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
          {r.indemnizacionBase > 0 && (
            <MiniCard label={`Indemnización (${r.anosServicio} año${r.anosServicio !== 1 ? 's' : ''})`}
              value={clp(r.indemnizacionBase)} />
          )}
          {r.pagoFeriado > 0 && (
            <MiniCard
              label={`Feriado (${r.diasFeriadoGanados.toFixed(2)} hábiles = ${r.diasFeriadoCorridos} corridos)`}
              value={clp(r.pagoFeriado)} />
          )}
          {r.montoRecargo > 0 && (
            <MiniCard label={`Recargo ${r.recargoPorcentaje}% Art. 168`}
              value={clp(r.montoRecargo)} highlight />
          )}
          {r.montoNulidad > 0 && (
            <MiniCard label={`Nulidad del despido (${r.diasNulidad} días)`}
              value={clp(r.montoNulidad)} highlight />
          )}
        </div>
      )}

      {/* ── Alertas ──────────────────────────────────────────────────────────── */}
      {r.alertas.map((a, i) => <Alert key={i} type="error" msg={a} />)}
      {r.recomendaciones.map((rec, i) => <Alert key={i} type="info" msg={rec} />)}

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg,#1E3A8A,#1E40AF)',
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.lg,
        textAlign: 'center',
        marginTop: theme.spacing.md,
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
    <div style={{ marginBottom: theme.spacing.sm }}>
      <p style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', margin: `${theme.spacing.sm} 0 4px` }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0', gap: 8 }}>
      <span style={{ fontSize: theme.fontSize.xs, color: '#475569' }}>{label}</span>
      <span style={{ fontSize: theme.fontSize.xs, fontWeight: bold ? 700 : 500, color: '#0F172A', whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}

function MiniCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{
      background: highlight ? '#EFF6FF' : theme.colors.neutral[50],
      border: `1px solid ${highlight ? '#BFDBFE' : theme.colors.neutral[200]}`,
      borderTop: `3px solid ${highlight ? theme.colors.primary : theme.colors.neutral[300]}`,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.sm,
      textAlign: 'center',
    }}>
      <p style={{ fontSize: '11px', color: highlight ? theme.colors.primary : theme.colors.text.muted, margin: `0 0 4px`, fontWeight: highlight ? 700 : 500 }}>
        {label}
      </p>
      <p style={{ fontSize: theme.fontSize.base, fontWeight: 900, color: highlight ? theme.colors.primary : theme.colors.text.primary, margin: 0 }}>
        {value}
      </p>
    </div>
  );
}

function Alert({ type, msg }: { type: 'error' | 'info'; msg: string }) {
  const isErr = type === 'error';
  return (
    <div style={{
      display: 'flex', gap: theme.spacing.sm, alignItems: 'flex-start',
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      background: isErr ? theme.colors.errorLight : theme.colors.infoLight,
      borderLeft: `3px solid ${isErr ? theme.colors.error : theme.colors.info}`,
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
