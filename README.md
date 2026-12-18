# Portafolio · Irving del Carmen

Portafolio web con temática de libreta: la portada es la introducción y al abrirla se muestran las secciones.

- `index.html`: contenido de cada página de la libreta (cada `.leaf` es una hoja con cara frontal y trasera).
- `css/styles.css`: estilos, animación de hojas y versión móvil (las páginas se apilan en scroll).
- `js/main.js`: navegación (flechas, teclado, índice, clic en el borde de la página) y sonido de página sintetizado con Web Audio.
- `js/editor.js` + `css/editor.css`: editor tipo CMS (botón "Editar libreta"). Edita textos, cambia fotos, pega y mueve stickers y agrega piezas a los proyectos. Guarda en el navegador; "Copiar página" exporta el HTML completo. En el sitio público (plvrn.space o `*.github.io`) el editor no aparece y no se aplica nada guardado en el navegador; se puede abrir con `?editar` al final de la dirección.
- `js/idioma.js`: botón ES/EN. La traducción al inglés está ahí, indexada por el texto en español; un texto cambiado en el editor se queda en español hasta agregar su traducción. Idioma inicial: `?lang=en|es`, lo elegido antes o el del navegador.
- `js/estilo.js`: panel de estilo del editor (paletas y colores, tipografías, sonido suave/papel/pluma con volumen, cursor lápiz/tinta y la revisión de detalles que pueden verse a "slop", cada uno con su interruptor).
- `assets/cursors`: cursores en SVG.
- `assets/sounds`: sonidos de hoja y de libro del paquete "RPG Audio" de Kenney (CC0, https://kenney.nl).
- `js/titulo-pixel.js`: efecto de título de píxeles adaptado de "humandelta <3" de Vault, por Arlan Marat (https://design.how/vault), licencia MIT. El aviso va en el archivo.
- `assets/stickers`: stickers recortados con borde blanco.
- `assets/fonts/gate-street.woff2`: tipografía manuscrita Gate Street (Studio 14). Revisa su licencia antes de un uso comercial.
- `assets/icons`: logos de [Simple Icons](https://simpleicons.org) (CC0).

Para verlo en local: `python3 -m http.server` y abrir http://localhost:8000.
