"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/patients/auth";
import { clinicProfileSchema } from "@/features/profile/schemas";
import {
  removePatientMedia,
  uploadPatientMedia,
} from "@/lib/supabase/storage";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export type ProfileActionState = {
  error?: string;
  success?: string;
};

type Client = SupabaseClient<Database>;

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function upsertClinicImage(
  supabase: Client,
  formData: FormData,
  options: {
    field: string;
    removeField: string;
    currentPath: string | null;
    userId: string;
    fileStem: string;
    maxBytes: number;
    label: string;
  },
): Promise<{ path: string | null; error?: string }> {
  let path = options.currentPath;
  const file = formData.get(options.field);
  const remove = formString(formData, options.removeField) === "true";

  if (remove && path) {
    await removePatientMedia(supabase, [path]);
    path = null;
  }

  if (file instanceof File && file.size > 0) {
    if (!IMAGE_TYPES.has(file.type)) {
      return { path, error: `Use ${options.label} em JPG, PNG ou WebP.` };
    }
    if (file.size > options.maxBytes) {
      return {
        path,
        error: `A ${options.label} deve ter no máximo ${Math.round(options.maxBytes / (1024 * 1024))} MB.`,
      };
    }

    const extension =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg";
    const nextPath = `${options.userId}/clinic/${options.fileStem}.${extension}`;

    if (path && path !== nextPath) {
      await removePatientMedia(supabase, [path]);
    }

    await uploadPatientMedia(supabase, nextPath, file, file.type);
    path = nextPath;
  }

  return { path };
}

export async function updateClinicProfile(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = clinicProfileSchema.safeParse({
    fullName: formString(formData, "fullName"),
    clinicName: formString(formData, "clinicName"),
    phone: formString(formData, "phone"),
    professionalTitle: formString(formData, "professionalTitle"),
    professionalRegistry: formString(formData, "professionalRegistry"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data: current } = await supabase
    .from("profiles")
    .select("logo_path, banner_path")
    .eq("id", user.id)
    .maybeSingle();

  const logoResult = await upsertClinicImage(supabase, formData, {
    field: "logo",
    removeField: "removeLogo",
    currentPath: current?.logo_path ?? null,
    userId: user.id,
    fileStem: "logo",
    maxBytes: 2 * 1024 * 1024,
    label: "logo",
  });
  if (logoResult.error) return { error: logoResult.error };

  const bannerResult = await upsertClinicImage(supabase, formData, {
    field: "banner",
    removeField: "removeBanner",
    currentPath: current?.banner_path ?? null,
    userId: user.id,
    fileStem: "banner",
    maxBytes: 4 * 1024 * 1024,
    label: "banner",
  });
  if (bannerResult.error) return { error: bannerResult.error };

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: parsed.data.fullName,
    clinic_name: parsed.data.clinicName,
    phone: parsed.data.phone,
    professional_title: parsed.data.professionalTitle,
    professional_registry: parsed.data.professionalRegistry,
    logo_path: logoResult.path,
    banner_path: bannerResult.path,
  });

  if (error) {
    return { error: "Não foi possível salvar o perfil do estúdio." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/configuracoes");
  revalidatePath("/inicio");
  revalidatePath("/pacientes");
  return { success: "Perfil do estúdio atualizado." };
}
