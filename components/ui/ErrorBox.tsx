import { theme } from '@/styles/theme';
import { ContactFooter } from './ContactFooter';

interface ErrorBoxProps {
  onRestart: () => void;
  message?:  string;
}

export function ErrorBox({ onRestart, message }: ErrorBoxProps) {
  return (
    <div>
      <div style={{
        background:   theme.colors.background.card,
        borderRadius: theme.borderRadius['2xl'],
        padding:      theme.spacing.xl,
        textAlign:    'center',
        marginBottom: theme.spacing.md,
        boxShadow:    theme.shadows.sm,
        border:       `1px solid ${theme.colors.neutral[100]}`,
      }}>
        <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>⚠️</div>

        <h3 style={{
          fontSize:     theme.fontSize.lg,
          fontWeight:   theme.fontWeight.bold,
          color:        theme.colors.text.primary,
          marginBottom: theme.spacing.sm,
          margin:       `0 0 ${theme.spacing.sm}`,
        }}>
          Error al procesar
        </h3>

        <p style={{
          fontSize: theme.fontSize.base,
          color:    theme.colors.text.secondary,
          margin:   0,
        }}>
          {message ?? 'Hubo un problema técnico. Por favor contáctenos directamente.'}
        </p>
      </div>

      <ContactFooter onRestart={onRestart} />
    </div>
  );
}
