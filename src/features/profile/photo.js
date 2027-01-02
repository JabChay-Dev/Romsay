// Re-encode the centered crop to strip metadata and bound the profile row size.
export async function profilePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('Unsupported photo');
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 320;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 320, 320);
    const { width, height } = bitmap;
    const size = Math.min(width, height);
    ctx.drawImage(bitmap, (width - size) / 2, (height - size) / 2, size, size, 0, 0, 320, 320);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    bitmap.close();
  }
}
