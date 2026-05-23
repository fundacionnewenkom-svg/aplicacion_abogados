import { theme } from '@/styles/theme';

interface DetailBlockProps {
  title:   string;
  content: string;
}

export function DetailBlock({ title, content }: DetailBlockProps) {
  return (
    <div style={{
      background:   theme.colors.neutral[50],
      borderRadius: theme.borderRadius.lg,
      padding:      theme.spacing.md,
      marginBottom: theme.spacing.md,
      fontSize:     theme.fontSize.sm,
      color:        theme.colors.text.secondary,
      lineHeight:   theme.lineHeight.relaxed,
    }}>
      <p style={{
        fontSize:      theme.fontSize.xs,
        fontWeight:    theme.fontWeight.bold,
        textTransform: 'uppercase',
        letterSpacing: '0.6px',
        color:         theme.colors.text.primary,
        marginBottom:  theme.spacing.xs,
        margin:        `0 0 ${theme.spacing.xs}`,
      }}>
        {title}
      </p>
      <p style={{ margin: 0 }}>{content}</p>
    </div>
  );
}
