'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';
import { FormField }       from '@/components/ui/FormField';
import { WizardNav }       from '@/components/ui/WizardNav';
import { PhotoUploadZone } from '@/components/ui/PhotoUploadZone';
import { useCalculator }   from '@/context/CalculatorContext';
import { calculateLiquidacion } from '@/utils/calculations';
import { AFP_NAMES }       from '@/utils/afpRates';
import { parseCurrencyInput } from '@/utils/formatters';

interface FormData {
  sueldoBase:      string;
  liqAfp:          string;
  liqPrev:         string;
  liqMov:          string;
  liqCol:          string;
  horasExtra:      string;
  festivos:        string;
  liquidoRecibido: string;
}

type ExtractedKeys = Set<keyof FormData>;

const EMPTY: FormData = {
  sueldoBase: '', liqAfp: '', liqPrev: '',
  liqMov: '0', liqCol: '0', horasExtra: '0', festivos: '0',
  liquidoRecibido: '',
};

export function LiquidacionWizard() {
  const { setResult, setRunningTotal, restart } = useCalculator();
  const [step, setStep]         = useState<0 | 1>(0);
  const [form, setForm]         = useState<FormData>(EMPTY);
  const [extracted, setExtracted] = useState<ExtractedKeys>(new Set());
  const [errors, setErrors]     = useState<Partial<FormData>>({});

  const update = (key: keyof FormData, val: string) => {
    setForm(prev => {
      const next = { ...prev, [key]: val };
      if (key === 'sueldoBase') {
        const n = parseCurrencyInput(val);
        if (n > 0) setRunningTotal(n);
      }
      return next;
    });
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const onExtracted = (data: Record<string, unknown>) => {
    const next = { ...EMPTY };
    const keys = new Set<keyof FormData>();
    const map: Record<string, keyof FormData> = {
      sueldoBase: 'sueldoBase', liqAfp: 'liqAfp', liqPrev: 'liqPrev',
      liqMov: 'liqMov', liqCol: 'liqCol', horasExtra: 'horasExtra',
      festivos: 'festivos', liquidoRecibido: 'liquidoRecibido',
    };
    for (const [src, dst] of Object.entries(map)) {
      const v = data[src];
      if (v !== null && v !== undefined) {
        (next as Record<string, string>)[dst] = String(v);
        keys.add(dst);
      }
    }
    setForm(next);
    setExtracted(keys);
    setStep(1);
  };

  const validate = () => {
    const e: Partial<FormData> = {};
    if (!parseCurrencyInput(form.sueldoBase))  e.sueldoBase      = 'Ingresa el sueldo base';
    if (!form.liqAfp)                          e.liqAfp          = 'Selecciona tu AFP';
    if (!form.liqPrev)                         e.liqPrev         = 'Selecciona tu previsión';
    if (!parseCurrencyInput(form.liquidoRecibido)) e.liquidoRecibido = 'Ingresa el líquido recibido';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const calculate = () => {
    if (!validate()) return;
    const result = calculateLiquidacion({
      sueldoBase:      parseCurrencyInput(form.sueldoBase),
      liqAfp:          form.liqAfp,
      liqPrev:         form.liqPrev as 'fonasa' | 'isapre',
      liqAfpTasa:      0,
      liqSaludMonto:   0,
      liqMov:          parseCurrencyInput(form.liqMov),
      liqCol:          parseCurrencyInput(form.liqCol),
      horasExtra:      parseCurrencyInput(form.horasExtra),
      festivos:        parseCurrencyInput(form.festivos),
      domingos:        0,
      liquidoRecibido: parseCurrencyInput(form.liquidoRecibido),
    });
    setResult(result);
  };

  // ── Paso 0: Foto ──────────────────────────
  if (step === 0) {
    return (
      <div className="animate-scale-in">
        <h2 style={title}>🧾 Verificar Liquidación</h2>
        <p style={desc}>Sube una foto de tu liquidación y extraemos los datos automáticamente.</p>
        <PhotoUploadZone onExtracted={onExtracted} onSkip={() => setStep(1)} />
        <button onClick={restart} style={backBtn}>← Cambiar tipo de cálculo</button>
      </div>
    );
  }

  // ── Paso 1: Formulario ────────────────────
  return (
    <div className="animate-scale-in">
      <h2 style={title}>🧾 Datos de la Liquidación</h2>

      {extracted.size > 0 && (
        <div style={{
          background: theme.colors.infoLight, borderRadius: theme.borderRadius.lg,
          padding: `${theme.spacing.sm} ${theme.spacing.md}`,
          marginBottom: theme.spacing.md,
          fontSize: theme.fontSize.sm, color: theme.colors.infoDark,
          display: 'flex', gap: theme.spacing.sm, alignItems: 'center',
        }}>
          📷 <span><strong>{extracted.size} campos extraídos</strong> de la foto. Revisa y corrige si es necesario.</span>
        </div>
      )}

      <FormField type="number" label="Sueldo base imponible" prefix="$"
        placeholder="Ej: 750000" value={form.sueldoBase}
        onChange={v => update('sueldoBase', v)} error={errors.sueldoBase}
        extracted={extracted.has('sueldoBase')}
        hint="Sin colación ni movilización" />

      <FormField type="select" label="AFP" value={form.liqAfp}
        onChange={v => update('liqAfp', v)} error={errors.liqAfp}
        extracted={extracted.has('liqAfp')}
        options={AFP_NAMES.map(n => ({ value: n, label: n }))} />

      <FormField type="select" label="Previsión de salud" value={form.liqPrev}
        onChange={v => update('liqPrev', v)} error={errors.liqPrev}
        extracted={extracted.has('liqPrev')}
        options={[{ value: 'fonasa', label: 'Fonasa' }, { value: 'isapre', label: 'Isapre' }]} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
        <FormField type="number" label="Movilización" prefix="$" placeholder="0"
          value={form.liqMov} onChange={v => update('liqMov', v)}
          extracted={extracted.has('liqMov')} hint="No imponible" />
        <FormField type="number" label="Colación" prefix="$" placeholder="0"
          value={form.liqCol} onChange={v => update('liqCol', v)}
          extracted={extracted.has('liqCol')} hint="No imponible" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
        <FormField type="number" label="Horas extra" prefix="$" placeholder="0"
          value={form.horasExtra} onChange={v => update('horasExtra', v)}
          extracted={extracted.has('horasExtra')} hint="Monto total" />
        <FormField type="number" label="Días festivos extra" prefix="$" placeholder="0"
          value={form.festivos} onChange={v => update('festivos', v)} hint="Monto total" />
      </div>

      <FormField type="number" label="Líquido que recibiste" prefix="$"
        placeholder="Ej: 805100" value={form.liquidoRecibido}
        onChange={v => update('liquidoRecibido', v)} error={errors.liquidoRecibido}
        extracted={extracted.has('liquidoRecibido')}
        hint="El monto efectivamente depositado en tu cuenta" />

      <WizardNav step={2} totalSteps={2} onBack={() => setStep(0)}
        onNext={calculate} nextLabel="Calcular →" />

      <button onClick={restart} style={backBtn}>← Cambiar tipo de cálculo</button>
    </div>
  );
}

const title: React.CSSProperties = {
  fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary, marginBottom: theme.spacing.sm, margin: `0 0 ${theme.spacing.sm}`,
};
const desc: React.CSSProperties = {
  fontSize: theme.fontSize.sm, color: theme.colors.text.secondary, marginBottom: theme.spacing.lg,
};
const backBtn: React.CSSProperties = {
  width: '100%', marginTop: theme.spacing.md, padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none', fontSize: theme.fontSize.sm,
  color: theme.colors.text.muted, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
