import { theme, gradients } from '@/styles/theme';
import { formatCLP } from '@/utils/formatters';

export type ResultVariant = 'finiquito' | 'liquidacion' | 'planillas' | 'ok' | 'err';

interface ResultHeaderProps {
  variant: ResultVariant;
  label:   string;
  total:   number | string;
  note?:   string;
}

const GRADIENT: Record<ResultVariant, string> = {
  finiquito:  gradients.finiquito,
  liquidacion:gradients.liquidacion,
  planillas:  gradients.planillas,
  ok:         gradients.liquidacion,
  err:        `linear-gradient(135deg, ${theme.colors.errorDark}, ${theme.colors.error})`,
};

export function ResultHeader({ variant, label, total, note }: ResultHeaderProps) {
  return (
    <div style={{
      background:   GRADIENT[variant],
      borderRadius: theme.borderRadius['2xl'],
      padding:      theme.spacing.xl,
      marginBottom: theme.spacing.lg,
      textAlign:    'center',
      color:        theme.colors.text.inverse,
      boxShadow:    theme.shadows.lg,
    }}>
      <p style={{
        fontSize:      theme.fontSize.xs,
        fontWeight:    theme.fontWeight.medium,
        letterSpacing: '0.8px',
        textTransform: 'uppercase',
        opacity:       0.85,
        marginBottom:  theme.spacing.sm,
        margin:        `0 0 ${theme.spacing.sm}`,
      }}>
        {label}
      </p>

      <p style={{
        fontSize:     theme.fontSize.hero,
        fontWeight:   theme.fontWeight.extrabold,
        letterSpacing:'-1px',
        lineHeight:   theme.lineHeight.tight,
        margin:       `0 0 ${theme.spacing.xs}`,
      }}>
        {typeof total === 'number' ? formatCLP(total) : total}
      </p>

      {note && (
        <p style={{
          fontSize: theme.fontSize.xs,
          opacity:  0.7,
          margin:   0,
        }}>
          {note}
        </p>
      )}
    </div>
  );
}
