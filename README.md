# DayOne — Inglés Americano (A1–A2)

Plataforma web ligera para hispanohablantes que quieren aprender y practicar **inglés estadounidense** de nivel básico a elemental (**CEFR A1 y A2**). Combina **repetición espaciada (SRS)** inspirada en Anki con ejercicios de **recuerdo activo** y puntuación estilo Duolingo, sin frameworks ni dependencias externas.

## Cómo usarla

Tienes dos formas de usar DayOne:

### 1. En línea / como app instalada (PWA)
Ábrela directamente en **[https://kennywaddell.github.io/DayOne-EN/](https://kennywaddell.github.io/DayOne-EN/)** desde el navegador de tu computadora o celular, e instálala como **Progressive Web App (PWA)** para seguir estudiando sin conexión después de la primera carga.

### 2. Descargando el código fuente (`.zip`, 100% local sin internet)
1. Descarga el repositorio en formato `.zip` y descomprímelo.
2. Haz doble clic en `index.html` para abrirlo directo en tu navegador (`file://`), sin instalar Node, Python ni servidores.
3. *(Opcional)* Si quieres probar el Service Worker y la instalación PWA en local, levanta un servidor estático dentro de la carpeta:

```bash
python3 -m http.server 8080
```

Y abre `http://localhost:8080/`.

---

## Guía rápida de estudio

- **Ruta ordenada y Repaso aleatorio:** empieza en **Nivel A1** desde la *Unidad 1* (orden progresivo) o pulsa **🎲 Repaso aleatorio** para mezclar tarjetas pendientes.
- **200 tarjetas de memoria (*flashcards*):**
  - **Nivel A1 (120 tarjetas en 6 unidades):** Saludos y cortesía, Presentación, Verbo To Be y negación, Preguntas y tiempo, Comida/familia/objetos, y Rutina/lugares/clima.
  - **Nivel A2 (80 tarjetas en 5 unidades):** Pasado simple, Planes y futuro, Comparativos/superlativos/cuantificadores, Modales y presente perfecto, y Vida diaria/direcciones/salud.
- **Tres modos de práctica (Active Recall):**
  - **Opciones:** selección múltiple con atajos `1`–`4`.
  - **Bloques:** ordena las palabras de la frase entre fichas reales y palabras distractoras.
  - **Escribir:** escritura libre con tolerancia a signos de puntuación y contracciones (`don't` / `do not`, `I'm` / `I am`, etc.).
  - **Auto:** alterna progresivamente entre *Opciones*, *Bloques* y *Escribir* dentro de la sesión.
- **Repetición Espaciada (SM-2):** cada acierto alarga el tiempo hasta el próximo repaso (1 día → 3 días → intervalo multiplicado). Si fallas, la tarjeta vuelve 2 turnos después.
- **Ayudas, recuperación y Tutor:** pide una **💡 Pista** en cualquier momento, pulsa **↻ Repetir** tras responder, o usa **👁️ Ver respuesta** (con confirmación) si te quedas atascado. Al acumular 3 fallos se abre la explicación completa con ejemplo.
- **Mini-Logros y tarjetas PNG:** desbloquea 10 logros mientras avanzas y descarga tu tarjeta de progreso o logro en formato **PNG** para compartirla.
- **Mazos propios, Anki y respaldo:** añade tarjetas, pega listas (`español = inglés | pista`), **importa/exporta archivos de Anki (`.csv` / `.txt`)** en **Mis Mazos**, y respalda todo tu progreso en `.json`.

## Consejos para aprovecharla mejor

- **Constancia corta:** 10–15 minutos al día funcionan mucho mejor que sesiones largas aisladas.
- **Pasa a escribir pronto:** usa *Opciones* para familiarizarte, pero cambia a *Escribir* en cuanto reconozcas las frases para forzar el recuerdo activo real.
- **Haz respaldo periódico:** si limpias los datos del navegador o cambias de equipo, descarga tu `.json` desde **Respaldo**.

## Limitaciones actuales

Conviene tener claros estos límites de la versión actual:
- **Audio dependiente del navegador:** el botón de audio (`🔊` / tecla `R`) usa la API de síntesis de voz del navegador (`speechSynthesis`, priorizando `en-US`). Si tu sistema operativo no tiene voces en inglés instaladas, el botón se oculta automáticamente hasta que se añada audio pregrabado.
- **Sin cuentas ni nube:** el progreso y los mazos propios viven en el `localStorage` de cada navegador; si cambias de dispositivo necesitas exportar/importar tu `.json`.
- **Enfoque escrito y de estructura:** cubre vocabulario, gramática práctica y frases esenciales A1–A2, pero no evalúa pronunciación por micrófono ni reemplaza la práctica oral real.

## Estructura del proyecto

- `index.html` — Interfaz principal (`Ruta`, `Mis Mazos`, `Guía`, `Logros`, `Respaldo`).
- `styles.css` — Estilos Mobile-First (`320px+`) con tema oscuro y claro.
- `app.js` — Motor SM-2, modos de ejercicio, atajos de teclado, síntesis `en-US`, PWA y respaldo JSON.
- `data/a1.js` — Mazo A1 (`window.DECK_A1`, 120 tarjetas).
- `data/a2.js` — Mazo A2 (`window.DECK_A2`, 80 tarjetas).
- `assets/icons/` — 36 iconos vectoriales reutilizables para tarjetas y logros.
- `assets/scenes/` — 34 ilustraciones SVG modernas (unDraw) reutilizables para unidades, tarjetas y celebraciones.
- `manifest.json`, `sw.js` e `icon.svg` — Configuración PWA offline.
- `LICENSE` — Licencia GNU GPLv3.

## Licencia

Distribuido bajo la licencia **GNU General Public License v3.0 (GPLv3)**. Consulta el archivo [LICENSE](LICENSE) para más detalles.

## Créditos

Proyecto abierto hecho con amor y cariño por **[Kenny Waddell](https://github.com/KennyWaddell/)**.

Iconos vectoriales basados en [Twemoji](https://github.com/jdecked/twemoji) (**CC-BY 4.0**) e ilustraciones de escenas de [unDraw](https://undraw.co/) (código abierto).
