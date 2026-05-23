import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const EXTRACTION_PROMPT = `Analiza esta imagen de liquidación de sueldo chilena y extrae los datos en formato JSON.
Responde ÚNICAMENTE con el JSON, sin explicaciones ni texto adicional.

Extrae exactamente estos campos (usa null si no encuentras el valor):
{
  "sueldoBase": número (sueldo base imponible en pesos, sin gratificación ni horas extra),
  "liqAfp": string (nombre AFP exacto: "Capital", "Cuprum", "Habitat", "Planvital", "ProVida", "Modelo" o "Uno"),
  "liqPrev": "fonasa" o "isapre",
  "liqMov": número (monto de movilización, 0 si no aparece),
  "liqCol": número (monto de colación, 0 si no aparece),
  "horasExtra": número (monto total horas extraordinarias, 0 si no hay),
  "festivos": número (monto días festivos extra con recargo, 0 si no hay),
  "liquidoRecibido": número (líquido a pagar / total a depositar),
  "descuentoAFP": número (monto descontado por AFP),
  "descuentoSalud": número (monto descontado por salud),
  "periodo": string (mes y año, ejemplo: "Enero 2024")
}`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY no configurada. Agrega la variable en .env.local' },
      { status: 500 }
    );
  }

  try {
    const { imageBase64, mediaType } = await req.json();

    if (!imageBase64 || !mediaType) {
      return NextResponse.json({ error: 'Imagen requerida' }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model:      'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{
        role:    'user',
        content: [
          {
            type:   'image',
            source: { type: 'base64', media_type: mediaType, data: imageBase64 },
          },
          {
            type: 'text',
            text: EXTRACTION_PROMPT,
          },
        ],
      }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    // Extraer el JSON de la respuesta
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'No se pudo interpretar la imagen como liquidación' }, { status: 422 });
    }

    const data = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ data, periodo: data.periodo });

  } catch (err) {
    console.error('[/api/extract]', err);
    return NextResponse.json({ error: 'Error al procesar la imagen' }, { status: 500 });
  }
}
