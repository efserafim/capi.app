import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

/** Embute a assinatura PNG na última página do PDF do modelo. */
export async function mergeSignatureOntoPdf(
  templatePdfBytes: ArrayBuffer | Uint8Array,
  signaturePngBytes: Uint8Array,
  meta: { title: string; signedAtLabel: string },
) {
  const pdfDoc = await PDFDocument.load(templatePdfBytes);
  const pages = pdfDoc.getPages();
  const last = pages[pages.length - 1] ?? pdfDoc.addPage();
  const { width } = last.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const signature = await pdfDoc.embedPng(signaturePngBytes);

  const boxWidth = Math.min(200, width * 0.42);
  const boxHeight = (signature.height / signature.width) * boxWidth;
  const margin = 36;
  const x = width - boxWidth - margin;
  const y = margin + 28;

  last.drawRectangle({
    x: x - 8,
    y: y - 8,
    width: boxWidth + 16,
    height: boxHeight + 36,
    borderColor: rgb(0.88, 0.82, 0.8),
    borderWidth: 1,
    color: rgb(1, 1, 1),
  });

  last.drawText("Assinatura digital", {
    x,
    y: y + boxHeight + 12,
    size: 9,
    font,
    color: rgb(0.23, 0.16, 0.14),
  });

  last.drawImage(signature, {
    x,
    y,
    width: boxWidth,
    height: boxHeight,
  });

  last.drawText(meta.signedAtLabel, {
    x,
    y: y - 12,
    size: 7,
    font,
    color: rgb(0.45, 0.38, 0.35),
  });

  return pdfDoc.save();
}
