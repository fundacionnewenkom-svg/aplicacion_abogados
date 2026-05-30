'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';
import { FormField } from '@/components/ui/FormField';
import { AFP_NAMES } from '@/utils/afpRates';
import { parseCurrencyInput } from '@/utils/formatters';
import { calcularFiniquitoV2 } from '@/utils/calculations-v2';
import { MultiDocUpload } from '@/components/v2/MultiDocUpload';
import { ResultadoFiniquitoV2 } from '@/components/v2/ResultadoFiniquitoV2';
import type { FormStateV2, DatosExtraidos, ResultadoFiniquitoV2 as TResult } from '@/types/v2';

// ─── Opciones ────────────────────────────────────────────────────────────────

const CAUSALES = [
  { value: '159_2',  label: 'Renuncia voluntaria (Art. 159 N°2)' },
  { value: '159_4',  label: 'Vencimiento del plazo (Art. 159 N°4)' },
  { value: '159_5',  label: 'Conclusión del trabajo / obra o faena (Art. 159 N°5)' },
  { value: '160_1a', label: 'Conducta indebida de carácter GRAVE (Art. 160 N°1)' },
  { value: '160_1b', label: 'Conducta indebida NO grave (Art. 160 N°1)' },
  { value: '160_3',  label: 'Inasistencias injustificadas (Art. 160 N°3)' },
  { value: '160_4',  label: 'Abandono del trabajo (Art. 160 N°4)' },
  { value: '160_5',  label: 'Daño material intencional (Art. 160 N°5)' },
  { value: '160_6',  label: 'Injuria grave al empleador (Art. 160 N°6)' },
  { value: '160_7',  label: 'Incumplimiento grave de obligaciones (Art. 160 N°7)' },
  { value: '161_1',  label: 'Necesidades de la empresa (Art. 161 N°1)' },
];

const CONTRATOS = [
  { value: 'indefinido',  label: 'Contrato indefinido' },
  { value: 'plazo_fijo',  label: 'Contrato a plazo fijo' },
  { value: 'obra_faena',  label: 'Contrato por obra o faena' },
];

const SI_NO = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
];

const JORNADAS = [
  { value: '45', label: '45 horas (antes de 2024)' },
  { value: '44', label: '44 horas (transición)' },
  { value: '42', label: '42 horas (transición)' },
  { value: '40', label: '40 horas (desde 2024)' },
];

// ─── Estado inicial ───────────────────────────────────────────────────────────

