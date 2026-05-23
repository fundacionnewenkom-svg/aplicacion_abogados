'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';
import { FormField }     from '@/components/ui/FormField';
import { WizardNav }     from '@/components/ui/WizardNav';
import { useCalculator } from '@/context/CalculatorContext';
import { calculateFiniquito } from '@/utils/calculations';
import { parseCurrencyInput } from '@/utils/formatters';

const CAUSAS = [
  { value: 'despido_injustificado', label: 'Despido injustificado (Art. 168)' },
  { value: '161',                   label: 'Necesidades de la empresa (Art. 161)' },
  { value: 'renuncia',              label: 'Renuncia voluntaria' },
  { value: 'mutuo_acuerdo',         label: 'Mutuo acuerdo' },
  { value: '159_1',                 label: 'Vencimiento del contrato (Art. 159 Nº1)' },
  { value: '159_2',                 label: 'Conclusión del trabajo (Art. 159 Nº2)' },
];

interface FormData {
  fechaIngreso:  string;
  fechaEgreso:   string;
  causaTermino:  string;
  sueldo:        string;
  horasExtra:    string;
  diasFeriado:   string;
  recargo:       string;
}

const EMPTY: FormData = {
  fechaIngreso: '', fechaEgreso: '', causaTermino: '',
  sueldo: '', horasExtra: '0', diasFeriado: '0', recargo: '0',
};

export function FiniquitoWizard() {
  const { setResult, setRunningTotal, restart } = useCalculator();
  const [step, setStep]     = useState(1);
  const [form, setForm]     = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const update = (key: keyof FormData, val: string) => {
    setForm(prev => {
      const next = { ...prev, [key]: val };
      if (key === 'sueldo' && parseCurrencyInput(val) > 0)
        setRunningTotal(parseCurrencyInput(val));
      return next;
    });
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const validateStep1 = () => {
    const e: Partial<FormData> = {};
    if (!form.fechaIngreso)  e.fechaIngreso  = 'Selecciona la fecha de ingreso';
    if (!form.fechaEgreso)   e.fechaEgreso   = 'Selecciona la fecha de egreso';
    if (!form.causaTermino)  e.causaTermino  = 'Selecciona la causa de término';
    if (form.fechaIngreso && form.fechaEgreso && form.fechaEgreso <= form.fechaIngreso)
      e.fechaEgreso = 'La fecha de egreso debe ser posterior al ingreso';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e: Partial<FormData> = {};
    if (!parseCurrencyInput(form.sueldo)) e.sueldo = 'Ingresa el sueldo mensual';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const calculate = () => {
    if (!validateStep2()) return;
    const result = calculateFiniquito({
      sueldo:       parseCurrencyInput(form.sueldo),
      fechaIngreso: form.fechaIngreso,
      fechaEgreso:  form.fechaEgreso,
      causaTermino: form.causaTermino,
      horasExtra:   parseCurrencyInput(form.horasExtra),
      diasFeriado:  parseInt(form.diasFeriado) || 0,
      recargo:      parseInt(form.recargo) || 0,
    });
    setResult(result);
  };

  // ── Paso 1: Fechas y causa ───────────────────
  if (step === 1) return (
    <div className="animate-scale-in">
      <h2 style={title}>💼 Calcular Finiquito</h2>
      <p style={desc}>Paso 1 de 2 — Datos del contrato</p>

      <FormField type="date" label="Fecha de ingreso"
        value={form.fechaIngreso} onChange={v => update('fechaIngreso', v)}
        error={errors.fechaIngreso} />

      <FormField type="date" label="Fecha de término / egreso"
        value={form.fechaEgreso} onChange={v => update('fechaEgreso', v)}
        error={errors.fechaEgreso} hint="La fecha del último día trabajado" />

      <FormField type="select" label="Causa de término"
        value={form.causaTermino} onChange={v => update('causaTermino', v)}
        error={errors.causaTermino} options={CAUSAS} />

      <WizardNav step={1} totalSteps={2}
        onNext={() => validateStep1() && setStep(2)}
        nextLabel="Continuar →" />

      <button onClick={restart} style={backBtn}>← Cambiar tipo de cálculo</button>
    </div>
  );

  // ── Paso 2: Sueldo y conceptos ──────────────
  return (
    <div className="animate-scale-in">
      <h2 style={title}>💼 Calcular Finiquito</h2>
      <p style={desc}>Paso 2 de 2 — Remuneraciones</p>

      <FormField type="number" label="Sueldo base mensual" prefix="$"
        placeholder="Ej: 650000"
        value={form.sueldo} onChange={v => update('sueldo', v)}
        error={errors.sueldo} hint="El sueldo del último mes trabajado" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
        <FormField type="number" label="Días feriado no gozados"
          placeholder="0" value={form.diasFeriado}
          onChange={v => update('diasFeriado', v)}
          hint="Dejar 0 para calcular automáticamente" />
        <FormField type="number" label="Horas extra impagas" prefix="$"
          placeholder="0" value={form.horasExtra}
          onChange={v => update('horasExtra', v)} hint="Monto total" />
      </div>

      {(form.causaTermino === 'despido_injustificado' || form.causaTermino === '161') && (
        <FormField type="select" label="Porcentaje de recargo"
          value={form.recargo} onChange={v => update('recargo', v)}
          hint="Recargo sobre la indemnización por despido"
          options={[
            { value: '30', label: '30% (estándar Art. 168)' },
            { value: '50', label: '50% (despido discriminatorio)' },
            { value: '80', label: '80% (causal grave)' },
          ]} />
      )}

      <WizardNav step={2} totalSteps={2}
        onBack={() => setStep(1)} onNext={calculate} nextLabel="Calcular →" />

      <button onClick={restart} style={backBtn}>← Cambiar tipo de cálculo</button>
    </div>
  );
}

const title: React.CSSProperties = {
  fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary, margin: `0 0 ${theme.spacing.xs}`,
};
const desc: React.CSSProperties = {
  fontSize: theme.fontSize.sm, color: theme.colors.text.muted, marginBottom: theme.spacing.lg,
};
const backBtn: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.md, padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none', fontSize: theme.fontSize.sm,
  color: theme.colors.text.muted, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
