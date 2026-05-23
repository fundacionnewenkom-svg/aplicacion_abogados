'use client';

import { useState } from 'react';
import { theme, gradients } from '@/styles/theme';
import { FiniquitoResult }   from '@/components/finiquito/FiniquitoResult';
import { LiquidacionResult } from '@/components/liquidacion/LiquidacionResult';
import { PlanillasResult }   from '@/components/planillas/PlanillasResult';

// ─────────────────────────────────────────────
// Datos de ejemplo para la vista previa
// ─────────────────────────────────────────────

const MOCK_FINIQUITO = {
  totalRecuperar:      3_842_500,
  feriadoProporcional:   412_500,
  diasFeriado:               15,
  valorDia:               27_500,
  horasExtraTotal:        180_000,
  indemnizacionAnios:   2_750_000,
  aniosServicio:              5,
  recargo:               825_000,
  recargoPct:                30,
  mesAviso:                   0,
  afc:                   95_000,
  lucroCesante:               0,
  descuentos:            420_000,
  detalleCalculo: 'Sueldo base: $550.000 · Días feriado proporcional: 15 · Años de servicio: 5 completos.',
  alertas: ['El despido se realizó sin carta de aviso previo, tiene derecho a mes de aviso.'],
  recomendacion: 'Se recomienda solicitar el finiquito por escrito y firmarlo solo ante notario o inspector del trabajo.',
  error: false,
};

const MOCK_LIQUIDACION = {
  hayError:          true,
  diferencia:        87_300,
  liquidoCalculado:  892_400,
  liquidoRecibido:   805_100,
  imponible:         750_000,
  gratificacionMes:   62_500,
  horasExtraTotal:    56_250,
  festivosTotal:      24_000,
  domingosTotal:           0,
  descuentoAFP:       78_750,
  descuentoSalud:     52_500,
  descuentoAFC:        7_500,
  detalleCalculo: 'Base imponible: $750.000 · AFP Capital 10,5% · Fonasa 7%.',
  alertas: ['Se detectó una diferencia de $87.300 entre lo calculado y lo recibido.'],
  recomendacion: 'Solicite al área de RR.HH. una reliquidación del mes observado.',
  error: false,
};

const MOCK_PLANILLAS = {
  irregularidadesAFC:  true,
  errorAfpDesc:        true,
  errorSaludDesc:      false,
  hayNulidad:          true,
  totalIrregularidades:1_240_000,
  detalleAFC: 'Fila AFC empleador no declarada en 3 meses del período.',
  diferenciaAFP:       320_000,
  diferenciaSalud:           0,
  montoNulidad:        920_000,
  diasNulidad:              28,
  detalleCalculo: 'Se verificaron 12 meses de cotizaciones. Se detectaron 3 meses sin declaración AFC.',
  alertas: ['Las cotizaciones AFP presentan diferencias en los meses de marzo, abril y mayo.'],
  recomendacion: 'Tiene 60 días hábiles para presentar demanda por nulidad del despido.',
  error: false,
};

// ─────────────────────────────────────────────
// Configuración de los tabs del banner
// ─────────────────────────────────────────────

type TabId = 'finiquito' | 'liquidacion' | 'planillas';

const TABS: { id: TabId; label: string; emoji: string; gradient: string }[] = [
  { id: 'finiquito',   label: 'Finiquito',    emoji: '💼', gradient: gradients.finiquito   },
  { id: 'liquidacion', label: 'Liquidación',  emoji: '🧾', gradient: gradients.liquidacion },
  { id: 'planillas',   label: 'Cotizaciones', emoji: '🔍', gradient: gradients.planillas   },
];

// ─────────────────────────────────────────────
// Página de demo con banner + selector
// ─────────────────────────────────────────────

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState<TabId>('finiquito');
  const noop = () => {};

  const currentTab = TABS.find(t => t.id === activeTab)!;

  return (
    <div style={{
      background: theme.colors.background.page,
      minHeight:  '100dvh',
    }}>

      {/* ── BANNER con botones de selección ── */}
      <div style={{
        background:   currentTab.gradient,
        padding:      `${theme.spacing.xl} ${theme.spacing.lg} ${theme.spacing['2xl']}`,
        transition:   'background 0.4s ease',
      }}>
        {/* Título */}
        <div style={{ textAlign: 'center', marginBottom: theme.spacing.xl }}>
          <p style={{
            fontSize:      theme.fontSize.xs,
            fontWeight:    theme.fontWeight.medium,
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            color:         'rgba(255,255,255,0.7)',
            margin:        `0 0 ${theme.spacing.xs}`,
          }}>
            Vista previa
          </p>
          <h1 style={{
            fontSize:   theme.fontSize['2xl'],
            fontWeight: theme.fontWeight.extrabold,
            color:      '#FFFFFF',
            margin:     0,
          }}>
            Calculadora Laboral
          </h1>
        </div>

        {/* Botones de selección en el banner */}
        <div style={{
          display:        'flex',
          gap:            theme.spacing.sm,
          justifyContent: 'center',
          flexWrap:       'wrap',
        }}>
          {TABS.map(tab => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '6px',
                  padding:      `${theme.spacing.sm} ${theme.spacing.lg}`,
                  borderRadius: theme.borderRadius.full,
                  border:       isActive
                    ? '2px solid #FFFFFF'
                    : '2px solid rgba(255,255,255,0.35)',
                  background:   isActive
                    ? '#FFFFFF'
                    : 'rgba(255,255,255,0.15)',
                  color:        isActive
                    ? theme.colors.primary
                    : '#FFFFFF',
                  fontSize:     theme.fontSize.sm,
                  fontWeight:   isActive
                    ? theme.fontWeight.bold
                    : theme.fontWeight.medium,
                  cursor:       'pointer',
                  transition:   theme.transitions.normal,
                  backdropFilter: 'blur(8px)',
                  boxShadow:    isActive ? theme.shadows.md : 'none',
                  transform:    isActive ? 'scale(1.05)' : 'scale(1)',
                }}
              >
                <span style={{ fontSize: '16px' }}>{tab.emoji}</span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Contenido del resultado seleccionado ── */}
      <div style={{
        maxWidth:  theme.maxWidth,
        margin:    `${theme.spacing.xl} auto 0`,
        padding:   `0 ${theme.spacing.md} ${theme.spacing['3xl']}`,
      }}>
        <div key={activeTab} className="animate-scale-in">
          {activeTab === 'finiquito' && (
            <FiniquitoResult result={MOCK_FINIQUITO} onRestart={noop} />
          )}
          {activeTab === 'liquidacion' && (
            <LiquidacionResult
              result={MOCK_LIQUIDACION}
              afpNombre="Capital"
              prevision="fonasa"
              movilizacion={25_000}
              colacion={20_000}
              onRestart={noop}
            />
          )}
          {activeTab === 'planillas' && (
            <PlanillasResult
              result={MOCK_PLANILLAS}
              afpNombre="Habitat"
              prevision="fonasa"
              fueDespedido={true}
              onRestart={noop}
            />
          )}
        </div>
      </div>
    </div>
  );
}