const EMPTY: FormStateV2 = {
  step: 'upload',
  docs: [], datosExtraidos: {}, docsProcessed: false, extracting: false,
  tipoCalculo: 'finiquito',
  contratoTipo: '', fechaIngreso: '', fechaEgreso: '',
  ultimaFechaVacaciones: '',
  tieneFeriadoProgresivo: false, diasVacacionesAnuales: '15',
  causal: '', causalEsCorrecta: null, tienePruebas: null,
  terminoFaena: null, diasRestanteFaena: '', recibioCarta30Dias: null,
  sueldoBase: '', bonos: '', tieneGratificacionMensual: true,
  tieneHorasExtraFijas: false, cantidadHorasExtraFijas: '', minutosExtraFijos: '',
  tieneHorasExtraSueltas: false, cantidadHorasExtraSueltas: '', minutosExtraSueltos: '',
  jornada: '45',
  movilizacion: '', colacion: '', otrosNoImponibles: '',
  afp: '', prevision: '', montoIsapre: '',
  montoFiniquitoFirmado: '',
  tieneIrregularidadesPlanillas: false,
  remuneracionYaPagada: null,
  horasExtraHoras: '', minutosExtra: '', diasFestivos: '', domingos: '', liquidoRecibido: '',
  errors: {},
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function prefill(state: FormStateV2, data: DatosExtraidos): FormStateV2 {
  return {
    ...state,
    contratoTipo:              data.contratoTipo  ?? state.contratoTipo,
    fechaIngreso:              data.fechaIngreso  ?? state.fechaIngreso,
    fechaEgreso:               data.fechaEgreso   ?? state.fechaEgreso,
    sueldoBase:                data.sueldoBase    != null ? String(data.sueldoBase)    : state.sueldoBase,
    bonos:                     data.bonos         != null ? String(data.bonos)         : state.bonos,
    movilizacion:              data.movilizacion  != null ? String(data.movilizacion)  : state.movilizacion,
    colacion:                  data.colacion      != null ? String(data.colacion)      : state.colacion,
    tieneGratificacionMensual: data.tieneGratificacionMensual ?? state.tieneGratificacionMensual,
    afp:                       data.afp           ?? state.afp,
    prevision:                 data.prevision     ?? state.prevision,
    montoIsapre:               data.montoIsapre   != null ? String(data.montoIsapre)   : state.montoIsapre,
    causal:                    data.causal        ?? state.causal,
    montoFiniquitoFirmado:     data.montoFiniquitoFirmado != null
      ? String(data.montoFiniquitoFirmado) : state.montoFiniquitoFirmado,
    jornada: data.jornada != null ? String(data.jornada) as '40'|'42'|'44'|'45' : state.jornada,
  };
}

function nextStepAfterCausal(causal: string): FormStateV2['step'] {
  if (causal === '159_4') return 'causal_correcta';
  if (causal === '159_5') return 'termino_faena';
  if (causal.startsWith('160')) return 'tiene_pruebas';
  if (causal === '161_1') return 'recibio_carta';
  return 'vacaciones';
}

// ─── Helper de progreso ───────────────────────────────────────────────────────

function getStepProgress(s: FormStateV2): { num: number; total: number } {
  const base: FormStateV2['step'][] = ['tipo_contrato', 'fechas', 'causal'];
  if (s.causal === '159_4') base.push('causal_correcta');
  if (s.causal === '159_5') {
    base.push('termino_faena');
    if (s.terminoFaena === false) base.push('dias_restante_faena');
  }
  if (s.causal?.startsWith('160')) base.push('tiene_pruebas');
  if (s.causal === '161_1') base.push('recibio_carta');
  base.push('vacaciones', 'remuneracion', 'horas_extra', 'beneficios', 'prevision',
            'finiquito_firmado', 'planillas', 'remuneracion_pagada');
  const idx = base.indexOf(s.step);
  return { num: Math.max(1, idx + 1), total: base.length };
}

// ─── Componente principal ─────────────────────────────────────────────────────

interface Props { onRestart: () => void; isAdmin?: boolean }

export function FiniquitoAgenteV2({ onRestart, isAdmin = false }: Props) {
  const [s, setS]           = useState<FormStateV2>(EMPTY);
  const [result, setResult] = useState<TResult | null>(null);

  const upd = (field: keyof FormStateV2, val: unknown) =>
    setS(prev => ({ ...prev, [field]: val, errors: { ...prev.errors, [field]: '' } }));

  const err = (field: string, msg: string) =>
    setS(prev => ({ ...prev, errors: { ...prev.errors, [field]: msg } }));

  // ── Validaciones por paso ──────────────────────────────────────────────────
  const validateAndNext = () => {
    switch (s.step) {
      case 'tipo_contrato':
        if (!s.contratoTipo) { err('contratoTipo', 'Seleccione el tipo de contrato'); return; }
        setS(prev => ({ ...prev, step: 'fechas' }));
        break;

      case 'fechas':
        if (!s.fechaIngreso) { err('fechaIngreso', 'Ingrese la fecha de ingreso'); return; }
        if (!s.fechaEgreso)  { err('fechaEgreso',  'Ingrese la fecha de egreso');  return; }
        if (s.fechaEgreso <= s.fechaIngreso) { err('fechaEgreso', 'El egreso debe ser posterior al ingreso'); return; }
        setS(prev => ({ ...prev, step: 'causal' }));
        break;

      case 'causal':
        if (!s.causal) { err('causal', 'Seleccione la causal'); return; }
        setS(prev => ({ ...prev, step: nextStepAfterCausal(s.causal) }));
        break;

      case 'causal_correcta':
        if (s.causalEsCorrecta === null) { err('causalEsCorrecta', 'Seleccione una opción'); return; }
        setS(prev => ({ ...prev, step: 'vacaciones' }));
        break;

      case 'tiene_pruebas':
        if (s.tienePruebas === null) { err('tienePruebas', 'Seleccione una opción'); return; }
        setS(prev => ({ ...prev, step: 'vacaciones' }));
        break;

      case 'termino_faena':
        if (s.terminoFaena === null) { err('terminoFaena', 'Seleccione una opción'); return; }
        if (!s.terminoFaena) { setS(prev => ({ ...prev, step: 'dias_restante_faena' })); return; }
        setS(prev => ({ ...prev, step: 'vacaciones' }));
        break;

      case 'dias_restante_faena':
        if (!s.diasRestanteFaena) { err('diasRestanteFaena', 'Ingrese los días restantes'); return; }
        setS(prev => ({ ...prev, step: 'vacaciones' }));
        break;

      case 'recibio_carta':
        if (s.recibioCarta30Dias === null) { err('recibioCarta30Dias', 'Seleccione una opción'); return; }
        setS(prev => ({ ...prev, step: 'vacaciones' }));
        break;

      case 'vacaciones':
        setS(prev => ({ ...prev, step: 'remuneracion' }));
        break;

      case 'remuneracion':
        if (!parseCurrencyInput(s.sueldoBase)) { err('sueldoBase', 'Ingrese el sueldo base'); return; }
        setS(prev => ({ ...prev, step: 'horas_extra' }));
        break;

      case 'horas_extra':
        setS(prev => ({ ...prev, step: 'beneficios' }));
        break;

      case 'beneficios':
        setS(prev => ({ ...prev, step: 'prevision' }));
        break;

      case 'prevision':
        if (!s.afp) { err('afp', 'Seleccione la AFP'); return; }
        if (!s.prevision) { err('prevision', 'Seleccione la previsión'); return; }
        if (s.prevision === 'isapre' && !parseCurrencyInput(s.montoIsapre)) {
          err('montoIsapre', 'Ingrese el monto del plan Isapre'); return;
        }
        setS(prev => ({ ...prev, step: 'finiquito_firmado' }));
        break;

      case 'finiquito_firmado':
        setS(prev => ({ ...prev, step: 'planillas' }));
        break;

      case 'planillas':
        setS(prev => ({ ...prev, step: 'remuneracion_pagada' }));
        break;

      case 'remuneracion_pagada':
        if (s.remuneracionYaPagada === null) { err('remuneracionYaPagada', 'Seleccione una opción'); return; }
        calcular();
        break;
    }
  };

  const calcular = () => {
    const res = calcularFiniquitoV2({
      contratoTipo:                 (s.contratoTipo || 'indefinido') as any,
      fechaIngreso:                 s.fechaIngreso,
      fechaEgreso:                  s.fechaEgreso,
      sueldoBase:                   parseCurrencyInput(s.sueldoBase),
      bonos:                        parseCurrencyInput(s.bonos),
      tieneGratificacionMensual:    s.tieneGratificacionMensual,
      tieneHorasExtraFijas:         s.tieneHorasExtraFijas,
      cantidadHorasExtraFijas:      parseFloat(s.cantidadHorasExtraFijas) || 0,
      minutosExtraFijos:            parseFloat(s.minutosExtraFijos) || 0,
      tieneHorasExtraSueltas:       s.tieneHorasExtraSueltas,
      cantidadHorasExtraSueltas:    parseFloat(s.cantidadHorasExtraSueltas) || 0,
      minutosExtraSueltos:          parseFloat(s.minutosExtraSueltos) || 0,
      jornada:                      parseInt(s.jornada) || 45,
      movilizacion:                 parseCurrencyInput(s.movilizacion),
      colacion:                     parseCurrencyInput(s.colacion),
      otrosNoImponibles:            parseCurrencyInput(s.otrosNoImponibles),
      afp:                          s.afp,
      prevision:                    (s.prevision || 'fonasa') as any,
      montoIsapre:                  parseCurrencyInput(s.montoIsapre),
      causal:                       (s.causal || '159_2') as any,
      causalEsCorrecta:             s.causalEsCorrecta ?? true,
      tienePruebas:                 s.tienePruebas ?? false,
      recibioCarta30Dias:           s.recibioCarta30Dias ?? true,
      ultimaFechaVacaciones:        s.ultimaFechaVacaciones,
      diasVacacionesAnuales:        parseInt(s.diasVacacionesAnuales) || 15,
      terminoFaena:                 s.terminoFaena ?? true,
      diasRestanteFaena:            parseInt(s.diasRestanteFaena) || 0,
      montoFiniquitoFirmado:        parseCurrencyInput(s.montoFiniquitoFirmado),
      tieneIrregularidadesPlanillas: s.tieneIrregularidadesPlanillas,
      afcDescontadoEnFiniquito:     0,
      remuneracionYaPagada:         s.remuneracionYaPagada ?? false,
    });
    setResult(res);
    setS(prev => ({ ...prev, step: 'resultado' }));
  };

  const backStep = () => {
    const flow: FormStateV2['step'][] = [
      'upload', 'tipo_contrato', 'fechas', 'causal',
      ...(s.causal === '159_4' ? ['causal_correcta' as const] : []),
      ...(s.causal === '159_5' ? ['termino_faena' as const, ...(s.terminoFaena === false ? ['dias_restante_faena' as const] : [])] : []),
      ...(s.causal?.startsWith('160') ? ['tiene_pruebas' as const] : []),
      ...(s.causal === '161_1' ? ['recibio_carta' as const] : []),
      'vacaciones', 'remuneracion', 'horas_extra', 'beneficios', 'prevision',
      'finiquito_firmado', 'planillas', 'remuneracion_pagada',
    ];
    const idx = flow.indexOf(s.step);
    if (idx > 0) setS(prev => ({ ...prev, step: flow[idx - 1] }));
  };

  // ── Resultado ──────────────────────────────────────────────────────────────
  if (s.step === 'resultado' && result) {
    return <ResultadoFiniquitoV2 result={result} onRestart={onRestart} isAdmin={isAdmin} />;
  }

  // ── Upload ─────────────────────────────────────────────────────────────────
  if (s.step === 'upload') {
    return (
      <div className="animate-scale-in">
        <MultiDocUpload
          tipoCalculo="finiquito"
          onExtracted={(data, docs) => {
            setS(prev => prefill({ ...prev, docs, datosExtraidos: data, docsProcessed: true, step: 'tipo_contrato' }, data));
          }}
          onSkip={() => setS(prev => ({ ...prev, step: 'tipo_contrato' }))}
        />
        <button onClick={onRestart} style={backBtn}>← Cambiar tipo de cálculo</button>
      </div>
    );
  }

  // ── Progreso visual ────────────────────────────────────────────────────────
  const STEPS_LABELS: Partial<Record<FormStateV2['step'], string>> = {
    tipo_contrato: 'Contrato', fechas: 'Fechas', causal: 'Causal',
    causal_correcta: 'Causal', tiene_pruebas: 'Pruebas', termino_faena: 'Faena',
    dias_restante_faena: 'Faena', recibio_carta: 'Carta aviso',
    vacaciones: 'Vacaciones', remuneracion: 'Sueldo', horas_extra: 'Horas extra',
    beneficios: 'Beneficios', prevision: 'Previsión',
    finiquito_firmado: 'Finiquito', planillas: 'Planillas',
    remuneracion_pagada: 'Último mes',
  };

  const { num: stepNum, total: stepTotal } = getStepProgress(s);
  const progressPct = Math.round((stepNum / stepTotal) * 100);

  return (
    <div className="animate-scale-in">
      {/* ── Header con progreso ────────────────────────────────────────────── */}
      <div style={{ marginBottom: theme.spacing.lg }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: '10px' }}>
          <div style={{
            width: 40, height: 40, flexShrink: 0,
            borderRadius: theme.borderRadius.md,
            background: 'linear-gradient(135deg,#1E40AF,#2563EB)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', boxShadow: '0 2px 8px rgba(30,64,175,0.3)',
          }}>💼</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold, color: theme.colors.text.primary, margin: 0 }}>
              Calcular Finiquito
            </h2>
            <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {STEPS_LABELS[s.step] ?? s.step}
              {s.docsProcessed && <span style={{ color: theme.colors.success, marginLeft: 8 }}>📷 Datos cargados</span>}
            </p>
          </div>
          <span style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, fontWeight: theme.fontWeight.medium, flexShrink: 0, background: theme.colors.neutral[100], padding: '2px 8px', borderRadius: theme.borderRadius.full }}>
            {stepNum}/{stepTotal}
          </span>
        </div>
        <div style={{ height: 4, background: theme.colors.neutral[100], borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(90deg,#1E40AF,#3B82F6)', borderRadius: 4, transition: 'width 0.4s cubic-bezier(0.4,0,0.2,1)' }} />
        </div>
      </div>

      {/* ── Contenido por paso ────────────────────────────────────────────── */}
      <div key={s.step} className="animate-float-in">

      {s.step === 'tipo_contrato' && (
        <>
          <p style={question}>¿Qué tipo de contrato tenía?</p>
          <FormField type="select" label="Tipo de contrato"
            value={s.contratoTipo} onChange={v => upd('contratoTipo', v)}
            error={s.errors.contratoTipo} options={CONTRATOS} />
        </>
      )}

      {s.step === 'fechas' && (
        <>
          <p style={question}>¿Cuándo trabajó?</p>
          <FormField type="date" label="Fecha de ingreso al trabajo"
            value={s.fechaIngreso} onChange={v => upd('fechaIngreso', v)}
            error={s.errors.fechaIngreso} />
          <FormField type="date" label="Fecha de término / egreso"
            value={s.fechaEgreso} onChange={v => upd('fechaEgreso', v)}
            error={s.errors.fechaEgreso}
            hint="Último día trabajado" />
        </>
      )}

      {s.step === 'causal' && (
        <>
          <p style={question}>¿Por qué causal fue despedido/a?</p>
          <FormField type="select" label="Causal de término"
            value={s.causal} onChange={v => upd('causal', v)}
            error={s.errors.causal} options={CAUSALES} />
        </>
      )}

      {s.step === 'causal_correcta' && (
        <>
          <p style={question}>Su contrato era a plazo fijo. ¿Era correcta esa causal?</p>
          <p style={hint}>Si era contrato indefinido disfrazado de plazo, puede corresponder recargo del 50%.</p>
          <div style={btnGroup}>
            {SI_NO.map(o => (
              <OptionBtn key={o.value} label={o.label}
                selected={s.causalEsCorrecta === (o.value === 'si')}
                onClick={() => upd('causalEsCorrecta', o.value === 'si')} />
            ))}
          </div>
          {s.errors.causalEsCorrecta && <p style={errStyle}>{s.errors.causalEsCorrecta}</p>}
        </>
      )}

      {s.step === 'tiene_pruebas' && (
        <>
          <p style={question}>¿Tiene pruebas de que no cometió la falta?</p>
          <p style={hint}>
            {s.causal === '160_1a' || s.causal === '160_5' || s.causal === '160_6'
              ? 'Con pruebas: recargo del 100% sobre indemnización.'
              : 'Con pruebas: recargo del 80% sobre indemnización.'}
            {' '}Sin pruebas: se calcula como renuncia.
          </p>
          <div style={btnGroup}>
            {SI_NO.map(o => (
              <OptionBtn key={o.value} label={o.label}
                selected={s.tienePruebas === (o.value === 'si')}
                onClick={() => upd('tienePruebas', o.value === 'si')} />
            ))}
          </div>
          {s.errors.tienePruebas && <p style={errStyle}>{s.errors.tienePruebas}</p>}
        </>
      )}

      {s.step === 'termino_faena' && (
        <>
          <p style={question}>¿Ya había terminado realmente la obra o faena?</p>
          <p style={hint}>Si aún quedaban meses de trabajo, puede corresponder lucro cesante.</p>
          <div style={btnGroup}>
            {SI_NO.map(o => (
              <OptionBtn key={o.value} label={o.label}
                selected={s.terminoFaena === (o.value === 'si')}
                onClick={() => upd('terminoFaena', o.value === 'si')} />
            ))}
          </div>
          {s.errors.terminoFaena && <p style={errStyle}>{s.errors.terminoFaena}</p>}
        </>
      )}

      {s.step === 'dias_restante_faena' && (
        <>
          <p style={question}>¿Cuántos días faltaban para que terminara la faena?</p>
          <p style={hint}>Se calculará lucro cesante: días restantes × valor día.</p>
          <FormField type="number" label="Días restantes de faena"
            value={s.diasRestanteFaena} onChange={v => upd('diasRestanteFaena', v)}
            error={s.errors.diasRestanteFaena}
            hint="Estime en días calendario hasta el término real de la obra" />
        </>
      )}

      {s.step === 'recibio_carta' && (
        <>
          <p style={question}>¿Le entregaron carta de aviso con al menos 30 días de anticipación?</p>
          <p style={hint}>Si no recibió carta con 30 días, corresponde un mes de sueldo adicional por aviso.</p>
          <div style={btnGroup}>
            {SI_NO.map(o => (
              <OptionBtn key={o.value} label={o.label}
                selected={s.recibioCarta30Dias === (o.value === 'si')}
                onClick={() => upd('recibioCarta30Dias', o.value === 'si')} />
            ))}
          </div>
          {s.errors.recibioCarta30Dias && <p style={errStyle}>{s.errors.recibioCarta30Dias}</p>}
        </>
      )}

      {s.step === 'vacaciones' && (
        <>
          <p style={question}>¿Cuándo tomó vacaciones por última vez?</p>
          <p style={hint}>
            Si nunca las tomó o no recuerda, deje en blanco y se calculará desde la fecha de ingreso.
          </p>
          <FormField type="date" label="Fecha del último período de vacaciones tomado (opcional)"
            value={s.ultimaFechaVacaciones}
            onChange={v => upd('ultimaFechaVacaciones', v)} />

          <p style={{ ...question, marginTop: theme.spacing.md }}>¿Tiene feriado progresivo?</p>
          <p style={hint}>
            Trabajadores con más de 10 años continuos o discontinuos en la misma empresa pueden
            acumular hasta 1 día hábil adicional por cada 3 años sobre los 10.
          </p>
          <div style={btnGroup}>
            <OptionBtn label="No — 15 días hábiles por año (regla general)"
              selected={!s.tieneFeriadoProgresivo}
              onClick={() => { upd('tieneFeriadoProgresivo', false); upd('diasVacacionesAnuales', '15'); }} />
            <OptionBtn label="Sí — tengo más de 15 días por año (feriado progresivo)"
              selected={s.tieneFeriadoProgresivo}
              onClick={() => upd('tieneFeriadoProgresivo', true)} />
          </div>

          {s.tieneFeriadoProgresivo && (
            <FormField type="number" label="Días hábiles de vacaciones anuales que corresponden"
              placeholder="16" value={s.diasVacacionesAnuales}
              onChange={v => upd('diasVacacionesAnuales', v)}
              hint="15 + días adicionales por años de servicio" />
          )}
        </>
      )}

      {s.step === 'remuneracion' && (
        <>
          <p style={question}>¿Cuánto ganaba?</p>
          <FormField type="number" prefix="$" label="Sueldo base mensual"
            placeholder="Ej: 650.000" value={s.sueldoBase}
            onChange={v => upd('sueldoBase', v)} error={s.errors.sueldoBase}
            hint="Solo el sueldo base del contrato, sin bonos" />
          <FormField type="text" prefix="$" label="Suma de bonos fijos mensuales"
            placeholder="0 — puede usar + para sumar: 50.000 + 30.000" value={s.bonos}
            onChange={v => upd('bonos', v)}
            hint="Bonos que se repiten cada mes según contrato. Use + para sumar ítems." />
          <div style={btnGroup}>
            <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `0 0 ${theme.spacing.xs}`, color: theme.colors.text.primary }}>
              ¿Incluye gratificación mensual del 25%?
            </p>
            <OptionBtn label="Sí, incluye gratificación" selected={s.tieneGratificacionMensual}
              onClick={() => upd('tieneGratificacionMensual', true)} />
            <OptionBtn label="No, no la incluye" selected={!s.tieneGratificacionMensual}
              onClick={() => upd('tieneGratificacionMensual', false)} />
          </div>
        </>
      )}

      {s.step === 'horas_extra' && (
        <>
          <p style={question}>¿Hacía horas extra?</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>

            {/* Horas extra fijas */}
            <div>
              <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `0 0 ${theme.spacing.xs}` }}>
                Horas extra fijas (mensuales permanentes):
              </p>
              <OptionBtn label="Sí" selected={s.tieneHorasExtraFijas}
                onClick={() => upd('tieneHorasExtraFijas', true)} />
              <div style={{ marginTop: 4 }}>
                <OptionBtn label="No" selected={!s.tieneHorasExtraFijas}
                  onClick={() => upd('tieneHorasExtraFijas', false)} />
              </div>
              {s.tieneHorasExtraFijas && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                  <FormField type="number" label="Horas/mes"
                    placeholder="0"
                    value={s.cantidadHorasExtraFijas}
                    onChange={v => upd('cantidadHorasExtraFijas', v)} />
                  <FormField type="number" label="Minutos/mes"
                    placeholder="0"
                    value={s.minutosExtraFijos}
                    onChange={v => upd('minutosExtraFijos', v)}
                    hint="0–59 min" />
                </div>
              )}
            </div>

            {/* Horas extra sueltas */}
            <div>
              <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `0 0 ${theme.spacing.xs}` }}>
                Horas extra sueltas adeudadas:
              </p>
              <OptionBtn label="Sí" selected={s.tieneHorasExtraSueltas}
                onClick={() => upd('tieneHorasExtraSueltas', true)} />
              <div style={{ marginTop: 4 }}>
                <OptionBtn label="No" selected={!s.tieneHorasExtraSueltas}
                  onClick={() => upd('tieneHorasExtraSueltas', false)} />
              </div>
              {s.tieneHorasExtraSueltas && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                  <FormField type="number" label="Horas sin pagar"
                    placeholder="0"
                    value={s.cantidadHorasExtraSueltas}
                    onChange={v => upd('cantidadHorasExtraSueltas', v)} />
                  <FormField type="number" label="Minutos sin pagar"
                    placeholder="0"
                    value={s.minutosExtraSueltos}
                    onChange={v => upd('minutosExtraSueltos', v)}
                    hint="0–59 min" />
                </div>
              )}
            </div>
          </div>
          <FormField type="select" label="Jornada semanal de trabajo"
            value={s.jornada} onChange={v => upd('jornada', v)}
            options={JORNADAS} />
        </>
      )}

      {s.step === 'beneficios' && (
        <>
          <p style={question}>¿Recibía movilización, colación u otros pagos no imponibles?</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
            <FormField type="number" prefix="$" label="Movilización mensual"
              placeholder="0" value={s.movilizacion}
              onChange={v => upd('movilizacion', v)} hint="No imponible" />
            <FormField type="number" prefix="$" label="Colación mensual"
              placeholder="0" value={s.colacion}
              onChange={v => upd('colacion', v)} hint="No imponible" />
          </div>
          <FormField type="text" prefix="$" label="Otros pagos no imponibles"
            placeholder="0 — puede usar + para sumar: 15.000 + 10.000" value={s.otrosNoImponibles}
            onChange={v => upd('otrosNoImponibles', v)}
            hint="Vales, asignaciones, etc. (mensual). Use + para sumar ítems." />
        </>
      )}

      {s.step === 'prevision' && (
        <>
          <p style={question}>¿Cuál es su AFP y previsión de salud?</p>
          <FormField type="select" label="AFP"
            value={s.afp} onChange={v => upd('afp', v)} error={s.errors.afp}
            options={AFP_NAMES.map(n => ({ value: n, label: n }))} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
            <FormField type="select" label="Previsión de salud"
              value={s.prevision} onChange={v => upd('prevision', v)} error={s.errors.prevision}
              options={[{ value: 'fonasa', label: 'Fonasa (7%)' }, { value: 'isapre', label: 'Isapre' }]} />
            {s.prevision === 'isapre' && (
              <FormField type="number" prefix="$" label="Monto plan Isapre"
                value={s.montoIsapre} onChange={v => upd('montoIsapre', v)}
                error={s.errors.montoIsapre} hint="Descuento mensual" />
            )}
          </div>
        </>
      )}

      {s.step === 'finiquito_firmado' && (
        <>
          <p style={question}>¿Ya firmó o le presentaron un finiquito?</p>
          <p style={hint}>Si tiene el borrador, ingrese el monto para comparar. Si no, deje en blanco.</p>
          <FormField type="number" prefix="$" label="Monto del finiquito presentado (opcional)"
            placeholder="0" value={s.montoFiniquitoFirmado}
            onChange={v => upd('montoFiniquitoFirmado', v)}
            hint="El total que aparece en el documento" />
        </>
      )}

      {s.step === 'planillas' && (
        <>
          <p style={question}>¿Detectó irregularidades en sus cotizaciones previsionales?</p>
          <p style={hint}>
            Si las planillas de AFP o AFC muestran montos incorrectos, puede corresponder nulidad del despido
            (todos los días desde el despido hasta hoy × valor diario).
          </p>
          <div style={btnGroup}>
            <OptionBtn label="Sí, hay irregularidades en las planillas"
              selected={s.tieneIrregularidadesPlanillas}
              onClick={() => upd('tieneIrregularidadesPlanillas', true)} />
            <OptionBtn label="No, las planillas están correctas"
              selected={!s.tieneIrregularidadesPlanillas}
              onClick={() => upd('tieneIrregularidadesPlanillas', false)} />
          </div>
        </>
      )}

      {s.step === 'remuneracion_pagada' && (
        <>
          <p style={question}>¿Ya le cancelaron la remuneración de los días trabajados el mes en que fue despedido/a?</p>
          <p style={hint}>
            Si el empleador ya le pagó los días del mes en curso, no se incluyen en el finiquito.
            Si no le pagaron, el finiquito debe incluir ese pago con los descuentos legales correspondientes.
          </p>
          <div style={btnGroup}>
            <OptionBtn label="Sí — ya me los pagaron"
              selected={s.remuneracionYaPagada === true}
              onClick={() => upd('remuneracionYaPagada', true)} />
            <OptionBtn label="No — aún no me los han pagado"
              selected={s.remuneracionYaPagada === false}
              onClick={() => upd('remuneracionYaPagada', false)} />
          </div>
          {s.errors.remuneracionYaPagada && <p style={errStyle}>{s.errors.remuneracionYaPagada}</p>}
        </>
      )}

      </div>{/* fin animate-float-in */}

      {/* ── Navegación ──────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
        {s.step !== 'tipo_contrato' && (
          <button onClick={backStep} style={backBtnSmall}>← Atrás</button>
        )}
        <button onClick={validateAndNext} style={nextBtn}>
          {s.step === 'remuneracion_pagada' ? 'Calcular →' : 'Continuar →'}
        </button>
      </div>

      <button onClick={onRestart} style={backBtn}>← Cambiar tipo de cálculo</button>
    </div>
  );
}

// ─── Subcomponentes ───────────────────────────────────────────────────────────

function OptionBtn({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      width: '100%',
      padding: `12px ${theme.spacing.md}`,
      marginBottom: theme.spacing.xs,
      background: selected ? '#EFF6FF' : '#FAFAFA',
      color: theme.colors.text.primary,
      border: `1.5px solid ${selected ? theme.colors.primary : theme.colors.neutral[200]}`,
      borderRadius: theme.borderRadius.lg,
      cursor: 'pointer',
      textAlign: 'left',
      fontFamily: 'inherit',
      fontSize: theme.fontSize.sm,
      fontWeight: selected ? theme.fontWeight.semibold : theme.fontWeight.normal,
      transition: theme.transitions.fast,
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      boxShadow: selected ? '0 0 0 3px rgba(30,64,175,0.10)' : 'none',
    }}>
      <span style={{
        width: 18, height: 18, borderRadius: '50%',
        border: `2px solid ${selected ? theme.colors.primary : theme.colors.neutral[300]}`,
        background: selected ? theme.colors.primary : 'transparent',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, transition: theme.transitions.fast,
      }}>
        {selected && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', display: 'block' }} />}
      </span>
      {label}
    </button>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const question: React.CSSProperties = {
  fontSize: theme.fontSize.md,
  fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary,
  margin: `0 0 ${theme.spacing.sm}`,
  lineHeight: '1.3',
};
const hint: React.CSSProperties = {
  fontSize: theme.fontSize.sm, color: theme.colors.text.secondary,
  marginBottom: theme.spacing.md, lineHeight: 1.5,
};
const errStyle: React.CSSProperties = {
  fontSize: theme.fontSize.xs, color: theme.colors.error, margin: `${theme.spacing.xs} 0 0`,
};
const btnGroup: React.CSSProperties = { marginBottom: theme.spacing.md };
const nextBtn: React.CSSProperties = {
  flex: 1,
  padding: theme.spacing.md,
  background: 'linear-gradient(135deg,#1E40AF,#2563EB)',
  color: '#fff',
  border: 'none',
  borderRadius: theme.borderRadius.xl,
  fontSize: theme.fontSize.base,
  fontWeight: theme.fontWeight.bold,
  cursor: 'pointer',
  fontFamily: 'inherit',
  boxShadow: '0 4px 14px rgba(30,64,175,0.30)',
};
const backBtnSmall: React.CSSProperties = {
  padding: `${theme.spacing.sm} ${theme.spacing.md}`,
  background: 'transparent',
  border: `1.5px solid ${theme.colors.neutral[200]}`,
  borderRadius: theme.borderRadius.xl,
  fontSize: theme.fontSize.sm,
  cursor: 'pointer',
  fontFamily: 'inherit',
  color: theme.colors.text.secondary,
  whiteSpace: 'nowrap',
};
const backBtn: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.md, padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none', fontSize: theme.fontSize.sm,
  color: theme.colors.text.muted, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
