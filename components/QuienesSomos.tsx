import Image from "next/image";
import { Isotipo } from "@/components/ui/Isotipo";
import { Ola } from "@/components/ui/Ola";
import { Revelar } from "@/components/ui/Revelar";
import fotoNosotros from "@/assets/nosotros/facundo-y-mateo.webp";

/**
 * Quienes somos.
 *
 * (07/12/2026) Pasa a ser una tarjeta: la foto de Facundo y Mateo a la
 * izquierda y el texto a la derecha, alineado a la izquierda. Antes eran dos
 * parrafos centrados y justificados sobre el negro, sin cara: el justificado
 * abria huecos entre palabras y una pagina de "quienes somos" sin foto no le
 * pone cara a nadie.
 *
 * En mobile la foto va arriba, apaisada, para no ocupar una pantalla entera
 * antes del texto. Desde lg va al costado y toma el alto de la tarjeta.
 *
 * El titulo "Trevoo" se escribe con una ola (`Ola`) al entrar en pantalla. Con
 * movimiento reducido / sin JS se ve todo el texto quieto y completo.
 *
 * Tambien se usa en /links: cambiar algo aca lo cambia alla.
 */
export function QuienesSomos() {
  return (
    <section
      id="quienes-somos"
      aria-labelledby="titulo-quienes-somos"
      className="scroll-mt-24 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Revelar>
          <div className="mx-auto grid max-w-[1080px] overflow-hidden rounded-card border border-line bg-bg-elev lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px]">
              <Image
                src={fotoNosotros}
                alt="Facundo y Mateo, de Trevoo, sentados en un patio con plantas"
                fill
                sizes="(max-width: 1024px) 100vw, 450px"
                placeholder="blur"
                className="object-cover object-[50%_48%]"
              />
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
              <Isotipo className="h-7 w-auto self-start text-azul" />

              <Ola
                as="h2"
                id="titulo-quienes-somos"
                texto="Trevoo"
                className="mt-6 text-[clamp(2rem,4.2vw,3.25rem)] text-text"
              />

              <p className="mt-5 max-w-[46ch] text-pretty font-display text-[clamp(1.1rem,1.6vw,1.35rem)] font-medium leading-[1.5] tracking-[-0.03em] text-text">
                Somos Facundo y Mateo. Nos dedicamos a detectar qué necesita tu
                negocio en lo digital y a construir la solución que lo resuelve:
                un sitio que te traiga clientes, una tienda online que venda sin
                que estés encima, un sistema que ordene tu operación o una
                automatización que se ocupe de lo repetitivo.
              </p>

              <p className="mt-6 max-w-[52ch] text-pretty text-[15px] leading-relaxed text-text-muted sm:text-base">
                Primero entendemos cómo funciona tu negocio, después lo
                desarrollamos a medida y no lo damos por terminado hasta verlo
                funcionando con tus datos reales.
              </p>
            </div>
          </div>
        </Revelar>
      </div>
    </section>
  );
}
