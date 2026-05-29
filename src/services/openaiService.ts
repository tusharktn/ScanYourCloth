import { OPENAI_API_KEY } from '../config';
import type { GarmentStyle } from '../types';

const BASE_URL = 'https://api.openai.com/v1';

async function analyzeFabric(base64Image: string): Promise<string> {
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: `data:image/jpeg;base64,${base64Image}` },
            },
            {
              type: 'text',
              text: 'Describe this fabric design in precise detail for a fashion designer: the exact colors, patterns, motifs, embroidery, embellishments, texture, and any decorative elements. Be specific so a tailor could recreate it.',
            },
          ],
        },
      ],
      max_tokens: 400,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message ??
        `Vision API error ${response.status}`,
    );
  }

  const data = await response.json();
  return (
    data.choices?.[0]?.message?.content ?? 'a vibrant Indian fabric design'
  );
}

async function generateFashionImage(
  fabricDescription: string,
  style: GarmentStyle,
): Promise<string> {
  const garmentDesc =
    style === 'saree'
      ? 'an elegant traditional Indian saree with graceful draping and pleats, gold border, full body, standing pose'
      : 'an elegant Indian salwar kameez suit with matching dupatta, full body, standing pose';

  const prompt =
    `Professional fashion photography of a beautiful Indian woman wearing ${garmentDesc}. ` +
    `The fabric features: ${fabricDescription}. ` +
    `Studio lighting, plain white background, full body visible, high fashion editorial, photorealistic, 8k.`;

  const response = await fetch(`${BASE_URL}/images/generations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt,
      size: '1024x1792',
      quality: 'hd',
      n: 1,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message ??
        `Image generation error ${response.status}`,
    );
  }

  const data = await response.json();
  return data.data?.[0]?.url as string;
}

export async function generateOutfitImage(
  base64Image: string,
  style: GarmentStyle,
): Promise<string> {
  const fabricDescription = await analyzeFabric(base64Image);
  return generateFashionImage(fabricDescription, style);
}
