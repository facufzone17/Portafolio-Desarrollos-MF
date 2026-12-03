import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck, MessageCircle, Eye } from "lucide-react";
import { QuienesSomos } from "@/components/QuienesSomos";
import { IconWhatsApp } from "@/components/ui/IconWhatsApp";
import { Logo } from "@/components/ui/Logo";
import { VideoTarjeta } from "@/components/ui/VideoTarjeta";
import { DEMO_TURNOS, planPorId, pesos } from "@/lib/planes";
import { instagramUrl, mensajes, site, whatsappUrl } from "@/lib/site";

/**
 * /links — la pagina del link en la bio de Instagram.
 *
 * Reemplaza al "y 1 más" del link de Instagram: tres tarjetas, una por
 * intencion, cada una con UN solo boton. Pensada primero para el navegador
 * interno de Instagram en el celular: una columna, tarjeta entera tocable y
 * nada que cargue de mas (sin preloader, sin header, sin demos embebidas).
 *
 * Las imagenes quedan vacias a proposito hasta elegir que va: se completa el
 * campo `imagen` de cada tarjeta con una ruta de /public y aparece sola.
 */

export const metadata: Metadata = {
  title: `Links | ${site.name}`,
  description:
    "Probá Trevoo Turnos gratis, pedí tu web o automatización a medida, o mirá nuestros proyectos funcionando.",
  // Es una pagina de paso para la bio, no algo que tenga que salir en Google.
  robots: { index: false },
};

const UTM = "utm_source=instagram&utm_medium=bio&utm_campaign=links";
const precioAgenda = pesos(planPorId("agenda")?.mensual ?? 14900);

type Tarjeta = {
  id: string;
  icono: typeof CalendarCheck;
  titulo: string;
  descripcion: string;
  boton: string;
  href: string;
  externo: boolean;
  /**
   * Ruta en /public (ej. "/links/turnos.webp"). Vacia = recuadro en blanco.
   * El recuadro es 16:9 (el del video de Turnos): exportar las imagenes en
   * esa proporcion para que no se recorten. Con `video`, es el poster.
   */
  imagen?: string;
  /** Video mudo en lugar de la imagen (ruta en /public). */
  video?: string;
  /** Boton verde con el logo de WhatsApp en vez del blanco con flecha. */
  whatsapp?: boolean;
};

const tarjetas: Tarjeta[] = [
  {
    id: "turnos",
    icono: CalendarCheck,
    titulo: "Trevoo Turnos",
    descripcion: `Tu link de reservas: tus clientes sacan turno solos, sin escribirte. Probalo 14 días gratis, después ${precioAgenda}/mes.`,
    boton: "Probar 14 días gratis",
    href: `${DEMO_TURNOS}/?${UTM}`,
    externo: true,
    // Recorrido de 30s del producto, 16:9, sin audio y a 960px (1,5 MB).
    video: "/links/turnos.mp4",
    imagen: "/links/turnos-poster.webp",
  },
  {
    id: "a-medida",
    icono: MessageCircle,
    titulo: "Hablá con nosotros",
    descripcion:
      "Contanos sobre tu negocio: lo miramos, te decimos qué podemos hacer y si de verdad te sirve. Hablás con Facundo y Mateo.",
    boton: "Hablemos por WhatsApp",
    href: whatsappUrl(mensajes.desdeBio),
    externo: true,
    // Provisoria: el logo de Trevoo sobre negro. Va a ir una foto de Facundo
    // y Mateo, en 16:9 como las otras.
    imagen: "/links/hablemos.svg",
    whatsapp: true,
  },
  {
    id: "proyectos",
    icono: Eye,
    titulo: "Proyectos funcionando en vivo",
    descripcion:
      "Mirá sitios, tiendas y paneles que ya hicimos, andando de verdad. Podés tocarlos y navegarlos.",
    boton: "Ver proyectos",
    href: `/?${UTM}#proyectos`,
    externo: false,
    // Los tres sitios (aberturas, Paul Roger, Duo) sobre el fondo claro.
    imagen: "/links/proyectos.webp",
  },
];

