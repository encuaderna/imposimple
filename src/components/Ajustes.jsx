/* Ajustes de lectura y vista, idioma, datos y privacidad.
   Mismas opciones y textos que el kit común de las apps del taller. */
import React, { useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Download, Upload, Lock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { t, IDIOMAS, NOMBRE_IDIOMA } from "@/lib/i18n";
import { usePrefs, bajarCopia, validarCopia, restaurarCopia, borrarDatos } from "@/lib/prefs";

export const btn = "inline-flex items-center justify-center gap-2 min-h-[48px] min-w-[48px] px-4 py-2 rounded-xl border-2 border-input bg-card text-foreground text-base hover:border-primary cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed";
export const btnChico = "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-1 rounded-xl border-2 border-input bg-card text-foreground text-sm hover:border-primary cursor-pointer";
export const btnPrimario = btn + " !bg-primary !border-primary !text-primary-foreground font-bold";
const activo = " !bg-primary-claro !border-primary font-bold";

function Opciones({ nombre, valores, actual, alElegir, etiqueta }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={etiqueta}>
      {valores.map(([v, txt]) => {
        const on = String(actual) === String(v);
        return (
          <button key={String(v)} type="button" role="radio" aria-checked={on} className={btnChico + (on ? activo : "")} onClick={() => alElegir(nombre, v)}>
            {txt}
          </button>
        );
      })}
    </div>
  );
}

function Grupo({ titulo, children }) {
  return (
    <fieldset className="border border-border rounded-xl px-4 py-3 mb-4">
      <legend className="font-bold px-1">{titulo}</legend>
      {children}
    </fieldset>
  );
}
const Etiqueta = ({ children }) => <p className="font-bold mt-3 mb-1.5">{children}</p>;

/* Diálogo de confirmación simple */
export function Confirmar({ abierto, mensaje, si, peligro, alResponder }) {
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && alResponder(false)}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>⚠ {t("Confirmar")}</DialogTitle><DialogDescription className="text-base text-foreground">{mensaje}</DialogDescription></DialogHeader>
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button className={btn} onClick={() => alResponder(false)}>{t("Cancelar")}</button>
          <button className={peligro ? btn + " !bg-destructive !border-destructive !text-destructive-foreground font-bold" : btnPrimario} onClick={() => alResponder(true)}>{si || t("Aceptar")}</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const TEXTOS_PRIVACIDAD = () => [
  [t("Todo se guarda en este dispositivo."), t("No hay cuentas, contraseñas ni servidores que reciban tus proyectos.")],
  [t("Tu PDF no sale de tu equipo."), t("La app solo lo abre en el navegador para contar sus páginas. No lo sube a ninguna parte ni lo guarda.")],
  [t("Nadie más lo ve,"), t("ni siquiera quien hizo la app. Tampoco hay publicidad, cookies de seguimiento ni estadísticas de uso.")],
  [t("No escribas datos personales."), t("La app no te pide nombre, correo, teléfono, RUT, dirección ni contraseñas. Si alguna página te los pide, no los entregues.")],
  [t("Si borras los datos del navegador o cambias de equipo, se pierde lo guardado."), t("Descarga una copia de seguridad de vez en cuando.")],
  [t("Una copia de seguridad contiene todo:"), t("si la compartes, compartes tus proyectos.")],
  [t("En un equipo compartido,"), t("quien use el mismo navegador puede ver tus datos. Puedes borrarlos al terminar.")],
  [t("Al abrir la app por internet,"), t("el sitio que la aloja (GitHub) registra datos técnicos de la visita, como la dirección IP, como cualquier página web. Después de la primera visita, la app funciona sin conexión.")],
];

export function Privacidad({ abierto, alCerrar }) {
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && alCerrar()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{t("Privacidad")}</DialogTitle><DialogDescription className="sr-only">{t("Cómo se cuidan tus datos")}</DialogDescription></DialogHeader>
        <ul className="list-disc pl-5 space-y-2">
          {TEXTOS_PRIVACIDAD().map(([b, r], i) => <li key={i}><b>{b}</b> {r}</li>)}
        </ul>
        <p className="text-sm text-muted-foreground mt-3">
          {t("Licencia")}: <a className="underline" href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons {t("Atribución")} 4.0 (CC BY 4.0)</a>. {t("Puedes compartir y adaptar esta app, también con fines comerciales, siempre que cites la fuente: ImpoSimple, de encuaderna (github.com/encuaderna/imposimple).")}
        </p>
        <div className="flex justify-end pt-2"><button className={btnPrimario} onClick={alCerrar}>{t("Cerrar")}</button></div>
      </DialogContent>
    </Dialog>
  );
}

