# DayOne — Inglés Americano (A1–A2) & Dev

Plataforma web ligera para hispanohablantes que quieren aprender y practicar **inglés estadounidense** de nivel básico a elemental (**CEFR A1 y A2**) junto con **inglés técnico para programación** (*HTML, CSS, JavaScript, Git, Python y SQL*). Combina **repetición espaciada (SRS)** inspirada en Anki con ejercicios de **recuerdo activo**, audio `en-US` integrado y puntuación estilo Duolingo, sin frameworks ni dependencias externas.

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

- **Ruta ordenada, Repaso aleatorio y Desafío Global:** empieza en **Nivel A1** desde la *Unidad 1* (orden progresivo), pulsa **🎲 Repaso aleatorio** en el nivel activo o acepta **🔥 Desafío Global (320)** para mezclar todas las tarjetas oficiales (A1 + A2 + Dev).
- **320 tarjetas de memoria (*flashcards*):**
  - **Nivel A1 (120 tarjetas en 6 unidades):** Saludos y cortesía, Presentación, Verbo To Be y negación, Preguntas y tiempo, Comida/familia/objetos, y Rutina/lugares/clima.
  - **Nivel A2 (80 tarjetas en 5 unidades):** Pasado simple, Planes y futuro, Comparativos/superlativos/cuantificadores, Modales y presente perfecto, y Vida diaria/direcciones/salud.
  - **Dev · Código (120 tarjetas en 6 unidades):** Inglés técnico para HTML, CSS, JavaScript, Consola/Errores/Git, Python y Entornos, y SQL/Bases de Datos/Auth.
- **Cinco modos de práctica (Active Recall + Oído):**
  - **Opciones:** selección múltiple con atajos `1`–`4`.
  - **Bloques:** ordena las palabras de la frase entre fichas reales y palabras distractoras.
  - **Escribir:** escritura libre con tolerancia a signos de puntuación y contracciones (`don't` / `do not`, `I'm` / `I am`, etc.).
  - **Dictado:** escucha el audio en inglés sin ver el texto y escríbelo para entrenar comprensión auditiva.
  - **Emparejar:** relaciona 4 frases en español con sus 4 equivalentes en inglés en dos columnas.
  - **Auto:** alterna progresivamente entre los 5 modos dentro de la sesión, con control **Auto 🔊** para reproducir la pronunciación automáticamente.
- **Repetición Espaciada (SM-2 mejorado):** cada acierto alarga el repaso (1 día → 3 días → multiplicador dinámico hasta un tope de **31 días**), premiando la escritura directa sin pistas y suavizando los olvidos en tarjetas maduras. Si fallas, la tarjeta vuelve 2 turnos después.
- **Ayudas, recuperación y Tutor:** pide una **💡 Pista** en cualquier momento, pulsa **↻ Repetir** tras responder, o usa **👁️ Ver respuesta** (con confirmación) si te quedas atascado. Al acumular 3 fallos se abre la explicación completa con ejemplo.
- **Mini-Logros y tarjetas PNG personalizadas:** desbloquea **12 logros** (incluido el megalogro *Leyenda DayOne*), escribe tu nombre o apodo si quieres firmarla y descarga tu tarjeta en **PNG** tras practicar al menos **15 tarjetas**.
- **Mazos propios, Anki y respaldo:** añade tarjetas, pega listas (`español = inglés | pista`), **importa/exporta archivos de Anki (`.csv` / `.txt`)** en **Mis Mazos**, y respalda todo tu progreso en `.json`.

## Consejos para aprovecharla mejor

- **Constancia corta:** 10–15 minutos al día funcionan mucho mejor que sesiones largas aisladas.
- **Pasa a escribir pronto:** usa *Opciones* para familiarizarte, pero cambia a *Escribir* en cuanto reconozcas las frases para forzar el recuerdo activo real.
- **Haz respaldo periódico:** si limpias los datos del navegador o cambias de equipo, descarga tu `.json` desde **Respaldo**.

## Limitaciones actuales

Conviene tener claros estos límites de la versión actual:
- **Audio universal en los 3 mazos oficiales:** todas las 320 tarjetas oficiales incluyen audio real pregrabado en inglés estadounidense (`en-US`, sprite Opus en `assets/audio/voices.ogg`) que funciona sin internet y sin depender de voces del sistema. Solo las tarjetas creadas manualmente en *Mis Mazos* recurren a `speechSynthesis` del navegador.
- **Sin cuentas ni nube:** el progreso y los mazos propios viven en el `localStorage` de cada navegador; si cambias de dispositivo necesitas exportar/importar tu `.json`.
- **Enfoque escrito, auditivo y de estructura:** cubre vocabulario, gramática práctica, comprensión auditiva (`Dictado` + `Auto 🔊`), frases esenciales A1–A2 e inglés técnico de programación, pero no evalúa pronunciación por micrófono ni reemplaza la práctica oral real.

## Estructura del proyecto

- `index.html` — Interfaz principal (`Ruta`, `Mis Mazos`, `Guía`, `Logros`, `Respaldo`).
- `styles.css` — Estilos Mobile-First (`320px+`) con tema oscuro y claro.
- `app.js` — Motor SM-2 (tope 31 días), 5 modos de ejercicio, atajos de teclado, reproductor automático de audio sprite + respaldo `speechSynthesis`, PWA y exportación JSON/Anki.
- `data/a1.js` — Mazo A1 (`window.DECK_A1`, 120 tarjetas).
- `data/a2.js` — Mazo A2 (`window.DECK_A2`, 80 tarjetas).
- `data/dev.js` — Mazo Dev · Código (`window.DECK_DEV`, 120 tarjetas).
- `data/audio_map.js` — Índice de marcas de tiempo (`window.AUDIO_MAP`) para las 320 locuciones.
- `assets/audio/voices.ogg` — Audio sprite Opus unificado con la voz `en-US` para las 320 tarjetas.
- `assets/icons/` — 36 iconos vectoriales reutilizables para tarjetas y logros.
- `assets/scenes/` — 40 ilustraciones SVG modernas (unDraw) reutilizables para unidades, tarjetas y celebraciones.
- `scripts/build_audio.py` — Script auxiliar en Python (`edge-tts` + `ffmpeg`) para regenerar el audio sprite si añades nuevas tarjetas.
- `manifest.json`, `sw.js`, `icon.svg` y `_headers` — Configuración PWA offline y cabeceras de seguridad para Netlify.
- `LICENSE` — Licencia GNU GPLv3.

## Licencia

Distribuido bajo la licencia **GNU General Public License v3.0 (GPLv3)**. Consulta el archivo [LICENSE](LICENSE) para más detalles.

## Créditos

Proyecto abierto hecho con amor y cariño por **[Kenny Waddell](https://github.com/KennyWaddell/)**.

Iconos vectoriales basados en [Twemoji](https://github.com/jdecked/twemoji) (**CC-BY 4.0**) e ilustraciones de escenas de [unDraw](https://undraw.co/) (código abierto).
