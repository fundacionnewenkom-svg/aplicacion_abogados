// Tabla Asignación Familiar Chile 2025 — ISL / Superintendencia de Seguridad Social
// Monto por cada carga familiar según tramo de remuneración

const TRAMOS = [
  { hasta: 383_846,  montoPorCarga: 18_317 },
  { hasta: 598_012,  montoPorCarga: 11_272 },
  { hasta: 835_688,  montoPorCarga:  3_556 },
  { hasta: Infinity, montoPorCarga:      0 },
];

export function getAsignacionFamiliarPorCarga(sueldoBase: number): number {
  return TRAMOS.find(t => sueldoBase <= t.hasta)?.montoPorCarga ?? 0;
}

export function calcularAsignacionFamiliar(sueldoBase: number, numCargas: number): number {
  return getAsignacionFamiliarPorCarga(sueldoBase) * numCargas;
}

export function getTramoCargaLabel(sueldoBase: number): string {
  if (sueldoBase <= 383_846)  return 'Tramo A — $18.317 por carga';
  if (sueldoBase <= 598_012)  return 'Tramo B — $11.272 por carga';
  if (sueldoBase <= 835_688)  return 'Tramo C — $3.556 por carga';
  return 'Tramo D — sin asignación (supera el tope)';
}
