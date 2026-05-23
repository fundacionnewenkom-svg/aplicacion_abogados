'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';
import { FormField } from '@/components/ui/FormField';
import { AFP_NAMES } from '@/utils/afpRates';
import { parseCurrencyInput } from '@/utils/formatters';
import { calcularLiquidacionV2 } from '@/utils/calculations-v2';
import { MultiDocUpload } from '@/components/v2/MultiDocUpload';
import { ResultadoLiquidacionV2 } from '@/components/v2/ResultadoLiquidacionV2';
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
  jornada: string;
  diasFestivos: string;
  domingos: string;
  movilizacion: string;
  colacion: string;
  otrosNoImponibles: string;
  afp: string;
  prevision: string;
  montoIsapre: string;
  liquidoRecibido: string;
  errors: Record<string, string>;
}

const EMPTY: State = {
  step: 'upload', docsProcessed: false,
  contratoTipo: '', sueldoBase: '', bonos: '', tieneGratificacionMensual: true,
  horasExtraHoras: '0', jornada: '45', diasFestivos: '0', domingos: '0',
  movilizacion: '', colacion: '', otrosNoImponibles: '',
  afp: '', prevision: '', montoIsapre: '', liquidoRecibido: '',
  errors: {},
};

const STEPS: Step[] = ['upload', 'contrato', 'remuneracion', 'extras', 'beneficios', 'prevision', 'liquido'];

function prefill(s: State, d: DatosExtraidos): State {
  return {
    ...s,
    contratoTipo:           d.contratoTipo ?? s.contratoTipo,
    sueldoBase:             d.sueldoBase   != null ? String(d.sueldoBase)   : s.sueldoBase,
    bonos:                  d.bonos        != null ? String(d.bonos)        : s.bonos,
    movilizacion:           d.movilizacion != null ? String(d.movilizacion) : s.movilizacion,
    colacion:               d.colacion     != null ? String(d.colacion)     : s.colacion,
    tieneGratificacionMensual: d.tieneGratificacionMensual ?? s.tieneGratificacionMensual,
    afp:                    d.afp          ?? s.afp,
    prevision:              d.prevision    ?? s.prevision,
    montoIsapre:            d.montoIsapre  != null ? String(d.montoIsapre)  : s.montoIsapre,
    liquidoRecibido:        d.liquidoRecibido != null ? String(d.liquidoRecibido) : s.liquidoRecibido,
    jornada:                d.jornada      != null ? String(d.jornada) : s.jornada,
  };
}

interface Props { onRestart: () => void }

export function LiquidacionAgenteV2({ onRestart }: Props) {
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
        setS(p => ({ ...p, step: 'prevision' })); break;

      case 'prevision':
        if (!s.afp)      { err('afp',      'Seleccione la AFP'); return; }
        if (!s.prevision){ err('prevision', 'Seleccione la previsión'); return; }
        if (s.prevision === 'isapre' && !parseCurrencyInput(s.montoIsapre)) {
          err('montoIsapre', 'Ingrese el monto del plan Isapre'); return;
        }
        setS(p => ({ ...p, step: 'liquido' })); break;

      case 'liquido':
        if (!parseCurrencyInput(s.liquidoRecibido)) { err('liquidoRecibido', 'Ingrese el líquido recibido'); return; }
        calcular(); break;
    }
  };

  const calcular = () => {
    const res = calcularLiquidacionV2({
      contratoTipo:              (s.contratoTipo || 'indefinido') as any,
      sueldoBase:                parseCurrencyInput(s.sueldoBase),
      bonos:                     parseCurrencyInput(s.bonos),
      tieneGratificacionMensual: s.tieneGratificacionMensual,
      horasExtraHoras:           parseFloat(s.horasExtraHoras) || 0,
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
    });
    setResult(res);
    setS(p => ({ ...p, step: 'resultado' }));
  };

  if (s.step === 'resultado' && result) {
    return <ResultadoLiquidacionV2 result={result} onRestart={onRestart} />;
  }

  if (s.step === 'upload') {
    return (
      <div className="animate-scale-in">
        <MultiDocUpload
          tipoCalculo="liquidacion"
          onExtracted={(data, docs) => {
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
    beneficios: 'Beneficios', prevision: 'Previsión', liquido: 'Líquido recibido', resultado: '',
  };

  return (
    <div className="animate-scale-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        <span style={{ fontSize: '28px' }}>🧾</span>
        <div>
          <h2 style={{ fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold, color: theme.colors.text.primary, margin: 0 }}>
            Verificar Liquidación
          </h2>
          <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, margin: 0 }}>
            {STEP_LABELS[s.step]}
            {s.docsProcessed && <span style={{ color: theme.colors.success, marginLeft: 8 }}>📷 Datos cargados</span>}
          </p>
        </div>
      </div>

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
          <FormField type="number" prefix="$" label="Suma de bonos fijos mensuales"
            placeholder="0" value={s.bonos}
            onChange={v => upd('bonos', v)}
            hint="Bonos que se repiten cada mes" />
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
            <FormField type="number" label="Horas extra trabajadas" placeholder="0"
              value={s.horasExtraHoras} onChange={v => upd('horasExtraHoras', v)}
              hint="Total del mes" />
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
              value={s.movilizacion} onChange={v => upd('movilizacion', v)} hint="No imponible" />
            <FormField type="number" prefix="$" label="Colación" placeholder="0"
              value={s.colacion} onChange={v => upd('colacion', v)} hint="No imponible" />
          </div>
          <FormField type="number" prefix="$" label="Otros pagos no imponibles" placeholder="0"
            value={s.otrosNoImponibles} onChange={v => upd('otrosNoImponibles', v)}
            hint="Vales, asignaciones, etc." />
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
      width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      marginBottom: theme.spacing.xs,
      background: selected ? 'linear-gradient(135deg,#16A34A,#15803D)' : theme.colors.background.card,
      color: selected ? '#fff' : theme.colors.text.primary,
      border: `2px solid ${selected ? 'transparent' : theme.colors.neutral[100]}`,
      borderRadius: theme.borderRadius.lg, cursor: 'pointer',
      textAlign: 'left', fontFamily: 'inherit',
      fontSize: theme.fontSize.sm, fontWeight: selected ? theme.fontWeight.bold : theme.fontWeight.normal,
      transition: theme.transitions.fast,
    }}>
      {selected ? '✓ ' : ''}{label}
    </button>
  );
}

const question: React.CSSProperties = {
  fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary, margin: `0 0 ${theme.spacing.sm}`,
};
const nextBtn: React.CSSProperties = {
  flex: 1, padding: theme.spacing.md,
  background: 'linear-gradient(135deg,#16A34A,#15803D)',
  color: '#fff', border: 'none', borderRadius: theme.borderRadius.xl,
  fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold,
  cursor: 'pointer', fontFamily: 'inherit',
};
const backBtnSmall: React.CSSProperties = {
  width: 80, padding: theme.spacing.md,
  background: theme.colors.neutral[100], border: 'none',
  borderRadius: theme.borderRadius.xl, fontSize: theme.fontSize.sm,
  cursor: 'pointer', fontFamily: 'inherit', color: theme.colors.text.secondary,
};
const backBtnLink: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.md, padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none', fontSize: theme.fontSize.sm,
  color: theme.colors.text.muted, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
