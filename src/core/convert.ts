export function convertBase64UrlToBlob(urlData: string): Blob | undefined {
  const arr = urlData.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!mimeMatch) return;

  const mime = mimeMatch[1];
  const binaryString = atob(arr[1]);
  const length = binaryString.length;
  const uint8Array = new Uint8Array(length);

  for (let i = 0; i < length; i++) {
    uint8Array[i] = binaryString.charCodeAt(i);
  }

  return new Blob([uint8Array], { type: mime });
}
