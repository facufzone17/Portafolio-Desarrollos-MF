/**
 * El glifo de WhatsApp: la burbuja con la cola abajo a la izquierda y el
 * telefono adentro. lucide no trae logos de marcas, asi que va dibujado aca.
 *
 * La burbuja es un circulo de radio 9 centrado en (12,12) al que le falta el
 * tramo de abajo a la izquierda, donde sale la cola. El telefono es el de
 * lucide, achicado al 45% y centrado.
 */
export function IconWhatsApp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        d="M3 21l1.65-4.6A9 9 0 1 1 7.6 19.85z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        transform="translate(6.6 6.6) scale(0.45)"
        fill="currentColor"
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
      />
    </svg>
  );
}
