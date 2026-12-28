import React, { useState } from "react";
import { BookOpen, Download, RotateCcw, Sun, Moon, FileText, Printer, Loader2, Settings, Info } from "lucide-react";
import Ajustes, { Privacidad, btnChico } from "@/components/Ajustes";
import { t } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";

export default function AppHeader({
  onReset, onExport, onExportSpecSheet, onExportPrepress, exportingPrepress, hasImposition, onShowWelcome,
}) {
  const { cambiar } = usePrefs();
  const [ajustes, setAjustes] = useState(false);
  const [priv, setPriv] = useState(false);
  const oscuro = document.documentElement.classList.contains("dark");
  const icono = "w-5 h-5";

  return (
    <>
    <header className="border-b-2 border-border bg-card sticky top-0 z-30">
      <a className="saltar" href="#contenido">{t("Saltar al contenido")}</a>
      <div className="max-w-screen-2xl mx-auto px-3 md:px-6 py-2 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 mr-auto min-w-0">
          <BookOpen className="w-8 h-8 text-primary shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-tight">ImpoSimple</h1>
            <p className="text-sm text-muted-foreground leading-tight hidden sm:block">{t("Cuadernillos para imprimir y encuadernar")}</p>
          </div>
        </div>

        <button className={btnChico + " !px-2.5"} onClick={() => cambiar("tema", oscuro ? "claro" : "oscuro")} aria-label={t("Modo de color")} title={t("Modo de color") + " (Alt+T)"}>
          {oscuro ? <Sun className={icono} /> : <Moon className={icono} />}
        </button>
        <button className={btnChico} onClick={() => setAjustes(true)} aria-label={t("Ajustes")}>
          <Settings className={icono} aria-hidden="true" /><span className="hidden sm:inline">{t("Ajustes")}</span>
        </button>
      </div>
    </header>

      <div className="max-w-screen-2xl mx-auto px-3 md:px-6 pt-3 flex flex-wrap items-center gap-2 ocultar-en-enfoque">
        <button className={btnChico} onClick={onShowWelcome}><Info className={icono} aria-hidden="true" />{t("Inicio")}</button>
        <button className={btnChico} onClick={onReset}><RotateCcw className={icono} aria-hidden="true" />{t("Reiniciar")}</button>
        {hasImposition && (
          <>
            <button className={btnChico} onClick={onExportSpecSheet}><FileText className={icono} aria-hidden="true" />{t("Hoja de especificaciones")}</button>
            <button className={btnChico + " !bg-primary !border-primary !text-primary-foreground font-bold"} onClick={onExportPrepress} disabled={exportingPrepress}>
              {exportingPrepress ? <Loader2 className={icono} aria-hidden="true" /> : <Printer className={icono} aria-hidden="true" />}
              {exportingPrepress ? t("Generando…") : t("PDF de preimpresión")}
            </button>
            <button className={btnChico} onClick={onExport}><Download className={icono} aria-hidden="true" />JSON</button>
          </>
        )}
      </div>
      <Ajustes abierto={ajustes} alCerrar={() => setAjustes(false)} alVerPrivacidad={() => setPriv(true)} />
      <Privacidad abierto={priv} alCerrar={() => setPriv(false)} />
    </>
  );
}
