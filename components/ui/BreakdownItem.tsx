import { theme } from '@/styles/theme';
import { formatCLP } from '@/utils/formatters';

interface BreakdownItemProps {
  label:  string;
  amount: number;
  note?:  string;
}

export function BreakdownItem({ label, amount, note }: BreakdownItemProps) {
  const isNegative = amount < 0;

  return (
    <div style={{
      display:        'flex',
      justifyContent: 'space-between',
      alignItems:     'flex-start',
      gap:            theme.spacing.md,
      padding:        `${theme.spacing.sm} 0`,
      borderBottom:   `1px solid ${theme.colors.neutral[100]}`,
    }}>
      {/* Etiqueta y nota */}
      <div style={{ flex: 1 }}>
        <p style={{
          fontSize:   theme.fontSize.sm,
          fontWeight: theme.fontWeight.medium,
          color:      theme.colors.text.primary,
          margin:     0,
        }}>
          {label}
        </p>
        {note && (
          <p style={{
            fontSize:  theme.fontSize.xs,
            color:     theme.colors.text.muted,
            margin:    '2px 0 0',
          }}>
            {note}
          </p>
        )}
      </div>

      {/* Monto */}
      <p style={{
        fontSize:   theme.fontSize.base,
        fontWeight: theme.fontWeight.semibold,
        color:      isNegative ? theme.colors.error : theme.colors.primary,
        whiteSpace: 'nowrap',
        margin:     0,
      }}>
        {isNegative ? '−' : '+'}{formatCLP(Math.abs(amount))}
      </p>
    </div>
  );
}
