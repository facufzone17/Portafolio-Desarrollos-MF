"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Isotipo } from "@/components/ui/Isotipo";
import { Logotipo } from "@/components/ui/Logotipo";
import { LETRAS, LOGOTIPO } from "@/lib/marca";
import { lenisActual } from "@/lib/useLenis";

/**
 * Pantalla de carga de Trevoo.
 *
 * Sobre negro sube TREVOO letra por letra, cada una desde abajo de su propia
 * mascara; REVOO se pliega dentro de la T mientras la T viaja al centro y
 * empieza a girar; apenas gira, la T se deshace en un anillo que se va
 * cerrando con cada vuelta; cerrado, el anillo se abre en el isotipo con un
 * destello azul; el giro frena y, sin quedarse quieta, la pieza vuela en curva
 * hasta calzar encima del logo del header mientras el negro se disuelve.
 *
 * Version del 03/12/2026: ~2,5s en vez de 3,6s. Lo que la hace mas fluida no
 * es acelerar todo sino SOLAPAR las fases: ninguna espera a que la anterior
 * termine (las letras se pliegan mientras la T arranca, el viaje sale con el
 * rebote todavia vivo, el fondo se va con la pieza en el aire).
 *
 * Cinco decisiones que explican como esta armado:
 *
 * 1. La transformacion NO es un morph de paths. Son dos dibujos apilados y
 *    centrados en el mismo punto, girando juntos: la T se va con blur y el
 *    isotipo entra perdiendolo. Es la "opcion B" del pedido, y a seis vueltas
 *    por segundo es indistinguible de interpolar geometria — sin sumar GSAP ni
 *    Flubber al bundle por tres segundos de animacion.
 *
 * 2. El aterrizaje no esta calculado a mano: se MIDE. Al empezar el viaje se
 *    leen las cajas reales del isotipo que vuela y del isotipo del header, y
 *    de ahi salen el desplazamiento y la escala. Por eso calza en pixeles en
 *    cualquier pantalla, y sigue calzando si mañana cambia el tamaño del logo.
 *
 * 3. Las seis letras usan el mismo path que el logotipo del header, recortado
 *    por viewBox (ver components/ui/Logotipo.tsx). No hay seis archivos sueltos
 *    que puedan quedar desalineados entre si.
 *
 * 4. El tiempo lo lleva el reloj, no el contador de cuadros: un lerp por frame
 *    ata la duracion al refresco de la pantalla, y la misma animacion duraria
 *    la mitad en un monitor de 144Hz.
 *
 * 5. La maquina de escribir es la unica parte que NO pasa por el rAF: son seis
 *    transiciones CSS con su propio retardo. El navegador ya sabe repartirlas,
 *    y asi el reloj de JavaScript solo se ocupa de lo que de verdad necesita un
 *    valor por cuadro.
 */

const CLASE_VISTO = "preloader-visto";
const CLASE_BLOQUEO = "preloader-bloqueado";
const CLASE_CORRIENDO = "preloader-corriendo";
/** Marca "hay JavaScript vivo": la pone el <script> inline apenas parsea. */
const CLASE_JS = "js";
/** La clase con la que Lenis bloquea el scroll (ver globals.css). */
const CLASE_LENIS_STOP = "lenis-stopped";

declare global {
  interface Window {
    /** La pone el failsafe inline: "ya limpie el preloader a mano". */
    __trevooFailsafe?: 1;
  }
}

