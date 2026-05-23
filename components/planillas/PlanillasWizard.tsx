'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';
import { FormField }     from '@/components/ui/FormField';
import { WizardNav }     from '@/components/ui/WizardNav';
import { useCalculator } from '@/context/CalculatorContext';
import { calculatePlanillas } from '@/utils/calculations';
import { AFP_NAMES }     from '@/utils/afpRates';
import { parseCurrencyInput } from '@/utils/formatters';

interface FormData {
  plaSueldo:  string;
  plaAfp:     string;
  plaPrev:    string;
  plaAfpDesc: string;
  plaSalDesc: string;
  plaDesp:    string;
  fechaDesp:  string;
}

const EMPTY: FormData = {
  plaSueldo: '', plaAfp: '', plaPrev: '',
  plaAfpDesc: '', plaSalDesc: '', plaDesp: 'no', fechaDesp: '',
};

export function PlanillasWizard() {
  const { setResult, setRunningTotal, restart } = useCalculator();
  const [form, setForm]     = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const update = (key: keyof FormData, val: string) => {
    setForm(prev => {
      const next = { ...prev, [key]: val };
      if (key === 'plaSueldo' && parseCurrencyInput(val) > 0)
        setRunningTotal(parseCurrencyInput(val));
      return next;
    });
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const e: Partial<FormData> = {};
    if (!parseCurrencyInput(form.plaSueldo)) e.plaSueldo  = 'Ingresa tu sueldo imponible';
    if (!form.plaAfp)                        e.plaAfp     = 'Selecciona tu AFP';
    if (!form.plaPrev)                       e.plaPrev    = 'Selecciona tu previsión';
    if (!parseCurrencyInput(form.plaAfpDesc)) e.plaAfpDesc = 'Ingresa el monto AFP cotizado';
    if (!parseCurrencyInput(form.plaSalDesc)) e.plaSalDesc = 'Ingresa el monto salud cotizado';
    if (form.plaDesp === 'si' && !form.fechaDesp) e.fechaDesp = 'Ingresa la fecha del despido';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const calculate = () => {
    if (!validate()) return;
    const result = calculatePlanillas({
      plaAfp:     form.plaAfp,
      plaPrev:    form.plaPrev as 'fonasa' | 'isapre',
      plaAfpDesc: parseCurrencyInput(form.plaAfpDesc),
      plaSalDesc: parseCurrencyInput(form.plaSalDesc),
      plaDesp:    form.plaDesp === 'si',
      plaSueldo:  parseCurrencyInput(form.plaSueldo),
      plaImp:     parseCurrencyInput(form.plaSueldo),
      fechaDesp:  form.fechaDesp || undefined,
    });
    setResult(result);
  };

  return (
    <div className="animate-scale-in">
      <h2 style={title}>🔍 Revisar Cotizaciones</h2>
      <p style={desc}>Ingresa los montos cotizados en tu planilla para verificar si son correctos.</p>

      <FormField type="number" label="Sueldo imponible del mes" prefix="$"
        placeholder="Ej: 750000" value={form.plaSueldo}
        onChange={v => update('plaSueldo', v)} error={errors.plaSueldo}
        hint="El sueldo base + gratificación del mes a revisar" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
        <FormField type="select" label="AFP" value={form.plaAfp}
          onChange={v => update('plaAfp', v)} error={errors.plaAfp}
          options={AFP_NAMES.map(n => ({ value: n, label: n }))} />
        <FormField type="select" label="Previsión" value={form.plaPrev}
          onChange={v => update('plaPrev', v)} error={errors.plaPrev}
          options={[{ value: 'fonasa', label: 'Fonasa' }, { value: 'isapre', label: 'Isapre' }]} />
      </div>

      {/* Montos declarados en la planilla */}
      <div style={{
        background: theme.colors.neutral[50], borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md, marginBottom: theme.spacing.md,
      }}>
        <p style={{ fontSize: theme.fontSize.xs, fontWeight: theme.fontWeight.bold, textTransform: 'uppercase', letterSpacing: '0.6px', color: theme.colors.text.muted, margin: `0 0 ${theme.spacing.md}` }}>
          Montos declarados en planilla
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
          <FormField type="number" label={`AFP ${form.plaAfp || ''}  cotizado`} prefix="$"
            placeholder="Ej: 85800" value={form.plaAfpDesc}
            onChange={v => update('plaAfpDesc', v)} error={errors.plaAfpDesc} />
          <FormField type="number" label="Salud cotizada" prefix="$"
            placeholder="Ej: 52500" value={form.plaSalDesc}
            onChange={v => update('plaSalDesc', v)} error={errors.plaSalDesc} />
        </div>
      </div>

      <FormField type="select" label="¿Fuiste despedido/a?"
        value={form.plaDesp} onChange={v => update('plaDesp', v)}
        hint="Si sí, verificamos la nulidad del despido"
        options={[{ value: 'no', label: 'No' }, { value: 'si', label: 'Sí' }]} />

      {form.plaDesp === 'si' && (
        <FormField type="date" label="Fecha del despido"
          value={form.fechaDesp} onChange={v => update('fechaDesp', v)}
          error={errors.fechaDesp}
          hint="Para calcular los días de nulidad del despido" />
      )}

      <WizardNav step={1} totalSteps={1} onNext={calculate} nextLabel="Calcular →" />
      <button onClick={restart} style={backBtn}>← Cambiar tipo de cálculo</button>
    </div>
  );
}

const title: React.CSSProperties = {
  fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary, margin: `0 0 ${theme.spacing.xs}`,
};
const desc: React.CSSProperties = {
  fontSize: theme.fontSize.sm, color: theme.colors.text.secondary, marginBottom: theme.spacing.lg,
};
const backBtn: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.md, padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none', fontSize: theme.fontSize.sm,
  color: theme.colors.text.muted, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
