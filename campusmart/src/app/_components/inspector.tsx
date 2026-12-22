"use client";
import { useEffect, useRef, useState } from "react";
import { Box, RotateCcw, RotateCw, X } from "lucide-react";

export default function Inspector({
  model,
  children,
}: {
  model: number;
  children: React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [error, fail] = useState(false);
  const [ready, setReady] = useState(false);
  const turn = useRef((x: number, y: number) => {
    void x;
    void y;
  });
  const drag = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!open) return;
    let stale = false,
      dispose = () => {};
    async function start() {
      const [{ studio, group }, { product }] = await Promise.all([
        import("@/art/robot.mjs"),
        import("../../../scripts/items.mjs"),
      ]);
      if (stale || !canvas.current) return;
      const rig = studio(canvas.current, 1104, 828, 5.65);
      dispose = rig.dispose;
      const pivot = group(rig.scene);
      product(pivot, model);
      turn.current = (x, y) => {
        pivot.rotation.y += x;
        pivot.rotation.x = Math.max(
          -1.45,
          Math.min(1.45, pivot.rotation.x + y),
        );
        rig.render();
      };
      rig.render();
      setReady(true);
    }
    start().catch(() => {
      if (!stale) fail(true);
    });
    return () => {
      stale = true;
      dispose();
    };
  }, [open, model]);
  return (
    <div className="inspector" data-open={ready} data-model={model}>
      {children}
      {open && (
        <canvas
          ref={canvas}
          aria-label="3D illustration. Drag to rotate."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            turn.current(
              (e.clientX - drag.current.x) * 0.013,
              (e.clientY - drag.current.y) * 0.013,
            );
            drag.current = { x: e.clientX, y: e.clientY };
          }}
        />
      )}
      <div className="inspect-actions">
        {error ? (
          <span role="status">3D unavailable on this device</span>
        ) : !open ? (
          <button onClick={() => setOpen(true)}>
            <Box size={17} />
            View in 3D
          </button>
        ) : (
          <>
            {ready ? (
              <>
                <button
                  aria-label="Rotate left"
                  onClick={() => turn.current(-0.5, 0)}
                >
                  <RotateCcw size={17} />
                </button>
                <span>Drag to rotate</span>
                <button
                  aria-label="Rotate right"
                  onClick={() => turn.current(0.5, 0)}
                >
                  <RotateCw size={17} />
                </button>
              </>
            ) : (
              <span>Loading model…</span>
            )}
            <button
              aria-label="Close 3D viewer"
              onClick={() => {
                setReady(false);
                setOpen(false);
              }}
            >
              <X size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
