// Feriados legales en Chile — Ley 20.215 y modificaciones
// Cubre años 2020–2030; para años fuera de rango solo se retornan los fijos.

const PASCUA: Record<number, [number, number]> = {
  2020: [4, 12], 2021: [4,  4], 2022: [4, 17], 2023: [4,  9],
  2024: [3, 31], 2025: [4, 20], 2026: [4,  5], 2027: [3, 28],
  2028: [4, 16], 2029: [4,  1], 2030: [4, 21],
};

function feriadosAnio(year: number): Set<string> {
  const key = (m: number, d: number) =>
    `${year}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

  const fijos: Array<[number, number]> = [
    [1,  1], [5,  1], [5, 21], [6, 29],
    [7, 16], [8, 15], [9, 18], [9, 19],
    [10,12], [10,31], [11, 1], [12, 8], [12,25],
  ];

  const set = new Set(fijos.map(([m, d]) => key(m, d)));

  const pascua = PASCUA[year];
  if (pascua) {
    const [pm, pd] = pascua;
    const domingo = new Date(year, pm - 1, pd);
    const viernesSanto = new Date(domingo); viernesSanto.setDate(viernesSanto.getDate() - 2);
    const sabadoSanto  = new Date(domingo); sabadoSanto .setDate(sabadoSanto .getDate() - 1);
    set.add(key(viernesSanto.getMonth() + 1, viernesSanto.getDate()));
    set.add(key(sabadoSanto .getMonth() + 1, sabadoSanto .getDate()));
  }

  return set;
}

const cache = new Map<number, Set<string>>();

function getFeriados(year: number): Set<string> {
  if (!cache.has(year)) cache.set(year, feriadosAnio(year));
  return cache.get(year)!;
}

export function esFeriado(date: Date): boolean {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return getFeriados(y).has(`${y}-${m}-${d}`);
}

export function esDiaHabil(date: Date): boolean {
  const dow = date.getDay();
  return dow !== 0 && dow !== 6 && !esFeriado(date);
}

/**
 * Dado un número de días hábiles (puede ser decimal), calcula cuántos días
 * corridos (calendario) abarcan esos días hábiles comenzando desde `inicio`.
 * Los sábados, domingos y feriados intermedios se incluyen en los corridos.
 */
export function proyectarDiasHabiles(inicio: Date, diasHabiles: number): number {
  if (diasHabiles <= 0) return 0;

  const enteros  = Math.floor(diasHabiles);
  const fraccion = diasHabiles - enteros;

  const cur = new Date(inicio.getTime());
  let habilesContados = 0;
  let corridos = 0;

  while (habilesContados < enteros) {
    if (esDiaHabil(cur)) habilesContados++;
    corridos++;
    cur.setDate(cur.getDate() + 1);
  }

  if (fraccion > 0) {
    // Avanzar hasta el siguiente día hábil (puede que cur ya lo sea)
    while (!esDiaHabil(cur)) {
      corridos++;
      cur.setDate(cur.getDate() + 1);
    }
    // El día fraccionario ocupa al menos 1 día corrido
    corridos++;
  }

  return corridos;
}
