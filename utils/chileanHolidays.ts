// Feriados chilenos — cálculo automático de Semana Santa + lista fija
// Fuente: Ley 2.977 y sus modificaciones

const FERIADOS_FIJOS: { mes: number; dia: number }[] = [
  { mes: 1,  dia: 1  }, // Año Nuevo
  { mes: 5,  dia: 1  }, // Día del Trabajo
  { mes: 5,  dia: 21 }, // Glorias Navales
  { mes: 6,  dia: 29 }, // San Pedro y San Pablo
  { mes: 7,  dia: 16 }, // Virgen del Carmen
  { mes: 8,  dia: 15 }, // Asunción de la Virgen
  { mes: 9,  dia: 18 }, // Fiestas Patrias
  { mes: 9,  dia: 19 }, // Día del Ejército
  { mes: 10, dia: 12 }, // Día del Encuentro de Dos Mundos
  { mes: 10, dia: 31 }, // Iglesias Evangélicas
  { mes: 11, dia: 1  }, // Todos los Santos
  { mes: 12, dia: 8  }, // Inmaculada Concepción
  { mes: 12, dia: 25 }, // Navidad
];

// Algoritmo anónimo gregoriano para calcular Pascua
function pascua(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes  = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const dia  = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, mes, dia);
}

const feriadosByYear = new Map<number, Set<string>>();

function getFeriadosAno(year: number): Set<string> {
  if (feriadosByYear.has(year)) return feriadosByYear.get(year)!;

  const set = new Set<string>();
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

  // Fijos
  for (const { mes, dia } of FERIADOS_FIJOS) {
    set.add(key(new Date(year, mes - 1, dia)));
  }

  // Semana Santa: Viernes Santo y Sábado Santo
  const easter = pascua(year);
  const viernesSanto = new Date(easter); viernesSanto.setDate(viernesSanto.getDate() - 2);
  const sabadoSanto  = new Date(easter); sabadoSanto.setDate(sabadoSanto.getDate() - 1);
  set.add(key(viernesSanto));
  set.add(key(sabadoSanto));

  feriadosByYear.set(year, set);
  return set;
}

export function isFeriado(date: Date): boolean {
  const set = getFeriadosAno(date.getFullYear());
  return set.has(`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`);
}

export function isDiaHabil(date: Date): boolean {
  const dow = date.getDay();
  if (dow === 0 || dow === 6) return false; // domingo o sábado
  return !isFeriado(date);
}

export function contarDiasHabiles(inicio: Date, fin: Date): number {
  let count = 0;
  const cur = new Date(inicio);
  while (cur <= fin) {
    if (isDiaHabil(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

export function contarDiasNoHabiles(inicio: Date, fin: Date): number {
  let count = 0;
  const cur = new Date(inicio);
  while (cur <= fin) {
    if (!isDiaHabil(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}
