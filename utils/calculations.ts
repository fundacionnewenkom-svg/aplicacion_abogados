// ─────────────────────────────────────────────
// Cálculos Laborales Chilenos — Ley 2024
// ─────────────────────────────────────────────

import { formatCLP, calcYearsOfService, calcDaysBetween } from './formatters';
import { getAfpRate } from './afpRates';
import type {
  FiniquitoInputData, FiniquitoResult,
  LiquidacionInputData, LiquidacionResult,
  PlanillasInputData, PlanillasResult,
} from '@/types/calculator';

// Constantes legales 2024
const IMM_2024             = 500_000;         // Ingreso Mínimo Mensual
const TOPE_GRAT_MENSUAL    = Math.round((4.75 * IMM_2024) / 12); // $197.917
const UF_MAYO_2024         = 37_500;          // UF aproximada mayo 2024
const TOPE_INDEM_UF        = 90 * UF_MAYO_2024; // Tope indemnización (90 UF)
const AFC_TRABAJADOR       = 0.006;           // 0.6% trabajador
const AFC_EMPLEADOR        = 0.024;           // 2.4% empleador
const FONASA_TASA          = 0.07;            // 7% Fonasa

// ─────────────────────────────────────────────
// LIQUIDACIÓN DE SUELDO
// ─────────────────────────────────────────────

export function calculateLiquidacion(data: LiquidacionInputData): LiquidacionResult {
  const afpRate = getAfpRate(data.liqAfp || 'Capital');

  const sueldoBase       = data.sueldoBase;
  const gratificacionMes = Math.min(Math.round(sueldoBase * 0.25), TOPE_GRAT_MENSUAL);
  const horasExtraTotal  = data.horasExtra  ?? 0;
  const festivosTotal    = data.festivos    ?? 0;
  const domingosTotal    = data.domingos    ?? 0;

  // Base imponible total (sobre la que se calculan los descuentos)
  const totalImponible = sueldoBase + gratificacionMes + horasExtraTotal + festivosTotal + domingosTotal;

  const descuentoAFP   = Math.round(totalImponible * afpRate);
  const descuentoSalud = Math.round(totalImponible * FONASA_TASA);
  const descuentoAFC   = Math.round(totalImponible * AFC_TRABAJADOR);

  // Haberes no imponibles
  const noImponible = (data.liqMov ?? 0) + (data.liqCol ?? 0);

  const liquidoCalculado = totalImponible - descuentoAFP - descuentoSalud - descuentoAFC + noImponible;
  const liquidoRecibido  = data.liquidoRecibido ?? 0;
  const diferencia       = Math.round(liquidoCalculado - liquidoRecibido);
  const hayError         = Math.abs(diferencia) > 500;

  const alertas: string[] = [];
  if (hayError && diferencia > 0)
    alertas.push(`El empleador le debe ${formatCLP(diferencia)} según los datos ingresados.`);
  if (hayError && diferencia < 0)
    alertas.push(`Recibió ${formatCLP(Math.abs(diferencia))} de más. Verifique que los datos estén correctos.`);

  return {
    hayError,
    diferencia,
    liquidoCalculado:  Math.round(liquidoCalculado),
    liquidoRecibido,
    imponible:         totalImponible,
    gratificacionMes,
    horasExtraTotal,
    festivosTotal,
    domingosTotal,
    descuentoAFP,
    descuentoSalud,
    descuentoAFC,
    detalleCalculo: `AFP ${data.liqAfp || 'Capital'} al ${(afpRate * 100).toFixed(2)}% · Salud ${(FONASA_TASA * 100).toFixed(0)}% · AFC ${(AFC_TRABAJADOR * 100).toFixed(1)}% · Tope gratificación: ${formatCLP(TOPE_GRAT_MENSUAL)}/mes`,
    alertas,
    recomendacion: hayError
      ? 'Solicite al empleador una reliquidación por escrito. Conserve todas sus liquidaciones.'
      : 'Los montos de su liquidación están dentro de los parámetros correctos.',
    error: false,
  };
}

// ─────────────────────────────────────────────
// FINIQUITO
// ─────────────────────────────────────────────

// Causas de término que NO generan indemnización por años de servicio
const CAUSAS_SIN_INDEM = new Set([
  'renuncia', 'mutuo_acuerdo',
  '159_1', '159_2', '159_3', '159_4', '159_5', '159_6',
]);

// Causas de término que generan recargo
const CAUSAS_CON_RECARGO = new Set([
  'despido_injustificado', '161', '160_invalido', 'nulidad',
]);

