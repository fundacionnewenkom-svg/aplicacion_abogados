'use client';

import { useState, useRef, useCallback } from 'react';
import { theme, gradients } from '@/styles/theme';

// ─────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────

type ButtonVariant = 'primary' | 'success' | 'error' | 'warning' | 'info' | 'dark' | 'outline' | 'ghost';
type ButtonSize    = 'sm' | 'md' | 'lg';

interface UploadedImage {
  id:       string;
  name:     string;
  size:     string;
  url:      string;
  uploaded: string;
}

// ─────────────────────────────────────────────
// CONFIGURACIÓN DE BOTONES
// ─────────────────────────────────────────────

const BUTTON_VARIANTS: { id: ButtonVariant; label: string; bg: string; color: string; border: string }[] = [
  { id: 'primary', label: 'Primario',    bg: theme.colors.primary,      color: '#fff', border: theme.colors.primary      },
  { id: 'success', label: 'Éxito',       bg: theme.colors.success,      color: '#fff', border: theme.colors.success      },
  { id: 'error',   label: 'Error',       bg: theme.colors.error,        color: '#fff', border: theme.colors.error        },
  { id: 'warning', label: 'Advertencia', bg: theme.colors.warning,      color: '#fff', border: theme.colors.warning      },
  { id: 'info',    label: 'Info',        bg: theme.colors.info,         color: '#fff', border: theme.colors.info         },
  { id: 'dark',    label: 'Oscuro',      bg: theme.colors.neutral[800], color: '#fff', border: theme.colors.neutral[800] },
  { id: 'outline', label: 'Contorno',    bg: 'transparent',             color: theme.colors.primary, border: theme.colors.primary },
  { id: 'ghost',   label: 'Fantasma',    bg: 'transparent',             color: theme.colors.text.secondary, border: 'transparent' },
];

const SIZES: { id: ButtonSize; label: string; padding: string; fontSize: string }[] = [
  { id: 'sm', label: 'Pequeño', padding: '6px 14px',  fontSize: theme.fontSize.xs   },
  { id: 'md', label: 'Mediano', padding: '10px 20px', fontSize: theme.fontSize.sm   },
  { id: 'lg', label: 'Grande',  padding: '14px 28px', fontSize: theme.fontSize.base },
];

const GRADIENT_BUTTONS = [
  { label: 'Finiquito',    gradient: gradients.finiquito   },
  { label: 'Liquidación',  gradient: gradients.liquidacion },
  { label: 'Cotizaciones', gradient: gradients.planillas   },
  { label: 'Contacto',     gradient: gradients.contact     },
];

// ─────────────────────────────────────────────
// COMPONENTE BOTÓN DE PRUEBA
// ─────────────────────────────────────────────

function TestButton({ label, bg, color, border, padding, fontSize }: {
  label: string; bg: string; color: string; border: string; padding: string; fontSize: string;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      style={{
        padding,
        fontSize,
        fontWeight:   theme.fontWeight.semibold,
        fontFamily:   'inherit',
        background:   bg,
        color,
        border:       `2px solid ${border}`,
        borderRadius: theme.borderRadius.lg,
        cursor:       'pointer',
        transition:   theme.transitions.fast,
        transform:    pressed ? 'scale(0.95)' : 'scale(1)',
        boxShadow:    pressed ? 'none' : theme.shadows.sm,
        whiteSpace:   'nowrap',
      }}
    >
      {label}
    </button>
  );
}

// ─────────────────────────────────────────────
// SECCIÓN BOTONERA
// ─────────────────────────────────────────────

