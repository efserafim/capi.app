"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export type PlacementValue = {
  page: number;
  x: number;
  y: number;
  w: number;
};

type SignaturePlacementPickerProps = {
  pdfUrl: string;
  value: PlacementValue | null;
  onChange: (value: PlacementValue) => void;
};

export function SignaturePlacementPicker({
  pdfUrl,
  value,
  onChange,
}: SignaturePlacementPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pageCount, setPageCount] = useState(1);
  const [page, setPage] = useState(value?.page ?? 1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageSize, setPageSize] = useState({ width: 1, height: 1 });

  useEffect(() => {
    let cancelled = false;

    async function render() {
      setLoading(true);
      setError(null);
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();

        const task = pdfjs.getDocument(pdfUrl);
        const pdf = await task.promise;
        if (cancelled) return;
        setPageCount(pdf.numPages);
        const pageNumber = Math.min(Math.max(1, page), pdf.numPages);
        const pdfPage = await pdf.getPage(pageNumber);
        const viewport = pdfPage.getViewport({ scale: 1.15 });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d");
        if (!context) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        setPageSize({ width: viewport.width, height: viewport.height });
        await pdfPage.render({
          canvasContext: context,
          viewport,
        }).promise;
      } catch {
        if (!cancelled) {
          setError(
            "Não foi possível pré-visualizar o PDF. Você ainda pode informar a página manualmente após marcar.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void render();
    return () => {
      cancelled = true;
    };
  }, [pdfUrl, page]);

  function handleClick(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (event.clientX - rect.left) * scaleX;
    const clickY = (event.clientY - rect.top) * scaleY;
    const w = value?.w ?? 0.28;
    const x = Math.min(
      1 - w,
      Math.max(0, clickX / pageSize.width - w / 2),
    );
    const boxHeightFrac =
      ((w * pageSize.width) * 0.35) / pageSize.height;
    const y = Math.min(
      1 - boxHeightFrac,
      Math.max(0, clickY / pageSize.height - boxHeightFrac / 2),
    );
    onChange({ page, x, y, w });
  }

  const marker =
    value && value.page === page
      ? {
          left: `${value.x * 100}%`,
          top: `${value.y * 100}%`,
          width: `${value.w * 100}%`,
          height: `${Math.max(value.w * 35, 8)}%`,
        }
      : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium text-ink-700">
          Toque no local da assinatura no PDF
        </p>
        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Página anterior
          </Button>
          <span className="text-sm text-ink-500">
            {page} / {pageCount}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page >= pageCount}
            onClick={() =>
              setPage((current) => Math.min(pageCount, current + 1))
            }
          >
            Próxima
          </Button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-ink-500">Carregando prévia…</p>
      ) : null}

      <div className="overflow-auto rounded-xl border border-ink-200 bg-ink-50 p-2">
        <div className="relative mx-auto inline-block max-w-full">
          <canvas
            ref={canvasRef}
            onClick={handleClick}
            className="block max-h-[28rem] max-w-full cursor-crosshair"
          />
          {marker ? (
            <div
              aria-hidden
              className="pointer-events-none absolute rounded-md border-2 border-brand-600 bg-brand-100/35"
              style={marker}
            />
          ) : null}
        </div>
      </div>

      <p className="text-xs text-ink-500">
        Clique onde a paciente deve assinar. O retângulo mostra a área da
        assinatura.
      </p>
    </div>
  );
}
