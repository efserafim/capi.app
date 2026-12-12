"use client";

import { jsPDF } from "jspdf";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils/datetime";
import { formatPhoneDisplay } from "@/lib/utils/phone";

const CACAU = [58, 42, 36] as const;
const MUTED = [122, 100, 92] as const;
const TERRACOTA = [163, 78, 64] as const;
const BLUSH = [240, 213, 206] as const;
const AREIA = [243, 235, 230] as const;
const CREAM = [252, 248, 245] as const;
const LINE = [224, 208, 200] as const;
const WHITE = [255, 255, 255] as const;

const MARGIN_X = 48;
const HEADER_H = 118;
const FOOTER_SAFE = 56;

const SECTION_RE = /^(\d+\.\s+.+|[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9\s\-–—:]{8,})$/;

export async function downloadTermPdf(input: {
  title: string;
  content: string;
  signedAt: string | null;
  signatureUrl: string | null;
  professionalSignatureUrl?: string | null;
  patientName: string;
  patientCpf?: string | null;
  patientBirthDate?: string | null;
  clinicName?: string | null;
  clinicPhone?: string | null;
  logoUrl?: string | null;
  professionalName?: string | null;
  professionalTitle?: string | null;
  professionalRegistry?: string | null;
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN_X * 2;
  const contentBottom = pageHeight - FOOTER_SAFE;
  const studioName = input.clinicName?.trim() || APP_NAME;
  const professionalName =
    input.professionalName?.trim() || studioName;
  const professionalTitle =
    input.professionalTitle?.trim() || APP_TAGLINE;
  const professionalRegistry = input.professionalRegistry?.trim() || "";
  const studioPhone = input.clinicPhone
    ? formatPhoneDisplay(input.clinicPhone)
    : "";

  let logo: string | null = null;
  try {
    logo = await loadCircularImage(input.logoUrl || "/brand/capi-logo.jpg");
  } catch {
    logo = null;
  }

  const paintChrome = () => {
    doc.setFillColor(...CREAM);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    doc.setFillColor(...AREIA);
    doc.rect(0, 0, pageWidth, HEADER_H, "F");
    doc.setFillColor(...BLUSH);
    doc.rect(0, HEADER_H - 8, pageWidth, 8, "F");
    doc.setFillColor(...TERRACOTA);
    doc.rect(0, HEADER_H - 2.5, pageWidth, 2.5, "F");

    const logoSize = 52;
    const logoX = MARGIN_X;
    const logoY = 22;

    if (logo) {
      doc.setFillColor(...BLUSH);
      doc.circle(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2 + 3, "F");
      doc.addImage(logo, "PNG", logoX, logoY, logoSize, logoSize);
    }

    const textX = logo ? logoX + logoSize + 14 : MARGIN_X;
    doc.setTextColor(...CACAU);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(professionalName, textX, logoY + 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    const titleLines = doc.splitTextToSize(
      professionalTitle,
      contentWidth - (logo ? logoSize + 14 : 0) - 110,
    ) as string[];
    doc.text(titleLines.slice(0, 2), textX, logoY + 32);

    if (professionalRegistry) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...TERRACOTA);
      doc.text(`Registro: ${professionalRegistry}`, textX, logoY + 52);
    }

    const badgeLabel = "TCLE";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    const badgeW = 48;
    const badgeH = 22;
    const badgeX = pageWidth - MARGIN_X - badgeW;
    const badgeY = logoY + 8;
    doc.setFillColor(...WHITE);
    doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 11, 11, "F");
    doc.setDrawColor(...BLUSH);
    doc.setLineWidth(1);
    doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 11, 11, "S");
    doc.setTextColor(...TERRACOTA);
    doc.text(badgeLabel, badgeX + badgeW / 2, badgeY + 14.5, {
      align: "center",
    });

    if (studioPhone) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text(studioPhone, badgeX + badgeW / 2, badgeY + badgeH + 12, {
        align: "center",
      });
    }
  };

  const paintFooter = (pageIndex: number, pageCount: number) => {
    const footerY = pageHeight - 28;
    doc.setFillColor(...AREIA);
    doc.rect(0, pageHeight - 44, pageWidth, 44, "F");
    doc.setFillColor(...BLUSH);
    doc.rect(0, pageHeight - 44, pageWidth, 1.5, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      `${studioName}  ·  termo de consentimento`,
      MARGIN_X,
      footerY,
    );
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...TERRACOTA);
    doc.text(`${pageIndex} / ${pageCount}`, pageWidth - MARGIN_X, footerY, {
      align: "right",
    });
  };

  const newPage = () => {
    doc.addPage();
    paintChrome();
    return HEADER_H + 28;
  };

  const ensure = (y: number, needed: number) => {
    if (y + needed <= contentBottom) return y;
    return newPage();
  };

  paintChrome();
  let y = HEADER_H + 28;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...TERRACOTA);
  doc.text("TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO", MARGIN_X, y);
  y += 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...CACAU);
  const procedureLines = doc.splitTextToSize(
    `Procedimento: ${input.title}`,
    contentWidth,
  ) as string[];
  doc.text(procedureLines, MARGIN_X, y);
  y += procedureLines.length * 18 + 10;

  doc.setDrawColor(...TERRACOTA);
  doc.setLineWidth(1.1);
  doc.line(MARGIN_X, y, MARGIN_X + 36, y);
  doc.setDrawColor(...BLUSH);
  doc.setLineWidth(3);
  doc.line(MARGIN_X + 40, y, MARGIN_X + 68, y);
  y += 16;

  const metaH = 78;
  doc.setFillColor(...WHITE);
  doc.roundedRect(MARGIN_X, y, contentWidth, metaH, 12, 12, "F");
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.6);
  doc.roundedRect(MARGIN_X, y, contentWidth, metaH, 12, 12, "S");
  doc.setFillColor(...BLUSH);
  doc.roundedRect(MARGIN_X, y, 4, metaH, 2, 2, "F");

  const col2 = MARGIN_X + contentWidth / 2 + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...TERRACOTA);
  doc.text("PACIENTE", MARGIN_X + 16, y + 18);
  doc.text("CPF", col2, y + 18);
  doc.text("DATA DO ACEITE", MARGIN_X + 16, y + 48);
  doc.text("PROFISSIONAL", col2, y + 48);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...CACAU);
  doc.text(input.patientName, MARGIN_X + 16, y + 34);
  doc.setFontSize(10);
  doc.text(input.patientCpf?.trim() || "—", col2, y + 34);
  doc.text(
    input.signedAt ? formatDateTime(input.signedAt) : "Aguardando",
    MARGIN_X + 16,
    y + 64,
  );
  const profShort = doc.splitTextToSize(professionalName, contentWidth / 2 - 24) as string[];
  doc.text(profShort[0] ?? professionalName, col2, y + 64);
  y += metaH + 22;

  const rawParagraphs = input.content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  for (const paragraph of rawParagraphs) {
    const isSection =
      SECTION_RE.test(paragraph) ||
      /^\d+\.\s/.test(paragraph) ||
      paragraph === "Declaro que:";

    if (isSection) {
      y = ensure(y, 28);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...TERRACOTA);
      const heading = doc.splitTextToSize(paragraph, contentWidth) as string[];
      doc.text(heading, MARGIN_X, y);
      y += heading.length * 14 + 8;
      continue;
    }

    const lines = doc.splitTextToSize(paragraph, contentWidth) as string[];
    const blockHeight = lines.length * 15 + 10;
    y = ensure(y, blockHeight);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...CACAU);
    doc.text(lines, MARGIN_X, y, { lineHeightFactor: 1.45 });
    y += blockHeight;
  }

  const hasProfessional = Boolean(input.professionalSignatureUrl);
  const gap = 14;
  const sigW = hasProfessional
    ? (contentWidth - gap) / 2
    : Math.min(280, contentWidth);
  const sigH = 108;

  y = ensure(y, 170);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...TERRACOTA);
  doc.text("ASSINATURAS", MARGIN_X, y);
  y += 14;

  async function drawSignatureBox(
    x: number,
    label: string,
    name: string,
    url: string | null | undefined,
  ) {
    doc.setFillColor(...WHITE);
    doc.roundedRect(x, y, sigW, sigH, 12, 12, "F");
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.7);
    doc.roundedRect(x, y, sigW, sigH, 12, 12, "S");
    doc.setFillColor(...AREIA);
    doc.rect(x + 1, y + sigH - 24, sigW - 2, 23, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...TERRACOTA);
    doc.text(label, x + 12, y + 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    const nameLines = doc.splitTextToSize(name, sigW - 24) as string[];
    doc.text(nameLines[0] ?? name, x + 12, y + sigH - 9);

    if (url) {
      try {
        const dataUrl = await loadImage(url);
        doc.addImage(dataUrl, "PNG", x + 14, y + 24, sigW - 28, 50);
      } catch {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(...MUTED);
        doc.text("Assinatura indisponível", x + 14, y + 54);
      }
    } else {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text("Sem assinatura", x + 14, y + 54);
    }
  }

  await drawSignatureBox(
    MARGIN_X,
    "PACIENTE",
    input.patientName,
    input.signatureUrl,
  );

  if (hasProfessional) {
    await drawSignatureBox(
      MARGIN_X + sigW + gap,
      "PROFISSIONAL",
      professionalName,
      input.professionalSignatureUrl,
    );
  }

  y += sigH + 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const legal = input.signedAt
    ? `Aceite registrado eletronicamente em ${formatDateTime(input.signedAt)}. Este arquivo conserva o texto do TCLE e a(s) assinatura(s) feita(s) na tela.`
    : "Este arquivo conserva o texto do termo. A assinatura ainda não foi registrada.";
  const legalLines = doc.splitTextToSize(legal, contentWidth) as string[];
  y = ensure(y, legalLines.length * 11 + 4);
  doc.text(legalLines, MARGIN_X, y, { lineHeightFactor: 1.4 });

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    paintFooter(page, pages);
  }

  const slug = input.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  doc.save(`capi-tcle-${slug || "termo"}.pdf`);
}

function loadImage(url: string) {
  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth || 600;
      canvas.height = image.naturalHeight || 220;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("canvas"));
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("image"));
    image.src = url;
  });
}

function loadCircularImage(url: string, size = 256) {
  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("canvas"));
        return;
      }
      context.beginPath();
      context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      context.closePath();
      context.clip();
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, size, size);
      const src = Math.min(image.naturalWidth || size, image.naturalHeight || size);
      const sx = ((image.naturalWidth || size) - src) / 2;
      const sy = ((image.naturalHeight || size) - src) / 2;
      context.drawImage(image, sx, sy, src, src, 0, 0, size, size);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("image"));
    image.src = url;
  });
}
