# Calculadora Laboral Chile

Aplicación web para calcular finiquitos, verificar liquidaciones de sueldo y detectar irregularidades en cotizaciones AFP/salud. Construida con **Next.js 14 + TypeScript**.

---

## Requisitos

- Node.js 18.17 o superior
- npm 9+ (incluido con Node.js)

---

## Instalación

```bash
# 1. Clona el repositorio
git clone <url-del-repo>
cd calculadora-laboral

# 2. Instala dependencias
npm install

# 3. Inicia el servidor de desarrollo
npm run dev
```

Luego abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## Scripts disponibles

| Comando           | Descripción                              |
|-------------------|------------------------------------------|
| `npm run dev`     | Servidor de desarrollo en localhost:3000 |
| `npm run build`   | Compila la app para producción           |
| `npm start`       | Inicia el servidor de producción         |
| `npm run lint`    | Revisa el código con ESLint              |
| `npm run type-check` | Verifica tipos TypeScript sin compilar |

---

## Estructura del proyecto

```
├── app/
│   ├── globals.css          # Estilos globales y animaciones
│   ├── layout.tsx           # Layout raíz con Provider y FloatingSummary
│   └── page.tsx             # Página principal (selector de cálculo)
│
├── components/
│   ├── ui/                  # Componentes reutilizables
│   │   ├── Alert.tsx        # Alertas warn / info / error
│   │   ├── BreakdownItem.tsx# Fila de desglose con monto
│   │   ├── ContactFooter.tsx# Tarjeta de contacto + botón reiniciar
│   │   ├── DetailBlock.tsx  # Bloque de texto de detalle
│   │   ├── ErrorBox.tsx     # Pantalla de error genérica
│   │   ├── FloatingSummary.tsx # Total flotante durante el wizard
│   │   ├── ResultHeader.tsx # Header de resultado con gradiente
│   │   └── SectionCard.tsx  # Tarjeta contenedora
│   │
│   ├── finiquito/
│   │   └── FiniquitoResult.tsx
│   ├── liquidacion/
│   │   └── LiquidacionResult.tsx
│   └── planillas/
│       └── PlanillasResult.tsx
│
├── context/
│   └── CalculatorContext.tsx # Estado global con useReducer
│
├── styles/
│   └── theme.ts             # Design tokens (colores, espaciado, tipografía)
│
├── types/
│   └── calculator.ts        # Interfaces TypeScript del dominio
│
└── utils/
    └── formatters.ts        # Formateo de moneda, fechas y parsing
```

---

## Arquitectura

### Estado global
El wizard usa **React Context + useReducer** (`CalculatorContext`). El estado incluye:
- `type` — tipo de cálculo seleccionado (`finiquito` / `liquidacion` / `planillas`)
- `step` — paso actual del formulario
- `data` — datos ingresados por el usuario
- `result` — resultado calculado
- `runningTotal` — total parcial para el componente flotante

### Design tokens
Todos los valores de diseño (colores, espaciado, tipografía, sombras) están centralizados en `styles/theme.ts`. Para cambiar el estilo visual de la app, solo modifica ese archivo.

### Integrar la lógica de cálculo
Los componentes de resultado (`FiniquitoResult`, `LiquidacionResult`, `PlanillasResult`) reciben la prop `result` con los datos ya calculados. Para integrar tu lógica existente:

1. Llama a tu función de cálculo desde `app/page.tsx` o desde el paso del wizard correspondiente.
2. Pasa el resultado al contexto con `setResult(resultado)`.
3. El componente de resultado se renderizará automáticamente.

---

## Despliegue

### Vercel (recomendado)
```bash
npm install -g vercel
vercel
```

### Exportación estática
Si no necesitas SSR, agrega en `next.config.js`:
```js
const nextConfig = {
  output: 'export',
};
```
Luego ejecuta `npm run build` y sube la carpeta `out/` a cualquier hosting estático.

---

## Contacto

**Ayuda Laboral Gratis**
- Teléfono: +56 9 4404 4004
- Web: www.ayudalaboralgratis.com
