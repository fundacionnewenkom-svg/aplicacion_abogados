// ─── V2 Types ────────────────────────────────────────────────────────────────

export type ContratoTipo = 'indefinido' | 'plazo_fijo' | 'obra_faena';
export type PrevisionTipo = 'fonasa' | 'isapre';

export type CausalV2 =
  | '159_2'   // Renuncia voluntaria
  | '159_4'   // Vencimiento del plazo convenido
  | '159_5'   // Conclusión del trabajo / obra o faena
  | '160_1a'  // Conducta indebida de carácter grave (100%)
  | '160_1b'  // Conducta indebida no grave (80%)
  | '160_3'   // Inasistencias injustificadas (80%)
  | '160_4'   // Abandono del trabajo (80%)
  | '160_5'   // Daño material intencional (100%)
  | '160_6'   // Injuria grave al empleador o familiares (100%)
  | '160_7'   // Incumplimiento grave de obligaciones (80%)
  | '161_1';  // Necesidades de la empresa (30% + AFC)

export type DocTipo =
  | 'contrato'
  | 'anexo'
  | 'carta_aviso'
  | 'finiquito'
  | 'liquidacion'
  | 'transferencia';

export interface DocSubido {
  tipo: DocTipo;
  nombre: string;
  base64: string;
  mediaType: string;
}

export interface DatosExtraidos {
  // Contrato / anexos
  fechaIngreso?: string;
  contratoTipo?: ContratoTipo;
  sueldoBase?: number;
  bonos?: number;
  tieneGratificacionMensual?: boolean;
  tieneHorasExtraFijas?: boolean;
  cantidadHorasExtraFijas?: number;
  movilizacion?: number;
  colacion?: number;
  afp?: string;
  prevision?: PrevisionTipo;
  montoIsapre?: number;
  jornada?: number;
  // Carta de aviso
  causal?: CausalV2;
  fechaCartaAviso?: string;
  // Finiquito
  fechaEgreso?: string;
  montoFiniquitoFirmado?: number;
  afcDescontado?: number;
  // Liquidación
  liquidoRecibido?: number;
  // Período extraído (para UI)
  periodo?: string;
}

// ─── Wizard steps (state machine) ────────────────────────────────────────────

export type WizardStep =
  | 'upload'
  | 'tipo_contrato'
  | 'fechas'
  | 'vacaciones'
  | 'causal'
  | 'causal_correcta'         // ¿Era correcta la causal? (159_4)
  | 'tiene_pruebas'           // ¿Tiene pruebas? (160_*)
  | 'termino_faena'           // ¿Terminó la faena? (159_5)
  | 'dias_restante_faena'     // Días restantes si no terminó
  | 'recibio_carta'           // ¿Recibió carta con 30 días? (161_1)
  | 'remuneracion'
  | 'horas_extra'
  | 'beneficios'
  | 'prevision'
  | 'finiquito_firmado'
  | 'planillas'
  // Liquidación
  | 'liq_remuneracion'
  | 'liq_extras'
  | 'liq_beneficios'
  | 'liq_prevision'
  | 'liq_liquido'
  | 'resultado';

export interface FormStateV2 {
  step: WizardStep;

  // Documentos
  docs: DocSubido[];
  datosExtraidos: DatosExtraidos;
  docsProcessed: boolean;
  extracting: boolean;

  // Tipo de cálculo (finiquito | liquidacion)
  tipoCalculo: 'finiquito' | 'liquidacion';

  // Contrato
  contratoTipo: ContratoTipo | '';
  fechaIngreso: string;
  fechaEgreso: string;

  // Vacaciones
  ultimaFechaVacaciones: string;  // desde cuándo contar feriado proporcional

  // Causal (finiquito)
  causal: CausalV2 | '';
  causalEsCorrecta: boolean | null;
  tienePruebas: boolean | null;
  terminoFaena: boolean | null;
  diasRestanteFaena: string;
  recibioCarta30Dias: boolean | null;

  // Remuneración
  sueldoBase: string;
  bonos: string;
  tieneGratificacionMensual: boolean;

  // Horas extra
  tieneHorasExtraFijas: boolean;
  cantidadHorasExtraFijas: string;
  tieneHorasExtraSueltas: boolean;
  cantidadHorasExtraSueltas: string;
  jornada: '40' | '42' | '45';

  // Beneficios no imponibles
  movilizacion: string;
  colacion: string;
  otrosNoImponibles: string;

  // Previsión
  afp: string;
  prevision: PrevisionTipo | '';
  montoIsapre: string;

  // Finiquito firmado
  montoFiniquitoFirmado: string;

  // Planillas
  tieneIrregularidadesPlanillas: boolean;

  // Liquidación extras
  horasExtraHoras: string;
  diasFestivos: string;
  domingos: string;
  liquidoRecibido: string;

  errors: Partial<Record<string, string>>;
}

// ─── Result types ─────────────────────────────────────────────────────────────

export interface ResultadoFiniquitoV2 {
  // Valores base
  imponibleBase: number;
  gratificacionMensual: number;
  imponibleTotal: number;
  valorMensualConBeneficios: number;
  valorDiario: number;

  // Último mes
  diasTrabajadosUltimoMes: number;
  pagoUltimoMes: number;

  // Horas extra adeudadas
  valorHoraExtra: number;
  pagoHorasExtraSueltas: number;

  // Feriado proporcional
  diasFeriadoGanados: number;
  pagoFeriado: number;

  // Indemnización por años de servicio
  anosServicio: number;
  montoPorAno: number;
  indemnizacionBase: number;

  // Mes de aviso
  mesAviso: number;

  // Lucro cesante (obra/faena)
  diasLucroCesante: number;
  lucroCesante: number;

  // Recargo
  recargoPorcentaje: number;
  montoRecargo: number;

  // AFC empleador
  afcEmpleadorPendiente: number;

  // Nulidad del despido
  diasNulidad: number;
  montoNulidad: number;

  // Descuentos
  descuentoAfp: number;
  descuentoSalud: number;
  descuentoAfc: number;
  impuestoRenta: number;
  totalDescuentos: number;

  // Totales
  totalBruto: number;
  totalNeto: number;
  montoFiniquitoFirmado: number;
  diferencia: number;
  totalReclamar: number;

  alertas: string[];
  recomendaciones: string[];
}

export interface ResultadoLiquidacionV2 {
  sueldoBase: number;
  gratificacion: number;
  bonos: number;
  pagoHorasExtra: number;
  pagoDiasFestivos: number;
  pagoDomingos: number;
  movilizacion: number;
  colacion: number;
  otrosNoImponibles: number;
  imponibleTotal: number;
  totalHaberes: number;

  afpCorrecto: number;
  saludCorrecto: number;
  afcCorrecto: number;
  impuestoRenta: number;
  totalDescuentosCorrecto: number;

  liquidoCalculado: number;
  liquidoRecibido: number;
  diferencia: number;
  hayError: boolean;

  errores: string[];
  observaciones: string[];
}
