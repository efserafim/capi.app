import { PATIENT_MEDIA_BUCKET } from "@/lib/constants";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

type Client = SupabaseClient<Database>;

export async function uploadPatientMedia(
  client: Client,
  path: string,
  file: File | Blob,
  contentType: string,
) {
  const { error } = await client.storage
    .from(PATIENT_MEDIA_BUCKET)
    .upload(path, file, {
      contentType,
      upsert: true,
    });

  if (error) {
    throw new Error("Falha no upload do arquivo.");
  }

  return path;
}

export async function createSignedMediaUrl(
  client: Client,
  path: string,
  expiresIn = 60 * 60,
) {
  const { data, error } = await client.storage
    .from(PATIENT_MEDIA_BUCKET)
    .createSignedUrl(path, expiresIn);

  if (error || !data?.signedUrl) {
    return null;
  }

  return data.signedUrl;
}

export async function removePatientMedia(client: Client, paths: string[]) {
  if (paths.length === 0) return;
  await client.storage.from(PATIENT_MEDIA_BUCKET).remove(paths);
}
