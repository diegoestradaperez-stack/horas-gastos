# Horas y Gastos — National Communications

PWA mobile-first para registro personal de horas de trabajo y gastos. Un solo
usuario, sin login ni backend: toda la data vive en tu dispositivo (IndexedDB)
y la app funciona 100% offline.

**Funciones:** timer en vivo con breaks (sobrevive si cierras la app), registro
manual de horas, gastos con categorías, períodos bisemanales, reportes en
PDF y Excel, respaldo/restauración en JSON.

## Correr local

> Node.js está instalado en `~/.local/node`. Si la terminal no encuentra
> `npm`, corre primero:
> `export PATH="$HOME/.local/node/bin:$PATH"`

```bash
npm install
npm run dev
```

**Datos iniciales:** el archivo `datos-iniciales.json` contiene las horas y
gastos registrados manualmente hasta el 7 de julio de 2026. En la app ve a
**Ajustes → Importar respaldo** y selecciónalo para cargarlos.

Abre http://localhost:5173 (en el teléfono, usa la IP de tu computadora:
`npm run dev -- --host`).

## Deploy gratis

El build es 100% estático:

```bash
npm run build   # genera dist/
```

**Vercel:** instala `vercel` o conecta el repo en vercel.com → detecta Vite
automáticamente (build `npm run build`, output `dist`).

**Netlify:** arrastra la carpeta `dist/` a app.netlify.com/drop, o conecta el
repo (build `npm run build`, publish `dist`).

> Importante: la PWA necesita HTTPS para instalarse y funcionar offline.
> Vercel y Netlify lo dan por defecto.

## Instalar como app

**iPhone (Safari):** abre la URL → botón **Compartir** (cuadro con flecha) →
**Añadir a pantalla de inicio** → Añadir. El ícono aparece como una app normal.

**Android (Chrome):** abre la URL → menú ⋮ → **Instalar app** (o acepta el
banner "Añadir a pantalla de inicio").

## ⚠️ Respaldo

La data vive solo en ese dispositivo/navegador. Ve a **Ajustes → Exportar
respaldo** regularmente y guarda el JSON en un lugar seguro. Con **Importar
respaldo** lo restauras en cualquier dispositivo.
