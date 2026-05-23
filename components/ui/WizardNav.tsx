import { theme } from '@/styles/theme';

interface WizardNavProps {
  step:       number;
  totalSteps: number;
  onBack?:    () => void;
  onNext:     () => void;
  nextLabel?: string;
  loading?:   boolean;
  canNext?:   boolean;
}

export function WizardNav({
  step, totalSteps, onBack, onNext,
  nextLabel = 'Continuar →',
  loading   = false,
  canNext   = true,
}: WizardNavProps) {
  return (
    <div style={{ marginTop: theme.spacing.xl }}>
      {/* Indicador de pasos */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: theme.spacing.lg }}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <div key={i} style={{
            height:       '6px',
            width:        i === step - 1 ? '28px' : '8px',
            borderRadius: theme.borderRadius.full,
            background:   i < step ? theme.colors.primary : theme.colors.neutral[200],
            transition:   theme.transitions.normal,
          }} />
        ))}
      </div>

      {/* Botones */}
      <div style={{ display: 'flex', gap: theme.spacing.sm }}>
        {onBack && (
          <button
            onClick={onBack}
            disabled={loading}
            style={{
              flex:         '0 0 80px',
              padding:      `${theme.spacing.md} 0`,
              background:   'transparent',
              border:       `2px solid ${theme.colors.neutral[200]}`,
              borderRadius: theme.borderRadius.lg,
              fontSize:     theme.fontSize.base,
              fontWeight:   theme.fontWeight.medium,
              color:        theme.colors.text.secondary,
              cursor:       loading ? 'not-allowed' : 'pointer',
              fontFamily:   'inherit',
              transition:   theme.transitions.fast,
            }}
          >
            ← Atrás
          </button>
        )}

        <button
          onClick={onNext}
          disabled={!canNext || loading}
          style={{
            flex:         1,
            padding:      theme.spacing.md,
            background:   canNext && !loading
              ? `linear-gradient(135deg, ${theme.colors.primaryDark}, ${theme.colors.primaryLight})`
              : theme.colors.neutral[200],
            border:       'none',
            borderRadius: theme.borderRadius.lg,
            fontSize:     theme.fontSize.base,
            fontWeight:   theme.fontWeight.bold,
            color:        canNext && !loading ? '#FFFFFF' : theme.colors.text.muted,
            cursor:       canNext && !loading ? 'pointer' : 'not-allowed',
            fontFamily:   'inherit',
            transition:   theme.transitions.fast,
            boxShadow:    canNext && !loading ? theme.shadows.sm : 'none',
          }}
        >
          {loading ? '⏳ Procesando...' : nextLabel}
        </button>
      </div>
    </div>
  );
}
