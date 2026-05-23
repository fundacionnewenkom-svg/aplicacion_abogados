import { theme } from '@/styles/theme';
import { Alert }          from '@/components/ui/Alert';
import { BreakdownItem }  from '@/components/ui/BreakdownItem';
import { ResultHeader }   from '@/components/ui/ResultHeader';
import { ContactFooter }  from '@/components/ui/ContactFooter';
import { ErrorBox }       from '@/components/ui/ErrorBox';
import { SectionCard }    from '@/components/ui/SectionCard';
import { DetailBlock }    from '@/components/ui/DetailBlock';
import { formatCLP }      from '@/utils/formatters';
import type { LiquidacionResult as TLiquidacionResult } from '@/types/calculator';

interface LiquidacionResultProps {
  result:    TLiquidacionResult;
  afpNombre: string;
  prevision: 'isapre' | 'fonasa';
  movilizacion?: number;
  colacion?:     number;
  onRestart: () => void;
}

export function LiquidacionResult({
  result,
  afpNombre,
  prevision,
  movilizacion = 0,
  colacion     = 0,
  onRestart,
}: LiquidacionResultProps) {
  if (result.error) {
    return <ErrorBox onRestart={onRestart} />;
  }

  const sinDiferencia = !result.hayError;
  const diferencia    = result.diferencia ?? 0;

  let totalLabel: string;
  if (sinDiferencia) {
    totalLabel = 'Sin diferencia detectada';
  } else if (diferencia > 0) {
    totalLabel = `Le faltan ${formatCLP(diferencia)}`;
  } else {
    totalLabel = `Recibió ${formatCLP(Math.abs(diferencia))} de más`;
  }

  return (
    <div className="animate-scale-in">
      {/* Header: OK vs Error */}
      <ResultHeader
        variant={sinDiferencia ? 'ok' : 'err'}
        label={sinDiferencia ? 'Liquidación aparentemente correcta' : 'Error detectado en su liquidación'}
        total={totalLabel}
        note={sinDiferencia ? 'Los montos cuadran con lo calculado' : 'El empleador debe pagarle la diferencia'}
      />

      {/* Comparación debería vs recibió */}
      <div style={{
        display:      'grid',
        gridTemplateColumns:'1fr 1fr',
        gap:          theme.spacing.sm,
        marginBottom: theme.spacing.md,
      }}>
        {[
          { label: 'Debería recibir',      value: result.liquidoCalculado ?? 0 },
          { label: 'Recibió efectivamente', value: result.liquidoRecibido  ?? 0 },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background:   theme.colors.background.card,
            borderRadius: theme.borderRadius.xl,
            padding:      theme.spacing.md,
            textAlign:    'center',
            boxShadow:    theme.shadows.sm,
            border:       `1px solid ${theme.colors.neutral[100]}`,
          }}>
            <p style={{
              fontSize: theme.fontSize.xs,
              color:    theme.colors.text.muted,
              margin:   `0 0 ${theme.spacing.xs}`,
            }}>
              {label}
            </p>
            <p style={{
              fontSize:   theme.fontSize.lg,
              fontWeight: theme.fontWeight.bold,
              color:      theme.colors.text.primary,
              margin:     0,
            }}>
              {formatCLP(value)}
            </p>
          </div>
        ))}
      </div>

      {/* Desglose de conceptos */}
      <SectionCard>
        <BreakdownItem label="Sueldo base imponible" amount={result.imponible ?? 0} />

        {result.gratificacionMes > 0 && (
          <BreakdownItem
            label="Gratificación mensual 25%"
            amount={result.gratificacionMes}
            note="Con tope legal $197.917/mes"
          />
        )}

        {result.horasExtraTotal > 0 && (
          <BreakdownItem label="Horas extra" amount={result.horasExtraTotal} />
        )}

        {result.festivosTotal > 0 && (
          <BreakdownItem
            label="Días festivos extra (recargo 50%)"
            amount={result.festivosTotal}
          />
        )}

        {result.domingosTotal > 0 && (
          <BreakdownItem
            label="Domingos extra (recargo 50%)"
            amount={result.domingosTotal}
          />
        )}

        {movilizacion > 0 && (
          <BreakdownItem label="Movilización (no imponible)" amount={movilizacion} />
        )}

        {colacion > 0 && (
          <BreakdownItem label="Colación (no imponible)" amount={colacion} />
        )}

        {result.descuentoAFP > 0 && (
          <BreakdownItem
            label={`Descuento AFP ${afpNombre}`}
            amount={-result.descuentoAFP}
          />
        )}

        {result.descuentoSalud > 0 && (
          <BreakdownItem
            label={`Descuento ${prevision === 'isapre' ? 'Isapre' : 'Fonasa'}`}
            amount={-result.descuentoSalud}
          />
        )}

        {result.descuentoAFC > 0 && (
          <BreakdownItem label="Descuento AFC trabajador" amount={-result.descuentoAFC} />
        )}
      </SectionCard>

      {result.detalleCalculo && (
        <DetailBlock title="Detalle" content={result.detalleCalculo} />
      )}

      {result.alertas?.map((alerta, i) => (
        <Alert key={i} text={alerta} type={result.hayError ? 'err' : 'warn'} />
      ))}

      {result.recomendacion && (
        <Alert text={result.recomendacion} type="info" />
      )}

      <ContactFooter onRestart={onRestart} />
    </div>
  );
}