function ButtonPalette() {
  const [activeSize, setActiveSize] = useState<ButtonSize>('md');
  const size = SIZES.find(s => s.id === activeSize)!;

  return (
    <section>
      <h2 style={sectionTitle}>🎨 Botonera de colores</h2>

      {/* Selector de tamaño */}
      <div style={{ display: 'flex', gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        {SIZES.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSize(s.id)}
            style={{
              padding:      '6px 16px',
              borderRadius: theme.borderRadius.full,
              border:       `2px solid ${activeSize === s.id ? theme.colors.primary : theme.colors.neutral[200]}`,
              background:   activeSize === s.id ? theme.colors.primary : 'transparent',
              color:        activeSize === s.id ? '#fff' : theme.colors.text.secondary,
              fontSize:     theme.fontSize.xs,
              fontWeight:   theme.fontWeight.semibold,
              fontFamily:   'inherit',
              cursor:       'pointer',
              transition:   theme.transitions.fast,
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Grid de variantes sólidas */}
      <p style={groupLabel}>Variantes sólidas</p>
      <div style={buttonGrid}>
        {BUTTON_VARIANTS.map(v => (
          <TestButton
            key={v.id}
            label={v.label}
            bg={v.bg}
            color={v.color}
            border={v.border}
            padding={size.padding}
            fontSize={size.fontSize}
          />
        ))}
      </div>

      {/* Gradientes */}
      <p style={{ ...groupLabel, marginTop: theme.spacing.lg }}>Gradientes</p>
      <div style={buttonGrid}>
        {GRADIENT_BUTTONS.map(g => (
          <button
            key={g.label}
            style={{
              padding:      size.padding,
              fontSize:     size.fontSize,
              fontWeight:   theme.fontWeight.semibold,
              fontFamily:   'inherit',
              background:   g.gradient,
              color:        '#fff',
              border:       'none',
              borderRadius: theme.borderRadius.lg,
              cursor:       'pointer',
              boxShadow:    theme.shadows.md,
              transition:   theme.transitions.fast,
              whiteSpace:   'nowrap',
            }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Botones con iconos */}
      <p style={{ ...groupLabel, marginTop: theme.spacing.lg }}>Con iconos</p>
      <div style={buttonGrid}>
        {[
          { emoji: '✅', label: 'Confirmar',  bg: theme.colors.success },
          { emoji: '❌', label: 'Cancelar',   bg: theme.colors.error   },
          { emoji: '📄', label: 'Ver PDF',    bg: theme.colors.primary },
          { emoji: '📤', label: 'Subir',      bg: theme.colors.info    },
          { emoji: '🔄', label: 'Reintentar', bg: theme.colors.warning },
          { emoji: '💾', label: 'Guardar',    bg: theme.colors.neutral[700] },
        ].map(b => (
          <button
            key={b.label}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '6px',
              padding:      size.padding,
              fontSize:     size.fontSize,
              fontWeight:   theme.fontWeight.semibold,
              fontFamily:   'inherit',
              background:   b.bg,
              color:        '#fff',
              border:       'none',
              borderRadius: theme.borderRadius.lg,
              cursor:       'pointer',
              boxShadow:    theme.shadows.sm,
              transition:   theme.transitions.fast,
              whiteSpace:   'nowrap',
            }}
          >
            <span>{b.emoji}</span>
            {b.label}
          </button>
        ))}
      </div>

      {/* Botón ancho completo */}
      <p style={{ ...groupLabel, marginTop: theme.spacing.lg }}>Ancho completo</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
        <button style={{ ...fullBtn, background: gradients.finiquito }}>💼 Calcular Finiquito</button>
        <button style={{ ...fullBtn, background: gradients.liquidacion }}>🧾 Verificar Liquidación</button>
        <button style={{ ...fullBtn, background: 'transparent', color: theme.colors.primary, border: `2px solid ${theme.colors.primary}` }}>← Volver</button>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// SECCIÓN SUBIR FOTOS DE LIQUIDACIONES
// ─────────────────────────────────────────────

function ImageUploader() {
  const [images, setImages]   = useState<UploadedImage[]>([]);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<UploadedImage | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      const kb  = file.size < 1024 * 1024
        ? `${Math.round(file.size / 1024)} KB`
        : `${(file.size / 1024 / 1024).toFixed(1)} MB`;

      setImages(prev => [...prev, {
        id:       crypto.randomUUID(),
        name:     file.name,
        size:     kb,
        url,
        uploaded: new Date().toLocaleTimeString('es-CL'),
      }]);
    });
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    if (preview?.id === id) setPreview(null);
  };

  return (
    <section style={{ marginTop: theme.spacing['2xl'] }}>
      <h2 style={sectionTitle}>📄 Subir fotos de liquidaciones</h2>
      <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.secondary, marginBottom: theme.spacing.lg }}>
        Arrastra las imágenes o haz clic para seleccionarlas. Las fotos se procesan localmente.
      </p>

      {/* Zona de drop */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          border:       `2px dashed ${dragging ? theme.colors.primary : theme.colors.neutral[300]}`,
          borderRadius: theme.borderRadius.xl,
          padding:      theme.spacing['2xl'],
          textAlign:    'center',
          background:   dragging ? '#EFF6FF' : theme.colors.neutral[50],
          cursor:       'pointer',
          transition:   theme.transitions.normal,
          marginBottom: theme.spacing.lg,
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: theme.spacing.sm }}>
          {dragging ? '📂' : '📁'}
        </div>
        <p style={{ fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.semibold, color: theme.colors.text.primary, marginBottom: '4px' }}>
          {dragging ? 'Suelta las imágenes aquí' : 'Arrastra tus liquidaciones aquí'}
        </p>
        <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.muted }}>
          o haz clic para seleccionar · JPG, PNG, PDF
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.pdf"
          multiple
          style={{ display: 'none' }}
          onChange={e => processFiles(e.target.files)}
        />
      </div>

      {/* Grid de imágenes subidas */}
      {images.length > 0 && (
        <>
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap:                 theme.spacing.sm,
            marginBottom:        theme.spacing.lg,
          }}>
            {images.map(img => (
              <div
                key={img.id}
                style={{
                  position:     'relative',
                  borderRadius: theme.borderRadius.lg,
                  overflow:     'hidden',
                  boxShadow:    theme.shadows.sm,
                  border:       `2px solid ${preview?.id === img.id ? theme.colors.primary : 'transparent'}`,
                  cursor:       'pointer',
                  transition:   theme.transitions.fast,
                }}
                onClick={() => setPreview(img)}
              >
                <img
                  src={img.url}
                  alt={img.name}
                  style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }}
                />
                {/* Overlay con info */}
                <div style={{
                  position:   'absolute',
                  bottom:     0,
                  left:       0,
                  right:      0,
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                  padding:    '20px 8px 6px',
                  color:      '#fff',
                }}>
                  <p style={{ fontSize: theme.fontSize['2xs'], margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {img.name}
                  </p>
                  <p style={{ fontSize: theme.fontSize['2xs'], margin: 0, opacity: 0.8 }}>{img.size}</p>
                </div>
                {/* Botón eliminar */}
                <button
                  onClick={e => { e.stopPropagation(); removeImage(img.id); }}
                  style={{
                    position:     'absolute',
                    top:          '6px',
                    right:        '6px',
                    width:        '24px',
                    height:       '24px',
                    borderRadius: theme.borderRadius.full,
                    background:   'rgba(0,0,0,0.6)',
                    color:        '#fff',
                    border:       'none',
                    cursor:       'pointer',
                    fontSize:     '14px',
                    display:      'flex',
                    alignItems:   'center',
                    justifyContent:'center',
                    fontFamily:   'inherit',
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, textAlign: 'center' }}>
            {images.length} imagen{images.length !== 1 ? 'es' : ''} cargada{images.length !== 1 ? 's' : ''} · Haz clic en una para ampliarla
          </p>
        </>
      )}

      {/* Modal de preview */}
      {preview && (
        <div
          onClick={() => setPreview(null)}
          style={{
            position:       'fixed',
            inset:          0,
            background:     'rgba(0,0,0,0.85)',
            zIndex:         theme.zIndex.modal,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            padding:        theme.spacing.lg,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background:   '#fff',
              borderRadius: theme.borderRadius['2xl'],
              overflow:     'hidden',
              maxWidth:     '90vw',
              maxHeight:    '90vh',
              boxShadow:    theme.shadows.floating,
            }}
          >
            <div style={{
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
              padding:        `${theme.spacing.sm} ${theme.spacing.md}`,
              borderBottom:   `1px solid ${theme.colors.neutral[100]}`,
            }}>
              <div>
                <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.bold, margin: 0 }}>{preview.name}</p>
                <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, margin: 0 }}>{preview.size} · Subida a las {preview.uploaded}</p>
              </div>
              <button
                onClick={() => setPreview(null)}
                style={{
                  background: theme.colors.neutral[100],
                  border:     'none',
                  borderRadius: theme.borderRadius.full,
                  width: '32px', height: '32px',
                  cursor: 'pointer',
                  fontSize: '18px',
                  fontFamily: 'inherit',
                }}
              >
                ×
              </button>
            </div>
            <img
              src={preview.url}
              alt={preview.name}
              style={{ maxWidth: '85vw', maxHeight: '80vh', objectFit: 'contain', display: 'block' }}
            />
          </div>
        </div>
      )}
    </section>
  );
}

