// ============================================================================
// Client-side Avatar Compression & Center-Crop Utility
// Converts uploaded PNG/JPG/WEBP images into compact 256x256 JPEG data URLs
// so avatars persist seamlessly across both Supabase Postgres and local store.
// ============================================================================

export async function compressAvatarImage(file: File, maxSize = 256): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WEBP, or GIF).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image is larger than 8 MB. Please pick a smaller photo.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read the selected image file.'));
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = maxSize;
  canvas.height = maxSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas image processing is unavailable in this browser.');
  }

  // Center-crop to square before scaling down cleanly
  const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sx = Math.max(0, Math.floor(((img.naturalWidth || img.width) - side) / 2));
  const sy = Math.max(0, Math.floor(((img.naturalHeight || img.height) - side) / 2));

  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, maxSize, maxSize);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);

  return canvas.toDataURL('image/jpeg', 0.84);
}