export function calculateFiniquito(data: FiniquitoInputData): FiniquitoResult {
  const valorDia        = Math.round(data.sueldo / 30);
  const diasTrabajados  = calcDaysBetween(data.fechaIngreso, data.fechaEgreso);
  const mesesTrabajados = diasTrabajados / 30;

  // Años de servicio (fracción ≥ 6 meses cuenta como año completo)
  const aniosFull   = calcYearsOfService(data.fechaIngreso, data.fechaEgreso);
  const mesesExtra  = mesesTrabajados - aniosFull * 12;
  const aniosServicio = aniosFull + (mesesExtra >= 6 ? 1 : 0);

  // Feriado proporcional (1.25 días por mes trabajado)
  const diasFeriado         = data.diasFeriado > 0 ? data.diasFeriado : Math.round(mesesTrabajados * 1.25);
  const feriadoProporcional = valorDia * diasFeriado;

  // Horas extra habituales impagas
  const horasExtraTotal = data.horasExtra ?? 0;

  // Indemnización por años de servicio
  const aplicaIndem       = !CAUSAS_SIN_INDEM.has(data.causaTermino);
  const indemnizacionBruta = Math.min(aniosServicio, 11) * data.sueldo;
  const indemnizacionAnios = aplicaIndem ? Math.min(indemnizacionBruta, TOPE_INDEM_UF) : 0;

  // Recargo legal (Art. 168 — despido injustificado)
  const aplicaRecargo = aplicaIndem && (CAUSAS_CON_RECARGO.has(data.causaTermino) || data.recargo > 0);
  const recargoPct    = data.recargo > 0 ? data.recargo : (aplicaRecargo ? 30 : 0);
  const recargo       = aplicaRecargo ? Math.round(indemnizacionAnios * recargoPct / 100) : 0;

  // AFC empleador (se exige junto al recargo)
  const afc = aplicaRecargo ? Math.round(data.sueldo * AFC_EMPLEADOR) : 0;

  const totalRecuperar = feriadoProporcional + horasExtraTotal + indemnizacionAnios + recargo + afc;

  const alertas: string[] = [];
  if (aniosServicio >= 1 && aplicaIndem)
    alertas.push(`Tiene derecho a indemnización por ${aniosServicio} año${aniosServicio !== 1 ? 's' : ''} de servicio (Art. 163 Código del Trabajo).`);
  if (aplicaRecargo)
    alertas.push(`Aplica recargo del ${recargoPct}% sobre la indemnización por despido injustificado (Art. 168).`);
  if (diasFeriado > 0)
    alertas.push(`Tiene ${diasFeriado} días de feriado proporcional no utilizados.`);

  return {
    totalRecuperar,
    feriadoProporcional,
    diasFeriado,
    valorDia,
    horasExtraTotal,
    indemnizacionAnios,
    aniosServicio,
    recargo,
    recargoPct,
    mesAviso: 0,
    afc,
    lucroCesante: 0,
    descuentos: 0,
    detalleCalculo: `Sueldo: ${formatCLP(data.sueldo)} · Valor diario: ${formatCLP(valorDia)} · ${aniosServicio} año${aniosServicio !== 1 ? 's' : ''} de servicio · ${diasFeriado} días feriado proporcional`,
    alertas,
    recomendacion: 'Firme el finiquito solo ante notario o inspector del trabajo. Solicite siempre una copia.',
    error: false,
  };
}

// ─────────────────────────────────────────────
// PLANILLAS / NULIDAD DEL DESPIDO
// ─────────────────────────────────────────────

export function calculatePlanillas(data: PlanillasInputData): PlanillasResult {
  const sueldo   = data.plaSueldo || data.plaImp;
  const afpRate  = getAfpRate(data.plaAfp || 'Capital');

  const afpDeberia   = Math.round(sueldo * afpRate);
  const saludDeberia = Math.round(sueldo * FONASA_TASA);

  const diferenciaAFP   = Math.max(0, afpDeberia   - (data.plaAfpDesc ?? 0));
  const diferenciaSalud = Math.max(0, saludDeberia  - (data.plaSalDesc ?? 0));

  const errorAfpDesc   = diferenciaAFP   > 500;
  const errorSaludDesc = diferenciaSalud > 500;

  // Nulidad del despido — aplica si fue despedido con cotizaciones impagas
  let hayNulidad  = false;
  let diasNulidad = 0;
  let montoNulidad = 0;

  if (data.plaDesp && (errorAfpDesc || errorSaludDesc) && data.fechaDesp) {
    diasNulidad  = calcDaysBetween(data.fechaDesp, new Date().toISOString().split('T')[0]);
    hayNulidad   = diasNulidad > 0;
    montoNulidad = diasNulidad * Math.round(sueldo / 30);
  }

  const totalIrregularidades = diferenciaAFP + diferenciaSalud + montoNulidad;

  const alertas: string[] = [];
  if (errorAfpDesc)
    alertas.push(`AFP ${data.plaAfp}: diferencia de ${formatCLP(diferenciaAFP)} no cotizada (debería ser ${formatCLP(afpDeberia)}).`);
  if (errorSaludDesc)
    alertas.push(`Salud: diferencia de ${formatCLP(diferenciaSalud)} no cotizada (debería ser ${formatCLP(saludDeberia)}).`);
  if (hayNulidad)
    alertas.push(`Nulidad del despido: ${diasNulidad} días × ${formatCLP(Math.round(sueldo / 30))}/día = ${formatCLP(montoNulidad)}.`);

  return {
    irregularidadesAFC: false,
    errorAfpDesc,
    errorSaludDesc,
    hayNulidad,
    totalIrregularidades,
    diferenciaAFP,
    diferenciaSalud,
    montoNulidad,
    diasNulidad,
    detalleCalculo: `AFP ${data.plaAfp} debería ser ${formatCLP(afpDeberia)} (${(afpRate * 100).toFixed(2)}%) · Salud debería ser ${formatCLP(saludDeberia)} (${(FONASA_TASA * 100).toFixed(0)}%)`,
    alertas,
    recomendacion: totalIrregularidades > 0
      ? 'Tiene derecho a exigir el pago de cotizaciones adeudadas. Tiene 60 días hábiles para demandar nulidad del despido.'
      : 'No se detectaron diferencias en sus cotizaciones según los datos ingresados.',
    error: false,
  };
}