// ─────────────────────────────────────────────
// PÁGINA PRINCIPAL
// ─────────────────────────────────────────────

export default function LaboratorioPage() {
  return (
    <div style={{ background: theme.colors.background.page, minHeight: '100dvh' }}>

      {/* Banner */}
      <div style={{
        background:  gradients.contact,
        padding:     `${theme.spacing.xl} ${theme.spacing.lg}`,
        textAlign:   'center',
        color:       '#fff',
        marginBottom:theme.spacing.xl,
      }}>
        <p style={{ fontSize: theme.fontSize.xs, opacity: 0.75, letterSpacing: '1.5px', textTransform: 'uppercase', margin: `0 0 ${theme.spacing.xs}` }}>
          Herramientas
        </p>
        <h1 style={{ fontSize: theme.fontSize['2xl'], fontWeight: theme.fontWeight.extrabold, margin: 0 }}>
          Laboratorio UI
        </h1>
      </div>

      {/* Contenido */}
      <div style={{ maxWidth: '640px', margin: '0 auto', padding: `0 ${theme.spacing.md} ${theme.spacing['3xl']}` }}>
        <div style={{
          background:   theme.colors.background.card,
          borderRadius: theme.borderRadius['2xl'],
          padding:      theme.spacing.xl,
          boxShadow:    theme.shadows.md,
        }}>
          <ButtonPalette />
          <div style={{ height: '1px', background: theme.colors.neutral[100], margin: `${theme.spacing['2xl']} 0` }} />
          <ImageUploader />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Estilos locales reutilizables
// ─────────────────────────────────────────────

const sectionTitle: React.CSSProperties = {
  fontSize:     theme.fontSize.lg,
  fontWeight:   theme.fontWeight.bold,
  color:        theme.colors.text.primary,
  marginBottom: theme.spacing.md,
};

const groupLabel: React.CSSProperties = {
  fontSize:     theme.fontSize.xs,
  fontWeight:   theme.fontWeight.semibold,
  color:        theme.colors.text.muted,
  textTransform:'uppercase',
  letterSpacing:'0.8px',
  marginBottom: theme.spacing.sm,
};

const buttonGrid: React.CSSProperties = {
  display:   'flex',
  flexWrap:  'wrap',
  gap:       theme.spacing.sm,
};

const fullBtn: React.CSSProperties = {
  width:        '100%',
  padding:      `${theme.spacing.md} ${theme.spacing.lg}`,
  fontSize:     theme.fontSize.base,
  fontWeight:   theme.fontWeight.bold,
  fontFamily:   'inherit',
  color:        '#fff',
  border:       'none',
  borderRadius: theme.borderRadius.lg,
  cursor:       'pointer',
  boxShadow:    theme.shadows.sm,
  transition:   theme.transitions.fast,
};
