"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/patients/auth";
import { clinicProfileSchema } from "@/features/profile/schemas";
import {
  removePatientMedia,
  uploadPatientMedia,
} from "@/lib/supabase/storage";

export type ProfileActionState = {
  error?: string;
  success?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

const LOGO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function updateClinicProfile(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = clinicProfileSchema.safeParse({
    fullName: formString(formData, "fullName"),
    clinicName: formString(formData, "clinicName"),
    phone: formString(formData, "phone"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data: current } = await supabase
    .from("profiles")
    .select("logo_path")
    .eq("id", user.id)
    .maybeSingle();

  let logoPath = current?.logo_path ?? null;
  const logo = formData.get("logo");
  const removeLogo = formString(formData, "removeLogo") === "true";

  if (removeLogo && logoPath) {
    await removePatientMedia(supabase, [logoPath]);
    logoPath = null;
  }

  if (logo instanceof File && logo.size > 0) {
    if (!LOGO_TYPES.has(logo.type)) {
      return { error: "Use logo em JPG, PNG ou WebP." };
    }
    if (logo.size > 2 * 1024 * 1024) {
      return { error: "A logo deve ter no máximo 2 MB." };
    }

    const extension =
      logo.type === "image/png"
        ? "png"
        : logo.type === "image/webp"
          ? "webp"
          : "jpg";
    const nextPath = `${user.id}/clinic/logo.${extension}`;

    if (logoPath && logoPath !== nextPath) {
      await removePatientMedia(supabase, [logoPath]);
    }

    await uploadPatientMedia(supabase, nextPath, logo, logo.type);
    logoPath = nextPath;
  }

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: parsed.data.fullName,
    clinic_name: parsed.data.clinicName,
    phone: parsed.data.phone,
    logo_path: logoPath,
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
