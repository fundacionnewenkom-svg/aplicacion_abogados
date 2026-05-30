// ─────────────────────────────────────────────
// Utilidades de formato — Calculadora Laboral CL
// ─────────────────────────────────────────────

/**
 * Formatea un número como pesos chilenos (CLP).
 * Ejemplo: 1250000 → "$1.250.000"
 */
export function formatCLP(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('es-CL');
}

/**
 * Formatea un número como porcentaje.
 * Ejemplo: 10.7 → "10,7%"
 */
export function formatPercent(value: number, decimals = 1): string {
  return value.toLocaleString('es-CL', { maximumFractionDigits: decimals }) + '%';
}

/**
 * Formatea una fecha ISO como DD/MM/YYYY.
 * Ejemplo: "2022-03-15" → "15/03/2022"
 */
export function formatDate(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Calcula años completos de servicio entre dos fechas.
 * Usado para calcular indemnización.
 */
export function calcYearsOfService(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end   = new Date(endDate);
  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));
}

/**
 * Calcula días entre dos fechas (inclusive).
 */
export function calcDaysBetween(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end   = new Date(endDate);
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Retorna true si el valor es un número positivo válido.
 */
export function isPositiveNumber(value: unknown): boolean {
  return typeof value === 'number' && !isNaN(value) && value > 0;
}

/**
 * Parsea un string de monto ingresado por el usuario a número.
 * Acepta: "1.250.000", "1250000", "1,250,000"
 * También soporta sumas: "10.000 + 5.000 + 3.000" → 18000
 */
export function parseCurrencyInput(raw: string): number {
  if (!raw || !raw.trim()) return 0;
  if (raw.includes('+')) {
    return raw.split('+').reduce((sum, part) => sum + parseCurrencyInput(part.trim()), 0);
  }
  const cleaned = raw.replace(/[$. ]/g, '').replace(',', '.');
  const parsed  = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}
