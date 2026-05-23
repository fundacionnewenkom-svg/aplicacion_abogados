// Motor de cálculo V2 — Ley Laboral Chilena
// Cubre: finiquito (todas las causales 159/160/161), liquidación mensual

import { getAfpRate } from './afpRates';
import { calcularImpuestoRenta } from './taxTable';
import type {
  ContratoTipo,
  CausalV2,
  PrevisionTipo,
  ResultadoFiniquitoV2,
  ResultadoLiquidacionV2,
} from '@/types/v2';

// ─── Constantes 2025 ─────────────────────────────────────────────────────────
const IMM_2025 = 510_966;
const UF_2025  = 38_500;          // UF aproximada — actualizar mensualmente
const TOPE_GRAT_MENSUAL = (IMM_2025 * 4.75) / 12;   // ≈ 202.467
const TOPE_INDEM_UF     = 90 * UF_2025;              // ≈ 3.465.000
const TOPE_INDEM_ANOS   = 11;
const FONASA_TASA       = 0.07;
const AFC_TRAB_INDEF    = 0.006;  // trabajador indefinido
const AFC_EMP_INDEF     = 0.024;  // empleador indefinido
const AFC_PLAZO_OBRA    = 0.03;   // empleador plazo/obra (todo empleador)

// ─── 1. Valor mensual imponible ───────────────────────────────────────────────
export function calcularValorMensual(p: {
  sueldoBase: number;
  bonos: number;
  tieneGratificacionMensual: boolean;
  horasExtraFijasMonto?: number;  // monto mensual fijo de HE permanentes
}) {
  const imponibleBase = p.sueldoBase + p.bonos + (p.horasExtraFijasMonto ?? 0);
  const gratificacion = p.tieneGratificacionMensual
    ? Math.min(imponibleBase * 0.25, TOPE_GRAT_MENSUAL)
    : 0;
  const imponibleTotal = imponibleBase + gratificacion;
  return { imponibleBase, gratificacion, imponibleTotal };
}

// ─── 2. Valor hora extra ──────────────────────────────────────────────────────
// Fórmula: (sueldoBase × 1.25) / 30 × 7 / jornada × 1.5 (recargo 50%)
export function calcularValorHoraExtra(p: {
  sueldoBase: number;
  tieneGratificacionMensual: boolean;
  jornada: number;
}): number {
  const base = p.tieneGratificacionMensual ? p.sueldoBase * 1.25 : p.sueldoBase;
  return Math.round((base / 30) * (7 / p.jornada) * 1.5);
}

// ─── 3. Años de servicio (regla 6 meses) ──────────────────────────────────────
// - Primer año: mismo día/mes del año siguiente
// - Desde 1a 6m: suma 1 año más (a 2a 6m ya suma 3, etc.)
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

// ─── 4a. Feriado proporcional — indefinido / plazo fijo ───────────────────────
// Cuenta meses completos × 1.25 + días restantes × (1.25/30)
export function calcularFeriadoProporcional(fechaDesde: Date, fechaHasta: Date) {
  const msPerDay   = 24 * 60 * 60 * 1000;
  const msPerMonth = 30.44 * msPerDay;

  const totalMs       = Math.max(0, fechaHasta.getTime() - fechaDesde.getTime());
  const mesesCompletos = Math.floor(totalMs / msPerMonth);
  const diasRestantes  = Math.floor((totalMs - mesesCompletos * msPerMonth) / msPerDay);

  const dias = mesesCompletos * 1.25 + diasRestantes * (1.25 / 30);
  return { dias: Math.max(0, dias) };
}

// ─── 4b. Feriado obra/faena — 2.5 días por cada 15 trabajados o fracción ──────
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
  const montoPorAno      = Math.min(p.imponibleTotal, TOPE_INDEM_UF);
  const anos             = Math.min(p.anosServicio, TOPE_INDEM_ANOS);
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
    case '159_2': return 0;                            // renuncia — sin recargo
    case '159_4': return causalEsCorrecta ? 0 : 50;   // causal mal invocada → 50%
    case '159_5': return 0;                            // obra terminada — sin recargo
    case '160_1a': return tienePruebas ? 100 : 0;     // conducta grave
    case '160_1b': return tienePruebas ? 80  : 0;     // conducta no grave
    case '160_3':  return tienePruebas ? 80  : 0;     // inasistencias
    case '160_4':  return tienePruebas ? 80  : 0;     // abandono
    case '160_5':  return tienePruebas ? 100 : 0;     // daño material
    case '160_6':  return tienePruebas ? 100 : 0;     // injuria grave
    case '160_7':  return tienePruebas ? 80  : 0;     // incumplimiento grave
    case '161_1':  return 30;                          // necesidades empresa
    default:       return 0;
  }
}

