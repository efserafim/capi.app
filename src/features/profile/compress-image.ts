const JPEG_QUALITY = 0.85;

/** Reduz imagem no cliente para caber no limite de Server Actions. */
export async function compressClinicImage(
  file: File,
  maxEdge: number,
  baseName: string,
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Arquivo inválido");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Canvas indisponível");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (value) => {
        if (value) resolve(value);
        else reject(new Error("Falha ao comprimir"));
      },
      "image/jpeg",
      JPEG_QUALITY,
    );
  });

  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
}