export default function Ajustes({ abierto, alCerrar, alVerPrivacidad }) {
  const { prefs, cambiar, lang } = usePrefs();
  const archivo = useRef(null);
  const [pregunta, setPregunta] = useState(null); // { mensaje, si, peligro, accion }

  const subir = async (f) => {
    if (!f) return;
    let obj = null;
    try { obj = JSON.parse(await f.text()); } catch {}
    if (!validarCopia(obj)) { toast.error(t("Ese archivo no es una copia de esta app.")); return; }
    setPregunta({ mensaje: t("Esto reemplaza lo que tienes ahora por lo que trae el archivo. ¿Seguir?"), accion: () => { restaurarCopia(obj); location.reload(); } });
  };

  return (
    <>
      <Dialog open={abierto} onOpenChange={(o) => !o && alCerrar()}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-xl">{t("Ajustes")}</DialogTitle><DialogDescription className="sr-only">{t("Lectura y vista")}</DialogDescription></DialogHeader>

          <Grupo titulo={t("Lectura y vista")}>
            <Etiqueta>{t("Modo de color")}</Etiqueta>
            <Opciones nombre="tema" actual={prefs.tema} alElegir={cambiar} etiqueta={t("Modo de color")} valores={[["auto", t("Como el sistema")], ["claro", t("Claro")], ["oscuro", t("Oscuro")]]} />
            <Etiqueta>{t("Contraste")}</Etiqueta>
            <Opciones nombre="contraste" actual={prefs.contraste} alElegir={cambiar} etiqueta={t("Contraste")} valores={[["suave", t("Suave (menos brillo)")], ["normal", t("Normal")], ["alto", t("Alto")]]} />
            <Etiqueta>{t("Letra")}</Etiqueta>
            <Opciones nombre="fuente" actual={prefs.fuente} alElegir={cambiar} etiqueta={t("Letra")} valores={[["atk", t("Legible (Atkinson)")], ["dis", t("Para dislexia (OpenDyslexic)")], ["sis", t("Del sistema")]]} />
            <Etiqueta>{t("Tamaño del texto")}</Etiqueta>
            <Opciones nombre="escala" actual={prefs.escala} alElegir={cambiar} etiqueta={t("Tamaño del texto")} valores={[[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"], [1.5, "A+++"]]} />
            <Etiqueta>{t("Espacio entre líneas")}</Etiqueta>
            <Opciones nombre="interlinea" actual={prefs.interlinea} alElegir={cambiar} etiqueta={t("Espacio entre líneas")} valores={[["normal", t("Normal")], ["amplia", t("Amplio")]]} />
            <label className="flex gap-3 items-start mt-4 cursor-pointer min-h-[44px]">
              <input type="checkbox" className="w-6 h-6 mt-0.5 accent-[hsl(var(--primary))]" checked={!!prefs.enfoque} onChange={(e) => cambiar("enfoque", e.target.checked)} />
              <span><b>{t("Modo enfoque")}</b><span className="block text-sm text-muted-foreground">{t("Muestra un paso a la vez y oculta lo accesorio.")}</span></span>
            </label>
          </Grupo>

          <Grupo titulo={t("Idioma")}>
            <Opciones nombre="lang" actual={lang} alElegir={cambiar} etiqueta={t("Idioma")} valores={IDIOMAS.map((l) => [l, NOMBRE_IDIOMA[l]])} />
          </Grupo>

          <Grupo titulo={t("Tus datos")}>
            <p className="text-sm text-muted-foreground">{t("Un archivo .json con tus proyectos, perfiles, papeles y configuración.")}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <button className={btn} onClick={() => { bajarCopia(); toast.success(t("Copia descargada.")); }}><Download className="w-5 h-5" />{t("Descargar copia")}</button>
              <button className={btn} onClick={() => archivo.current?.click()}><Upload className="w-5 h-5" />{t("Recuperar desde archivo")}</button>
              <input ref={archivo} type="file" accept=".json,application/json" className="hidden" onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button className={btn} onClick={() => { alCerrar(); alVerPrivacidad(); }}><Lock className="w-5 h-5" />{t("Cómo se cuidan tus datos")}</button>
              <button className={btn + " !border-destructive !text-destructive"} onClick={() => setPregunta({ mensaje: t("Se borrarán tus proyectos, perfiles, papeles y preferencias de esta app en este dispositivo. No se puede deshacer. ¿Seguir?"), si: t("Borrar todos mis datos"), peligro: true, accion: () => { borrarDatos(); location.reload(); } })}>
                <Trash2 className="w-5 h-5" />{t("Borrar todos mis datos")}
              </button>
            </div>
          </Grupo>

          <p className="text-sm text-muted-foreground"><b>{t("Atajos de teclado")}:</b> {t("Alt+D letra para dislexia · Alt+F modo enfoque · Alt+C contraste · Alt+T modo oscuro · Alt++ y Alt+− tamaño del texto")}</p>
          <p className="text-sm text-muted-foreground">{t("Para usarla sin internet: abre el menú del navegador y elige «Agregar a pantalla de inicio» o «Instalar».")}</p>
        </DialogContent>
      </Dialog>
      <Confirmar abierto={!!pregunta} mensaje={pregunta?.mensaje} si={pregunta?.si} peligro={pregunta?.peligro}
        alResponder={(ok) => { const a = pregunta?.accion; setPregunta(null); if (ok && a) a(); }} />
    </>
  );
}
