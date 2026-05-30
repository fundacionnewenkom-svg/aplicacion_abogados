// Motor de cálculo V2 — Ley Laboral Chilena
// Cubre: finiquito (todas las causales 159/160/161), liquidación mensual

import { getAfpRate } from './afpRates';
import { calcularImpuestoRenta } from './taxTable';
import { calcularAsignacionFamiliar } from './asignacionFamiliar';
import { proyectarDiasHabiles } from './feriadosChile';
import type {
  ContratoTipo,
  CausalV2,
  PrevisionTipo,
  ResultadoFiniquitoV2,
  ResultadoLiquidacionV2,
} from '@/types/v2';

// ─── Constantes 2025 ─────────────────────────────────────────────────────────
const IMM_2025          = 510_966;
const UF_2025           = 38_500;
const TOPE_GRAT_MENSUAL = (IMM_2025 * 4.75) / 12;   // ≈ 202.467
const TOPE_INDEM_UF     = 90 * UF_2025;              // ≈ 3.465.000
const TOPE_INDEM_ANOS   = 11;
const FONASA_TASA       = 0.07;
const AFC_TRAB_INDEF    = 0.006;
const AFC_EMP_INDEF     = 0.024;
const AFC_PLAZO_OBRA    = 0.03;

// Parsea 'YYYY-MM-DD' como fecha local (evita desfase horario UTC)
function localDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// ─── 1. Valor mensual imponible ───────────────────────────────────────────────
export function calcularValorMensual(p: {
  sueldoBase: number;
  bonos: number;
  tieneGratificacionMensual: boolean;
  horasExtraFijasMonto?: number;
}) {
  const imponibleBase = p.sueldoBase + p.bonos + (p.horasExtraFijasMonto ?? 0);
  const gratificacion = p.tieneGratificacionMensual
    ? Math.min(imponibleBase * 0.25, TOPE_GRAT_MENSUAL)
    : 0;
  const imponibleTotal = imponibleBase + gratificacion;
  return { imponibleBase, gratificacion, imponibleTotal };
}

// ─── 2. Valor hora extra ──────────────────────────────────────────────────────
export function calcularValorHoraExtra(p: {
  sueldoBase: number;
  tieneGratificacionMensual: boolean;
  jornada: number;
}): number {
  const base = p.tieneGratificacionMensual ? p.sueldoBase * 1.25 : p.sueldoBase;
  return Math.round((base / 30) * (7 / p.jornada) * 1.5);
}

// ─── 3. Años de servicio (regla 6 meses) ──────────────────────────────────────
export function calcularAnosServicio(fechaIngreso: Date, fechaEgreso: Date): number {
  const msPerYear  = 365.25 * 24 * 60 * 60 * 1000;
  const msPerMonth = 30.44  * 24 * 60 * 60 * 1000;

  const diffMs = fechaEgreso.getTime() - fechaIngreso.getTime();
  const years  = Math.floor(diffMs / msPerYear);

  if (years < 1) return 0;

  const afterYears = new Date(fechaIngreso);
  afterYears.setFullYear(afterYears.getFullYear() + years);

  const remMs     = fechaEgreso.getTime() - afterYears.getTime();
  const remMonths = Math.floor(remMs / msPerMonth);

  return years + (remMonths >= 6 ? 1 : 0);
}

// ─── 4a. Feriado proporcional ─────────────────────────────────────────────────
// diasVacacionesAnuales = 15 (regla general) o más si hay feriado progresivo.
// Fórmula: factorMensual = diasVac/12; factorDiario = factorMensual/30.
// Resultado truncado a 2 decimales (no redondeado).
export function calcularFeriadoProporcional(
  fechaDesde: Date,
  fechaHasta: Date,
  diasVacacionesAnuales = 15,
) {
  const msPerDay  = 24 * 60 * 60 * 1000;
  const totalDias = Math.max(0, Math.floor((fechaHasta.getTime() - fechaDesde.getTime()) / msPerDay));

  const meses         = Math.floor(totalDias / 30);
  const diasRestantes = totalDias - meses * 30;

  const factorMensual = diasVacacionesAnuales / 12;
  const factorDiario  = factorMensual / 30;

  const diasRaw = meses * factorMensual + diasRestantes * factorDiario;
  // Truncar a 2 decimales
  const dias = Math.floor(diasRaw * 100) / 100;
  return { dias: Math.max(0, dias) };
}

