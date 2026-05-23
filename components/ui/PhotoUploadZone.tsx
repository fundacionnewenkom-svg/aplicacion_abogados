'use client';

import { useState, useRef, useCallback } from 'react';
import { theme } from '@/styles/theme';

type UploadState = 'idle' | 'dragover' | 'extracting' | 'done' | 'error';

interface PhotoUploadZoneProps {
  onExtracted: (data: Record<string, unknown>) => void;
  onSkip:      () => void;
}

export function PhotoUploadZone({ onExtracted, onSkip }: PhotoUploadZoneProps) {
  const [state, setUploadState] = useState<UploadState>('idle');
  const [preview, setPreview]   = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [periodo, setPeriodo]   = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Solo se aceptan imágenes (JPG, PNG, WEBP).');
      setUploadState('error');
      return;
    }

    setPreview(URL.createObjectURL(file));
    setUploadState('extracting');

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload  = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/extract', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ imageBase64: base64, mediaType: file.type }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Error del servidor');
      }

      const { data, periodo: p } = await res.json();
      if (p) setPeriodo(p);
      setUploadState('done');
      onExtracted(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      setErrorMsg(msg.includes('ANTHROPIC_API_KEY')
        ? 'API key no configurada. Ingresa los datos manualmente.'
        : 'No se pudieron extraer los datos. Ingresa los datos manualmente.');
      setUploadState('error');
    }
  }, [onExtracted]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setUploadState('idle');
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const isProcessing = state === 'extracting';

  const STATUS = {
    idle:       { icon: '📸', title: 'Sube la foto de tu liquidación', sub: 'Arrastra o haz clic · JPG, PNG', color: theme.colors.neutral[300] },
    dragover:   { icon: '📂', title: 'Suelta aquí la imagen',          sub: '',                                 color: theme.colors.primary },
    extracting: { icon: '🔍', title: 'Extrayendo datos con IA...',      sub: 'Puede tomar unos segundos',        color: theme.colors.info },
    done:       { icon: '✅', title: `Datos extraídos${periodo ? ` — ${periodo}` : ''}`, sub: 'Revisa y corrige si es necesario', color: theme.colors.success },
    error:      { icon: '⚠️', title: 'No se pudo procesar',             sub: errorMsg,                           color: theme.colors.warning },
  }[state];

  return (
    <div>
      {/* Zona de drop */}
      <div
        onDragOver={e => { e.preventDefault(); setUploadState('dragover'); }}
        onDragLeave={() => setUploadState(s => s === 'dragover' ? 'idle' : s)}
        onDrop={onDrop}
        onClick={() => !isProcessing && inputRef.current?.click()}
        style={{
          position:     'relative',
          border:       `2px dashed ${STATUS.color}`,
          borderRadius: theme.borderRadius.xl,
          padding:      theme.spacing['2xl'],
          textAlign:    'center',
          background:   state === 'done'  ? theme.colors.successLight
                      : state === 'error' ? theme.colors.warningLight
                      : state === 'dragover' ? '#EFF6FF'
                      : theme.colors.neutral[50],
          cursor:       isProcessing ? 'default' : 'pointer',
          transition:   theme.transitions.normal,
          overflow:     'hidden',
          marginBottom: theme.spacing.md,
          minHeight:    '160px',
          display:      'flex',
          alignItems:   'center',
          justifyContent:'center',
          flexDirection:'column',
        }}
      >
        {/* Miniatura de fondo */}
        {preview && (
          <img src={preview} alt="" style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover', opacity: 0.12,
            pointerEvents: 'none',
          }} />
        )}

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            fontSize:        '44px',
            marginBottom:    theme.spacing.sm,
            display:         'inline-block',
            animation:       isProcessing ? 'pulse 1.2s ease-in-out infinite' : 'none',
          }}>
            {STATUS.icon}
          </div>
          <p style={{ fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.semibold, color: theme.colors.text.primary, margin: `0 0 4px` }}>
            {STATUS.title}
          </p>
          {STATUS.sub && (
            <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.muted, margin: 0 }}>{STATUS.sub}</p>
          )}
        </div>

        <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => e.target.files?.[0] && processFile(e.target.files[0])} />
      </div>

      {/* Link para saltar */}
      <button onClick={onSkip} style={{
        width:          '100%',
        padding:        `${theme.spacing.sm} 0`,
        background:     'transparent',
        border:         'none',
        fontSize:       theme.fontSize.sm,
        color:          theme.colors.text.muted,
        cursor:         'pointer',
        fontFamily:     'inherit',
        textDecoration: 'underline',
      }}>
        {state === 'error' ? 'Ingresar datos manualmente →' : 'Prefiero ingresar los datos manualmente →'}
      </button>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
}
