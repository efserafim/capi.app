"use client";

import { jsPDF } from "jspdf";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils/datetime";
import { formatPhoneDisplay } from "@/lib/utils/phone";

const INK = [44, 33, 24] as const;
const MUTED = [125, 106, 101] as const;
const WINE = [143, 61, 86] as const;
const PAPER = [246, 243, 242] as const;
const LINE = [226, 212, 209] as const;

const MARGIN = 48;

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
  const contentWidth = pageWidth - MARGIN * 2;
  const contentBottom = pageHeight - 64;
  const studioName = input.clinicName?.trim() || APP_NAME;
  const studioPhone = input.clinicPhone
    ? formatPhoneDisplay(input.clinicPhone)
    : "";

  let logo: string | null = null;
  try {
    logo = await loadImage(input.logoUrl || "/brand/capi-logo.jpg");
  } catch {
    logo = null;
  }

  const paintChrome = () => {
    doc.setFillColor(255, 250, 248);
    doc.rect(0, 0, pageWidth, 78, "F");
    doc.setFillColor(...WINE);
    doc.rect(0, 78, pageWidth, 3, "F");

    if (logo) {
      doc.addImage(logo, "PNG", MARGIN, 14, 50, 50);
    }

    const textX = logo ? MARGIN + 62 : MARGIN;
    doc.setTextColor(...WINE);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(studioName, textX, 36);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(
      input.clinicName?.trim() ? APP_TAGLINE : "Gestão de Estética",
      textX,
      52,
    );

    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    const rightLines = ["Documento clínico"];
    if (studioPhone) rightLines.push(studioPhone);
    rightLines.forEach((line, index) => {
      doc.text(line, pageWidth - MARGIN, 32 + index * 12, { align: "right" });
    });
  };

  const newPage = () => {
    doc.addPage();
    paintChrome();
    return 104;
  };

  const ensure = (y: number, needed: number) => {
    if (y + needed <= contentBottom) return y;
    return newPage();
  };

  paintChrome();
  let y = 104;

  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  const titleLines = doc.splitTextToSize(input.title, contentWidth) as string[];
  doc.text(titleLines, MARGIN, y);
  y += titleLines.length * 24 + 8;

  doc.setFillColor(...PAPER);
  doc.roundedRect(MARGIN, y, contentWidth, 58, 8, 8, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("PACIENTE", MARGIN + 14, y + 18);
  doc.text("REGISTRO", MARGIN + contentWidth / 2, y + 18);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text(input.patientName, MARGIN + 14, y + 38);
  doc.text(
    input.signedAt ? formatDateTime(input.signedAt) : "Aguardando assinatura",
    MARGIN + contentWidth / 2,
    y + 38,
  );
  y += 78;

  const paragraphs = input.content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...INK);

  for (const paragraph of paragraphs) {
    const lines = doc.splitTextToSize(paragraph, contentWidth) as string[];
    const blockHeight = lines.length * 16 + 10;
    y = ensure(y, blockHeight);
    doc.text(lines, MARGIN, y, { lineHeightFactor: 1.45 });
    y += blockHeight;
  }

  y = ensure(y, 150);
  y += 8;

  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.6);
  doc.line(MARGIN, y, MARGIN + 120, y);
  y += 22;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text("Assinatura da paciente", MARGIN, y);
  y += 8;

  doc.setDrawColor(...LINE);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(MARGIN, y, 240, 92, 8, 8, "FD");

  if (input.signatureUrl) {
    try {
      const dataUrl = await loadImage(input.signatureUrl);
      doc.addImage(dataUrl, "PNG", MARGIN + 16, y + 10, 208, 72);
    } catch {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(...MUTED);
      doc.text("Assinatura indisponível", MARGIN + 16, y + 48);
    }
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text("Sem assinatura registrada", MARGIN + 16, y + 48);
  }

  y += 108;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const legal = input.signedAt
    ? `Aceite registrado eletronicamente em ${formatDateTime(input.signedAt)}. Este arquivo guarda o texto apresentado e a imagem da assinatura feita na tela.`
    : "Este arquivo guarda o texto do termo. A assinatura ainda não foi registrada.";
  const legalLines = doc.splitTextToSize(legal, contentWidth) as string[];
  y = ensure(y, legalLines.length * 12);
  doc.text(legalLines, MARGIN, y);

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    const footerY = pageHeight - 28;
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.6);
    doc.line(MARGIN, footerY - 12, pageWidth - MARGIN, footerY - 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `${studioName} · uso restrito da profissional e da paciente`,
      MARGIN,
      footerY,
    );
    doc.text(`${page} / ${pages}`, pageWidth - MARGIN, footerY, {
      align: "right",
    });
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
