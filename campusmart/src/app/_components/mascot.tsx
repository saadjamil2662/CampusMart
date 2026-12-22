"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Rotate3D } from "lucide-react";
import Image from "next/image";

export default function Mascot() {
  const surface = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"still" | "ready" | "unavailable">(
    "still",
  );
  const [paused, setPaused] = useState(false);
  const actions = useRef({ toggle: () => {}, turn: () => {} });
  useEffect(() => {
    const canvas = surface.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = false,
      release = () => {};
    let playing = !media.matches,
      visible = false,
      frame = 0;
    let yaw = 0,
      goal = 0,
      tilt = 0,
      t = 0,
      previous = 0,
      drag: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    let draw: ((t: number, y: number, p: number) => void) | undefined;
    function schedule() {
      if (!stopped && visible && draw && !frame)
        frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      const dt = Math.min((now - previous) / 1000, 0.05);
      if (dt < 0.031 && playing) {
        schedule();
        return;
      }
      previous = now;
      if (playing) t += dt;
      yaw += (goal - yaw) * 0.19;
      draw?.(t, yaw, tilt);
      if (playing || Math.abs(goal - yaw) > 0.001) schedule();
    }
    function down(e: PointerEvent) {
      canvas.setPointerCapture(e.pointerId);
      drag = e.clientX;
    }
    function move(e: PointerEvent) {
      if (drag !== undefined) {
        goal += (e.clientX - drag) * 0.014;
        drag = e.clientX;
      } else if (playing && e.pointerType === "mouse") {
        const r = canvas.getBoundingClientRect();
        goal =
          Math.round(goal / (2 * Math.PI)) * 2 * Math.PI +
          ((e.clientX - r.left) / r.width - 0.5) * 0.62;
        tilt = ((e.clientY - r.top) / r.height - 0.5) * 0.28;
      }
      schedule();
    }
    function reset() {
      drag = undefined;
      goal = Math.round(goal / (2 * Math.PI)) * 2 * Math.PI;
      tilt = 0;
      schedule();
    }
    function change() {
      playing = !media.matches;
      setPaused(!playing);
      schedule();
    }
    function lost() {
      setStatus("unavailable");
      stopped = true;
      cancelAnimationFrame(frame);
    }
    async function start() {
      if (
        !canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        })
      ) {
        setStatus("unavailable");
        return;
      }
      const { studio, build } = await import("@/art/robot.mjs");
      if (stopped) return;
      const width = Math.min(
        1250,
        Math.ceil(
          canvas.clientWidth * Math.max(1.5, Math.min(2, devicePixelRatio)),
        ),
      );
      const engine = studio(canvas, width, Math.round((width * 98) / 146), 7.3);
      release = engine.dispose;
      const pose = build(engine.scene);
      draw = (time, y, p) => {
        pose(time, y, p);
        engine.render();
      };
      draw(0, 0, 0);
      setPaused(!playing);
      setStatus("ready");
      actions.current = {
        toggle() {
          playing = !playing;
          setPaused(!playing);
          schedule();
        },
        turn() {
          goal += Math.PI * 2;
          schedule();
        },
      };
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("lostpointercapture", reset);
      canvas.addEventListener("pointerleave", reset);
      canvas.addEventListener("webglcontextlost", lost);
      media.addEventListener("change", change);
      observer.observe(canvas);
    }
    const timer = setTimeout(() => start().catch(lost), 450);
    return () => {
      stopped = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change", change);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", reset);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      release();
    };
  }, []);
  return (
    <div className="space" data-scene={status}>
      <svg
        className="orbits"
        aria-hidden="true"
        viewBox="0 0 730 490"
        fill="none"
      >
        <g transform="rotate(-21 363 252)" stroke="white">
          <ellipse cx="363" cy="252" rx="366" ry="134" opacity=".39" />
          <ellipse
            cx="363"
            cy="252"
            rx="385"
            ry="153"
            strokeDasharray="3 9"
            opacity=".43"
          />
          <circle cx="690" cy="312" r="5" fill="#fff" />
          <circle cx="68" cy="173" r="4" fill="#fff" />
        </g>
        <path
          fill="white"
          d="M98 304l4 13 13 4-13 4-4 13-4-13-13-4 13-4zM580 28l3 10 10 3-10 3-3 10-3-10-10-3 10-3zM450 405l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"
        />
      </svg>
      <Image
        src="/orbit.webp"
        alt="Orbit, our campus robot, floating with a pencil and textbook"
        unoptimized
        width={1460}
        height={980}
        priority
      />
      <canvas ref={surface} aria-hidden="true" />
      {status === "ready" && (
        <div className="flight">
          <button
            aria-label="Spin Orbit"
            title="Spin Orbit"
            onClick={() => actions.current.turn()}
          >
            <Rotate3D size={18} />
            <span>Spin me</span>
          </button>
          <button
            title={paused ? "Play animation" : "Pause animation"}
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => actions.current.toggle()}
          >
            {paused ? (
              <Play size={14} fill="currentColor" />
            ) : (
              <Pause size={14} fill="currentColor" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
