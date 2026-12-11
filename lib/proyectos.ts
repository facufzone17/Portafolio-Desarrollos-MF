import type { StaticImageData } from "next/image";

import aberturasMiniatura from "@/assets/proyectos/aberturas-miniatura.webp";
import aberturasPoster from "@/assets/proyectos/aberturas-poster.webp";
import consorciosMiniatura from "@/assets/proyectos/consorcios-miniatura.webp";
import consorciosPoster from "@/assets/proyectos/consorcios-poster.webp";
import tiendaMatesMiniatura from "@/assets/proyectos/tienda-mates-miniatura.webp";
import tiendaMatesPoster from "@/assets/proyectos/tienda-mates-poster.webp";
import streetwearMiniatura from "@/assets/proyectos/streetwear-miniatura.webp";
import streetwearPoster from "@/assets/proyectos/streetwear-poster.webp";
import inmobiliariaMiniatura from "@/assets/proyectos/inmobiliaria-miniatura.webp";
import inmobiliariaPoster from "@/assets/proyectos/inmobiliaria-poster.webp";
import restauranteMiniatura from "@/assets/proyectos/restaurante-miniatura.webp";
import restaurantePoster from "@/assets/proyectos/restaurante-poster.webp";

/**
 * Los proyectos son datos, no codigo.
 *
 * Sumar una demo tiene que ser agregar una entrada aca, sin tocar el layout
 * de la grilla ni la plantilla de la ficha (§5.1 del brief).
 *
 * Las imagenes se importan (no un string "/proyectos/x.webp") a proposito:
 * viven en `assets/`, fuera de `public/`, y Next.js les mete un hash del
 * contenido en la URL final. Reemplazar el archivo con el mismo nombre
 * cambia la URL sola — sin eso, el navegador de quien visita el sitio se
 * queda con la version vieja en cache indefinidamente, porque para el
 * navegador es la misma URL de siempre. Nos comimos ese bug tres veces
 * seguidas actualizando fotos antes de mover esto aca.
 */
export type Categoria =
  | "Sitio web"
  | "Tienda"
  | "Panel admin"
  | "Sistema de gestión"
  | "Automatización"
  | "Landing page";

export type Proyecto = {
  slug: string;
  /** El rubro, no el nombre del cliente. Va en la tarjeta y encabeza la ficha. */
  nombre: string;
  /** El rubro, en palabras del cliente. Encabeza la ficha. */
  rubro: string;
  categorias: Categoria[];
  /** Una o dos lineas. Es lo que mas pesa en la tarjeta (§4.4). */
  resumen: string;
  /** Que tiene esa web. Va en la ficha. */
  detalle: string[];
  stack: string[];
  /** URL de produccion, la que se embebe. */
  url: string;
  /** Miniatura de la grilla. Lleva el nombre encima, asi que conviene que
   *  tenga aire en el centro. */
  imagen: StaticImageData;
  /**
   * Forma y lugar de la pieza en la version apilada de la vitrina.
   *
   * La galeria imita a formastudio.framer.ai: piezas de proporciones
   * distintas (una vertical, dos apaisadas, una panoramica) sueltas en una
   * grilla de 12 columnas, sin alinearse entre si. `proporcion` es el recorte
   * y `ubicacion` donde cae en lg+; en mobile todo se apila a ancho completo.
   *
   * Esta version se usa en mobile/tablet y con prefers-reduced-motion. En
   * escritorio con movimiento permitido manda `pista` (scroll horizontal).
   */
  proporcion: string;
  ubicacion: string;
  /**
   * Forma y carril de la pieza en la pista horizontal (escritorio, §4.4).
   *
   * `alto` fija la altura de la pieza dentro de la tira fijada a pantalla; el
   * ancho sale solo de `aspecto`. `carril` la sube o la baja respecto del
   * centro para recrear el desorden de formastudio sin que se alineen todas.
   */
  pista: { alto: string; aspecto: string; carril: string };
  /**
   * El `sizes` de esta pieza para <Image>, calculado a partir de cuanto
   * ocupa realmente en pantalla (su col-span sobre los 1400px de ancho
   * maximo del contenedor) y no un valor generico para toda la grilla.
   *
   * Sin esto: un `sizes` fijo (por ejemplo "800px" para todas) le queda
   * corto a una pieza panoramica de 11 columnas (~1226px reales) y Next.js
   * pide una imagen mas chica de la que hace falta — el navegador la estira
   * para llenar el hueco y se ve borrosa. Cada pieza pide lo suyo.
   */
  sizes: string;
  poster: StaticImageData;
  /** true si los datos que se ven son de ejemplo. Duo es un cliente real. */
  esDemo: boolean;
};

