import { createSignedMediaUrl } from "@/lib/supabase/storage";
import { requireUser } from "@/features/patients/auth";
import type { Tables } from "@/lib/supabase/types";

export type Evolution = Tables<"evolutions">;
export type EvolutionPhoto = Tables<"evolution_photos">;

export type EvolutionWithPhotos = Evolution & {
  evolution_photos: EvolutionPhoto[];
  services: Pick<Tables<"services">, "id" | "name"> | null;
  photoUrls: { before: string | null; after: string | null };
};

type EvolutionRow = Evolution & {
  evolution_photos: EvolutionPhoto[] | null;
  services: Pick<Tables<"services">, "id" | "name"> | null;
};

export async function listEvolutionsByPatient(
  patientId: string,
): Promise<EvolutionWithPhotos[]> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("evolutions")
    .select("*, evolution_photos(*), services(id, name)")
    .eq("user_id", user.id)
    .eq("patient_id", patientId)
    .order("performed_at", { ascending: false });

  if (error) {
    throw new Error("Não foi possível carregar a evolução.");
  }

  const rows = (data ?? []) as unknown as EvolutionRow[];
  return Promise.all(
    rows.map(async (row) => {
      const photos = row.evolution_photos ?? [];
      const before = photos.find((photo) => photo.kind === "before");
      const after = photos.find((photo) => photo.kind === "after");
      return {
        ...row,
        evolution_photos: photos,
        services: row.services,
        photoUrls: {
          before: before
            ? await createSignedMediaUrl(supabase, before.storage_path)
            : null,
          after: after
            ? await createSignedMediaUrl(supabase, after.storage_path)
            : null,
        },
      };
    }),
  );
}
