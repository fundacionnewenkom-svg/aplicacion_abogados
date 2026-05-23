'use client';

import { useRef, useState } from 'react';
import { theme } from '@/styles/theme';
import type { DocSubido, DocTipo, DatosExtraidos } from '@/types/v2';

const DOC_LABELS: Record<DocTipo, { emoji: string; label: string; desc: string }> = {
  contrato:    { emoji: '📄', label: 'Contrato',      desc: 'Contrato de trabajo y anexos' },
  anexo:       { emoji: '📎', label: 'Anexo',         desc: 'Modificaciones o cláusulas adicionales' },
  carta_aviso: { emoji: '✉️',  label: 'Carta de aviso', desc: 'Carta de término o aviso de despido' },
  finiquito:   { emoji: '📋', label: 'Finiquito',     desc: 'Borrador o copia del finiquito' },
  liquidacion: { emoji: '🧾', label: 'Liquidación',   desc: 'Liquidación de sueldo del mes' },
  transferencia: { emoji: '💳', label: 'Transferencia', desc: 'Comprobante de pago depositado' },
};

interface Props {
  tipoCalculo: 'finiquito' | 'liquidacion';
  onExtracted: (data: DatosExtraidos, docs: DocSubido[]) => void;
  onSkip: () => void;
}

type UploadState = 'idle' | 'extracting' | 'done' | 'error';