// ─── 7. AFC empleador que debe incluirse en lo que corresponde ────────────────
export function calcularAfcEmpleador(p: {
  imponibleTotal: number;
  contratoTipo: ContratoTipo;
  causal: CausalV2;
  afcDescontadoEnFiniquito?: number;
}): number {
  if (p.causal !== '161_1') return 0;  // solo aplica para necesidades empresa
  const tasa = p.contratoTipo === 'indefinido' ? AFC_EMP_INDEF : AFC_PLAZO_OBRA;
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
  const tasaAfp     = getAfpRate(p.afp);
  const descuentoAfp = Math.round(p.imponibleTotal * tasaAfp);

  const descuentoSalud = p.prevision === 'isapre'
    ? Math.round(p.montoIsapre)
    : Math.round(p.imponibleTotal * FONASA_TASA);

  // Solo trabajador indefinido cotiza 0.6% AFC en la nómina
  const descuentoAfc = p.contratoTipo === 'indefinido'
    ? Math.round(p.imponibleTotal * AFC_TRAB_INDEF)
    : 0;

  return { descuentoAfp, descuentoSalud, descuentoAfc };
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
  cantidadHorasExtraFijas: number;
  tieneHorasExtraSueltas: boolean;
  cantidadHorasExtraSueltas: number;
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
  terminoFaena: boolean;
  diasRestanteFaena: number;
  montoFiniquitoFirmado: number;
  tieneIrregularidadesPlanillas: boolean;
  afcDescontadoEnFiniquito: number;
}

