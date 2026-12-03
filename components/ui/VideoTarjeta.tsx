"use client";

import { useEffect, useRef } from "react";

/**
 * Video mudo que llena el recuadro de imagen de una tarjeta (/links).
 *
 * Mismo criterio que el telefono de /turnos (components/turnos/Telefono.tsx):
 * se reproduce solo mientras esta en pantalla y se pausa al salir, asi un
 * video fuera de vista no gasta bateria ni datos. Con movimiento reducido no
 * arranca solo: queda el poster.
 *
 * `muted` es obligatorio, no una preferencia: los navegadores de celular (y el
 * de Instagram) solo dejan arrancar solo a un video sin sonido. El archivo
 * ademas va sin pista de audio.
 */
export function VideoTarjeta({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
