# Antes de la función

| Carpeta | Qué hay |
|---|---|
| `index.html` | Portada con buscador |
| `paginas/` | Vista de una lista y creación de listas |
| `listas/` | Un archivo por lista, separado en `peliculas/`, `series/` y `anime/` |
| `imagenes/` | Carátulas, con las mismas carpetas, y el fondo |
| `css/`, `js/` | Estilos y lógica |

## Publicar o eliminar listas
Haz doble clic en `administrar.bat`. Se abre el sitio con los botones **Crear lista**, **Publicar** y **Eliminar**.
Las listas eliminadas quedan en `papelera/`. Cierra la ventana negra al terminar.

## Cambiar una imagen
Guarda `imagenes/<categoria>/<id>.jpg` (o `.webp`). Reemplaza a la ilustración.

## Imágenes de TMDB
Pon tu clave en `tmdb.txt` y ejecuta `python herramientas/imagenes.py` cada vez que añadas listas.

## Duraciones
Ejecuta `python herramientas/duraciones.py` al añadir listas. Los avatares son Fluent Emoji de Microsoft (licencia MIT).

## Cines y plataformas
Salen de TMDB (plataformas: JustWatch). No se actualizan solos: haz doble clic en `actualizar.bat`.

## Idiomas
Los textos están en `js/idiomas.js`. Disponibles: español, inglés y japonés.

## Ajustes
Los pedidos llegan a las respuestas del formulario de Google configurado en `js/config.js`. La palabra secreta se cambia con `python herramientas/palabra.py`.
