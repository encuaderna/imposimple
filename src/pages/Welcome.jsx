import React, { useState } from "react";
import { BookOpen, Lock, Settings } from "lucide-react";
import RecentProjectsSection from "@/components/imposition/RecentProjectsSection";
import Ajustes, { Privacidad, btn, btnChico, btnPrimario } from "@/components/Ajustes";
import { t, IDIOMAS, NOMBRE_IDIOMA } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";

export default function Welcome({ onStart, onResume }) {
  const { lang, cambiar } = usePrefs();
  const [ajustes, setAjustes] = useState(false);
  const [priv, setPriv] = useState(false);
  const items = [
    t("Modo claro u oscuro, y contraste suave o alto."),
    t("Letra para dislexia, texto más grande y más espacio entre líneas."),
    t("Modo enfoque, para ver un paso a la vez."),
    t("Sin animaciones ni sonidos. Los cambios importantes siempre piden confirmación."),
  ];

  return (
    <main id="contenido" className="max-w-3xl mx-auto my-6 px-4">
      <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-primary"><BookOpen className="w-12 h-12" aria-hidden="true" /></span>
          <h1 className="text-3xl font-bold m-0">ImpoSimple</h1>
        </div>
        <p><b>{t("Te damos la bienvenida.")}</b> {t("Convierte la lista de páginas de tu libro en cuadernillos listos para imprimir, doblar y coser.")}</p>
        <p className="text-muted-foreground italic">{t("Dedicado a mi ahijada querida.")}</p>

        <p className="mt-3">{t("Puedes ajustar la app a tu manera, cuando quieras, desde el botón de ajustes:")}</p>
        <ul className="list-disc pl-6 space-y-1">{items.map((x) => <li key={x}>{x}</li>)}</ul>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-l-[5px] border-accent bg-secondary rounded-lg px-4 py-3">
          <Lock className="w-5 h-5 text-accent" aria-hidden="true" />
          <span>{t("Lo que guardes queda solo en este dispositivo. Tu PDF no se sube a ninguna parte.")}</span>
          <button className={btnChico} onClick={() => setPriv(true)}>{t("Cómo se cuidan tus datos")}</button>
        </div>

        <p className="font-bold mt-4 mb-1.5">{t("Idioma")}</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Idioma")}>
          {IDIOMAS.map((l) => (
            <button key={l} role="radio" aria-checked={lang === l} className={btnChico + (lang === l ? " !bg-primary-claro !border-primary font-bold" : "")} onClick={() => cambiar("lang", l)}>
              {NOMBRE_IDIOMA[l]}
            </button>
          ))}
        </div>

        <RecentProjectsSection onResume={onResume} />

        <div className="flex flex-wrap gap-2 mt-5">
          <button className={btnPrimario} onClick={onStart} autoFocus>{t("Empezar")}</button>
          <button className={btn} onClick={() => setAjustes(true)}><Settings className="w-5 h-5" />{t("Ajustes")}</button>
        </div>

        <p className="text-sm text-muted-foreground mt-5">
          {t("Otras apps del taller")}: <a className="underline text-foreground" href="https://encuaderna.github.io/taller-apps/">encuaderna.github.io/taller-apps</a>
        </p>
        <p className="text-sm text-muted-foreground">
          {t("Hecho con cariño para el taller. Licencia")} <a className="underline text-foreground" href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
        </p>
      </div>
      <Ajustes abierto={ajustes} alCerrar={() => setAjustes(false)} alVerPrivacidad={() => setPriv(true)} />
      <Privacidad abierto={priv} alCerrar={() => setPriv(false)} />
    </main>
  );
}
