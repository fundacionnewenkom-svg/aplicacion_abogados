'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';
import { FormField } from '@/components/ui/FormField';
import { AFP_NAMES } from '@/utils/afpRates';
import { parseCurrencyInput } from '@/utils/formatters';
import { calcularLiquidacionV2 } from '@/utils/calculations-v2';
import { MultiDocUpload } from '@/components/v2/MultiDocUpload';
import { ResultadoLiquidacionV2 } from '@/components/v2/ResultadoLiquidacionV2';
import { calcularAsignacionFamiliar, getTramoCargaLabel } from '@/utils/asignacionFamiliar';
import type { DatosExtraidos, ResultadoLiquidacionV2 as TResult } from '@/types/v2';

const CONTRATOS = [
  { value: 'indefinido', label: 'Contrato indefinido' },
  { value: 'plazo_fijo', label: 'Contrato a plazo fijo' },
  { value: 'obra_faena', label: 'Por obra o faena' },
];
const JORNADAS = [
  { value: '45', label: '45 horas' },
  { value: '44', label: '44 horas' },
  { value: '42', label: '42 horas' },
  { value: '40', label: '40 horas (desde 2024)' },
];

type Step =
  | 'upload'
  | 'contrato'
  | 'remuneracion'
  | 'extras'
  | 'beneficios'
  | 'prevision'
  | 'anticipos'    // anticipo + otros descuentos
  | 'asignacion'   // asignación familiar
  | 'liquido'
  | 'resultado';

interface State {
  step: Step;
  docsProcessed: boolean;
  contratoTipo: string;
  sueldoBase: string;
  bonos: string;
  tieneGratificacionMensual: boolean;
  horasExtraHoras: string;
  minutosExtra: string;
  jornada: string;
  diasFestivos: string;
  domingos: string;
  movilizacion: string;
  colacion: string;
  otrosNoImponibles: string;
  // Alertas movilización
  viajaOtraRegion: boolean | null;
  empresaPagaPasajes: boolean | null;
  afp: string;
  prevision: string;
  montoIsapre: string;
  // Anticipo / descuentos
  tieneAnticipo: boolean | null;
  anticipo: string;
  tieneOtrosDescuentos: boolean | null;
  otrosDescuentos: string;
  // Asignación familiar
  tieneAsignacionFamiliar: boolean | null;
  numCargas: string;
  liquidoRecibido: string;
  errors: Record<string, string>;
}

const EMPTY: State = {
  step: 'upload', docsProcessed: false,
  contratoTipo: '', sueldoBase: '', bonos: '', tieneGratificacionMensual: true,
  horasExtraHoras: '0', minutosExtra: '0', jornada: '45', diasFestivos: '0', domingos: '0',
  movilizacion: '', colacion: '', otrosNoImponibles: '',
  viajaOtraRegion: null, empresaPagaPasajes: null,
  afp: '', prevision: '', montoIsapre: '',
  tieneAnticipo: null, anticipo: '',
  tieneOtrosDescuentos: null, otrosDescuentos: '',
  tieneAsignacionFamiliar: null, numCargas: '',
  liquidoRecibido: '',
  errors: {},
};

const STEPS: Step[] = [
  'upload', 'contrato', 'remuneracion', 'extras',
  'beneficios', 'prevision', 'anticipos', 'asignacion', 'liquido',
];

function prefill(s: State, d: DatosExtraidos): State {
  return {
    ...s,
    contratoTipo:              d.contratoTipo ?? s.contratoTipo,
    sueldoBase:                d.sueldoBase   != null ? String(d.sueldoBase)   : s.sueldoBase,
    bonos:                     d.bonos        != null ? String(d.bonos)        : s.bonos,
    movilizacion:              d.movilizacion != null ? String(d.movilizacion) : s.movilizacion,
    colacion:                  d.colacion     != null ? String(d.colacion)     : s.colacion,
    tieneGratificacionMensual: d.tieneGratificacionMensual ?? s.tieneGratificacionMensual,
    afp:                       d.afp          ?? s.afp,
    prevision:                 d.prevision    ?? s.prevision,
    montoIsapre:               d.montoIsapre  != null ? String(d.montoIsapre)  : s.montoIsapre,
    liquidoRecibido:           d.liquidoRecibido != null ? String(d.liquidoRecibido) : s.liquidoRecibido,
    jornada:                   d.jornada      != null ? String(d.jornada) : s.jornada,
  };
}