// ─── 4b. Feriado obra/faena ───────────────────────────────────────────────────
export function calcularFeriadoObraFaena(fechaDesde: Date, fechaHasta: Date) {
  const totalDias = Math.max(
    0,
    Math.ceil((fechaHasta.getTime() - fechaDesde.getTime()) / (24 * 60 * 60 * 1000)),
  );
  const periodos = Math.ceil(totalDias / 15);
  return { dias: periodos * 2.5, periodos };
}

// ─── 5. Indemnización por años de servicio ────────────────────────────────────
export function calcularIndemnizacion(p: { anosServicio: number; imponibleTotal: number }) {
  if (p.anosServicio === 0) return { montoPorAno: 0, indemnizacionBase: 0 };
  const montoPorAno       = Math.min(p.imponibleTotal, TOPE_INDEM_UF);
  const anos              = Math.min(p.anosServicio, TOPE_INDEM_ANOS);
  const indemnizacionBase = Math.round(anos * montoPorAno);
  return { montoPorAno: Math.round(montoPorAno), indemnizacionBase };
}

// ─── 6. Porcentaje de recargo según causal ────────────────────────────────────
export function getRecargoPct(
  causal: CausalV2,
  tienePruebas: boolean,
  causalEsCorrecta: boolean,
): number {
  switch (causal) {
    case '159_2': return 0;
    case '159_4': return causalEsCorrecta ? 0 : 50;
    case '159_5': return 0;
    case '160_1a': return tienePruebas ? 100 : 0;
    case '160_1b': return tienePruebas ? 80  : 0;
    case '160_3':  return tienePruebas ? 80  : 0;
    case '160_4':  return tienePruebas ? 80  : 0;
    case '160_5':  return tienePruebas ? 100 : 0;
    case '160_6':  return tienePruebas ? 100 : 0;
    case '160_7':  return tienePruebas ? 80  : 0;
    case '161_1':  return 30;
    default:       return 0;
  }
}

// ─── 7. AFC empleador ─────────────────────────────────────────────────────────
export function calcularAfcEmpleador(p: {
  imponibleTotal: number;
  contratoTipo: ContratoTipo;
  causal: CausalV2;
  afcDescontadoEnFiniquito?: number;
}): number {
  if (p.causal !== '161_1') return 0;
  const tasa       = p.contratoTipo === 'indefinido' ? AFC_EMP_INDEF : AFC_PLAZO_OBRA;
  const corresponde = Math.round(p.imponibleTotal * tasa);
  return Math.max(0, corresponde - (p.afcDescontadoEnFiniquito ?? 0));
}

// ─── 8. Descuentos previsionales ─────────────────────────────────────────────
export function calcularDescuentos(p: {
  imponibleTotal: number;
  afp: string;
  prevision: PrevisionTipo;
  montoIsapre: number;
  contratoTipo: ContratoTipo;
}) {
  const tasaAfp      = getAfpRate(p.afp);
  const descuentoAfp = Math.round(p.imponibleTotal * tasaAfp);

  const descuentoSalud = p.prevision === 'isapre'
    ? Math.round(p.montoIsapre)
    : Math.round(p.imponibleTotal * FONASA_TASA);

  const descuentoAfc = p.contratoTipo === 'indefinido'
    ? Math.round(p.imponibleTotal * AFC_TRAB_INDEF)
    : 0;

  return { tasaAfp, descuentoAfp, descuentoSalud, descuentoAfc };
}

// ─── 9. CÁLCULO COMPLETO FINIQUITO ────────────────────────────────────────────

