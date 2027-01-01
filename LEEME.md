# Antes de la función

| Carpeta | Qué hay |
|---|---|
| `index.html` | Portada con buscador |
| `paginas/` | Vista de una lista y creación de listas |
| `listas/` | Un archivo por lista, separado en `peliculas/`, `series/` y `anime/` |
| `imagenes/` | Carátulas, con las mismas carpetas, y el fondo |
| `css/`, `js/` | Estilos y lógica |

## Publicar o eliminar listas
En el sitio publicado, entra una vez en `index.html#tu-palabra`, abre **Crear lista** y conecta el aparato con tu llave de GitHub.
Desde ahí, **Publicar** y **Eliminar** cambian el sitio para todos en unos minutos. Una lista eliminada se recupera desde el historial de GitHub.

## Traer los cambios a tu PC
Doble clic en `actualizar-pc.bat` (o `git pull`): el sitio puede tener cambios hechos desde otro aparato.

## Cambiar una imagen
Guarda `imagenes/<categoria>/<id>.jpg` (o `.webp`). Reemplaza a la ilustración.

## Datos de TMDB
`.github/workflows/datos.yml` busca imagen, duración y capítulos de cada lista nueva, y cada lunes actualiza cines, plataformas y calificaciones (plataformas: JustWatch). Los géneros de anime salen de AniList. Usa el secreto `TMDB_KEY` del repositorio. Los avatares son Fluent Emoji de Microsoft (licencia MIT).

## Idiomas
Los textos están en `js/idiomas.js`. Disponibles: español, inglés y japonés.

## Ajustes
Los pedidos llegan a las respuestas del formulario de Google configurado en `js/config.js`. La palabra secreta se cambia con `python herramientas/palabra.py`.