export default function Links() {
  const instagram = instagramUrl();

  return (
    <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col px-4 pb-10 pt-8 sm:pt-14 lg:max-w-[1120px] lg:justify-center lg:px-8">
      <header className="flex flex-col items-center text-center">
        <Link href="/" aria-label={`${site.name}, ir al inicio`} className="text-2xl text-text">
          <Logo />
        </Link>
        {/*
          La consigna de la pagina, en UN renglon siempre: `nowrap` y un tamaño
          que escala con el ancho. A 7,2vw entra en un celular de 320px (el mas
          angosto que se usa) y llega a 40px en escritorio.
        */}
        <h1 className="mt-8 whitespace-nowrap text-[clamp(1.375rem,7.2vw,2.5rem)] text-text">
          Elegí qué estás buscando
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          Software para negocios
        </p>
      </header>

      <ul className="mt-8 flex flex-col gap-4 lg:mt-12 lg:grid lg:grid-cols-3 lg:gap-5">
        {tarjetas.map((t) => (
          <li key={t.id} className="flex">
            <TarjetaLink {...t} />
          </li>
        ))}
      </ul>

      {/*
        La misma seccion de la home, el mismo componente: si se cambia el texto
        alla, cambia aca. La ola del titulo y las apariciones necesitan la
        clase `js` en <html>; en la home la pone el script del preloader, y
        /links no tiene preloader, asi que se pone aca. Sin JS, todo se ve
        quieto y completo (ver globals.css).
      */}
      <script
        dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }}
      />
      <div className="-mx-4 lg:-mx-8">
        <QuienesSomos />
      </div>

      <footer className="mt-10 flex flex-col items-center gap-1 text-center text-sm text-text-muted lg:flex-row lg:justify-center lg:gap-8">
        {instagram && (
          <a href={instagram} target="_blank" rel="noopener noreferrer" className="hover:text-text">
            @{site.instagram}
          </a>
        )}
        <a href={site.url} className="hover:text-text">
          trevoo.com.ar
        </a>
      </footer>
    </main>
  );
}

function TarjetaLink({ id, icono: Icono, titulo, descripcion, boton, href, externo, imagen, video, whatsapp }: Tarjeta) {
  const tituloId = `links-${id}`;
  const destino = externo ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    // La tarjeta entera es tocable: la capa de abajo de todo la cubre, asi
    // que un toque en la imagen o en el texto va al mismo lugar. Sigue
    // habiendo UN solo link por tarjeta para el lector de pantalla.
    <article
      aria-labelledby={tituloId}
      className="group relative flex w-full flex-col overflow-hidden rounded-card border border-line bg-bg-elev
        transition-colors duration-[var(--duration-micro)] hover:border-line-alto active:bg-bg-alto"
    >
      <div className="relative aspect-video w-full bg-bg-alto">
        {video && imagen ? (
          <VideoTarjeta src={video} poster={imagen} />
        ) : imagen ? (
          <Image src={imagen} alt="" fill sizes="(max-width: 460px) 100vw, (max-width: 1024px) 460px, 360px" className="object-cover" />
        ) : (
          <div aria-hidden className="absolute inset-0 grid place-items-center text-text-muted/40">
            <Icono className="size-10" strokeWidth={1.25} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 id={tituloId} className="text-2xl">
          {titulo}
        </h2>
        <p className="mb-5 mt-2 text-[15px] leading-relaxed text-text-muted">{descripcion}</p>

        <a
          href={href}
          {...destino}
          data-analytics={`links-${id}`}
          data-boton={whatsapp ? "whatsapp" : "claro"}
          // Con el cursor en cualquier parte de la tarjeta el boton crece igual
          // que si estuviera encima: es el aviso de que toda la tarjeta lleva
          // al mismo lugar.
          className="relative z-[2] mt-auto w-full min-h-[52px] text-base
            group-hover:[transform:scale(1.035)] motion-reduce:group-hover:[transform:none]"
        >
          {boton}
          {whatsapp ? (
            <IconWhatsApp className="order-first size-[1.3em] shrink-0" />
          ) : (
            <ArrowUpRight className="size-[1.1em] shrink-0" aria-hidden />
          )}
        </a>
      </div>

      {/*
        La capa que vuelve tocable la tarjeta entera. Es un link APARTE del
        boton y va ultima en el DOM para quedar encima de la imagen y el texto.

        Antes era el ::after del propio boton, y titilaba: al pasar el cursor
        el boton crecia con `transform`, un elemento con transform pasa a ser
        el contenedor de sus hijos absolutos, asi que la capa se achicaba de
        toda la tarjeta al tamaño del boton, el cursor quedaba afuera, se
        cortaba el hover, la capa volvia a crecer... en loop.

        Fuera del orden de tabulacion y oculta al lector de pantalla: el link
        accesible es el boton.
      */}
      <a
        href={href}
        {...destino}
        data-analytics={`links-${id}`}
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0 z-[1]"
      />
    </article>
  );
}
