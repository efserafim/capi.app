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
import {
  compressClinicBanner,
  compressClinicLogo,
} from "@/features/profile/compress-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPhoneDisplay } from "@/lib/utils/phone";

const initialState: ProfileActionState = {};

export function ClinicProfileForm({
  fullName,
  clinicName,
  phone,
  professionalTitle,
  professionalRegistry,
  logoUrl,
  bannerUrl,
}: {
  fullName: string;
  clinicName: string;
  phone: string;
  professionalTitle: string;
  professionalRegistry: string;
  logoUrl: string | null;
  bannerUrl: string | null;
}) {
  const router = useRouter();
  const [state, formAction, actionPending] = useActionState(
    updateClinicProfile,
    initialState,
  );
  const [, startTransition] = useTransition();
  const [compressing, setCompressing] = useState(false);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [removeBanner, setRemoveBanner] = useState(false);
  const showCurrentLogo = Boolean(logoUrl) && !removeLogo;
  const showCurrentBanner = Boolean(bannerUrl) && !removeBanner;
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
    const banner = formData.get("banner");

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

      if (banner instanceof File && banner.size > 0) {
        if (banner.size > 4 * 1024 * 1024) {
          toast.error("O banner deve ter no máximo 4 MB.");
          return;
        }
        try {
          formData.set("banner", await compressClinicBanner(banner));
        } catch {
          toast.error("Não foi possível processar o banner.");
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
      <Input
        name="professionalTitle"
        label="Título profissional"
        defaultValue={professionalTitle}
        placeholder="Ex.: Farmacêutica Esteta e Cosmetóloga"
        hint="Aparece no cabeçalho do termo de consentimento."
      />
      <Input
        name="professionalRegistry"
        label="Registro profissional"
        defaultValue={professionalRegistry}
        placeholder="Ex.: 32108/CRF-RF"
        hint="CRF, CRM ou outro registro usado nos TCLEs."
      />

      <div className="space-y-2">
        <span className="text-sm font-medium text-ink-700">
          Logo do estúdio
        </span>
        <p className="text-xs leading-relaxed text-ink-500">
          Substitui a capivara no círculo do banner de boas-vindas no Início.
          Também aparece na barra lateral e no PDF dos termos.
        </p>
        {showCurrentLogo ? (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl!}
              alt="Logo do estúdio"
              className="h-16 w-16 rounded-full border border-ink-100 object-cover bg-card"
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
        <input
          type="hidden"
          name="removeLogo"
          value={removeLogo ? "true" : "false"}
        />
        <Input
          name="logo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hint="JPG, PNG ou WebP até 2 MB. Ideal em formato quadrado."
        />
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-ink-700">
          Banner do Início
        </span>
        <p className="text-xs leading-relaxed text-ink-500">
          Substitui a foto de fundo do cartão de boas-vindas.
        </p>
        {showCurrentBanner ? (
          <div className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bannerUrl!}
              alt="Banner do Início"
              className="h-28 w-full rounded-2xl border border-ink-100 object-cover bg-card"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRemoveBanner(true)}
            >
              Remover banner
            </Button>
          </div>
        ) : null}
        <input
          type="hidden"
          name="removeBanner"
          value={removeBanner ? "true" : "false"}
        />
        <Input
          name="banner"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hint="JPG, PNG ou WebP até 4 MB. Preferência horizontal (paisagem)."
        />
      </div>

      <Button type="submit" loading={pending}>
        Salvar perfil
      </Button>
    </form>
  );
}
