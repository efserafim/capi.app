"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function PatientsToolbar({
  initialQuery,
  initialStatus,
}: {
  initialQuery: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (query.trim() === initialQuery) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      const value = query.trim();
      if (value) params.set("q", value);
      if (initialStatus && initialStatus !== "active") {
        params.set("status", initialStatus);
      }
      startTransition(() => {
        const qs = params.toString();
        router.replace(qs ? `/pacientes?${qs}` : "/pacientes");
      });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [query, initialQuery, initialStatus, router]);

  function updateStatus(status: string) {
    const params = new URLSearchParams();
    const value = query.trim();
    if (value) params.set("q", value);
    if (status && status !== "active") params.set("status", status);
    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `/pacientes?${qs}` : "/pacientes");
    });
  }

  return (
    <div
      className={`grid gap-3 sm:grid-cols-[1fr_11rem] ${pending ? "opacity-70" : ""}`}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <Input
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome ou telefone"
          className="pl-10"
          aria-label="Buscar pacientes"
        />
      </div>

      <Select
        name="status"
        defaultValue={initialStatus}
        aria-label="Filtrar por status"
        disabled={pending}
        onChange={(event) => updateStatus(event.target.value)}
      >
        <option value="active">Ativos</option>
        <option value="inactive">Inativos</option>
        <option value="all">Todos</option>
      </Select>
    </div>
  );
}
