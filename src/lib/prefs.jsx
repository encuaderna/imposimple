/* Preferencias de lectura y vista, compartidas con las demás apps del taller
   (misma clave "taller-apps:prefs" que el kit común). También: datos de la app,
   copia de seguridad y borrado. Todo queda en este dispositivo. */
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { setLang, IDIOMAS, LANG_HTML } from "./i18n";

export const APP_ID = "imposimple";
const CLAVE_PREFS = "taller-apps:prefs";
const CLAVE_BIENVENIDA = APP_ID + ":bienvenida";
/* Claves donde la app guarda tus proyectos, perfiles, papeles y configuración */
export const CLAVES_DATOS = ["imposition_projects", "imposition_profiles", "imposicion_paper_presets", "imposicion_config", "imposicion_marks"];

const BASE = { tema: "auto", contraste: "normal", fuente: "atk", escala: 1, interlinea: "normal", enfoque: false, lang: null };
export const ESCALAS = [0.9, 1, 1.15, 1.3, 1.5];

function detectarIdioma() {
  const n = (navigator.language || "es").toLowerCase();
  if (n.startsWith("pt")) return "pt";
  if (n.startsWith("en")) return "en";
  return "es";
}
function leer() {
  try { return { ...BASE, ...JSON.parse(localStorage.getItem(CLAVE_PREFS) || "{}") }; } catch { return { ...BASE }; }
}
const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

export function aplicar(p) {
  const h = document.documentElement;
  const oscuro = p.tema === "oscuro" || (p.tema === "auto" && mq && mq.matches);
  h.classList.toggle("dark", !!oscuro);
  h.dataset.tema = oscuro ? "oscuro" : "claro";
  h.dataset.contraste = p.contraste;
  h.dataset.fuente = p.fuente === "dis" ? "dislexia" : p.fuente === "sis" ? "sistema" : "atk";
  h.dataset.interlinea = p.interlinea;
  h.dataset.enfoque = p.enfoque ? "si" : "no";
  h.style.setProperty("--escala", p.escala);
  const lang = p.lang && IDIOMAS.includes(p.lang) ? p.lang : detectarIdioma();
  setLang(lang);
  h.lang = LANG_HTML[lang];
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = oscuro ? "#252321" : "#FBF9F5";
  return lang;
}

const Ctx = createContext(null);

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(leer);
  const [lang, setLangState] = useState(() => aplicar(leer()));
  const [bienvenida, setBienvenida] = useState(() => localStorage.getItem(CLAVE_BIENVENIDA) === "1");

  const cambiar = useCallback((k, v) => {
    setPrefs((p) => {
      const n = { ...p, [k]: v };
      try { localStorage.setItem(CLAVE_PREFS, JSON.stringify(n)); } catch {}
      setLangState(aplicar(n));
      return n;
    });
  }, []);

  useEffect(() => {
    if (!mq || !mq.addEventListener) return;
    const f = () => setPrefs((p) => { if (p.tema === "auto") setLangState(aplicar(p)); return { ...p }; });
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  /* Atajos de teclado, los mismos de todas las apps del taller */
  useEffect(() => {
    const h = (e) => {
      if (!e.altKey) return;
      const c = e.code, k = e.key.toLowerCase();
      const oscuro = document.documentElement.classList.contains("dark");
      const i = ESCALAS.indexOf(prefs.escala);
      if (c === "KeyD") cambiar("fuente", prefs.fuente === "dis" ? "atk" : "dis");
      else if (c === "KeyF") cambiar("enfoque", !prefs.enfoque);
      else if (c === "KeyC") cambiar("contraste", prefs.contraste === "alto" ? "normal" : "alto");
      else if (c === "KeyT") cambiar("tema", oscuro ? "claro" : "oscuro");
      else if (k === "+" || k === "=" || c === "NumpadAdd") cambiar("escala", ESCALAS[Math.min(ESCALAS.length - 1, (i < 0 ? 1 : i) + 1)]);
      else if (k === "-" || c === "NumpadSubtract" || c === "Minus") cambiar("escala", ESCALAS[Math.max(0, (i < 0 ? 1 : i) - 1)]);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [prefs, cambiar]);

  const terminarBienvenida = () => { localStorage.setItem(CLAVE_BIENVENIDA, "1"); setBienvenida(true); };
  const verBienvenida = () => { localStorage.removeItem(CLAVE_BIENVENIDA); setBienvenida(false); };

  return (
    <Ctx.Provider value={{ prefs, cambiar, lang, bienvenida, terminarBienvenida, verBienvenida }}>
      {/* key: al cambiar el idioma se vuelve a dibujar todo con los textos nuevos */}
      <React.Fragment key={lang}>{children}</React.Fragment>
    </Ctx.Provider>
  );
}
export const usePrefs = () => useContext(Ctx);

/* ---------- Copia de seguridad y borrado ---------- */
export function datosActuales() {
  const datos = {};
  for (const k of CLAVES_DATOS) { const v = localStorage.getItem(k); if (v != null) { try { datos[k] = JSON.parse(v); } catch { datos[k] = v; } } }
  return datos;
}
export function descargar(nombre, contenido, tipo) {
  const b = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo || "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nombre;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
export function bajarCopia() {
  const fecha = new Date().toISOString().slice(0, 10);
  descargar(APP_ID + "-copia-" + fecha + ".json", JSON.stringify({ app: APP_ID, version: 1, fecha: new Date().toISOString(), datos: datosActuales() }, null, 1));
}
/* Devuelve true si el archivo es una copia válida de esta app */
export function validarCopia(obj) { return !!obj && obj.app === APP_ID && typeof obj.datos === "object"; }
export function restaurarCopia(obj) {
  borrarDatos();
  for (const [k, v] of Object.entries(obj.datos)) if (CLAVES_DATOS.includes(k)) localStorage.setItem(k, JSON.stringify(v));
}
export function borrarDatos() {
  for (const k of CLAVES_DATOS) localStorage.removeItem(k);
  localStorage.removeItem("imposicion_prefs"); // preferencias de la versión anterior
  localStorage.removeItem(CLAVE_BIENVENIDA);
}
