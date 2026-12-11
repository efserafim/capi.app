"use client";

import { jsPDF } from "jspdf";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils/datetime";
import { formatPhoneDisplay } from "@/lib/utils/phone";

/** Paleta Lion Care — areia, cacau, blush, terracota */
const CACAU = [58, 42, 36] as const;
const MUTED = [122, 100, 92] as const;
const TERRACOTA = [163, 78, 64] as const;
const BLUSH = [240, 213, 206] as const;
const AREIA = [243, 235, 230] as const;
const CREAM = [252, 248, 245] as const;
const LINE = [224, 208, 200] as const;
const WHITE = [255, 255, 255] as const;

const MARGIN_X = 52;
const MARGIN_TOP = 44;
const HEADER_H = 92;
const FOOTER_SAFE = 56;

export async function downloadTermPdf(input: {
  title: string;
  content: string;
  signedAt: string | null;
  signatureUrl: string | null;
  patientName: string;
  clinicName?: string | null;
  clinicPhone?: string | null;
  logoUrl?: string | null;
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN_X * 2;
  const contentBottom = pageHeight - FOOTER_SAFE;
  const studioName = input.clinicName?.trim() || APP_NAME;
  const studioPhone = input.clinicPhone
    ? formatPhoneDisplay(input.clinicPhone)
    : "";
  const tagline = input.clinicName?.trim() ? APP_TAGLINE : "Gestão de Estética";

  let logo: string | null = null;
  try {
    logo = await loadImage(input.logoUrl || "/brand/capi-logo.jpg");
  } catch {
    logo = null;
  }

  const paintChrome = () => {
    doc.setFillColor(...CREAM);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    doc.setFillColor(...AREIA);
    doc.rect(0, 0, pageWidth, HEADER_H, "F");

    doc.setFillColor(...TERRACOTA);
    doc.rect(0, HEADER_H, pageWidth, 2.5, "F");

    doc.setFillColor(...BLUSH);
    doc.rect(0, 0, 6, pageHeight, "F");

    if (logo) {
      doc.setFillColor(...WHITE);
      doc.roundedRect(MARGIN_X, MARGIN_TOP - 2, 46, 46, 10, 10, "F");
      doc.addImage(logo, "PNG", MARGIN_X + 3, MARGIN_TOP + 1, 40, 40);
    }

    const textX = logo ? MARGIN_X + 58 : MARGIN_X;
    doc.setTextColor(...CACAU);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(studioName, textX, MARGIN_TOP + 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(tagline, textX, MARGIN_TOP + 32);

    doc.setFontSize(8);
    doc.setTextColor(...TERRACOTA);
    doc.setFont("helvetica", "bold");
    doc.text("TERMO ASSINADO", pageWidth - MARGIN_X, MARGIN_TOP + 14, {
      align: "right",
    });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...MUTED);
    if (studioPhone) {
      doc.text(studioPhone, pageWidth - MARGIN_X, MARGIN_TOP + 28, {
        align: "right",
      });
    }
  };

  const paintFooter = (pageIndex: number, pageCount: number) => {
    const footerY = pageHeight - 28;
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.5);
    doc.line(MARGIN_X, footerY - 14, pageWidth - MARGIN_X, footerY - 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      `${studioName}  ·  documento confidencial`,
      MARGIN_X,
      footerY,
    );
    doc.text(`${pageIndex} / ${pageCount}`, pageWidth - MARGIN_X, footerY, {
      align: "right",
    });
  };

  const newPage = () => {
    doc.addPage();
    paintChrome();
    return HEADER_H + 36;
  };

  const ensure = (y: number, needed: number) => {
    if (y + needed <= contentBottom) return y;
    return newPage();
  };

  paintChrome();
  let y = HEADER_H + 36;

  doc.setTextColor(...CACAU);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(input.title, contentWidth) as string[];
  doc.text(titleLines, MARGIN_X, y);
  y += titleLines.length * 26 + 6;

  doc.setDrawColor(...BLUSH);
  doc.setLineWidth(1.5);
  doc.line(MARGIN_X, y, MARGIN_X + 56, y);
  y += 22;

  const metaH = 64;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.6);
  doc.roundedRect(MARGIN_X, y, contentWidth, metaH, 12, 12, "FD");

  const half = contentWidth / 2;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...TERRACOTA);
  doc.text("PACIENTE", MARGIN_X + 18, y + 20);
  doc.text("DATA DO ACEITE", MARGIN_X + half + 8, y + 20);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...CACAU);
  doc.text(input.patientName, MARGIN_X + 18, y + 42);
  doc.text(
    input.signedAt ? formatDateTime(input.signedAt) : "Aguardando assinatura",
    MARGIN_X + half + 8,
    y + 42,
  );
  y += metaH + 28;

  const paragraphs = input.content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  for (const paragraph of paragraphs) {
    const lines = doc.splitTextToSize(paragraph, contentWidth) as string[];
    const blockHeight = lines.length * 17 + 14;
    y = ensure(y, blockHeight);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...CACAU);
    doc.text(lines, MARGIN_X, y, { lineHeightFactor: 1.55 });
    y += blockHeight;
  }

  y = ensure(y, 168);
  y += 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...TERRACOTA);
  doc.text("ASSINATURA DIGITAL", MARGIN_X, y);
  y += 14;

  const sigW = Math.min(280, contentWidth);
  const sigH = 100;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.7);
  doc.roundedRect(MARGIN_X, y, sigW, sigH, 12, 12, "FD");

  doc.setFillColor(...AREIA);
  doc.rect(MARGIN_X + 1, y + sigH - 22, sigW - 2, 21, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(input.patientName, MARGIN_X + 14, y + sigH - 8);

  if (input.signatureUrl) {
    try {
      const dataUrl = await loadImage(input.signatureUrl);
      doc.addImage(dataUrl, "PNG", MARGIN_X + 18, y + 12, sigW - 36, 58);
    } catch {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(...MUTED);
      doc.text("Assinatura indisponível", MARGIN_X + 18, y + 48);
    }
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text("Sem assinatura registrada", MARGIN_X + 18, y + 48);
  }

  y += sigH + 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const legal = input.signedAt
    ? `Aceite registrado eletronicamente em ${formatDateTime(input.signedAt)}. Este arquivo conserva o texto apresentado à paciente e a imagem da assinatura feita na tela.`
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
  doc.save(`capi-${slug || "termo"}.pdf`);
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
