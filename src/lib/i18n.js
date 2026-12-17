/* Idiomas: español latinoamericano (base), inglés y portugués de Brasil.
   Los textos se escriben en español dentro de t("…"); la traducción está en i18n-dict.js.
   Uso: t("Hoja {n}", { n: 3 }). */
import { DICT } from "./i18n-dict";

export const IDIOMAS = ["es", "en", "pt"];
export const NOMBRE_IDIOMA = { es: "Español (Latinoamérica)", en: "English", pt: "Português (Brasil)" };
export const LANG_HTML = { es: "es-419", en: "en", pt: "pt-BR" };
export const LOCALE = { es: "es-CL", en: "en-US", pt: "pt-BR" };

let actual = "es";
export const getLang = () => actual;
export const setLang = (l) => { actual = IDIOMAS.includes(l) ? l : "es"; };

const faltantes = new Set();

export function t(es, vars) {
  if (es == null) return "";
  let s = es;
  if (actual !== "es") {
    const fila = DICT[es];
    if (fila) s = fila[actual === "en" ? 0 : 1] ?? es;
    else if (import.meta.env.DEV && !faltantes.has(es)) { faltantes.add(es); console.warn("[i18n] falta:", es); }
  }
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return s;
}

/* Fecha corta en el idioma actual */
export const fecha = (d, opts) => new Date(d).toLocaleDateString(LOCALE[actual], opts);
