import { theme } from '@/styles/theme';
import { Alert }          from '@/components/ui/Alert';
import { BreakdownItem }  from '@/components/ui/BreakdownItem';
import { ResultHeader }   from '@/components/ui/ResultHeader';
import { ContactFooter }  from '@/components/ui/ContactFooter';
import { ErrorBox }       from '@/components/ui/ErrorBox';
import { SectionCard }    from '@/components/ui/SectionCard';
import { DetailBlock }    from '@/components/ui/DetailBlock';
import { formatCLP }      from '@/utils/formatters';
import type { FiniquitoResult as TFiniquitoResult } from '@/types/calculator';

interface FiniquitoResultProps {
  result: TFiniquitoResult;
  recargo?: number;
  onRestart: () => void;
}

export function FiniquitoResult({ result, recargo, onRestart }: FiniquitoResultProps) {
  if (result.error) {
    return <ErrorBox onRestart={onRestart} />;
  }

  const porcentajeRecargo = result.recargoPct ?? recargo ?? 30;
  const hayItems = [
    result.feriadoProporcional,
    result.horasExtraTotal,
    result.indemnizacionAnios,
    result.recargo,
    result.mesAviso,
    result.afc,
    result.lucroCesante,
  ].some(v => v > 0);

  return (
    <div className="animate-scale-in">
      {/* Header con total estimado */}
      <ResultHeader
        variant="finiquito"
        label="Estimación total que podría recuperar"
        total={result.totalRecuperar ?? 0}
        note="* Estimación según datos ingresados · Sujeto a verificación de documentos"
      />

      {/* Desglose de conceptos */}
      {hayItems && (
        <SectionCard>
          {result.feriadoProporcional > 0 && (
            <BreakdownItem
              label="Feriado proporcional"
              amount={result.feriadoProporcional}
              note={`${result.diasFeriado ?? 0} días × ${formatCLP(result.valorDia)}/día`}
            />
          )}

          {result.horasExtraTotal > 0 && (
            <BreakdownItem
              label="Horas extra habituales impagas"
              amount={result.horasExtraTotal}
            />
          )}

          {result.indemnizacionAnios > 0 && (
            <BreakdownItem
              label={`Indemnización por años de servicio (${result.aniosServicio} año${result.aniosServicio !== 1 ? 's' : ''})`}
              amount={result.indemnizacionAnios}
            />
          )}

          {result.recargo > 0 && (
            <BreakdownItem
              label={`Recargo legal ${porcentajeRecargo}%`}
              amount={result.recargo}
            />
          )}

          {result.mesAviso > 0 && (
            <BreakdownItem
              label="Mes de aviso"
              amount={result.mesAviso}
            />
          )}

          {result.afc > 0 && (
            <BreakdownItem
              label="AFC empleador a recuperar"
              amount={result.afc}
              note="Exíjalo junto al recargo del 30%"
            />
          )}

          {result.lucroCesante > 0 && (
            <BreakdownItem
              label="Lucro cesante (faena no terminada)"
              amount={result.lucroCesante}
            />
          )}

          {result.descuentos > 0 && (
            <BreakdownItem
              label="Descuentos legales (AFP + salud + AFC)"
              amount={-result.descuentos}
            />
          )}
        </SectionCard>
      )}

      {/* Detalle del cálculo */}
      {result.detalleCalculo && (
        <DetailBlock title="Detalle del cálculo" content={result.detalleCalculo} />
      )}

      {/* Alertas legales */}
      {result.alertas?.map((alerta, i) => (
        <Alert key={i} text={alerta} type="warn" />
      ))}

      {result.recomendacion && (
        <Alert text={result.recomendacion} type="info" />
      )}

      <ContactFooter onRestart={onRestart} />
    </div>
  );
}
