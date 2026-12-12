"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Search, Users, Wallet } from "lucide-react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

const CATEGORIES = [
  {
    href: "/agenda",
    title: "Agenda",
    description: "Grade semanal, lembretes e status dos horários.",
    icon: CalendarDays,
  },
  {
    href: "/pacientes",
    title: "Pacientes",
    description: "Ficha, anamnese, evolução, termos e histórico.",
    icon: Users,
  },
  {
    href: "/resumo",
    title: "Financeiro",
    description: "Recebidos, despesas, lucro e extrato.",
    icon: Wallet,
  },
] as const;

const FAQS = [
  {
    question: "Como agendo um atendimento?",
    answer:
      "Abra Agenda, toque em um horário vazio na grade ou em Novo agendamento, escolha paciente e serviço e salve.",
  },
  {
    question: "Como envio lembrete no WhatsApp?",
    answer:
      "No Início, em Confirmar presença, use Confirmar ou Lembrete. O texto do lembrete vem do modelo em Configurações.",
  },
  {
    question: "Como registro despesas e vejo o lucro?",
    answer:
      "Em Financeiro, registre a despesa no formulário. O lucro do período é recebido menos despesas.",
  },
  {
    question: "Como personalizo o PDF dos termos?",
    answer:
      "Em Configurações → Termos, use Modelos prontos (limpeza, peeling, PEIM, botox…) ou crie um TCLE. Em Perfil, preencha título e registro profissional. Na ficha, a paciente assina e a profissional pode assinar; o PDF sai no formato de consentimento."
  },
  {
    question: "Criei a conta e não consigo entrar no painel",
    answer:
      "Após o cadastro a conta fica aguardando liberação. Quando o uso for liberado, você acessa pacientes e agenda normalmente.",
  },
  {
    question: "Onde vejo o histórico da paciente?",
    answer:
      "Abra a paciente e use a aba Histórico para evoluções, agendamentos e termos em ordem.",
  },
  {
    question: "Como exporto o faturamento?",
    answer:
      "Em Financeiro, filtre o período e use Exportar extrato para baixar o CSV.",
  },
] as const;

export function HelpCenter() {
  const [query, setQuery] = useState("");

  const filteredFaqs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return FAQS;
    return FAQS.filter(
      (item) =>
        item.question.toLowerCase().includes(normalized) ||
        item.answer.toLowerCase().includes(normalized),
    );
  }, [query]);

  const filteredCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return CATEGORIES;
    return CATEGORIES.filter(
      (item) =>
        item.title.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized),
    );
  }, [query]);

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] bg-brand-100 px-5 py-7 sm:px-8 sm:py-9">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          Como podemos ajudar?
        </h2>
        <p className="mt-2 max-w-xl text-sm text-ink-600">
          Consulte os guias abaixo ou as dúvidas frequentes.
        </p>
        <label className="relative mt-5 block max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por tema, ex.: reagendamento"
            className="h-12 w-full rounded-full border border-card/80 bg-card py-3 pr-4 pl-11 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15"
          />
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {filteredCategories.map((category) => {
          const Icon = category.icon;
          return (
            <Link key={category.href} href={category.href}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:border-brand-200">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-800">
                  <Icon className="h-5 w-5" />
                </span>
                <CardTitle className="mt-4">{category.title}</CardTitle>
                <CardDescription>{category.description}</CardDescription>
              </Card>
            </Link>
          );
        })}
      </section>

      <Card>
        <CardTitle>Dúvidas frequentes</CardTitle>
        <CardDescription>
          Respostas para tarefas comuns no estúdio.
        </CardDescription>
        <div className="mt-4 divide-y divide-ink-100">
          {filteredFaqs.length === 0 ? (
            <p className="py-4 text-sm text-ink-500">
              Nenhuma dúvida encontrada para essa busca.
            </p>
          ) : (
            filteredFaqs.map((item) => (
              <div key={item.question} className="py-4 first:pt-2 last:pb-0">
                <h3 className="text-sm font-semibold text-ink-900">
                  {item.question}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                  {item.answer}
                </p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
