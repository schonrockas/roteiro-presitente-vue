import pako from 'pako';

export function zip(data): string {
  const jsonData = JSON.stringify(data);
  const compressedData = pako.deflate(jsonData);
  return btoa(String.fromCharCode(...compressedData));
}

export function unzip<T>(base64String: string): T {
  try {
    const binaryString = atob(base64String);
    const byteArray = new Uint8Array(binaryString.length);

    for (let i = 0; i < binaryString.length; i++) {
      byteArray[i] = binaryString.charCodeAt(i);
    }

    const decompressedData = pako.inflate(byteArray, {to: 'string'});
    return JSON.parse(decompressedData) as T;
  } catch (error) {
    console.error('Error decoding data:', error);
    throw error;
  }
}
