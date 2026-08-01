# Senior Interview Prep — 160 Q&A

Material de práctica técnica para entrevistas **senior**, en inglés, en tres formatos
generados desde una única fuente de verdad:

- **Video largo** para escuchar de fondo (`out/00-ALL-senior-interview-prep.mp4`), con
  capítulos para saltar a cualquier pregunta.
- **Un video por tema** (`out/01-javascript.mp4` … `out/08-fundamentals.mp4`).
- **PDF de 330 páginas** para leer (`out/senior-interview-prep.pdf`).

## Temas

| # | Tema | Preguntas |
|---|------|-----------|
| 1 | JavaScript | 20 |
| 2 | TypeScript | 20 |
| 3 | SQL | 20 |
| 4 | NoSQL | 20 |
| 5 | Databases | 20 |
| 6 | React | 20 |
| 7 | NestJS | 20 |
| 8 | Fundamentals & Systems | 20 |

El tema 8 cubre los huecos del quiz técnico de [Silver.dev](https://docs.silver.dev/interview-ready/technical-fundamentals/quizzes):
Big O y complejidad de estructuras, traversal de árboles y grafos, programación funcional
vs imperativa, Web Vitals, performance cliente/servidor, XSS, CSRF, CORS, CSP, DDoS,
load balancers, CDN, REST vs GraphQL, HTTP caching y rate limiting.

## Fuente de verdad

Todo sale de `content/<topic>-a.json` y `content/<topic>-b.json`. Cada pregunta tiene:

```jsonc
{
  "n": 1,
  "id": "javascript-01",
  "tag": "Event loop",              // etiqueta corta (encabezado + capítulo)
  "question": "…",                   // el enunciado, como lo haría un entrevistador
  "headline": "…",                   // la respuesta en una línea
  "points": [                        // 4-6 puntos
    {"point": "texto en pantalla", "say": "narración expandida"}
  ],
  "code": {"lang": "ts", "content": "…", "say": "…"},   // opcional
  "tradeoff": {"point": "…", "say": "…"}                // el trade-off senior
}
```

`point` es lo que se ve en la slide y en el PDF; `say` es lo que se narra. Editar el JSON
y volver a correr el pipeline regenera audio, video y PDF de forma coherente.

## Regenerar

```bash
# 1. audio (edge-tts vía el venv de MoneyPrinterTurbo) — idempotente
/home/agus/Escritorio/MoneyPrinterTurbo/.venv/bin/python scripts/tts.py [--only react]

# 2. slides (Remotion renderStill: ~1.600 PNG en ~2 min)
cd video && node render-stills.mjs [--only react] [--force]

# 3. armar los videos + el mega-video con capítulos
python3 scripts/assemble.py [--only react]

# 4. PDF
python3 scripts/make-pdf.py
```

Cambiar solo el texto de una pregunta: editar el JSON, correr `tts.py` con `--force`
para esa pregunta (o borrar su carpeta en `audio/`), `render-stills.mjs --force` y
`assemble.py`.

## Cómo está hecho

- **TTS**: `edge-tts` (voz `en-US-AndrewMultilingualNeural`). Se sintetiza **un clip por
  beat de narración**, no uno por pregunta: así la duración exacta de cada beat es
  conocida y los bullets se revelan justo cuando la voz los menciona, sin estimar.
- **Video**: Remotion diseña las slides, pero se renderizan como **stills** (uno por beat)
  y ffmpeg sostiene cada imagen el tiempo exacto de su narración. Renderizar 4,5 h de
  video como frames serían ~390.000 frames; así son ~1.600 imágenes en dos minutos, y
  cualquier slide se puede regenerar sola.
- **Capítulos**: se incrustan como metadata del MP4 (una entrada por pregunta) y también
  se exportan en `out/chapters.txt` en formato YouTube.

## Estructura

```
content/     JSON de las 160 preguntas + topics.json
audio/       clips por beat + full.m4a y timeline por pregunta
video/       proyecto Remotion (slides) + render-stills.mjs
scripts/     tts.py · assemble.py · make-pdf.py
out/         videos, PDF, chapters.txt
```