export interface InputFiniquitoV2 {
  contratoTipo: ContratoTipo;
  fechaIngreso: string;
  fechaEgreso: string;
  sueldoBase: number;
  bonos: number;
  tieneGratificacionMensual: boolean;
  tieneHorasExtraFijas: boolean;
  cantidadHorasExtraFijas: number;  // horas
  minutosExtraFijos: number;         // minutos adicionales
  tieneHorasExtraSueltas: boolean;
  cantidadHorasExtraSueltas: number; // horas
  minutosExtraSueltos: number;       // minutos adicionales
  jornada: number;
  movilizacion: number;
  colacion: number;
  otrosNoImponibles: number;
  afp: string;
  prevision: PrevisionTipo;
  montoIsapre: number;
  causal: CausalV2;
  causalEsCorrecta: boolean;
  tienePruebas: boolean;
  recibioCarta30Dias: boolean;
  ultimaFechaVacaciones: string;
  diasVacacionesAnuales: number;   // 15 por defecto; más si hay feriado progresivo
  terminoFaena: boolean;
  diasRestanteFaena: number;
  montoFiniquitoFirmado: number;
  tieneIrregularidadesPlanillas: boolean;
  afcDescontadoEnFiniquito: number;
  remuneracionYaPagada: boolean;     // ¿ya le pagaron los días del último mes?
}