export function calcularFiniquitoV2(in_: InputFiniquitoV2): ResultadoFiniquitoV2 {
  const fechaIngreso = new Date(in_.fechaIngreso);
  const fechaEgreso  = new Date(in_.fechaEgreso);
  const hoy          = new Date();

  // ── Valor hora extra fija mensual ────────────────────────────────────────
  const valorHE = calcularValorHoraExtra({
    sueldoBase: in_.sueldoBase,
    tieneGratificacionMensual: in_.tieneGratificacionMensual,
    jornada: in_.jornada,
  });
  const heMontoFijo = in_.tieneHorasExtraFijas
    ? Math.round(valorHE * in_.cantidadHorasExtraFijas)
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

  // ── Días trabajados último mes ────────────────────────────────────────────
  const diasTrabajadosUltimoMes = fechaEgreso.getDate();
  const pagoUltimoMes = Math.round(valorDiario * diasTrabajadosUltimoMes);

  // ── Horas extra sueltas adeudadas ─────────────────────────────────────────
  const pagoHorasExtraSueltas = in_.tieneHorasExtraSueltas
    ? Math.round(valorHE * in_.cantidadHorasExtraSueltas)
    : 0;

  // ── Feriado proporcional ──────────────────────────────────────────────────
  const fechaDesdeVac = in_.ultimaFechaVacaciones
    ? new Date(in_.ultimaFechaVacaciones)
    : fechaIngreso;

  let diasFeriadoGanados: number;
  if (in_.contratoTipo === 'obra_faena') {
    const { dias } = calcularFeriadoObraFaena(fechaDesdeVac, fechaEgreso);
    diasFeriadoGanados = dias;
  } else {
    const { dias } = calcularFeriadoProporcional(fechaDesdeVac, fechaEgreso);
    diasFeriadoGanados = dias;
  }
  const pagoFeriado = Math.round(Math.ceil(diasFeriadoGanados) * valorDiario);

  // ── Años de servicio e indemnización ─────────────────────────────────────
  const anosServicio = calcularAnosServicio(fechaIngreso, fechaEgreso);
  const { montoPorAno, indemnizacionBase } = calcularIndemnizacion({
    anosServicio,
    imponibleTotal,
  });

  // ── Mes de aviso ──────────────────────────────────────────────────────────
  // 161_1 sin carta = un mes de aviso
  const mesAviso =
    in_.causal === '161_1' && !in_.recibioCarta30Dias ? imponibleTotal : 0;

  // También aplica si era indefinido y se invocó causal incorrecta (a criterio)
  // Por ahora: solo 161_1 sin carta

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
  let diasNulidad = 0;
  let montoNulidad = 0;
  if (in_.tieneIrregularidadesPlanillas) {
    const diaSig = new Date(fechaEgreso);
    diaSig.setDate(diaSig.getDate() + 1);
    diasNulidad  = Math.max(0, Math.floor((hoy.getTime() - diaSig.getTime()) / (24 * 60 * 60 * 1000)));
    montoNulidad = Math.round(diasNulidad * valorDiario);
  }

  // ── Descuentos ────────────────────────────────────────────────────────────
  const { descuentoAfp, descuentoSalud, descuentoAfc } = calcularDescuentos({
    imponibleTotal,
    afp: in_.afp,
    prevision: in_.prevision,
    montoIsapre: in_.montoIsapre,
    contratoTipo: in_.contratoTipo,
  });
  const tributable = Math.max(0, imponibleTotal - descuentoAfp - descuentoSalud - descuentoAfc);
  const impuestoRenta = calcularImpuestoRenta(tributable);
  const totalDescuentos = descuentoAfp + descuentoSalud + descuentoAfc + impuestoRenta;

  // ── Totales ───────────────────────────────────────────────────────────────
  const totalBruto =
    pagoUltimoMes +
    pagoHorasExtraSueltas +
    pagoFeriado +
    indemnizacionBase +
    mesAviso +
    lucroCesante;
  const totalNeto = Math.round(totalBruto - totalDescuentos);
  const diferencia = totalNeto - in_.montoFiniquitoFirmado;
  const totalReclamar = Math.max(0, diferencia) + montoRecargo + afcEmpleadorPendiente + montoNulidad;

  // ── Alertas ───────────────────────────────────────────────────────────────
  const alertas: string[] = [];
  const recomendaciones: string[] = [];

  if (recargoPorcentaje > 0) {
    alertas.push(
      `Recargo del ${recargoPorcentaje}% sobre la indemnización (Art. 168 CT) = $${montoRecargo.toLocaleString('es-CL')}.`,
    );
  }
  if (afcEmpleadorPendiente > 0) {
    alertas.push(
      `AFC empleador no considerado = $${afcEmpleadorPendiente.toLocaleString('es-CL')}.`,
    );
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
    valorHoraExtra: valorHE,
    pagoHorasExtraSueltas,
    diasFeriadoGanados,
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
}

export function calcularLiquidacionV2(in_: InputLiquidacionV2): ResultadoLiquidacionV2 {
  const valorHE    = calcularValorHoraExtra({
    sueldoBase: in_.sueldoBase,
    tieneGratificacionMensual: in_.tieneGratificacionMensual,
    jornada: in_.jornada,
  });
  const pagoHorasExtra = Math.round(valorHE * in_.horasExtraHoras);

  // Días festivos y domingos: se pagan doble (valor diario × 2)
  const valorDiarioBase = Math.round(in_.sueldoBase / 30);
  const pagoDiasFestivos = Math.round(valorDiarioBase * in_.diasFestivos * 2);
  // Domingos solo aplican si son 3 o más en el mes (no contractuales)
  const pagoDomingos = in_.domingos >= 3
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
  const tributable    = Math.max(0, imponibleTotal - descuentoAfp - descuentoSalud - descuentoAfc);
  const impuestoRenta = calcularImpuestoRenta(tributable);
  const totalDescuentos = descuentoAfp + descuentoSalud + descuentoAfc + impuestoRenta;

  const liquidoCalculado = Math.round(totalHaberes - totalDescuentos);
  const diferencia       = liquidoCalculado - in_.liquidoRecibido;
  const hayError         = Math.abs(diferencia) > 1_000;

  const errores: string[]      = [];
  const observaciones: string[] = [];

  if (diferencia > 1_000) {
    errores.push(
      `El empleador le debe $${diferencia.toLocaleString('es-CL')} adicionales según el cálculo.`,
    );
    errores.push('Solicite reliquidación por escrito al empleador o la Inspección del Trabajo.');
  } else if (diferencia < -1_000) {
    observaciones.push(
      `Recibió $${Math.abs(diferencia).toLocaleString('es-CL')} más de lo calculado. Verifique si hay conceptos adicionales no ingresados (bonos variables, comisiones, etc.).`,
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

  return {
    sueldoBase: in_.sueldoBase,
    gratificacion,
    bonos: in_.bonos,
    pagoHorasExtra,
    pagoDiasFestivos,
    pagoDomingos,
    movilizacion: in_.movilizacion,
    colacion: in_.colacion,
    otrosNoImponibles: in_.otrosNoImponibles,
    imponibleTotal,
    totalHaberes,
    afpCorrecto: descuentoAfp,
    saludCorrecto: descuentoSalud,
    afcCorrecto: descuentoAfc,
    impuestoRenta,
    totalDescuentosCorrecto: totalDescuentos,
    liquidoCalculado,
    liquidoRecibido: in_.liquidoRecibido,
    diferencia,
    hayError,
    errores,
    observaciones,
  };
}