export const proyectos: Proyecto[] = [
  {
    slug: "aberturas-cerramientos",
    nombre: "Aberturas y cerramientos",
    rubro: "Persianas, ventanas y mamparas a medida",
    categorias: ["Sitio web"],
    resumen:
      "Un taller que cambia persianas y ventanas sin obra, y que tenía que explicar en cada consulta cómo queda el trabajo y cuánto sale.",
    detalle: [
      "Portada con la promesa del negocio en una línea: aberturas nuevas sin romper la pared.",
      "Los seis productos (persianas, ventanas, motorización, roller, cajón exterior y mamparas), cada uno con su explicación.",
      "Visualizador 3D: el cliente elige producto, color y material, abre y cierra la persiana y la mira de día y de noche.",
      "Comparación antes y después de un recambio real, y el paso a paso de la consulta a la colocación.",
      "Preguntas frecuentes y un formulario de presupuesto que arma el mensaje de WhatsApp con producto, medidas y barrio.",
    ],
    stack: ["Vite", "Three.js", "GSAP", "Lenis"],
    url: "https://abermentos.vercel.app",
    imagen: aberturasMiniatura,
    proporcion: "lg:aspect-[16/10]",
    ubicacion: "lg:col-start-1 lg:col-span-7 lg:row-start-1",
    pista: { alto: "h-[50vh]", aspecto: "aspect-[16/10]", carril: "self-center -translate-y-[5vh]" },
    sizes: "(max-width: 1024px) 100vw, (max-width: 1440px) 60vw, 820px",
    poster: aberturasPoster,
    // Maqueta de diseño para mostrar el servicio: el nombre, el telefono y
    // las cifras son de ejemplo (el pie del sitio lo aclara).
    esDemo: true,
  },
  {
    slug: "restaurante",
    nombre: "Restaurante",
    rubro: "Parrilla, sushi y coctelería",
    categorias: ["Sitio web"],
    resumen:
      "Una parrilla con barra de autor, salón privado y eventos, que tomaba cada reserva por mensaje y no tenía dónde mostrar la carta ni la casa.",
    detalle: [
      "Portada a pantalla completa con la foto del salón y una sola acción: reservar.",
      "Carta completa de brasas, sushi, vinos y coctelería, con saltos a cada sección y filtro de vinos por uva.",
      "Reservas en un solo lugar: mesa, evento o limousine, cada una con su formulario y su confirmación.",
      "Eventos privados en tres escalas: mesa de festejo, Sala VIP para 16 personas y la casa entera.",
      "Flores, bombones y limousine como complemento que se suma al reservar.",
      "Agenda de música en vivo y una sección Nosotros con la historia de la casa.",
    ],
    stack: ["Next.js", "React", "TypeScript", "GSAP"],
    url: "https://roger-demo.vercel.app",
    imagen: restauranteMiniatura,
    proporcion: "lg:aspect-[16/10]",
    ubicacion: "lg:col-start-8 lg:col-span-5 lg:row-start-1 lg:mt-[16vh]",
    pista: { alto: "h-[42vh]", aspecto: "aspect-[16/10]", carril: "self-center translate-y-[9vh]" },
    sizes: "(max-width: 1024px) 100vw, (max-width: 1440px) 42vw, 600px",
    poster: restaurantePoster,
    // Demo para mostrar el servicio: nombre, dirección y mail son de ejemplo
    // (el sitio lo avisa al pie). Fotos y carta salen de un local real.
    esDemo: true,
  },
  {
    slug: "administracion-consorcios",
    nombre: "Administración de consorcios",
    rubro: "Administradora de consorcios",
    categorias: ["Sitio web"],
    resumen:
      "Una administradora de consorcios de CABA que necesitaba que la encontraran y que los consorcistas entendieran cómo trabaja antes de llamar.",
    detalle: [
      "Seis secciones en una sola página: inicio, quiénes somos, nuestros clientes, cómo trabajamos, soporte técnico y legal, y contacto.",
      "Mapa interactivo de la Ciudad de Buenos Aires con los barrios donde administran edificios.",
      "Navegación por drawer lateral que marca en qué sección estás mientras scrolleás.",
      "Contacto directo por WhatsApp con cada administradora, con el mensaje ya escrito.",
      "Todo el contenido salió del material propio de la empresa: nada de texto de relleno.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "framer-motion"],
    // El dominio propio (duoadministracion.com.ar) hoy no resuelve: rechaza la
    // conexion y el iframe queda en blanco. Se apunta a la URL de Vercel, que
    // es la de produccion y se puede embeber. Volver al dominio cuando ande.
    url: "https://www.duoadministracion.com.ar",
    imagen: consorciosMiniatura,
    proporcion: "lg:aspect-[16/10]",
    ubicacion: "lg:col-start-2 lg:col-span-5 lg:row-start-2 lg:mt-[12vh]",
    pista: { alto: "h-[46vh]", aspecto: "aspect-[16/10]", carril: "self-center -translate-y-[2vh]" },
    sizes: "(max-width: 1024px) 100vw, (max-width: 1440px) 42vw, 600px",
    poster: consorciosPoster,
    esDemo: false,
  },
  {
    slug: "tienda-streetwear",
    nombre: "Tienda de streetwear",
    rubro: "Reventa de sneakers y streetwear originales",
    categorias: ["Tienda", "Panel admin", "Automatización"],
    resumen:
      "Una reventa de sneakers donde cada par es único: precio por talle y condición, y hasta ahora cada venta se cerraba preguntando por Instagram y esperando el alias.",
    detalle: [
      "Portada de lanzamiento con el par destacado, cinta de anuncios en movimiento y los new drops al frente.",
      "Catálogo con filtros por marca, modelo, talle y precio, y la foto del par junto al pasar el mouse por cada tarjeta.",
      "Ficha de cada par con galería de ocho fotos, talles con su precio y su condición (deadstock, VNDS o usado), estado de la caja y guía de talles.",
      "Precio de lista con Mercado Pago y el descuento por transferencia siempre a la vista, más cupones y ofertas con el precio anterior tachado.",
      "Checkout en una página: el par se reserva al confirmar, se paga con Mercado Pago o por transferencia, y el comprador sigue su pedido paso a paso sin crear cuenta.",
      "Panel de administración para cargar pares, talles, stock, fotos, promociones y banners, confirmar transferencias y ver ventas y ganancia.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Mercado Pago"],
    url: "https://streetwear-demo.vercel.app",
    imagen: streetwearMiniatura,
    proporcion: "lg:aspect-[16/10]",
    ubicacion: "lg:col-start-7 lg:col-span-6 lg:row-start-2 lg:mt-[28vh]",
    pista: { alto: "h-[40vh]", aspecto: "aspect-[16/10]", carril: "self-center translate-y-[7vh]" },
    sizes: "(max-width: 1024px) 100vw, (max-width: 1440px) 50vw, 700px",
    poster: streetwearPoster,
    // Demo para mostrar el servicio: marca, precios, cupón (DEMO10) y datos de
    // contacto son de ejemplo, y el pie del sitio lo avisa. La demo embebida es
    // la tienda; el panel de administración existe en el proyecto real.
    esDemo: true,
  },
  {
    slug: "inmobiliaria",
    nombre: "Inmobiliaria",
    rubro: "Inmobiliaria de barrio en Villa Devoto",
    categorias: ["Sitio web", "Panel admin"],
    resumen:
      "Una inmobiliaria con cartera repartida por toda la Capital, que hasta ahora dependía de los portales para que la encontraran y de una llamada para contar cada propiedad.",
    detalle: [
      "Buscador en la portada por operación, tipo de propiedad y barrio: el que llega sabiendo lo que busca entra directo al resultado.",
      "Cartera completa con filtros de operación, tipo, zona, precio y ambientes, y el conteo de resultados siempre a la vista.",
      "Ficha de cada propiedad con fotos, ambientes y metros, descripción, servicios del edificio, ubicación en el mapa y propiedades similares al pie.",
      "Consulta por WhatsApp desde la ficha, con la propiedad ya mencionada en el mensaje.",
      "Página de tasación con el paso a paso y un formulario que arma el mensaje de WhatsApp completo: el dueño lo revisa y lo manda.",
      "Panel propio con login para administrar la cartera y ver las métricas del sitio.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    url: "https://dakar-propiedades.vercel.app",
    imagen: inmobiliariaMiniatura,
    proporcion: "lg:aspect-[16/10]",
    ubicacion: "lg:col-start-1 lg:col-span-7 lg:row-start-3 lg:mt-[14vh]",
    pista: { alto: "h-[48vh]", aspecto: "aspect-[16/10]", carril: "self-center -translate-y-[6vh]" },
    sizes: "(max-width: 1024px) 100vw, (max-width: 1440px) 60vw, 820px",
    poster: inmobiliariaPoster,
    // La cartera, la direccion, el telefono y la resena son del negocio real:
    // no son datos de ejemplo. Lo unico de relleno es el numero de WhatsApp.
    esDemo: false,
  },
  {
    slug: "tienda-mates",
    nombre: "Tienda de mates",
    rubro: "Tienda de mates y accesorios",
    categorias: ["Tienda", "Panel admin"],
    resumen:
      "Una tienda que hoy vende por Instagram y catálogo de WhatsApp: sin cobro automático, sin stock real y con cada consulta de precio respondida a mano.",
    detalle: [
      "Catálogo con variantes: la forma del mate por un lado y el material y color por otro, con stock por combinación.",
      "Ficha de producto con inscripción personalizada antes de agregar al carrito, para el mate de regalo.",
      "Carrito con cupones, y checkout con Mercado Pago Checkout Pro.",
      "Panel de administración: alta y edición de productos, fotos, precios y stock, todo pensado para cargarse desde el celular.",
      "Seguimiento del pedido sin necesidad de crear una cuenta.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Mercado Pago"],
    url: "https://tienda-mates-facufzone17s-projects.vercel.app/",
    imagen: tiendaMatesMiniatura,
    proporcion: "lg:aspect-[16/10]",
    ubicacion: "lg:col-start-8 lg:col-span-5 lg:row-start-3 lg:mt-[30vh]",
    pista: { alto: "h-[42vh]", aspecto: "aspect-[16/10]", carril: "self-center translate-y-[6vh]" },
    sizes: "(max-width: 1024px) 100vw, (max-width: 1440px) 42vw, 600px",
    poster: tiendaMatesPoster,
    // Demo para pitchear el servicio: productos, precios y fotos son de
    // ejemplo (README.md y PRODUCT.md del repo). No hay cliente cerrado
    // todavía, asi que se marca — nunca un negocio de ejemplo sin avisar.
    esDemo: true,
  },
];

export function proyectoPorSlug(slug: string): Proyecto | undefined {
  return proyectos.find((p) => p.slug === slug);
}