export function calcularFiniquitoV2(in_: InputFiniquitoV2): ResultadoFiniquitoV2 {
  const fechaIngreso = localDate(in_.fechaIngreso);
  const fechaEgreso  = localDate(in_.fechaEgreso);
  const hoy          = new Date();

  // ── Horas extra fijas (horas + minutos convertidos) ──────────────────────
  const horasExtraFijasTotal =
    in_.cantidadHorasExtraFijas + (in_.minutosExtraFijos / 60);
  const horasExtraSueltasTotal =
    in_.cantidadHorasExtraSueltas + (in_.minutosExtraSueltos / 60);

  const valorHE = calcularValorHoraExtra({
    sueldoBase: in_.sueldoBase,
    tieneGratificacionMensual: in_.tieneGratificacionMensual,
    jornada: in_.jornada,
  });
  const heMontoFijo = in_.tieneHorasExtraFijas
    ? Math.round(valorHE * horasExtraFijasTotal)
    : 0;

  // ── Valor mensual imponible ───────────────────────────────────────────────
  const { imponibleBase, gratificacion, imponibleTotal } = calcularValorMensual({
    sueldoBase: in_.sueldoBase,
    bonos: in_.bonos,
    tieneGratificacionMensual: in_.tieneGratificacionMensual,
    horasExtraFijasMonto: heMontoFijo,
  });
  const valorDiario = Math.round(imponibleTotal / 30);
  const valorMensualConBeneficios =
    imponibleTotal + in_.movilizacion + in_.colacion + in_.otrosNoImponibles;

  // ── Días trabajados último mes (inclusivo ambos extremos) ────────────────
  // Si inició en el mismo mes del egreso, se cuenta desde fechaIngreso; si no, desde día 1.
  const mismoMes = fechaIngreso.getFullYear() === fechaEgreso.getFullYear() &&
                   fechaIngreso.getMonth()     === fechaEgreso.getMonth();
  // Caso mismo mes: desde día de ingreso hasta egreso, ambos incluidos.
  // Caso normal: desde día 1 del mes hasta egreso, ambos incluidos (+1 por el día de inicio).
  const diasTrabajadosUltimoMes = mismoMes
    ? fechaEgreso.getDate() - fechaIngreso.getDate() + 1
    : fechaEgreso.getDate() + 1;
  const pagoUltimoMes = Math.round(valorDiario * diasTrabajadosUltimoMes);

  // ── Descuentos proporcionales sobre los días del último mes ───────────────
  const { tasaAfp, descuentoAfp: descuentoAfpMensual, descuentoSalud: descuentoSaludMensual, descuentoAfc: descuentoAfcMensual } =
    calcularDescuentos({
      imponibleTotal,
      afp: in_.afp,
      prevision: in_.prevision,
      montoIsapre: in_.montoIsapre,
      contratoTipo: in_.contratoTipo,
    });

  let descuentosProporcionales = 0;
  let pagoUltimoMesNeto        = 0;

  if (!in_.remuneracionYaPagada) {
    // Calcular descuentos sobre el imponible proporcional de los días trabajados
    const imponibleProporcional = valorDiario * diasTrabajadosUltimoMes;
    const descPropAFP   = Math.round(imponibleProporcional * tasaAfp);
    const descPropSalud = in_.prevision === 'isapre'
      ? Math.round((in_.montoIsapre / 30) * diasTrabajadosUltimoMes)
      : Math.round(imponibleProporcional * FONASA_TASA);
    const descPropAFC = in_.contratoTipo === 'indefinido'
      ? Math.round(imponibleProporcional * AFC_TRAB_INDEF)
      : 0;
    descuentosProporcionales = descPropAFP + descPropSalud + descPropAFC;
    pagoUltimoMesNeto        = pagoUltimoMes - descuentosProporcionales;
  }

  // ── Horas extra sueltas adeudadas ─────────────────────────────────────────
  const pagoHorasExtraSueltas = in_.tieneHorasExtraSueltas
    ? Math.round(valorHE * horasExtraSueltasTotal)
    : 0;

  // ── Feriado proporcional ──────────────────────────────────────────────────
  const fechaDesdeVac = in_.ultimaFechaVacaciones
    ? localDate(in_.ultimaFechaVacaciones)
    : fechaIngreso;

  let diasFeriadoGanados: number;
  if (in_.contratoTipo === 'obra_faena') {
    const { dias } = calcularFeriadoObraFaena(fechaDesdeVac, fechaEgreso);
    diasFeriadoGanados = dias;
  } else {
    const { dias } = calcularFeriadoProporcional(
      fechaDesdeVac, fechaEgreso, in_.diasVacacionesAnuales ?? 15,
    );
    diasFeriadoGanados = dias;
  }
  // Proyectar días hábiles en calendario a partir del día siguiente al egreso
  const diaInicioVac = new Date(fechaEgreso.getTime() + 24 * 60 * 60 * 1000);
  const diasFeriadoCorridos = proyectarDiasHabiles(diaInicioVac, diasFeriadoGanados);
  const pagoFeriado = Math.round(diasFeriadoCorridos * valorDiario);

  // ── Años de servicio e indemnización ─────────────────────────────────────
  const anosServicio = calcularAnosServicio(fechaIngreso, fechaEgreso);
  const { montoPorAno, indemnizacionBase } = calcularIndemnizacion({
    anosServicio,
    imponibleTotal,
  });

  // ── Mes de aviso ──────────────────────────────────────────────────────────
  const mesAviso =
    in_.causal === '161_1' && !in_.recibioCarta30Dias ? imponibleTotal : 0;

  // ── Lucro cesante (obra/faena que no terminó) ─────────────────────────────
  let diasLucroCesante = 0;
  let lucroCesante = 0;
  if (in_.contratoTipo === 'obra_faena' && !in_.terminoFaena && in_.diasRestanteFaena > 0) {
    diasLucroCesante = in_.diasRestanteFaena;
    lucroCesante     = Math.round(in_.diasRestanteFaena * valorDiario);
  }

  // ── Recargo ───────────────────────────────────────────────────────────────
  const recargoPorcentaje = getRecargoPct(
    in_.causal,
    in_.tienePruebas,
    in_.causalEsCorrecta,
  );
  const montoRecargo = Math.round(indemnizacionBase * recargoPorcentaje / 100);

  // ── AFC empleador ─────────────────────────────────────────────────────────
  const afcEmpleadorPendiente = calcularAfcEmpleador({
    imponibleTotal,
    contratoTipo: in_.contratoTipo,
    causal: in_.causal,
    afcDescontadoEnFiniquito: in_.afcDescontadoEnFiniquito,
  });

  // ── Nulidad del despido ───────────────────────────────────────────────────
  // Cuenta desde el día de egreso (inclusive) hasta hoy
  let diasNulidad = 0;
  let montoNulidad = 0;
  if (in_.tieneIrregularidadesPlanillas) {
    // Desde el despido (incluido) hasta hoy (incluido) → +1 para incluir ambos extremos
    diasNulidad  = Math.max(0, Math.floor((hoy.getTime() - fechaEgreso.getTime()) / (24 * 60 * 60 * 1000)) + 1);
    montoNulidad = Math.round(diasNulidad * valorDiario);
  }

  // ── Descuentos sobre imponible mensual (solo si no pagaron los días) ──────
  // Si ya pagaron, estos descuentos ya fueron aplicados al momento del pago
  const descuentoAfp   = in_.remuneracionYaPagada ? 0 : descuentoAfpMensual;
  const descuentoSalud = in_.remuneracionYaPagada ? 0 : descuentoSaludMensual;
  const descuentoAfc   = in_.remuneracionYaPagada ? 0 : descuentoAfcMensual;

  const tributable     = Math.max(0, imponibleTotal - descuentoAfp - descuentoSalud - descuentoAfc);
  const impuestoRenta  = in_.remuneracionYaPagada ? 0 : calcularImpuestoRenta(tributable);
  const totalDescuentos = descuentoAfp + descuentoSalud + descuentoAfc + impuestoRenta;

  // ── Totales ───────────────────────────────────────────────────────────────
  // Si ya pagaron los días del último mes, no se incluyen en el finiquito
  const pagoUltimoMesEnFiniquito = in_.remuneracionYaPagada ? 0 : pagoUltimoMes;

  const totalBruto =
    pagoUltimoMesEnFiniquito +
    pagoHorasExtraSueltas +
    pagoFeriado +
    indemnizacionBase +
    mesAviso +
    lucroCesante;

  const totalNeto      = Math.round(totalBruto - totalDescuentos);
  const diferencia     = totalNeto - in_.montoFiniquitoFirmado;
  const totalReclamar  = Math.max(0, diferencia) + montoRecargo + afcEmpleadorPendiente + montoNulidad;

  // ── Alertas ───────────────────────────────────────────────────────────────
  const alertas: string[] = [];
  const recomendaciones: string[] = [];

  if (recargoPorcentaje > 0) {
    alertas.push(
      `Recargo del ${recargoPorcentaje}% sobre la indemnización (Art. 168 CT) = $${montoRecargo.toLocaleString('es-CL')}.`,
    );
  }
  if (afcEmpleadorPendiente > 0) {
    alertas.push(`AFC empleador no considerado = $${afcEmpleadorPendiente.toLocaleString('es-CL')}.`);
  }
  if (montoNulidad > 0) {
    alertas.push(
      `Nulidad del despido: ${diasNulidad} días × $${valorDiario.toLocaleString('es-CL')}/día = $${montoNulidad.toLocaleString('es-CL')}.`,
    );
  }
  if (lucroCesante > 0) {
    alertas.push(
      `Lucro cesante por ${diasLucroCesante} días restantes de faena = $${lucroCesante.toLocaleString('es-CL')}.`,
    );
  }
  if (in_.montoFiniquitoFirmado > 0 && diferencia > 1_000) {
    alertas.push(`El finiquito firmado le paga $${diferencia.toLocaleString('es-CL')} menos de lo que corresponde.`);
  }

  if (totalReclamar > 0) {
    recomendaciones.push('Puede demandar ante el Juzgado de Letras del Trabajo (plazo: 2 años desde el despido).');
  }
  recomendaciones.push('No firme el finiquito sin revisarlo. Puede firmarlo "con reserva de derechos".');
  if (anosServicio >= 1) {
    recomendaciones.push('Exija certificado de cotizaciones previsionales actualizado a la fecha del despido.');
  }

  return {
    imponibleBase,
    gratificacionMensual: gratificacion,
    imponibleTotal,
    valorMensualConBeneficios,
    valorDiario,
    diasTrabajadosUltimoMes,
    pagoUltimoMes,
    remuneracionYaPagada: in_.remuneracionYaPagada,
    descuentosProporcionales,
    pagoUltimoMesNeto,
    valorHoraExtra: valorHE,
    pagoHorasExtraSueltas,
    diasFeriadoGanados,
    diasFeriadoCorridos,
    pagoFeriado,
    anosServicio,
    montoPorAno,
    indemnizacionBase,
    mesAviso,
    diasLucroCesante,
    lucroCesante,
    recargoPorcentaje,
    montoRecargo,
    afcEmpleadorPendiente,
    diasNulidad,
    montoNulidad,
    descuentoAfp,
    descuentoSalud,
    descuentoAfc,
    impuestoRenta,
    totalDescuentos,
    totalBruto,
    totalNeto,
    montoFiniquitoFirmado: in_.montoFiniquitoFirmado,
    diferencia,
    totalReclamar,
    alertas,
    recomendaciones,
  };
}

