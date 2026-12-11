import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

/** Posição normalizada (y a partir do topo). */
export type SignaturePlacement = {
  page: number;
  x: number;
  y: number;
  w: number;
};

const FIELD_NAME_RE = /assinatura|signature|sign|firma/;

function clamp01(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Procura campo de formulário cujo nome sugere assinatura. */
export function findSignatureFormPlacement(
  pdfDoc: PDFDocument,
): SignaturePlacement | null {
  try {
    const form = pdfDoc.getForm();
    const pages = pdfDoc.getPages();

    for (const field of form.getFields()) {
      if (!FIELD_NAME_RE.test(field.getName().toLowerCase())) continue;
      const widgets = field.acroField.getWidgets();
      const widget = widgets[0];
      if (!widget) continue;

      const rect = widget.getRectangle();
      let pageIndex = pages.length - 1;
      try {
        const pageRef = widget.P();
        if (pageRef) {
          const idx = pages.findIndex((page) => page.ref === pageRef);
          if (idx >= 0) pageIndex = idx;
        }
      } catch {
        // mantém última página
      }

      const page = pages[pageIndex];
      if (!page) continue;
      const { width: pw, height: ph } = page.getSize();
      if (pw <= 0 || ph <= 0) continue;

      return {
        page: pageIndex + 1,
        x: clamp01(rect.x / pw),
        y: clamp01(1 - (rect.y + rect.height) / ph),
        w: clamp01(Math.max(rect.width / pw, 0.18)),
      };
    }
  } catch {
    return null;
  }
  return null;
}

/** Embute a assinatura PNG no campo / posição marcada / canto inferior. */
export async function mergeSignatureOntoPdf(
  templatePdfBytes: ArrayBuffer | Uint8Array,
  signaturePngBytes: Uint8Array,
  meta: {
    title: string;
    signedAtLabel: string;
    placement?: SignaturePlacement | null;
  },
) {
  const pdfDoc = await PDFDocument.load(templatePdfBytes);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const signature = await pdfDoc.embedPng(signaturePngBytes);

  const placement = meta.placement ?? findSignatureFormPlacement(pdfDoc);

  let pageIndex = Math.max(0, pages.length - 1);
  let x: number;
  let y: number;
  let boxWidth: number;
  let boxHeight: number;

  if (placement) {
    pageIndex = Math.min(
      pages.length - 1,
      Math.max(0, Math.floor(placement.page) - 1),
    );
    const page = pages[pageIndex] ?? pages[pages.length - 1];
    const { width, height } = page.getSize();
    const wFrac = clamp01(placement.w || 0.28);
    boxWidth = Math.max(72, width * wFrac);
    boxHeight = (signature.height / signature.width) * boxWidth;
    x = clamp01(placement.x) * width;
    const top = clamp01(placement.y) * height;
    y = height - top - boxHeight;
    if (x + boxWidth > width - 8) x = Math.max(8, width - boxWidth - 8);
    if (y < 8) y = 8;
    if (y + boxHeight > height - 8) y = height - boxHeight - 8;
  } else {
    const page = pages[pageIndex] ?? pdfDoc.addPage();
    const { width } = page.getSize();
    boxWidth = Math.min(200, width * 0.42);
    boxHeight = (signature.height / signature.width) * boxWidth;
    const margin = 36;
    x = width - boxWidth - margin;
    y = margin + 28;
  }

  const page = pages[pageIndex] ?? pdfDoc.addPage();

  page.drawImage(signature, {
    x,
    y,
    width: boxWidth,
    height: boxHeight,
  });

  page.drawText(meta.signedAtLabel, {
    x,
    y: Math.max(8, y - 12),
    size: 7,
    font,
    color: rgb(0.45, 0.38, 0.35),
  });

  return pdfDoc.save();
}

/** Detecta campo de formulário e devolve placement normalizado (ou null). */
export async function detectSignaturePlacementFromPdf(
  templatePdfBytes: ArrayBuffer | Uint8Array,
): Promise<SignaturePlacement | null> {
  const pdfDoc = await PDFDocument.load(templatePdfBytes);
  return findSignatureFormPlacement(pdfDoc);
}
