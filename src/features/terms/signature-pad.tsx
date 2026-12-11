"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type SignaturePadProps = {
  name?: string;
  onChange?: (dataUrl: string | null) => void;
};

export function SignaturePad({ name = "signature_data", onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1f1720";
  }, []);

  function getPos(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function emit() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    setDataUrl(url);
    onChange?.(url);
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDataUrl("");
    onChange?.(null);
  }

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-2xl border border-dashed border-ink-300 bg-card">
        <canvas
          ref={canvasRef}
          className="h-44 w-full touch-none"
          onPointerDown={(event) => {
            drawing.current = true;
            const ctx = canvasRef.current?.getContext("2d");
            if (!ctx) return;
            const pos = getPos(event);
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!drawing.current) return;
            const ctx = canvasRef.current?.getContext("2d");
            if (!ctx) return;
            const pos = getPos(event);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
          }}
          onPointerUp={() => {
            drawing.current = false;
            emit();
          }}
        />
      </div>
      <input type="hidden" name={name} value={dataUrl} />
      <Button type="button" variant="secondary" size="sm" onClick={clear}>
        Limpar assinatura
      </Button>
    </div>
  );
}
