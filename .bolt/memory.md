# Project memory

## Product intent & audience

- AutoFX: editor de video en navegador estilo Filmora, 100% client-side (sin servidores externos).
- Flujo: subir video (MP4/WebM) → aplicar filtros/efectos en vivo sobre HTML5 Canvas → exportar con MediaRecorder descargando el archivo final.
- Público: creadores de contenido que buscan efectos automáticos rápidos sin instalación.

## Brand personality & voice

- Nombre "AutoFX": moderno, tech, creativo.
- Copy en español, tono directo y orientado a acción (ej. "Exportar Video").

## Visual design & UX direction

- Tema oscuro: negro/gris oscuro con acentos neón morado y azul.
- Layout: header con botón "Exportar Video" arriba a la derecha; panel lateral izquierdo con pestañas de "Efectos Automáticos" y "VFX Cine y Acción"; visor central con controles (play/pausa, barra de progreso, tiempo); timeline inferior con pista de video, pista de efectos y pista VFX con marcadores de colores.
- Bienvenida animada antes de subir archivo; botón de subida prominente.
- Responsive: en móvil el panel de efectos tiene altura limitada con scroll interno para mantener visibles reproductor y timeline.
- Efectos automáticos: filtros (Normal, Cine Dramático, Cyberpunk Neón, B/N Intenso, Retro VHS) y animados (destellos/partículas, lluvia Matrix, shake al ritmo, zoom dinámico suave), aplicados en tiempo real sobre canvas.
- VFX Cine y Acción: 5 efectos posicionables que se dibujan sobre el canvas (fogonazo con iluminación facial y casquillos, teletransportación sci-fi, impacto cinemático, explosión de fuego/humo, aura de energía continua).

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind, lucide-react; alias `@/` (ver `.bolt/prompt` para instrucciones globales).
- Render de efectos vía motor propio sobre HTML5 Canvas; exportación con MediaRecorder grabando el canvas (formato MP4 o WebM según soporte del navegador).
- Motor VFX separado para los efectos cinematográficos; las marcas VFX son independientes del efecto activo y persisten en la línea de tiempo.
- Colocación de VFX: clic en el video o barra espaciadora (centro); guarda posición + timestamp y se reproduce automáticamente en cada pasada.
- Interacción con marcadores VFX: clic para seleccionar, tecla Supr para borrar uno; botón "Limpiar marcas VFX" en la timeline borra todos.
- Efectos de disparo, explosión e impacto aplican shake de cámara y zoom que también se graban en la exportación.
- Todo el procesamiento es local en el navegador; no requiere backend. No hay autenticación; no se almacenan datos sensibles.

## Open questions & assumptions

- Asume soporte de MediaRecorder y codecs del navegador del usuario para exportar; formato de salida no garantizado (MP4 no en todos).
- La subida real de archivos no fue probada en vista previa; pendiente validación del usuario con videos propios.
- Aura de energía es el único efecto continuo (no puntual); se asume que su duración acompaña todo el video desde la marca.