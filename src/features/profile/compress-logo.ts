import { compressClinicImage } from "@/features/profile/compress-image";

const MAX_EDGE = 512;

/** Reduz logo no cliente para caber no limite de Server Actions. */
export async function compressClinicLogo(file: File): Promise<File> {
  const baseName = file.name.replace(/\.[^.]+$/, "") || "logo";
  return compressClinicImage(file, MAX_EDGE, baseName);
}

const BANNER_MAX_EDGE = 1600;

/** Reduz banner do Início no cliente. */
export async function compressClinicBanner(file: File): Promise<File> {
  const baseName = file.name.replace(/\.[^.]+$/, "") || "banner";
  return compressClinicImage(file, BANNER_MAX_EDGE, baseName);
}
