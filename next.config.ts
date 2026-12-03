import type { NextConfig } from "next";

const TURNOS = "https://turnos.trevoo.com.ar";

const nextConfig: NextConfig = {
  images: {
    // Sin el optimizador de imágenes de Vercel: el cupo del plan gratuito se agotó
    // y devolvía 402 (las fotos no cargaban). Las imágenes se sirven tal cual.
    unoptimized: true,
  },
  async redirects() {
    return [
      // La portada de venta de turnos se mudó al producto (turnos.trevoo.com.ar). Permanente
      // para que los links ya publicados (anuncios, historias, el aviso de la home) lleguen igual.
      // Agenda es el producto mismo, así que su página de plan también va ahí. Las páginas de
      // Vidriera y Piloto siguen en /turnos/vidriera y /turnos/piloto hasta que se definan los planes.
      { source: "/turnos", destination: TURNOS, permanent: true },
      { source: "/turnos/agenda", destination: TURNOS, permanent: true },
      // La ficha lleva el rubro, no el nombre del cliente: links viejos a la de Duo.
      {
        source: "/proyectos/duo-administracion",
        destination: "/proyectos/administracion-consorcios",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
