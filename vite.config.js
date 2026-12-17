import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'

// Completa sw.js con la lista de archivos compilados, para que la app funcione sin internet.
function listaSinConexion() {
  return {
    name: 'lista-sin-conexion',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist')
      const archivos = []
      const recorrer = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
        const p = path.join(d, e.name)
        if (e.isDirectory()) recorrer(p)
        else if (!/sw\.js$|\.txt$|\.map$/.test(e.name)) archivos.push('./' + path.relative(dist, p).split(path.sep).join('/'))
      })
      recorrer(dist)
      const h = crypto.createHash('sha1')
      archivos.forEach((a) => h.update(fs.readFileSync(path.join(dist, a))))
      const sw = path.join(dist, 'sw.js')
      let s = fs.readFileSync(sw, 'utf8')
      s = s.replace('const VERSION = "dev";', `const VERSION = "${h.digest('hex').slice(0, 10)}";`)
      s = s.replace('const ARCHIVOS = ["./"];', 'const ARCHIVOS = ["./",\n  ' + archivos.map((a) => JSON.stringify(a)).join(',\n  ') + '];')
      fs.writeFileSync(sw, s)
    },
  }
}

// Publicada en GitHub Pages: rutas relativas para que funcione dentro de /<repositorio>/
export default defineConfig({
  base: './',
  plugins: [react(), listaSinConexion()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
});
