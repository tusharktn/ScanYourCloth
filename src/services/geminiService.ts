import RNFS from 'react-native-fs';

import type { GarmentStyle } from '../types';

const API_URL = 'https://scanyourcloth-api.vercel.app/api/generate';

interface ApiResponse {
  imageBase64?: string;
  description?: string;
  error?: string;
}

export async function generateOutfitImage(
  base64Image: string,
  style: GarmentStyle,
): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image, style }),
  });

  const data = (await response.json().catch(() => ({}))) as ApiResponse;

  if (!response.ok || !data.imageBase64) {
    throw new Error(data.error ?? `Server error ${response.status}`);
  }

  const filePath = `${RNFS.CachesDirectoryPath}/outfit_${Date.now()}.jpg`;
  await RNFS.writeFile(filePath, data.imageBase64, 'base64');
  return `file://${filePath}`;
}
