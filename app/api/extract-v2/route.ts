import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const PROMPT = `Analiza los documentos laborales adjuntos (pueden ser contrato, anexos, carta de aviso, finiquito o liquidación de sueldo chilena) y extrae los datos estructurados.

Devuelve ÚNICAMENTE un objeto JSON con estos campos (omite los que no aparezcan en el documento):

{
  "fechaIngreso": "YYYY-MM-DD",
  "fechaEgreso": "YYYY-MM-DD",
  "contratoTipo": "indefinido" | "plazo_fijo" | "obra_faena",
  "sueldoBase": número en pesos,
  "bonos": número total de bonos fijos mensuales en pesos,
  "tieneGratificacionMensual": true | false,
  "tieneHorasExtraFijas": true | false,
  "cantidadHorasExtraFijas": número de horas extra fijas por mes,
  "movilizacion": número en pesos,
  "colacion": número en pesos,
  "afp": "Capital" | "Cuprum" | "Habitat" | "Planvital" | "ProVida" | "Modelo" | "Uno",
  "prevision": "fonasa" | "isapre",
  "montoIsapre": número en pesos (solo si es Isapre),
  "jornada": 40 | 42 | 45,
  "causal": "159_2" | "159_4" | "159_5" | "160_1a" | "160_1b" | "160_3" | "160_4" | "160_5" | "160_6" | "160_7" | "161_1",
  "fechaCartaAviso": "YYYY-MM-DD",
  "montoFiniquitoFirmado": número en pesos,
  "afcDescontado": número AFC descontado en el finiquito,
  "liquidoRecibido": número en pesos (monto transferido),
  "periodo": "Mes YYYY"
}

Guía de causales:
- 159_2 = renuncia voluntaria
- 159_4 = vencimiento del plazo
- 159_5 = conclusión del trabajo / obra o faena
- 160_1a = conducta indebida grave (Art. 160 N°1 primer párrafo)
- 160_1b = conducta indebida no grave
- 160_3 = inasistencias injustificadas
- 160_4 = abandono del trabajo
- 160_5 = daño material intencional
- 160_6 = injuria grave
- 160_7 = incumplimiento grave de obligaciones
- 161_1 = necesidades de la empresa

Si hay múltiples documentos en la imagen, combina la información de todos. Si un valor es ambiguo, omítelo.
Responde SOLO el JSON, sin explicaciones adicionales.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY no configurada. Ingrese los datos manualmente.' },
      { status: 500 },
    );
  }

  let body: { images?: { base64: string; mediaType: string; tipo: string }[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  if (!body.images?.length) {
    return NextResponse.json({ error: 'Se requiere al menos una imagen' }, { status: 422 });
  }

  const client = new Anthropic({ apiKey });

  // Construir contenido con todas las imágenes
  const content: Anthropic.MessageParam['content'] = [];

  for (const img of body.images) {
    const mt = img.mediaType as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
    content.push({
      type: 'image',
      source: { type: 'base64', media_type: mt, data: img.base64 },
    });
    content.push({
      type: 'text',
      text: `Documento tipo: ${img.tipo}`,
    });
  }

  content.push({ type: 'text', text: PROMPT });

  try {
    const resp = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content }],
    });

    const raw = (resp.content[0] as Anthropic.TextBlock).text.trim();

    // Extraer JSON aunque venga envuelto en markdown
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      return NextResponse.json({ error: 'No se encontró JSON en la respuesta' }, { status: 422 });
    }

    const data = JSON.parse(match[0]);
    return NextResponse.json({ data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