export function MultiDocUpload({ tipoCalculo, onExtracted, onSkip }: Props) {
  const [docs, setDocs]           = useState<DocSubido[]>([]);
  const [estado, setEstado]       = useState<UploadState>('idle');
  const [errorMsg, setErrorMsg]   = useState('');
  const [previews, setPreviews]   = useState<Record<string, string>>({});

  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedTipo, setSelectedTipo] = useState<DocTipo>(
    tipoCalculo === 'finiquito' ? 'contrato' : 'liquidacion',
  );

  const tipos: DocTipo[] = tipoCalculo === 'finiquito'
    ? ['contrato', 'anexo', 'carta_aviso', 'finiquito']
    : ['contrato', 'liquidacion', 'transferencia'];

  const addFile = async (file: File, tipo: DocTipo) => {
    if (!file.type.startsWith('image/')) return;
    const base64 = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload  = () => resolve((r.result as string).split(',')[1]);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    const previewUrl = URL.createObjectURL(file);
    const doc: DocSubido = { tipo, nombre: file.name, base64, mediaType: file.type };
    setDocs(prev => [...prev.filter(d => d.tipo !== tipo), doc]);
    setPreviews(prev => ({ ...prev, [tipo]: previewUrl }));
    setEstado('idle');
  };

  const removeDoc = (tipo: DocTipo) => {
    setDocs(prev => prev.filter(d => d.tipo !== tipo));
    setPreviews(prev => { const n = { ...prev }; delete n[tipo]; return n; });
  };

  const extraer = async () => {
    if (!docs.length) { onSkip(); return; }
    setEstado('extracting');
    setErrorMsg('');
    try {
      const res = await fetch('/api/extract-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: docs.map(d => ({ base64: d.base64, mediaType: d.mediaType, tipo: d.tipo })),
        }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.error || 'Error del servidor');
      }
      const { data } = await res.json();
      setEstado('done');
      onExtracted(data as DatosExtraidos, docs);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      setErrorMsg(msg.includes('API_KEY')
        ? 'API key no configurada. Ingrese los datos manualmente.'
        : 'No se pudieron extraer todos los datos. Continúe de forma manual.');
      setEstado('error');
    }
  };

  return (
    <div>
      <h2 style={title}>📁 Documentos (opcional)</h2>
      <p style={subtitle}>
        Suba las fotos de sus documentos y extraemos los datos automáticamente.
        <br />
        <strong>No es obligatorio</strong> — puede ingresar todo manualmente.
      </p>

      {/* Selector de tipo */}
      <div style={{ display: 'flex', gap: theme.spacing.xs, flexWrap: 'wrap', marginBottom: theme.spacing.md }}>
        {tipos.map(t => {
          const { emoji, label } = DOC_LABELS[t];
          const hasDoc = docs.some(d => d.tipo === t);
          return (
            <button
              key={t}
              onClick={() => { setSelectedTipo(t); inputRef.current?.click(); }}
              style={{
                padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
                borderRadius: theme.borderRadius.full,
                border: `2px solid ${hasDoc ? theme.colors.success : theme.colors.neutral[200]}`,
                background: hasDoc ? theme.colors.successLight : theme.colors.background.card,
                cursor: 'pointer',
                fontSize: theme.fontSize.sm,
                fontWeight: hasDoc ? theme.fontWeight.semibold : theme.fontWeight.normal,
                color: hasDoc ? theme.colors.success : theme.colors.text.secondary,
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontFamily: 'inherit',
                transition: theme.transitions.fast,
              }}
            >
              {emoji} {label} {hasDoc && '✓'}
            </button>
          );
        })}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) addFile(f, selectedTipo);
          e.target.value = '';
        }}
      />

      {/* Previews de docs cargados */}
      {docs.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
          gap: theme.spacing.xs,
          marginBottom: theme.spacing.md,
        }}>
          {docs.map(d => (
            <div key={d.tipo} style={{ position: 'relative' }}>
              {previews[d.tipo] && (
                <img
                  src={previews[d.tipo]}
                  alt={d.tipo}
                  style={{
                    width: '100%',
                    height: '72px',
                    objectFit: 'cover',
                    borderRadius: theme.borderRadius.md,
                    border: `2px solid ${theme.colors.success}`,
                  }}
                />
              )}
              <div style={{
                position: 'absolute',
                bottom: 2, left: 2, right: 2,
                background: 'rgba(0,0,0,0.55)',
                borderRadius: '0 0 4px 4px',
                fontSize: '10px',
                color: '#fff',
                textAlign: 'center',
                padding: '1px 2px',
              }}>
                {DOC_LABELS[d.tipo].label}
              </div>
              <button
                onClick={() => removeDoc(d.tipo)}
                style={{
                  position: 'absolute', top: 2, right: 2,
                  background: theme.colors.error, color: '#fff',
                  border: 'none', borderRadius: '50%',
                  width: 18, height: 18, cursor: 'pointer',
                  fontSize: '10px', lineHeight: '18px', textAlign: 'center',
                  padding: 0,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {estado === 'error' && (
        <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.error, marginBottom: theme.spacing.sm }}>
          ⚠️ {errorMsg}
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.xs }}>
        {docs.length > 0 && estado !== 'extracting' && (
          <button onClick={extraer} style={btnPrimary}>
            {estado === 'done' ? '✓ Datos extraídos — continuar' : `🔍 Extraer datos de ${docs.length} documento(s) →`}
          </button>
        )}
        <button onClick={onSkip} style={btnSecondary}>
          {docs.length === 0
            ? 'Ingresar datos manualmente →'
            : 'Continuar sin extraer →'}
        </button>
      </div>

      {estado === 'extracting' && (
        <p style={{ textAlign: 'center', fontSize: theme.fontSize.sm, color: theme.colors.text.muted, marginTop: theme.spacing.md }}>
          🔍 Analizando documentos con IA... puede tomar unos segundos.
        </p>
      )}

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
      `}</style>
    </div>
  );
}

const title: React.CSSProperties = {
  fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold,
  color: theme.colors.text.primary, margin: `0 0 ${theme.spacing.xs}`,
};
const subtitle: React.CSSProperties = {
  fontSize: theme.fontSize.sm, color: theme.colors.text.secondary,
  marginBottom: theme.spacing.md, lineHeight: 1.5,
};
const btnPrimary: React.CSSProperties = {
  width: '100%', padding: theme.spacing.md,
  background: 'linear-gradient(135deg, #1E40AF, #2563EB)',
  color: '#fff', border: 'none', borderRadius: theme.borderRadius.xl,
  fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold,
  cursor: 'pointer', fontFamily: 'inherit',
};
const btnSecondary: React.CSSProperties = {
  width: '100%', padding: `${theme.spacing.sm} 0`,
  background: 'transparent', border: 'none',
  fontSize: theme.fontSize.sm, color: theme.colors.text.muted,
  cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline',
};
