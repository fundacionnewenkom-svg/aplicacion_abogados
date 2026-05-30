'use client';

import { useState } from 'react';
import { theme } from '@/styles/theme';

interface BaseProps {
  label:       string;
  error?:      string;
  hint?:       string;
  prefix?:     string;
  extracted?:  boolean;
}

interface InputProps extends BaseProps {
  type:     'text' | 'number' | 'date';
  value:    string;
  onChange: (val: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
}

interface SelectProps extends BaseProps {
  type:     'select';
  value:    string;
  onChange: (val: string) => void;
  options:  { value: string; label: string }[];
}

type FormFieldProps = InputProps | SelectProps;

export function FormField(props: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  const { label, error, hint, prefix, extracted } = props;

  const borderColor = error
    ? theme.colors.error
    : focused
    ? theme.colors.primary
    : theme.colors.neutral[200];

  const inputStyle: React.CSSProperties = {
    width:        '100%',
    padding:      prefix
      ? `${theme.spacing.sm} ${theme.spacing.md} ${theme.spacing.sm} 34px`
      : `${theme.spacing.sm} ${theme.spacing.md}`,
    fontSize:     theme.fontSize.base,
    fontFamily:   'inherit',
    border:       `1.5px solid ${borderColor}`,
    borderRadius: theme.borderRadius.lg,
    background:   extracted ? '#EFF6FF' : '#FFFFFF',
    color:        theme.colors.text.primary,
    outline:      'none',
    transition:   theme.transitions.fast,
    boxSizing:    'border-box',
    appearance:   'none' as any,
    boxShadow:    focused ? '0 0 0 3px rgba(30,64,175,0.08)' : 'none',
  };

  return (
    <div style={{ marginBottom: theme.spacing.md }}>
      {/* Label + badge extraído */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <label style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, color: theme.colors.text.primary }}>
          {label}
        </label>
        {extracted && (
          <span style={{
            fontSize:     theme.fontSize.xs,
            color:        theme.colors.info,
            background:   theme.colors.infoLight,
            padding:      '2px 8px',
            borderRadius: theme.borderRadius.full,
            fontWeight:   theme.fontWeight.medium,
          }}>
            📷 Auto
          </span>
        )}
      </div>

      {/* Input / Select */}
      <div style={{ position: 'relative' }}>
        {prefix && (
          <span style={{
            position:       'absolute',
            left:           '12px',
            top:            '50%',
            transform:      'translateY(-50%)',
            color:          theme.colors.text.muted,
            fontSize:       theme.fontSize.base,
            pointerEvents:  'none',
            zIndex:         1,
          }}>
            {prefix}
          </span>
        )}

        {props.type === 'select' ? (
          <select
            value={props.value}
            onChange={e => props.onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{ ...inputStyle, cursor: 'pointer' }}
          >
            <option value="">Seleccionar...</option>
            {props.options.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        ) : (
          <input
            type={props.type}
            value={props.value}
            onChange={e => props.onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={props.placeholder}
            min={props.min}
            max={props.max}
            style={inputStyle}
          />
        )}
      </div>

      {/* Error / hint */}
      {error ? (
        <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.error, margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
          <span>⚠</span> {error}
        </p>
      ) : hint ? (
        <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 10, opacity: 0.6, flexShrink: 0 }}>ℹ</span> {hint}
        </p>
      ) : null}
    </div>
  );
}