/* --- La linea de tiempo, en milisegundos --- */
/** Retardo entre letra y letra al escribir. */
const RETARDO_LETRA = 70;
/** Empieza a plegarse REVOO y la T arranca hacia el centro y a girar. */
const GIRO_INICIO = 640;
/** La T llega al centro de la pantalla. */
const CENTRO = 1120;
/** Arranca el cruce T -> isotipo, con el giro cerca de su pico. */
const MORPH = 1060;
/** El giro se detiene. */
const GIRO_FIN = 1700;
/** Arranca el viaje a la esquina (con el rebote todavia en curso). */
const VIAJE_INICIO = 1760;
/** La pieza termino de viajar a la esquina. */
const VIAJE = 2330;
/** El fondo empieza a disolverse, con la pieza todavia en el aire. */
const FONDO_INICIO = 1980;
/** Fin: la pieza ya se cruzo con el logo real del header. */
const TOTAL = 2520;

/**
 * Red de seguridad, en milisegundos.
 *
 * El overlay negro lo saca el JS: `terminar()` desmonta el nodo. Si el bundle
 * no llega a hidratar —browser viejo, un chunk que no baja, un error de
 * runtime— sin esto la pagina queda tapada de negro y sin scroll para siempre.
 * Eso es lo que se veia en mobile.
 *
 * A los FAILSAFE ms un <script> inline (que corre en el parseo, sin depender
 * de React) limpia todo a mano: saca el overlay, el bloqueo de scroll y revela
 * el contenido. El efecto de abajo tambien se rinde si arranca pasado este
 * plazo: a esa altura el momento de la entrada ya paso.
 *
 * Con una carga sana nunca se alcanza —la entrada termina a los TOTAL (2,5s)—
 * y deja aire para hidratar en un telefono lento sin cortar la animacion.
 */
const FAILSAFE = 5000;

/**
 * Vueltas entre que arranca el giro y que frena.
 *
 * Con 3 en 1,06s el pico queda en ~5,3 vueltas por segundo: la forma no se lee
 * durante el cruce (lo que hace creible la transformacion) y el giro no llega
 * a ser un borron.
 */
const VUELTAS = 3;

const recortar = (v: number) => Math.min(1, Math.max(0, v));

/** Tramo normalizado entre dos instantes de la linea de tiempo. */
const tramo = (t: number, desde: number, hasta: number) =>
  recortar((t - desde) / (hasta - desde));

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const easeIn = (t: number) => t * t * t;

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * smootherstep: velocidad 0 en los dos extremos y maxima en el medio.
 *
 * Es exactamente el giro que se pidio —acelera al arrancar, frena al final— en
 * una sola curva, sin partirlo en dos tramos que despues no empalman.
 */
const suavisimo = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** La derivada de `suavisimo`, normalizada a 1 en su pico (t = 0,5). */
const velocidadGiro = (t: number) => (30 * t * t * (1 - t) * (1 - t)) / 1.875;

/**
 * Rebote de asentamiento. Sobrepasa apenas y vuelve: es el "encastre".
 *
 * Va sobre el 12% que la pieza crecio durante el cruce, asi que el sobrepaso
 * efectivo ronda el 1% del tamaño. Sutil, que es lo que se pidio.
 */
const elastico = (t: number) =>
  t >= 1
    ? 1
    : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;

/** Centro de la letra i dentro del viewBox del logotipo, en fraccion de ancho. */
const centroLetra = (i: number) =>
  (LETRAS[i][0] + LETRAS[i][1] + 1) / 2 / LOGOTIPO.w;

function noSuscribir() {
  return () => {};
}

/**
 * La decision se toma una sola vez por carga y despues queda congelada.
 *
 * useSyncExternalStore exige que getSnapshot devuelva siempre lo mismo mientras
 * no avise la suscripcion. `performance.now()` crece cuadro a cuadro, asi que
 * sin este cache el snapshot pasaria de true a false en pleno render y
 * desmontaria la pantalla antes de que llegue a verse.
 *
 * La entrada se ve en CADA carga de pagina (pedido de Facundo, 05/09/2026): ya
 * no hay marca de "ya la vio" en sessionStorage. Recargar = volver a verla.
 */
let decision: boolean | null = null;