interface Props { onRestart: () => void; isAdmin?: boolean }

export function LiquidacionAgenteV2({ onRestart, isAdmin = false }: Props) {
  const [s, setS]           = useState<State>(EMPTY);
  const [result, setResult] = useState<TResult | null>(null);

  const upd = (field: keyof State, val: unknown) =>
    setS(prev => ({ ...prev, [field]: val, errors: { ...prev.errors, [field]: '' } }));

  const err = (field: string, msg: string) =>
    setS(prev => ({ ...prev, errors: { ...prev.errors, [field]: msg } }));

  const backStep = () => {
    const idx = STEPS.indexOf(s.step);
    if (idx > 0) setS(prev => ({ ...prev, step: STEPS[idx - 1] }));
  };

  const movilizacionNum = parseCurrencyInput(s.movilizacion);
  const sueldoBaseNum   = parseCurrencyInput(s.sueldoBase);

  const next = () => {
    switch (s.step) {
      case 'contrato':
        if (!s.contratoTipo) { err('contratoTipo', 'Seleccione el tipo de contrato'); return; }
        setS(p => ({ ...p, step: 'remuneracion' })); break;

      case 'remuneracion':
        if (!parseCurrencyInput(s.sueldoBase)) { err('sueldoBase', 'Ingrese el sueldo base'); return; }
        setS(p => ({ ...p, step: 'extras' })); break;

      case 'extras':
        setS(p => ({ ...p, step: 'beneficios' })); break;

      case 'beneficios':
        // Si movilización > 25k y no respondió la pregunta de región
        if (movilizacionNum > 25_000 && s.viajaOtraRegion === null) {
          err('viajaOtraRegion', 'Seleccione una opción'); return;
        }
        if (movilizacionNum > 25_000 && s.viajaOtraRegion === true && s.empresaPagaPasajes === null) {
          err('empresaPagaPasajes', 'Seleccione una opción'); return;
        }
        setS(p => ({ ...p, step: 'prevision' })); break;

      case 'prevision':
        if (!s.afp)      { err('afp',      'Seleccione la AFP'); return; }
        if (!s.prevision){ err('prevision', 'Seleccione la previsión'); return; }
        if (s.prevision === 'isapre' && !parseCurrencyInput(s.montoIsapre)) {
          err('montoIsapre', 'Ingrese el monto del plan Isapre'); return;
        }
        setS(p => ({ ...p, step: 'anticipos' })); break;

      case 'anticipos':
        if (s.tieneAnticipo === null) { err('tieneAnticipo', 'Seleccione una opción'); return; }
        if (s.tieneAnticipo && !parseCurrencyInput(s.anticipo)) {
          err('anticipo', 'Ingrese el monto del anticipo'); return;
        }
        if (s.tieneOtrosDescuentos === null) { err('tieneOtrosDescuentos', 'Seleccione una opción'); return; }
        if (s.tieneOtrosDescuentos && !parseCurrencyInput(s.otrosDescuentos)) {
          err('otrosDescuentos', 'Ingrese el monto de otros descuentos'); return;
        }
        setS(p => ({ ...p, step: 'asignacion' })); break;

      case 'asignacion':
        if (s.tieneAsignacionFamiliar === null) { err('tieneAsignacionFamiliar', 'Seleccione una opción'); return; }
        if (s.tieneAsignacionFamiliar && !s.numCargas) {
          err('numCargas', 'Ingrese el número de cargas'); return;
        }
        setS(p => ({ ...p, step: 'liquido' })); break;

      case 'liquido':
        if (!parseCurrencyInput(s.liquidoRecibido)) { err('liquidoRecibido', 'Ingrese el líquido recibido'); return; }
        calcular(); break;
    }
  };

  const calcular = () => {
    const numCargas          = parseInt(s.numCargas) || 0;
    const asignacionFamiliar = s.tieneAsignacionFamiliar
      ? calcularAsignacionFamiliar(sueldoBaseNum, numCargas)
      : 0;

    const res = calcularLiquidacionV2({
      contratoTipo:              (s.contratoTipo || 'indefinido') as any,
      sueldoBase:                sueldoBaseNum,
      bonos:                     parseCurrencyInput(s.bonos),
      tieneGratificacionMensual: s.tieneGratificacionMensual,
      horasExtraHoras:           parseFloat(s.horasExtraHoras) || 0,
      minutosExtra:              parseFloat(s.minutosExtra) || 0,
      jornada:                   parseInt(s.jornada) || 45,
      diasFestivos:              parseInt(s.diasFestivos) || 0,
      domingos:                  parseInt(s.domingos) || 0,
      movilizacion:              parseCurrencyInput(s.movilizacion),
      colacion:                  parseCurrencyInput(s.colacion),
      otrosNoImponibles:         parseCurrencyInput(s.otrosNoImponibles),
      afp:                       s.afp,
      prevision:                 (s.prevision || 'fonasa') as any,
      montoIsapre:               parseCurrencyInput(s.montoIsapre),
      liquidoRecibido:           parseCurrencyInput(s.liquidoRecibido),
      anticipo:                  s.tieneAnticipo ? parseCurrencyInput(s.anticipo) : 0,
      otrosDescuentos:           s.tieneOtrosDescuentos ? parseCurrencyInput(s.otrosDescuentos) : 0,
      asignacionFamiliar,
      viajaOtraRegion:           s.viajaOtraRegion ?? false,
      empresaPagaPasajes:        s.empresaPagaPasajes ?? false,
    });
    setResult(res);
    setS(p => ({ ...p, step: 'resultado' }));
  };

  if (s.step === 'resultado' && result) {
    return <ResultadoLiquidacionV2 result={result} onRestart={onRestart} isAdmin={isAdmin} />;
  }

  if (s.step === 'upload') {
    return (
      <div className="animate-scale-in">
        <MultiDocUpload
          tipoCalculo="liquidacion"
          onExtracted={(data) => {
            setS(prev => prefill({ ...prev, docsProcessed: true, step: 'contrato' }, data));
          }}
          onSkip={() => setS(prev => ({ ...prev, step: 'contrato' }))}
        />
        <button onClick={onRestart} style={backBtnLink}>← Cambiar tipo de cálculo</button>
      </div>
    );
  }

  const STEP_LABELS: Record<Step, string> = {
    upload: '', contrato: 'Tipo de contrato', remuneracion: 'Sueldo', extras: 'Extras',
    beneficios: 'Beneficios', prevision: 'Previsión',
    anticipos: 'Descuentos', asignacion: 'Asignación familiar',
    liquido: 'Líquido recibido', resultado: '',
  };

  const wizardStepList: Step[] = ['contrato', 'remuneracion', 'extras', 'beneficios', 'prevision', 'anticipos', 'asignacion', 'liquido'];
  const wizardIdx = wizardStepList.indexOf(s.step);
  const stepNum = wizardIdx >= 0 ? wizardIdx + 1 : 1;
  const stepTotal = wizardStepList.length;
  const progressPct = Math.round((stepNum / stepTotal) * 100);

  return (
    <div className="animate-scale-in">
      {/* ── Header con progreso ─────────────────────────────────────────────── */}
      <div style={{ marginBottom: theme.spacing.lg }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: '10px' }}>
          <div style={{
            width: 40, height: 40, flexShrink: 0,
            borderRadius: theme.borderRadius.md,
            background: 'linear-gradient(135deg,#14532D,#16A34A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', boxShadow: '0 2px 8px rgba(22,163,74,0.3)',
          }}>🧾</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold, color: theme.colors.text.primary, margin: 0 }}>
              Verificar Liquidación
            </h2>
            <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {STEP_LABELS[s.step]}
              {s.docsProcessed && <span style={{ color: theme.colors.success, marginLeft: 8 }}>📷 Datos cargados</span>}
            </p>
          </div>
          <span style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, fontWeight: theme.fontWeight.medium, flexShrink: 0, background: theme.colors.neutral[100], padding: '2px 8px', borderRadius: theme.borderRadius.full }}>
            {stepNum}/{stepTotal}
          </span>
        </div>
        <div style={{ height: 4, background: theme.colors.neutral[100], borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(90deg,#15803D,#22C55E)', borderRadius: 4, transition: 'width 0.4s cubic-bezier(0.4,0,0.2,1)' }} />
        </div>
      </div>
      <div key={s.step} className="animate-float-in">

      {/* ── Tipo contrato ──────────────────────────────────────────────────── */}
      {s.step === 'contrato' && (
        <>
          <p style={question}>¿Cuál es su tipo de contrato?</p>
          <FormField type="select" label="Tipo de contrato"
            value={s.contratoTipo} onChange={v => upd('contratoTipo', v)}
            error={s.errors.contratoTipo} options={CONTRATOS} />
        </>
      )}

      {/* ── Remuneración ──────────────────────────────────────────────────── */}
      {s.step === 'remuneracion' && (
        <>
          <p style={question}>¿Cuánto gana?</p>
          <FormField type="number" prefix="$" label="Sueldo base mensual"
            placeholder="Ej: 650.000" value={s.sueldoBase}
            onChange={v => upd('sueldoBase', v)} error={s.errors.sueldoBase}
            hint="Solo el sueldo base del contrato" />
          <FormField type="text" prefix="$" label="Suma de bonos fijos mensuales"
            placeholder="0 — puede usar + para sumar: 50.000 + 30.000" value={s.bonos}
            onChange={v => upd('bonos', v)}
            hint="Bonos que se repiten cada mes. Use + para sumar ítems." />
          <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `${theme.spacing.sm} 0 ${theme.spacing.xs}`, color: theme.colors.text.primary }}>
            ¿Incluye gratificación mensual del 25%?
          </p>
          <OptionBtn label="Sí — gratificación incluida en el contrato" selected={s.tieneGratificacionMensual}
            onClick={() => upd('tieneGratificacionMensual', true)} />
          <OptionBtn label="No — no recibe gratificación mensual" selected={!s.tieneGratificacionMensual}
            onClick={() => upd('tieneGratificacionMensual', false)} />
        </>
      )}

      {/* ── Extras ────────────────────────────────────────────────────────── */}
      {s.step === 'extras' && (
        <>
          <p style={question}>¿Trabajó horas extra, festivos o domingos este mes?</p>

          {/* Horas extra con minutos */}
          <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `0 0 ${theme.spacing.xs}`, color: theme.colors.text.primary }}>
            Horas extra trabajadas este mes:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
            <FormField type="number" label="Horas" placeholder="0"
              value={s.horasExtraHoras} onChange={v => upd('horasExtraHoras', v)}
              hint="Total del mes" />
            <FormField type="number" label="Minutos adicionales" placeholder="0"
              value={s.minutosExtra} onChange={v => upd('minutosExtra', v)}
              hint="0–59 min" />
            <FormField type="select" label="Jornada semanal"
              value={s.jornada} onChange={v => upd('jornada', v)} options={JORNADAS} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
            <FormField type="number" label="Días festivos trabajados" placeholder="0"
              value={s.diasFestivos} onChange={v => upd('diasFestivos', v)}
              hint="Se pagan doble si no están en contrato" />
            <FormField type="number" label="Domingos no contractuales" placeholder="0"
              value={s.domingos} onChange={v => upd('domingos', v)}
              hint="Solo si trabajó 3 o más en el mes" />
          </div>
        </>
      )}

      {/* ── Beneficios ────────────────────────────────────────────────────── */}
      {s.step === 'beneficios' && (
        <>
          <p style={question}>¿Recibe movilización, colación u otros beneficios?</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
            <FormField type="number" prefix="$" label="Movilización" placeholder="0"
              value={s.movilizacion} onChange={v => { upd('movilizacion', v); upd('viajaOtraRegion', null); upd('empresaPagaPasajes', null); }}
              hint="No imponible" />
            <FormField type="number" prefix="$" label="Colación" placeholder="0"
              value={s.colacion} onChange={v => upd('colacion', v)} hint="No imponible" />
          </div>
          <FormField type="text" prefix="$" label="Otros bonos no imponibles" placeholder="0"
            value={s.otrosNoImponibles} onChange={v => upd('otrosNoImponibles', v)}
            hint="Vales, asignaciones, etc. Use + para sumar ítems." />

          {/* Preguntas condicionales movilización > $25.000 */}
          {movilizacionNum > 25_000 && (
            <div style={{ background: '#FEF9C3', border: '1px solid #FDE68A', borderRadius: theme.borderRadius.lg, padding: theme.spacing.md, marginTop: theme.spacing.sm }}>
              <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.bold, color: '#92400E', margin: `0 0 ${theme.spacing.xs}` }}>
                ⚠️ Movilización superior a $25.000 — necesitamos más información
              </p>
              <p style={{ fontSize: theme.fontSize.sm, color: '#92400E', margin: `0 0 ${theme.spacing.sm}` }}>
                Para ir a trabajar, ¿debes viajar a otra región?
              </p>
              <OptionBtn label="Sí, viajo a otra región" selected={s.viajaOtraRegion === true}
                onClick={() => upd('viajaOtraRegion', true)} />
              <OptionBtn label="No, trabajo en la misma región" selected={s.viajaOtraRegion === false}
                onClick={() => upd('viajaOtraRegion', false)} />
              {s.errors.viajaOtraRegion && <p style={errStyle}>{s.errors.viajaOtraRegion}</p>}

              {s.viajaOtraRegion === true && (
                <div style={{ marginTop: theme.spacing.sm }}>
                  <p style={{ fontSize: theme.fontSize.sm, color: '#92400E', margin: `0 0 ${theme.spacing.sm}` }}>
                    ¿La empresa paga tus pasajes?
                  </p>
                  <OptionBtn label="Sí, la empresa paga mis pasajes" selected={s.empresaPagaPasajes === true}
                    onClick={() => upd('empresaPagaPasajes', true)} />
                  <OptionBtn label="No, yo pago mis pasajes" selected={s.empresaPagaPasajes === false}
                    onClick={() => upd('empresaPagaPasajes', false)} />
                  {s.errors.empresaPagaPasajes && <p style={errStyle}>{s.errors.empresaPagaPasajes}</p>}
                </div>
              )}

              {/* Aviso si movilización > 50k sin justificación */}
              {movilizacionNum > 50_000 && s.viajaOtraRegion === false && (
                <p style={{ fontSize: theme.fontSize.xs, color: '#B91C1C', marginTop: theme.spacing.xs, fontWeight: 600 }}>
                  ⚠️ Movilización superior a $50.000 sin viaje a otra región: podría existir evasión de cotizaciones.
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* ── Previsión ─────────────────────────────────────────────────────── */}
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

      {/* ── Anticipos / descuentos ────────────────────────────────────────── */}
      {s.step === 'anticipos' && (
        <>
          <p style={question}>¿Tuvo anticipos o descuentos adicionales este mes?</p>

          <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `0 0 ${theme.spacing.xs}`, color: theme.colors.text.primary }}>
            ¿Recibió un anticipo de sueldo?
          </p>
          <OptionBtn label="Sí, recibí un anticipo" selected={s.tieneAnticipo === true}
            onClick={() => upd('tieneAnticipo', true)} />
          <OptionBtn label="No" selected={s.tieneAnticipo === false}
            onClick={() => upd('tieneAnticipo', false)} />
          {s.errors.tieneAnticipo && <p style={errStyle}>{s.errors.tieneAnticipo}</p>}

          {s.tieneAnticipo === true && (
            <FormField type="number" prefix="$" label="Monto del anticipo"
              placeholder="Ej: 100.000" value={s.anticipo}
              onChange={v => upd('anticipo', v)} error={s.errors.anticipo}
              hint="Monto que le descontaron por anticipo" />
          )}

          <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, margin: `${theme.spacing.md} 0 ${theme.spacing.xs}`, color: theme.colors.text.primary }}>
            ¿Tuvo otros descuentos en el mes?
          </p>
          <OptionBtn label="Sí, tuve otros descuentos" selected={s.tieneOtrosDescuentos === true}
            onClick={() => upd('tieneOtrosDescuentos', true)} />
          <OptionBtn label="No" selected={s.tieneOtrosDescuentos === false}
            onClick={() => upd('tieneOtrosDescuentos', false)} />
          {s.errors.tieneOtrosDescuentos && <p style={errStyle}>{s.errors.tieneOtrosDescuentos}</p>}

          {s.tieneOtrosDescuentos === true && (
            <FormField type="text" prefix="$" label="Total otros descuentos"
              placeholder="Ej: 15.000 — puede usar + para sumar: 5.000 + 10.000" value={s.otrosDescuentos}
              onChange={v => upd('otrosDescuentos', v)} error={s.errors.otrosDescuentos}
              hint="Préstamos, multas, cuotas, etc. Use + para sumar ítems." />
          )}
        </>
      )}

      {/* ── Asignación familiar ───────────────────────────────────────────── */}
      {s.step === 'asignacion' && (
        <>
          <p style={question}>¿Recibe asignación familiar?</p>
          <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.secondary, marginBottom: theme.spacing.sm }}>
            La asignación familiar es un beneficio por cada carga reconocida (hijos, cónyuge, etc.).
            {sueldoBaseNum > 0 && (
              <> Según su sueldo: <strong>{getTramoCargaLabel(sueldoBaseNum)}</strong>.</>
            )}
          </p>

          <OptionBtn label="Sí, recibo asignación familiar" selected={s.tieneAsignacionFamiliar === true}
            onClick={() => upd('tieneAsignacionFamiliar', true)} />
          <OptionBtn label="No" selected={s.tieneAsignacionFamiliar === false}
            onClick={() => upd('tieneAsignacionFamiliar', false)} />
          {s.errors.tieneAsignacionFamiliar && <p style={errStyle}>{s.errors.tieneAsignacionFamiliar}</p>}

          {s.tieneAsignacionFamiliar === true && (
            <div style={{ marginTop: theme.spacing.sm }}>
              <FormField type="number" label="Número de cargas familiares reconocidas"
                placeholder="Ej: 2" value={s.numCargas}
                onChange={v => upd('numCargas', v)} error={s.errors.numCargas}
                hint="Cargas reconocidas por el empleador" />
              {sueldoBaseNum > 0 && s.numCargas && (
                <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.primary, marginTop: theme.spacing.xs, fontWeight: 600 }}>
                  Asignación calculada: ${calcularAsignacionFamiliar(sueldoBaseNum, parseInt(s.numCargas) || 0).toLocaleString('es-CL')} / mes
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* ── Líquido recibido ──────────────────────────────────────────────── */}
      {s.step === 'liquido' && (
        <>
          <p style={question}>¿Cuánto recibió en su cuenta bancaria este mes?</p>
          <FormField type="number" prefix="$" label="Monto transferido / líquido recibido"
            placeholder="Ej: 820.000" value={s.liquidoRecibido}
            onChange={v => upd('liquidoRecibido', v)} error={s.errors.liquidoRecibido}
            hint="El monto que aparece en su comprobante de transferencia" />
        </>
      )}

      </div>{/* fin animate-float-in */}

      {/* ── Navegación ────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
        {s.step !== 'contrato' && (
          <button onClick={backStep} style={backBtnSmall}>← Atrás</button>
        )}
        <button onClick={next} style={nextBtn}>
          {s.step === 'liquido' ? 'Calcular →' : 'Continuar →'}
        </button>
      </div>

      <button onClick={onRestart} style={backBtnLink}>← Cambiar tipo de cálculo</button>
    </div>
  );
}

function OptionBtn({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      width: '100%',
      padding: `12px ${theme.spacing.md}`,
      marginBottom: theme.spacing.xs,
      background: selected ? '#F0FDF4' : '#FAFAFA',
      color: theme.colors.text.primary,
      border: `1.5px solid ${selected ? theme.colors.success : theme.colors.neutral[200]}`,
      borderRadius: theme.borderRadius.lg, cursor: 'pointer',
      textAlign: 'left', fontFamily: 'inherit',
      fontSize: theme.fontSize.sm, fontWeight: selected ? theme.fontWeight.semibold : theme.fontWeight.normal,
      transition: theme.transitions.fast,
      display: 'flex', alignItems: 'center', gap: '10px',
      boxShadow: selected ? '0 0 0 3px rgba(22,163,74,0.10)' : 'none',
    }}>
      <span style={{
        width: 18, height: 18, borderRadius: '50%',
        border: `2px solid ${selected ? theme.colors.success : theme.colors.neutral[300]}`,
        background: selected ? theme.colors.success : 'transparent',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, transition: theme.transitions.fast,
      }}>
        {selected && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', display: 'block' }} />}
      </span>
      {label}
    </button>
  );
}

const question: React.CSSProperties = {
  fontSize: theme.fontSize.md,
  fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary,
  margin: `0 0 ${theme.spacing.sm}`,
  lineHeight: '1.3',
};
const errStyle: React.CSSProperties = {
  fontSize: theme.fontSize.xs, color: theme.colors.error, margin: `${theme.spacing.xs} 0 0`,
};
const nextBtn: React.CSSProperties = {
  flex: 1,
  padding: theme.spacing.md,
  background: 'linear-gradient(135deg,#16A34A,#15803D)',
  color: '#fff',
  border: 'none',
  borderRadius: theme.borderRadius.xl,
  fontSize: theme.fontSize.base,
  fontWeight: theme.fontWeight.bold,
  cursor: 'pointer',
  fontFamily: 'inherit',
  boxShadow: '0 4px 14px rgba(22,163,74,0.30)',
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
const backBtnLink: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.md, padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none', fontSize: theme.fontSize.sm,
  color: theme.colors.text.muted, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