// ─── 10. CÁLCULO COMPLETO LIQUIDACIÓN ────────────────────────────────────────

export interface InputLiquidacionV2 {
  contratoTipo: ContratoTipo;
  sueldoBase: number;
  bonos: number;
  tieneGratificacionMensual: boolean;
  horasExtraHoras: number;
  minutosExtra: number;              // minutos adicionales
  jornada: number;
  diasFestivos: number;
  domingos: number;
  movilizacion: number;
  colacion: number;
  otrosNoImponibles: number;
  afp: string;
  prevision: PrevisionTipo;
  montoIsapre: number;
  liquidoRecibido: number;
  anticipo: number;                  // anticipo de sueldo recibido
  otrosDescuentos: number;           // otros descuentos del mes
  asignacionFamiliar: number;        // monto ya calculado por cargas
  viajaOtraRegion: boolean;          // para alert de movilización
  empresaPagaPasajes: boolean;       // para alert de movilización
}

export function calcularLiquidacionV2(in_: InputLiquidacionV2): ResultadoLiquidacionV2 {
  // Horas extra con minutos convertidos
  const horasExtraTotal = in_.horasExtraHoras + (in_.minutosExtra / 60);

  const valorHE       = calcularValorHoraExtra({
    sueldoBase: in_.sueldoBase,
    tieneGratificacionMensual: in_.tieneGratificacionMensual,
    jornada: in_.jornada,
  });
  const pagoHorasExtra = Math.round(valorHE * horasExtraTotal);

  const valorDiarioBase  = Math.round(in_.sueldoBase / 30);
  const pagoDiasFestivos = Math.round(valorDiarioBase * in_.diasFestivos * 2);
  const pagoDomingos     = in_.domingos >= 3
    ? Math.round(valorDiarioBase * in_.domingos * 2)
    : 0;

  const { gratificacion, imponibleTotal } = calcularValorMensual({
    sueldoBase: in_.sueldoBase,
    bonos: in_.bonos,
    tieneGratificacionMensual: in_.tieneGratificacionMensual,
    horasExtraFijasMonto: pagoHorasExtra,
  });

  const totalHaberes =
    imponibleTotal +
    in_.asignacionFamiliar +
    in_.movilizacion +
    in_.colacion +
    in_.otrosNoImponibles +
    pagoDiasFestivos +
    pagoDomingos;

  const { descuentoAfp, descuentoSalud, descuentoAfc } = calcularDescuentos({
    imponibleTotal,
    afp: in_.afp,
    prevision: in_.prevision,
    montoIsapre: in_.montoIsapre,
    contratoTipo: in_.contratoTipo,
  });

  const tributable      = Math.max(0, imponibleTotal - descuentoAfp - descuentoSalud - descuentoAfc);
  const impuestoRenta   = calcularImpuestoRenta(tributable);
  const totalDescuentosCorrecto =
    descuentoAfp + descuentoSalud + descuentoAfc + impuestoRenta + in_.anticipo + in_.otrosDescuentos;

  const liquidoCalculado = Math.round(totalHaberes - totalDescuentosCorrecto);
  const diferencia       = liquidoCalculado - in_.liquidoRecibido;
  const hayError         = Math.abs(diferencia) > 1_000;

  const errores: string[]       = [];
  const observaciones: string[] = [];
  const alertasInternas: string[] = [];

  // ── Alerta interna: diferencia de liquidación ─────────────────────────────
  if (diferencia > 1_000) {
    alertasInternas.push(
      `ALERTA INTERNA: Liquidación pagada en menos — diferencia de $${diferencia.toLocaleString('es-CL')} a favor del trabajador.`,
    );
    errores.push(
      `El empleador le debe $${diferencia.toLocaleString('es-CL')} adicionales según el cálculo.`,
    );
    errores.push('Solicite reliquidación por escrito al empleador o la Inspección del Trabajo.');
  } else if (diferencia < -1_000) {
    observaciones.push(
      `Recibió $${Math.abs(diferencia).toLocaleString('es-CL')} más de lo calculado. Verifique si hay conceptos adicionales no ingresados.`,
    );
  } else {
    observaciones.push('La liquidación cuadra con los datos ingresados. ✓');
  }

  if (in_.tieneGratificacionMensual) {
    observaciones.push(
      `Gratificación mensual: $${gratificacion.toLocaleString('es-CL')} (tope legal $${(TOPE_GRAT_MENSUAL).toLocaleString('es-CL')}/mes).`,
    );
  }
  if (in_.domingos > 0 && in_.domingos < 3) {
    observaciones.push(
      `Trabajó ${in_.domingos} domingo(s) — no alcanza el umbral de 3 para recargo automático; verifique su contrato.`,
    );
  }

  // ── Alertas de evasión de cotizaciones ───────────────────────────────────
  if (in_.movilizacion > 25_000) {
    if (in_.viajaOtraRegion && in_.empresaPagaPasajes) {
      alertasInternas.push(
        `ALERTA INTERNA EVASIÓN: Movilización $${in_.movilizacion.toLocaleString('es-CL')} — viaje a otra región y empresa paga pasajes. Podría haber evasión de cotizaciones.`,
      );
    } else if (in_.movilizacion > 50_000) {
      errores.push(
        `⚠️ Movilización de $${in_.movilizacion.toLocaleString('es-CL')} supera $50.000: podría existir evasión de cotizaciones.`,
      );
    } else {
      alertasInternas.push(
        `ALERTA INTERNA: Movilización $${in_.movilizacion.toLocaleString('es-CL')} supera $25.000. Verificar posible evasión.`,
      );
    }
  }

  if (in_.colacion > 30_000) {
    errores.push(
      `⚠️ Colación de $${in_.colacion.toLocaleString('es-CL')} supera $30.000: podría existir evasión de cotizaciones.`,
    );
    alertasInternas.push(
      `ALERTA INTERNA EVASIÓN: Colación $${in_.colacion.toLocaleString('es-CL')} supera $30.000.`,
    );
  }

  if (in_.otrosNoImponibles > 0) {
    alertasInternas.push(
      `ALERTA INTERNA: Hay bonos no imponibles por $${in_.otrosNoImponibles.toLocaleString('es-CL')} — podría haber evasión de cotizaciones.`,
    );
  }

  return {
    sueldoBase: in_.sueldoBase,
    gratificacion,
    bonos: in_.bonos,
    pagoHorasExtra,
    pagoDiasFestivos,
    pagoDomingos,
    asignacionFamiliar: in_.asignacionFamiliar,
    movilizacion: in_.movilizacion,
    colacion: in_.colacion,
    otrosNoImponibles: in_.otrosNoImponibles,
    imponibleTotal,
    totalHaberes,
    afpCorrecto: descuentoAfp,
    saludCorrecto: descuentoSalud,
    afcCorrecto: descuentoAfc,
    impuestoRenta,
    anticipo: in_.anticipo,
    otrosDescuentos: in_.otrosDescuentos,
    totalDescuentosCorrecto,
    liquidoCalculado,
    liquidoRecibido: in_.liquidoRecibido,
    diferencia,
    hayError,
    errores,
    observaciones,
    alertasInternas,
  };
}
