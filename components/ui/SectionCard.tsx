import type { ReactNode, CSSProperties } from 'react';
import { theme } from '@/styles/theme';

interface SectionCardProps {
  children:  ReactNode;
  style?:    CSSProperties;
  className?: string;
}

export function SectionCard({ children, style, className }: SectionCardProps) {
  return (
    <div
      className={className}
      style={{
        background:   theme.colors.background.card,
        borderRadius: theme.borderRadius.xl,
        padding:      theme.spacing.lg,
        marginBottom: theme.spacing.md,
        boxShadow:    theme.shadows.sm,
        border:       `1px solid ${theme.colors.neutral[100]}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
