"use client";

import { useEffect, useRef, useCallback } from "react";

interface CanvasParticlesProps {
  quantity?: number;
  staticity?: number;
  ease?: number;
  refresh?: boolean;
}

interface Circle {
  x: number;
  y: number;
  translateX: number;
  translateY: number;
  size: number;
  alpha: number;
  targetAlpha: number;
  dx: number;
  dy: number;
  color: string;
}

export const CanvasParticles = ({
  quantity = 40,
  staticity = 50,
  ease = 50,
  refresh = false,
}: CanvasParticlesProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const context = useRef<CanvasRenderingContext2D | null>(null);
  const circles = useRef<Circle[]>([]);
  const mouse = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasSize = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio : 1;

  // Helper functions

  const circleParams = useCallback((): Circle => {
    const x = Math.floor(Math.random() * canvasSize.current.w);
    const y = Math.floor(Math.random() * canvasSize.current.h);
    const translateX = 0;
    const translateY = 0;
    const size = Math.random() * 1.5 + 0.5;
    const alpha = 0;
    const targetAlpha = parseFloat((Math.random() * 0.4 + 0.1).toFixed(1));
    const dx = (Math.random() - 0.5) * 0.15;
    const dy = (Math.random() - 0.5) * 0.15;
    const color = Math.random() > 0.5 ? "99, 102, 241" : "168, 85, 247"; // Indigo or Purple
    return {
      x,
      y,
      translateX,
      translateY,
      size,
      alpha,
      targetAlpha,
      dx,
      dy,
      color,
    };
  }, []);

  const drawCircle = useCallback((circle: Circle, update = false) => {
    if (context.current) {
      const { x, y, translateX, translateY, size, alpha, color } = circle;
      context.current.translate(translateX, translateY);
      context.current.beginPath();
      context.current.arc(x, y, size, 0, 2 * Math.PI);
      context.current.fillStyle = `rgba(${color}, ${alpha})`;
      context.current.fill();
      context.current.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!update) {
        circles.current.push(circle);
      }
    }
  }, [dpr]);

  const drawParticles = useCallback(() => {
    for (let i = 0; i < quantity; i++) {
      const circle = circleParams();
      drawCircle(circle);
    }
  }, [quantity, circleParams, drawCircle]);

  const resizeCanvas = useCallback(() => {
    if (canvasContainerRef.current && canvasRef.current && context.current) {
      circles.current = [];
      canvasSize.current.w = canvasContainerRef.current.offsetWidth;
      canvasSize.current.h = canvasContainerRef.current.offsetHeight;
      canvasRef.current.width = canvasSize.current.w * dpr;
      canvasRef.current.height = canvasSize.current.h * dpr;
      canvasRef.current.style.width = `${canvasSize.current.w}px`;
      canvasRef.current.style.height = `${canvasSize.current.h}px`;
      context.current.scale(dpr, dpr);
    }
  }, [dpr]);

  const initCanvas = useCallback(() => {
    resizeCanvas();
    drawParticles();
  }, [resizeCanvas, drawParticles]);

  const onMouseMove = useCallback(() => {
    if (typeof window === "undefined") return;
    const handleMouseMove = (event: MouseEvent) => {
      // Eliminate layout thrashing by using canvasSize dimensions directly
      const x = event.clientX - canvasSize.current.w / 2;
      const y = event.clientY - canvasSize.current.h / 2;
      mouse.current.x = x;
      mouse.current.y = y;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // React hooks & effects

  useEffect(() => {
    if (canvasRef.current) {
      context.current = canvasRef.current.getContext("2d");
    }
    initCanvas();

    let animationFrameId: number;
    const animate = () => {
      if (context.current) {
        context.current.clearRect(
          0,
          0,
          canvasSize.current.w,
          canvasSize.current.h
        );
        circles.current.forEach((circle: Circle, i: number) => {
          // Ease the alpha
          const edge = [
            circle.x + circle.translateX - circle.size, // left
            canvasSize.current.w - circle.x - circle.translateX - circle.size, // right
            circle.y + circle.translateY - circle.size, // top
            canvasSize.current.h - circle.y - circle.translateY - circle.size, // bottom
          ];
          const closestEdge = edge.reduce((a, b) => Math.min(a, b));
          const remAlpha = circle.targetAlpha;
          if (closestEdge < 0) {
            circle.alpha -= 0.02;
            if (circle.alpha <= 0) {
              circles.current[i] = circleParams();
            }
          } else if (circle.alpha < remAlpha) {
            circle.alpha += 0.02;
          }

          circle.x += circle.dx;
          circle.y += circle.dy;
          
          // Add subtle mouse parallax
          circle.translateX +=
            (mouse.current.x / staticity - circle.translateX) / ease;
          circle.translateY +=
            (mouse.current.y / staticity - circle.translateY) / ease;

          drawCircle(circle, true);
        });
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();
    window.addEventListener("resize", initCanvas);

    return () => {
      window.removeEventListener("resize", initCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [initCanvas, staticity, ease, circleParams, drawCircle]);

  useEffect(() => {
    const cleanup = onMouseMove();
    return () => {
      if (cleanup) cleanup();
    };
  }, [onMouseMove]);

  useEffect(() => {
    initCanvas();
  }, [refresh, initCanvas]);

  return (
    <div
      className="absolute inset-0 pointer-events-none -z-10 overflow-hidden"
      ref={canvasContainerRef}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};
