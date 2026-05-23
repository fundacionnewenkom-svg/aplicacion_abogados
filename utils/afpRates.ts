// Tasas AFP vigentes 2024 — fuente: SP Chile (Superintendencia de Pensiones)

export const AFP_RATES: Record<string, number> = {
  capital:   0.1144,
  cuprum:    0.1144,
  habitat:   0.1127,
  planvital: 0.1144,
  provida:   0.1145,
  modelo:    0.1058,
  uno:       0.1049,
};

export const AFP_NAMES = ['Capital', 'Cuprum', 'Habitat', 'Planvital', 'ProVida', 'Modelo', 'Uno'];

export function getAfpRate(nombre: string): number {
  const key = nombre.toLowerCase().replace(/[\s-]/g, '');
  return AFP_RATES[key] ?? AFP_RATES.capital;
}
