import { theme } from '@/styles/theme';
import { Alert }          from '@/components/ui/Alert';
import { BreakdownItem }  from '@/components/ui/BreakdownItem';
import { ResultHeader }   from '@/components/ui/ResultHeader';
import { ContactFooter }  from '@/components/ui/ContactFooter';
import { ErrorBox }       from '@/components/ui/ErrorBox';
import { SectionCard }    from '@/components/ui/SectionCard';
import { DetailBlock }    from '@/components/ui/DetailBlock';
import { formatCLP }      from '@/utils/formatters';
import type { PlanillasResult as TPlanillasResult } from '@/types/calculator';

interface CheckRowProps {
  ok:      boolean;
  title:   string;
  detail:  string;
}

function CheckRow({ ok, title, detail }: CheckRowProps) {
  return (
    <div style={{
      display:     'flex',
      alignItems:  'flex-start',
      gap:         theme.spacing.sm,
      padding:     `${theme.spacing.sm} 0`,
      borderBottom:`1px solid ${theme.colors.neutral[100]}`,
    }}>
      <span style={{ fontSize: '18px', flexShrink: 0, marginTop: '1px' }}>
        {ok ? '✅' : '🚨'}
      </span>
      <p style={{
        fontSize:   theme.fontSize.sm,
        color:      theme.colors.text.primary,
        lineHeight: theme.lineHeight.relaxed,
        margin:     0,
      }}>
        <strong>{title}:</strong>{' '}
        <span style={{ color: ok ? theme.colors.success : theme.colors.error }}>
          {detail}
        </span>
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────

interface PlanillasResultProps {
  result:    TPlanillasResult;
  afpNombre: string;
  prevision: 'isapre' | 'fonasa';
  fueDespedido?: boolean;
  onRestart: () => void;
}

export function PlanillasResult({
  result,
  afpNombre,
  prevision,
  fueDespedido = false,
  onRestart,
}: PlanillasResultProps) {
  if (result.error) {
    return <ErrorBox onRestart={onRestart} />;
  }

  const hayProblemas = result.irregularidadesAFC
    || result.errorAfpDesc
    || result.errorSaludDesc
    || result.hayNulidad;

  return (
    <div className="animate-scale-in">
      {/* Header */}
      <ResultHeader
        variant={hayProblemas ? 'err' : 'ok'}
        label={hayProblemas
          ? 'Se detectaron irregularidades en sus cotizaciones'
          : 'No se detectaron irregularidades'}
        total={hayProblemas
          ? `Podría recuperar ${formatCLP(result.totalIrregularidades ?? 0)}`
          : 'Todo aparece correcto'}
        note={hayProblemas
          ? 'Recomendamos actuar de inmediato'
          : 'Basado en los datos ingresados'}
      />

      {/* Checklist de verificaciones */}
      <SectionCard>
        <CheckRow
          ok={!result.irregularidadesAFC}
          title="Planilla AFC"
          detail={result.irregularidadesAFC
            ? result.detalleAFC ?? 'Se detectaron irregularidades en las filas AFC'
            : 'Las filas AFC están correctas'}
        />

        <CheckRow
          ok={!result.errorAfpDesc}
          title={`AFP ${afpNombre}`}
          detail={result.errorAfpDesc
            ? `Diferencia de ${formatCLP(result.diferenciaAFP ?? 0)} — le cotizaron de menos`
            : 'Monto cotizado correcto'}
        />

        <CheckRow
          ok={!result.errorSaludDesc}
          title={prevision === 'isapre' ? 'Isapre' : 'Fonasa'}
          detail={result.errorSaludDesc
            ? `Diferencia de ${formatCLP(result.diferenciaSalud ?? 0)} — le cotizaron de menos`
            : 'Monto cotizado correcto'}
        />

        {fueDespedido && (
          <CheckRow
            ok={!result.hayNulidad}
            title="Nulidad del despido"
            detail={result.hayNulidad
              ? `SÍ hay nulidad — ${result.diasNulidad} días × valor diario = ${formatCLP(result.montoNulidad ?? 0)}`
              : 'No aplica nulidad — cotizaciones regularizadas'}
          />
        )}
      </SectionCard>

      {/* Desglose montos irregulares */}
      {hayProblemas && (
        <SectionCard>
          {result.diferenciaAFP > 0 && (
            <BreakdownItem
              label="Diferencia AFP no cotizada"
              amount={result.diferenciaAFP}
            />
          )}
          {result.diferenciaSalud > 0 && (
            <BreakdownItem
              label="Diferencia salud no cotizada"
              amount={result.diferenciaSalud}
            />
          )}
          {result.montoNulidad > 0 && (
            <BreakdownItem
              label={`Nulidad del despido (${result.diasNulidad ?? 0} días)`}
              amount={result.montoNulidad}
            />
          )}
        </SectionCard>
      )}

      {result.detalleCalculo && (
        <DetailBlock title="Análisis detallado" content={result.detalleCalculo} />
      )}

      {result.alertas?.map((alerta, i) => (
        <Alert key={i} text={alerta} type={hayProblemas ? 'err' : 'warn'} />
      ))}

      {result.recomendacion && (
        <Alert text={result.recomendacion} type="info" />
      )}

      <ContactFooter onRestart={onRestart} />
    </div>
  );
}
