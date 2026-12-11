"use client";

import {
  useActionState,
  useEffect,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updateClinicProfile,
  type ProfileActionState,
} from "@/features/profile/actions";
import { compressClinicLogo } from "@/features/profile/compress-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPhoneDisplay } from "@/lib/utils/phone";

const initialState: ProfileActionState = {};

export function ClinicProfileForm({
  fullName,
  clinicName,
  phone,
  logoUrl,
}: {
  fullName: string;
  clinicName: string;
  phone: string;
  logoUrl: string | null;
}) {
  const router = useRouter();
  const [state, formAction, actionPending] = useActionState(
    updateClinicProfile,
    initialState,
  );
  const [, startTransition] = useTransition();
  const [compressing, setCompressing] = useState(false);
  const [removeLogo, setRemoveLogo] = useState(false);
  const showCurrentLogo = Boolean(logoUrl) && !removeLogo;
  const pending = actionPending || compressing;

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      router.refresh();
    }
    if (state.error) toast.error(state.error);
  }, [state, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const logo = formData.get("logo");

    setCompressing(true);
    try {
      if (logo instanceof File && logo.size > 0) {
        if (logo.size > 2 * 1024 * 1024) {
          toast.error("A logo deve ter no máximo 2 MB.");
          return;
        }
        try {
          formData.set("logo", await compressClinicLogo(logo));
        } catch {
          toast.error("Não foi possível processar a logo.");
          return;
        }
      }

      startTransition(() => {
        formAction(formData);
      });
    } finally {
      setCompressing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        name="fullName"
        label="Seu nome"
        defaultValue={fullName}
        required
      />
      <Input
        name="clinicName"
        label="Nome do estúdio"
        defaultValue={clinicName}
        placeholder="Ex.: Studio Ana Estética"
      />
      <Input
        name="phone"
        label="Telefone do estúdio"
        defaultValue={phone ? formatPhoneDisplay(phone) : ""}
        placeholder="(11) 98765-4321"
      />

      <div className="space-y-2">
        <span className="text-sm font-medium text-ink-700">Logo (opcional)</span>
        {showCurrentLogo ? (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl!}
              alt="Logo do estúdio"
              className="h-16 w-16 rounded-2xl border border-ink-100 object-cover bg-card"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRemoveLogo(true)}
            >
              Remover logo
            </Button>
          </div>
        ) : null}
        <input type="hidden" name="removeLogo" value={removeLogo ? "true" : "false"} />
        <Input
          name="logo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hint="JPG, PNG ou WebP até 2 MB. Redimensionamos automaticamente."
        />
      </div>

      <Button type="submit" loading={pending}>
        Salvar perfil
      </Button>
    </form>
  );
}
