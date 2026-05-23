// Tabla Impuesto Único de Segunda Categoría — Chile
// Fuente: https://www.sii.cl/servicios_online/1038-1182.html
// ACTUALIZAR el valor UTM cada mes según SII

// UTM mensual aproximado por año (actualizar en enero de cada año)
const UTM_POR_ANO: Record<number, number> = {
  2022: 57_491,
  2023: 62_630,
  2024: 65_171,
  2025: 68_306,
};

export function getUTM(year = new Date().getFullYear()): number {
  return UTM_POR_ANO[year] ?? 68_306;
}

// Tramos [desde_utm, hasta_utm, tasa, factor_deduccion_en_utm]
// Tabla mensual progresiva — La fórmula es: impuesto = renta × tasa − factor × UTM
const TRAMOS: [number, number, number, number][] = [
  [0,     13.5,    0,      0     ],
  [13.5,  30,      0.04,   0.54  ],
  [30,    50,      0.08,   1.74  ],
  [50,    70,      0.135,  4.49  ],
  [70,    90,      0.23,   11.14 ],
  [90,    120,     0.304,  17.80 ],
  [120,   150,     0.35,   23.32 ],
  [150,   Infinity, 0.40,  30.82 ],
];

/**
 * Calcula el Impuesto Único de Segunda Categoría mensual.
 * sueldoTributable = imponible − AFP − Salud − AFC
 */
export function calcularImpuestoRenta(sueldoTributable: number, year = new Date().getFullYear()): number {
  if (sueldoTributable <= 0) return 0;

  const utm = getUTM(year);
  const enUTM = sueldoTributable / utm;

  for (const [desde, hasta, tasa, factor] of TRAMOS) {
    if (enUTM <= hasta) {
      const impuesto = sueldoTributable * tasa - factor * utm;
      return Math.max(0, Math.round(impuesto));
    }
  }
  return 0;
}

/** Tramo de impuesto en lenguaje legible */
export function describeTramo(sueldoTributable: number, year = new Date().getFullYear()): string {
  if (sueldoTributable <= 0) return 'Exento';
  const utm = getUTM(year);
  const enUTM = sueldoTributable / utm;
  for (const [desde, hasta, tasa] of TRAMOS) {
    if (enUTM <= hasta) {
      return tasa === 0 ? 'Exento' : `Tramo ${(tasa * 100).toFixed(1)}%`;
    }
  }
  return 'Tramo 40%';
}