function leerDebeMostrar(): boolean {
  if (decision !== null) return decision;
  decision =
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    // Si el bundle tardo tanto en hidratar que el failsafe inline ya corrio (o
    // que el momento de la entrada ya paso), no montar el overlay: entrar
    // directo al sitio, que a esta altura ya se esta viendo.
    !window.__trevooFailsafe &&
    performance.now() < FAILSAFE;
  return decision;
}

/** Caja de una letra dentro del lienzo, en porcentaje del ancho. */
function caja(i: number) {
  return {
    left: `${(LETRAS[i][0] / LOGOTIPO.w) * 100}%`,
    width: `${((LETRAS[i][1] - LETRAS[i][0] + 1) / LOGOTIPO.w) * 100}%`,
  };
}

export function Preloader() {
  const debeMostrar = useSyncExternalStore(
    noSuscribir,
    leerDebeMostrar,
    () => true,
  );
  const [terminada, setTerminada] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);
  const lienzoRef = useRef<HTMLDivElement>(null);
  const isoRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const raiz = raizRef.current;
    const lienzo = lienzoRef.current;
    const iso = isoRef.current;
    // Si `debeMostrar` dio false (ya vista, movimiento reducido, o el failsafe
    // inline ya limpio todo) el overlay no se renderiza y no hay nada que hacer.
    if (!raiz || !lienzo || !iso) return;

    const html = document.documentElement;
    html.classList.add(CLASE_BLOQUEO, CLASE_CORRIENDO);
    window.scrollTo(0, 0);
    lenisActual()?.stop();

    // Dispara las seis transiciones de la maquina de escribir en el cuadro
    // siguiente: en el mismo, el navegador todavia no pinto el estado inicial y
    // la transicion no arranca (las letras aparecerian todas de golpe).
    const arranque = requestAnimationFrame(() => {
      raiz.dataset.escrito = "";
    });

    const inicio = performance.now();
    let raf = 0;
    let terminado = false;

    // Si el rAF se cuelga (pestaña que estuvo en segundo plano y despierta mal,
    // un throttle agresivo del navegador), un timer igual cierra la entrada.
    const parada = window.setTimeout(() => terminar(), TOTAL + 2000);
    /** Se completa al empezar el viaje, midiendo las dos cajas reales. */
    let destino: { dx: number; dy: number; escala: number } | null = null;
    let logoRevelado = false;

    /**
     * El viaje arranca con el rebote todavia vivo, asi que la caja medida trae
     * la escala de ese cuadro: se divide por ella para que `escala` sea contra
     * el tamaño base. El centro no cambia con la escala (el origen es el
     * centro), y el giro ya termino en vueltas enteras: la caja es la real.
     */
    function medirDestino(escalaActual: number) {
      const marca = document.querySelector("[data-logo-isotipo]");
      const desde = iso!.getBoundingClientRect();
      if (!marca || !desde.height) return null;
      const hasta = marca.getBoundingClientRect();
      if (!hasta.height) return null;
      return {
        dx: hasta.left + hasta.width / 2 - (desde.left + desde.width / 2),
        dy: hasta.top + hasta.height / 2 - (desde.top + desde.height / 2),
        escala: hasta.height / (desde.height / escalaActual),
      };
    }

    /**
     * Todo el estado del cuadro viaja en custom properties heredadas: una sola
     * escritura al nodo raiz mueve la palabra, las cinco letras de REVOO, la
     * pieza que gira y el overlay.
     */
    function aplicar(t: number) {
      const estilo = raiz!.style;
      const ancho = lienzo!.getBoundingClientRect().width;
      const poner = (clave: string, valor: number, unidad = "") =>
        estilo.setProperty(`--pre-${clave}`, valor.toFixed(4) + unidad);

      if (t >= GIRO_INICIO && !("girando" in raiz!.dataset)) {
        raiz!.dataset.girando = "";
      }

      // La T viaja al centro de la pantalla mientras arranca el giro.
      const aCentro =
        (0.5 - centroLetra(0)) * ancho * easeInOut(tramo(t, GIRO_INICIO, CENTRO));

      // REVOO se pliega dentro de la T, la mas cercana primero: cada letra
      // corre hacia donde esta la T en ese cuadro, se achica y se desenfoca.
      for (let i = 1; i <= 5; i++) {
        const desde = GIRO_INICIO - 40 + (i - 1) * 45;
        const p = tramo(t, desde, desde + 380);
        const x = easeIn(p) * 0.35 + easeInOut(p) * 0.65;
        poner(
          `l${i}-x`,
          ((centroLetra(0) - centroLetra(i)) * ancho + aCentro) * x,
          "px",
        );
        poner(`l${i}-op`, 1 - easeOut(tramo(t, desde + 60, desde + 380)));
        poner(`l${i}-s`, 1 - 0.45 * easeIn(p));
        poner(`l${i}-blur`, 8 * easeIn(p), "px");
      }

      // El giro, de arranque a frenada en una sola curva. Durante el viaje se
      // inclina un poco y vuelve: la pieza se ladea al tomar la curva.
      const giroP = tramo(t, GIRO_INICIO, GIRO_FIN);
      const viajeP = tramo(t, VIAJE_INICIO, VIAJE);
      poner(
        "giro",
        VUELTAS * 360 * suavisimo(giroP) - 10 * Math.sin(Math.PI * viajeP),
        "deg",
      );
      // Desenfoque de movimiento: sigue a la velocidad del giro.
      poner("pieza-blur", 1.4 * velocidadGiro(giroP), "px");

      // Primer cruce: apenas arranca el giro, la T se deshace en un anillo.
      // Mientras gira no se lee una T: se ve un circulo que se va armando,
      // el arco creciendo con cada vuelta hasta cerrarse.
      const seVa = tramo(t, GIRO_INICIO + 90, GIRO_INICIO + 300);
      poner("t-op", 1 - seVa);
      poner("t-blur", 10 * seVa, "px");
      poner("t-s", 1 - 0.35 * easeIn(seVa));
      const anilloEntra = easeOut(tramo(t, GIRO_INICIO + 110, GIRO_INICIO + 320));
      const anilloSale = tramo(t, MORPH + 280, MORPH + 520);
      poner("anillo-op", anilloEntra * (1 - easeIn(anilloSale)));
      poner("anillo-blur", 10 * easeIn(anilloSale), "px");
      poner("anillo-s", 0.7 + 0.3 * anilloEntra + 0.25 * easeOut(anilloSale));
      // El arco: de un trazo corto a la vuelta completa, cerrando justo antes
      // del segundo cruce.
      poner(
        "arco",
        1 - (0.06 + 0.94 * easeInOut(tramo(t, GIRO_INICIO + 120, MORPH + 320))),
      );

      // Segundo cruce: el anillo cerrado se abre en el isotipo.
      const entra = easeOut(tramo(t, MORPH + 280, MORPH + 600));
      poner("iso-op", entra);
      poner("iso-blur", 14 * (1 - entra), "px");

      // El destello azul: sube con el cruce y se apaga cuando frena.
      const destello =
        easeOut(tramo(t, MORPH - 80, MORPH + 300)) *
        (1 - easeInOut(tramo(t, MORPH + 380, VIAJE_INICIO + 120)));
      poner("halo", destello);
      poner("halo-s", 0.7 + 0.5 * tramo(t, MORPH - 80, VIAJE_INICIO + 120));

      // Crece durante el cruce y se asienta con un rebote corto.
      const crece = 1 + 0.12 * easeOut(tramo(t, MORPH, GIRO_FIN));
      let escala = crece + (1 - crece) * elastico(tramo(t, GIRO_FIN, GIRO_FIN + 420));

      // El viaje a la esquina, en curva: X y Y con curvas distintas hacen que
      // la pieza salga hacia el costado y suba al final, en vez de cortar en
      // diagonal recta. Las dos cajas se miden una sola vez, en el primer
      // cuadro del tramo (el aporte del viaje ahi todavia es cero).
      let viajeX = 0;
      let viajeY = 0;
      if (t >= VIAJE_INICIO) {
        destino ??= medirDestino(escala);
        if (destino) {
          const px = easeInOut(viajeP);
          const py = Math.pow(easeInOut(viajeP), 1.6);
          viajeX = destino.dx * px;
          viajeY = destino.dy * py;
          escala *= 1 + (destino.escala - 1) * easeInOut(viajeP);
        }
      }

      poner("pieza-x", aCentro + viajeX, "px");
      poner("pieza-y", viajeY, "px");
      poner("escala", escala);

      // El fondo se disuelve con la pieza todavia en el aire: el sitio aparece
      // detras del viaje, no despues.
      poner("fondo", 1 - easeInOut(tramo(t, FONDO_INICIO, VIAJE)));

      // Aterrizaje: el logo real del header aparece justo cuando la pieza
      // termina de calzar encima, y la pieza se cruza con el en un fundido.
      if (t >= VIAJE - 60 && !logoRevelado) {
        logoRevelado = true;
        html.classList.remove(CLASE_CORRIENDO);
      }
      poner("pieza-op", 1 - tramo(t, VIAJE + 20, TOTAL));
    }

    function terminar() {
      if (terminado) return;
      terminado = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(parada);
      html.classList.remove(CLASE_BLOQUEO, CLASE_CORRIENDO);
      // `preloader-visto` solo oculta el overlay por CSS mientras React
      // desmonta el nodo; no persiste nada entre cargas.
      html.classList.add(CLASE_VISTO);
      // `decision` es de modulo y sobrevive a la navegacion cliente. Recien
      // aca es seguro pasarlo a false: la entrada ya termino, asi que ningun
      // snapshot en curso se va a dar vuelta en pleno render (que es lo que
      // este cache evita). Sin esto, cada vuelta al home por <Link> —tocar el
      // logo del header desde una ficha de proyecto— remonta el Preloader,
      // `leerDebeMostrar()` devuelve el true viejo y el efecto vuelve a correr:
      // bloquea el scroll, esconde el logo y pausa la entrada del hero durante
      // los 3,6s de la linea de tiempo. Eso es el "se queda congelado al
      // volver al inicio".
      //
      // OJO: esto NO es la vieja marca de sessionStorage, que se saco a
      // proposito (la entrada se ve en cada carga). `decision` vive en el
      // modulo y muere con la carga de pagina: solo apaga la entrada dentro de
      // la misma navegacion cliente.
      decision = false;
      const lenis = lenisActual();
      lenis?.start();
      // Volver arriba solo si la entrada corrio de verdad. Si ya salto el
      // failsafe inline, el visitante pudo haber scrolleado: no tironearlo.
      if (!window.__trevooFailsafe) {
        window.scrollTo(0, 0);
        lenis?.scrollTo(0, { immediate: true });
      }
      setTerminada(true);
    }

    function cuadro(ahora: number) {
      try {
        // El failsafe inline gano la carrera (bundle lento): soltar y entrar.
        if (window.__trevooFailsafe) {
          terminar();
          return;
        }
        const t = ahora - inicio;
        aplicar(Math.min(t, TOTAL));
        if (t >= TOTAL) {
          terminar();
          return;
        }
        raf = requestAnimationFrame(cuadro);
      } catch {
        // Un cuadro que tira no puede dejar el overlay puesto: cerrar y entrar.
        terminar();
      }
    }

    /** Salida de emergencia: Escape o un click cortan y entran al sitio. */
    const alSaltar = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      terminar();
    };

    window.addEventListener("keydown", alSaltar);
    raiz.addEventListener("click", alSaltar);

    aplicar(0);
    raf = requestAnimationFrame(cuadro);

    return () => {
      cancelAnimationFrame(arranque);
      cancelAnimationFrame(raf);
      window.clearTimeout(parada);
      window.removeEventListener("keydown", alSaltar);
      raiz.removeEventListener("click", alSaltar);
      html.classList.remove(CLASE_BLOQUEO, CLASE_CORRIENDO);
      lenisActual()?.start();
    };
  }, [debeMostrar]);

  return (
    <>
      {/*
        Corre en el parseo, antes de que se pinte la entrada y sin depender del
        bundle. Hace dos cosas:

        1. Marca `html.js`. El CSS usa `html:not(.js)` para no renderizar
           siquiera el overlay cuando no hay JavaScript: sin esto la pagina
           seria una pantalla negra para un browser con JS apagado.
        2. Failsafe: si a los FAILSAFE ms el overlay sigue en el DOM, el bundle
           no hidrato (chunk que no baja, error de runtime, browser viejo).
           Saca el bloqueo de scroll a mano y revela el contenido que espera al
           IntersectionObserver. Esto es lo que evita el "todo negro" de mobile.
      */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            `(function(){var h=document.documentElement;` +
            `h.classList.add(${JSON.stringify(CLASE_JS)});` +
            `setTimeout(function(){` +
            `if(!document.querySelector("[data-preloader]"))return;` +
            `window.__trevooFailsafe=1;` +
            `h.classList.remove(${JSON.stringify(CLASE_BLOQUEO)},${JSON.stringify(
              CLASE_CORRIENDO,
            )},${JSON.stringify(CLASE_LENIS_STOP)});` +
            `h.classList.add(${JSON.stringify(CLASE_VISTO)});` +
            `var r=document.querySelectorAll("[data-revelar]"),i=0;` +
            `for(;i<r.length;i++)r[i].setAttribute("data-visible","")` +
            `},${FAILSAFE})})();`,
        }}
      />
      {debeMostrar && !terminada && (
        <div
          ref={raizRef}
          data-preloader
          aria-hidden="true"
          className="fixed inset-0 z-[100] grid place-items-center bg-bg text-text"
        >
          <div ref={lienzoRef} data-pre-lienzo>
            {/*
              REVOO: cada letra sube desde abajo de su mascara y despues se
              pliega dentro de la T. El plegado va en la caja (--pre-lN-*) y
              la subida en el svg de adentro: son dos transform que no se pisan.
            */}
            <div data-pre-revoo>
              {[1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  data-pre-letra
                  data-pre-pliega
                  style={
                    {
                      ...caja(i),
                      "--pre-retardo": `${i * RETARDO_LETRA}ms`,
                      "--pre-x": `var(--pre-l${i}-x)`,
                      "--pre-op": `var(--pre-l${i}-op)`,
                      "--pre-s": `var(--pre-l${i}-s)`,
                      "--pre-blur": `var(--pre-l${i}-blur)`,
                    } as unknown as React.CSSProperties
                  }
                >
                  <Logotipo desde={i} hasta={i} className="h-full w-auto" />
                </span>
              ))}
            </div>

            {/*
              La T y el isotipo, apilados y centrados en el mismo punto: esta es
              la caja que gira, se asienta y despues vuela a la esquina.
            */}
            <div data-pre-pieza style={caja(0)}>
              {/* El destello azul detras del cruce. */}
              <span data-pre-halo />

              <span
                data-pre-letra
                style={
                  {
                    left: 0,
                    width: "100%",
                    "--pre-retardo": "0ms",
                  } as unknown as React.CSSProperties
                }
              >
                <Logotipo desde={0} hasta={0} data-pre-t className="h-full w-auto" />
              </span>

              {/* El anillo que se arma mientras gira, entre la T y el isotipo. */}
              <svg data-pre-anillo viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>

              <Isotipo ref={isoRef} data-pre-iso />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
