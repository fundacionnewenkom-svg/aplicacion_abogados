'use client';

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  type ReactNode,
} from 'react';
import type { CalculatorState, CalculationType, AnyResult } from '@/types/calculator';

// ─────────────────────────────────────────────
// Interfaz del contexto
// ─────────────────────────────────────────────

interface CalculatorContextValue {
  state: CalculatorState;
  setType:         (type: CalculationType) => void;
  updateData:      (data: Partial<CalculatorState['data']>) => void;
  setResult:       (result: AnyResult) => void;
  setRunningTotal: (total: number) => void;
  nextStep:        () => void;
  prevStep:        () => void;
  restart:         () => void;
}

// ─────────────────────────────────────────────
// Estado inicial
// ─────────────────────────────────────────────

const INITIAL_STATE: CalculatorState = {
  type:           null,
  step:           0,
  data:           {},
  result:         null,
  runningTotal:   0,
  isCalculating:  false,
};

// ─────────────────────────────────────────────
// Reducer de acciones
// ─────────────────────────────────────────────

type Action =
  | { type: 'SET_TYPE';          payload: CalculationType }
  | { type: 'UPDATE_DATA';       payload: Partial<CalculatorState['data']> }
  | { type: 'SET_RESULT';        payload: AnyResult }
  | { type: 'SET_RUNNING_TOTAL'; payload: number }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'RESTART' };

function calculatorReducer(state: CalculatorState, action: Action): CalculatorState {
  switch (action.type) {
    case 'SET_TYPE':
      return { ...INITIAL_STATE, type: action.payload, step: 1 };

    case 'UPDATE_DATA':
      return { ...state, data: { ...state.data, ...action.payload } };

    case 'SET_RESULT':
      return { ...state, result: action.payload, isCalculating: false };

    case 'SET_RUNNING_TOTAL':
      return { ...state, runningTotal: action.payload };

    case 'NEXT_STEP':
      return { ...state, step: state.step + 1 };

    case 'PREV_STEP':
      return { ...state, step: Math.max(1, state.step - 1) };

    case 'RESTART':
      return INITIAL_STATE;

    default:
      return state;
  }
}

// ─────────────────────────────────────────────
// Contexto y Provider
// ─────────────────────────────────────────────

const CalculatorContext = createContext<CalculatorContextValue | null>(null);

export function CalculatorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(calculatorReducer, INITIAL_STATE);

  const setType         = useCallback((t: CalculationType) => dispatch({ type: 'SET_TYPE', payload: t }), []);
  const updateData      = useCallback((d: Partial<CalculatorState['data']>) => dispatch({ type: 'UPDATE_DATA', payload: d }), []);
  const setResult       = useCallback((r: AnyResult) => dispatch({ type: 'SET_RESULT', payload: r }), []);
  const setRunningTotal = useCallback((n: number) => dispatch({ type: 'SET_RUNNING_TOTAL', payload: n }), []);
  const nextStep        = useCallback(() => dispatch({ type: 'NEXT_STEP' }), []);
  const prevStep        = useCallback(() => dispatch({ type: 'PREV_STEP' }), []);
  const restart         = useCallback(() => dispatch({ type: 'RESTART' }), []);

  return (
    <CalculatorContext.Provider value={{ state, setType, updateData, setResult, setRunningTotal, nextStep, prevStep, restart }}>
      {children}
    </CalculatorContext.Provider>
  );
}

// ─────────────────────────────────────────────
// Hook de uso
// ─────────────────────────────────────────────

export function useCalculator(): CalculatorContextValue {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator debe usarse dentro de <CalculatorProvider>');
  return ctx;
}
