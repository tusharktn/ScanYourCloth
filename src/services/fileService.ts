import RNFS from 'react-native-fs';

export async function downloadImageToCache(url: string): Promise<string> {
  const filename = `outfit_${Date.now()}.jpg`;
  const destPath = `${RNFS.CachesDirectoryPath}/${filename}`;

  const result = await RNFS.downloadFile({
    fromUrl: url,
    toFile: destPath,
  }).promise;

  if (result.statusCode !== 200) {
    throw new Error(`Download failed with status ${result.statusCode}`);
  }

  return destPath;
}
