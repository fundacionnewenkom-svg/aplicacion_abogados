// ─────────────────────────────────────────────
// Tipos del dominio: Calculadora Laboral Chilena
// ─────────────────────────────────────────────

export type CalculationType = 'finiquito' | 'liquidacion' | 'planillas';

export type AlertType = 'warn' | 'info' | 'err';

// ── Finiquito ─────────────────────────────────

export interface FiniquitoInputData {
  sueldo: number;
  fechaIngreso: string;
  fechaEgreso: string;
  causaTermino: string;
  diasFeriado: number;
  horasExtra: number;
  recargo: number;
}

export interface FiniquitoResult {
  totalRecuperar: number;
  feriadoProporcional: number;
  diasFeriado: number;
  valorDia: number;
  horasExtraTotal: number;
  indemnizacionAnios: number;
  aniosServicio: number;
  recargo: number;
  recargoPct: number;
  mesAviso: number;
  afc: number;
  lucroCesante: number;
  descuentos: number;
  detalleCalculo?: string;
  alertas: string[];
  recomendacion?: string;
  error?: boolean;
}

// ── Liquidación ───────────────────────────────

export interface LiquidacionInputData {
  sueldoBase: number;
  liqMov: number;
  liqCol: number;
  liqAfp: string;
  liqPrev: 'isapre' | 'fonasa';
  liqAfpTasa: number;
  liqSaludMonto: number;
  horasExtra: number;
  festivos: number;
  domingos: number;
  liquidoRecibido: number;
}

export interface LiquidacionResult {
  hayError: boolean;
  diferencia: number;
  liquidoCalculado: number;
  liquidoRecibido: number;
  imponible: number;
  gratificacionMes: number;
  horasExtraTotal: number;
  festivosTotal: number;
  domingosTotal: number;
  descuentoAFP: number;
  descuentoSalud: number;
  descuentoAFC: number;
  detalleCalculo?: string;
  alertas: string[];
  recomendacion?: string;
  error?: boolean;
}

// ── Planillas / Nulidad ───────────────────────

export interface PlanillasInputData {
  plaAfp: string;
  plaPrev: 'isapre' | 'fonasa';
  plaAfpDesc: number;
  plaSalDesc: number;
  plaDesp: boolean;
  plaSueldo: number;
  plaImp: number;
  fechaDesp?: string;
}

export interface PlanillasResult {
  irregularidadesAFC: boolean;
  errorAfpDesc: boolean;
  errorSaludDesc: boolean;
  hayNulidad: boolean;
  totalIrregularidades: number;
  detalleAFC?: string;
  diferenciaAFP: number;
  diferenciaSalud: number;
  montoNulidad: number;
  diasNulidad: number;
  detalleCalculo?: string;
  alertas: string[];
  recomendacion?: string;
  error?: boolean;
}

// ── Estado global del wizard ──────────────────

export type AnyResult = FiniquitoResult | LiquidacionResult | PlanillasResult;
export type AnyInputData = FiniquitoInputData | LiquidacionInputData | PlanillasInputData;

export interface CalculatorState {
  type: CalculationType | null;
  step: number;
  data: Partial<FiniquitoInputData & LiquidacionInputData & PlanillasInputData>;
  result: AnyResult | null;
  runningTotal: number;
  isCalculating: boolean;
}
