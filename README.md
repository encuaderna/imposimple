# ImpoSimple

App gratuita para organizar las páginas de un libro en cuadernillos listos para imprimir, doblar y coser. Funciona sin internet.

**Abrir:** [encuaderna.github.io/imposimple](https://encuaderna.github.io/imposimple/)

Idiomas: español latinoamericano, inglés y portugués de Brasil.

## Qué hace

| Sección | Para qué sirve |
|---|---|
| Sube tu PDF | Cuenta las páginas de tu archivo. El PDF se abre solo en tu navegador: no se sube ni se guarda. |
| Configuración | Tamaño de página, formato de pliego, páginas por cuadernillo, tipo de encuadernación, grosor del papel y creep. |
| Cuadernillos y vista previa | Muestra qué páginas van en el frente y el dorso de cada hoja. |
| Asesor de papel | Sugiere gramajes según la encuadernación y el número de páginas. |
| Exportar | Hoja de especificaciones (PDF), PDF de preimpresión con el esquema de páginas y marcas técnicas, y archivo JSON. |
| Proyectos y perfiles | Guarda tus configuraciones en el dispositivo para reutilizarlas. |

El PDF de preimpresión contiene el esquema de imposición (números de página, marcas de corte, plegado y costura). No coloca dentro el contenido de tu PDF.

## Lectura y accesibilidad

Desde el botón **Ajustes**: modo claro u oscuro, contraste suave o alto, letra legible (Atkinson Hyperlegible) o para dislexia (OpenDyslexic), cinco tamaños de texto, más espacio entre líneas y modo enfoque (un paso a la vez). Sin animaciones ni sonidos. Botones grandes y uso completo con teclado.

Atajos: Alt+D letra para dislexia · Alt+F modo enfoque · Alt+C contraste · Alt+T modo oscuro · Alt++ y Alt+− tamaño del texto.

Las preferencias se comparten con las demás [apps del taller](https://encuaderna.github.io/taller-apps/).

## Usarla sin internet

Abre la app una vez con conexión. Después funciona sin internet. Desde el menú del navegador puedes agregarla a la pantalla de inicio de tu teléfono o computador.

## Tus datos

- Todo se guarda solo en tu dispositivo. No hay cuentas, publicidad, cookies de seguimiento ni estadísticas de uso.
- Tu PDF no sale de tu equipo.
- En **Ajustes → Tus datos** puedes descargar una copia de seguridad, recuperarla o borrar todo.
- Si borras los datos del navegador, se pierde lo guardado.
- Al abrir la app por internet, GitHub registra datos técnicos de la visita (como la dirección IP), como cualquier página web.

## Antes de usar esta app

**No escribas datos personales.** La app no te pide nombre, correo, teléfono, RUT, dirección ni contraseñas. Si alguna página te los pide, no los entregues.

**Descarga solo desde aquí.** La dirección oficial es github.com/encuaderna/imposimple. Si encuentras esta app en otra página, puede ser una copia modificada.

**No instales programas.** La app se abre en el navegador. Si un archivo te pide instalar algo o termina en .exe, no lo abras.

**Uso bajo tu responsabilidad.** La app se comparte tal como está, sin garantía. Revisa siempre la imposición con una prueba impresa antes de una tirada.

**¿Dudas o problemas?** Escribe en la sección Issues de este repositorio. Lo que publiques ahí es visible para todos, así que no incluyas datos personales.

## Licencia

[Creative Commons Atribución 4.0 Internacional (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.es). Puedes compartir y adaptar esta app, también con fines comerciales, siempre que cites la fuente: ImpoSimple, de encuaderna (github.com/encuaderna/imposimple).

Las letras Atkinson Hyperlegible y OpenDyslexic se distribuyen con la licencia SIL Open Font License (archivos en `public/fonts`).

## Para desarrollar

```
npm install
npm run dev      # versión de prueba
npm run build    # compila en dist/
```

Cada cambio en la rama `main` se publica solo en GitHub Pages (`.github/workflows/pages.yml`).

Más apps: [encuaderna.github.io/taller-apps](https://encuaderna.github.io/taller-apps/)
