import type { CSSProperties } from 'react';
import { theme } from '@/styles/theme';
import type { AlertType } from '@/types/calculator';

interface AlertProps {
  text: string;
  type?: AlertType;
}

const ICON: Record<AlertType, string> = {
  warn: '⚠️',
  info: '💡',
  err:  '🚨',
};

const STYLE: Record<AlertType, CSSProperties> = {
  warn: {
    backgroundColor: theme.colors.warningLight,
    borderLeftColor: theme.colors.warning,
    color:           theme.colors.warningDark,
  },
  info: {
    backgroundColor: theme.colors.infoLight,
    borderLeftColor: theme.colors.info,
    color:           theme.colors.infoDark,
  },
  err: {
    backgroundColor: theme.colors.errorLight,
    borderLeftColor: theme.colors.error,
    color:           theme.colors.errorDark,
  },
};

export function Alert({ text, type = 'warn' }: AlertProps) {
  return (
    <div style={{
      display:        'flex',
      alignItems:     'flex-start',
      gap:            theme.spacing.sm,
      padding:        `${theme.spacing.sm} ${theme.spacing.md}`,
      borderRadius:   theme.borderRadius.md,
      borderLeft:     '4px solid',
      marginBottom:   theme.spacing.sm,
      fontSize:       theme.fontSize.sm,
      lineHeight:     theme.lineHeight.relaxed,
      ...STYLE[type],
    }}>
      <span style={{ flexShrink: 0, fontSize: '15px', marginTop: '1px' }}>
        {ICON[type]}
      </span>
      <span>{text}</span>
    </div>
  );
}
