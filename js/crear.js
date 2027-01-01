// Página del dueño: pregunta para la IA y creación de listas
let nueva;
if (!esAdmin()) location.replace('../index.html');
window.onhashchange = () => location.reload();
cargarCatalogo().then(() => {
  $('cualEditar').innerHTML += [...publicadas].sort((a, b) => a.titulo.localeCompare(b.titulo))
    .map(l => `<option value="${l.id}">${escapar(l.titulo)}</option>`).join('');
  abrirEditor();
});

$('copiarPregunta').onclick = () => {
  const t = $('titulo').value.trim().replace(/"/g, "'");
  if (!t) { $('aviso').textContent = 'Escribe primero el título.'; return $('titulo').focus(); }
  copiar(`Quiero ver "${t}". Busca en internet toda su franquicia: entregas anteriores y posteriores, precuelas, spin-offs, series y versiones nuevas. Indica cuáles hace falta ver antes para entenderlo y cuáles no. No inventes títulos. Aunque "${t}" se entienda sola, el JSON debe listar TODAS las películas y series de la franquicia, también las posteriores y las versiones nuevas; las que no hace falta ver van con "nivel": "extra". Antes de responder, revisa que no falte ninguna. Responde solo con un JSON así:
{"titulo":"${t}","categoria":"peliculas | series | anime","tema":"cine | aventura | heroes | espacio | terror | vaqueros","etiquetas":["infantil, adolescentes o adultos según el público","3 palabras clave"],"items":[{"titulo":"","anio":2000,"tipo":"Película o Serie","nivel":"obligatorio | recomendado | opcional | extra","rama":"principal | precuela | spinoff | secuela | conectada | adaptacion","porque":"una frase corta sin spoilers","estado":"proxima | emision | sigue | terminada"}]}
Usa el título oficial en Latinoamérica, tal como aparece en TMDB, y el año real de estreno, para encontrar su imagen. Pon cada temporada como un item aparte, con el título "Nombre, temporada N". Ordena los items en el orden en que conviene verlos. Incluye también "${t}" como item. En "nivel": "obligatorio", "recomendado" u "opcional" son para lo que ayuda a entenderlo, y "extra" para el resto de la franquicia, que no hace falta ver antes. Si no hay ninguna franquicia, incluye solo "${t}".`,
    'Pregunta copiada. Pégala en tu IA.', 'aviso');
};

$('crearLista').onclick = () => {
  const r = $('respuesta').value;
  nueva = null;
  try { nueva = limpiar(JSON.parse(r.slice(r.indexOf('{'), r.lastIndexOf('}') + 1))); } catch (e) {}
  if (!nueva) { $('aviso').textContent = 'No pude leer la respuesta. Copia todo, desde { hasta }.'; return; }
  estado.propias = [...estado.propias.filter(l => l.id !== nueva.id), nueva];
  guardar();
  $('aviso').textContent = '';
  $('resultado').hidden = false;
  $('creada').textContent = `Lista creada: ${nueva.titulo}`;
  // El enlace lleva la lista dentro: así se ve la nueva aunque haya una publicada con el mismo nombre
  $('ver').href = '../paginas/lista.html#l=' + codificar(nueva);
  pintarConexion();
};
function pintarConexion() {
  const hay = Boolean(llave());
  $('sinLlave').hidden = hay;
  $('conLlave').hidden = !hay;
  if (!nueva) return;
  $('publicar').hidden = !hay;
  $('publicar').disabled = false;
  $('instrucciones').textContent = hay ? 'Pulsa "Publicar" para que la vean todos.' : 'Para publicarla, conecta este aparato más abajo.';
}
$('conectar').onclick = async () => {
  const valor = $('llave').value.trim();
  if (!valor) return $('llave').focus();
  localStorage.setItem(LLAVE, valor);
  $('avisoLlave').textContent = 'Comprobando...';
  try {
    // Crear un dato suelto confirma que la llave puede escribir; no cambia el sitio
    await github('git/blobs', { content:'prueba' });
    $('llave').value = '';
    $('avisoLlave').textContent = '';
    pintarConexion();
  } catch (e) {
    localStorage.removeItem(LLAVE);
    $('avisoLlave').textContent = e.message;
  }
};
// Olvida la llave y la palabra: para volver a entrar hacen falta las dos
$('salir').onclick = () => { localStorage.removeItem(LLAVE); estado.admin = ''; guardar(); location.replace('../index.html'); };
pintarConexion();
$('enlace').onclick = () => copiarEnlace(nueva, 'aviso');
$('descargar').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([`registrar(${JSON.stringify(nueva, null, 2)});\n`], { type:'text/javascript' }));
  a.download = nueva.id + '.js';
  a.click();
};

$('publicar').onclick = async () => {
  $('publicar').disabled = true;
  $('instrucciones').textContent = 'Publicando...';
  try {
    await publicarLista(nueva);
    $('publicar').hidden = true;
    $('instrucciones').textContent = 'Publicada. En unos minutos la ven todos. Las imágenes, miniaturas, géneros y duraciones se agregan solos.';
  } catch (e) {
    $('publicar').disabled = false;
    $('instrucciones').textContent = 'No se pudo publicar: ' + e.message;
  }
};

// ---- Editar una lista publicada: crear.html#editar=id ----
let editando;
const opciones = (pares, elegido) => pares.map(([v, n]) => `<option value="${v}" ${v === elegido ? 'selected' : ''}>${n}</option>`).join('');
const filaEditor = (i, n) => `<li data-n="${n}">
  <input type="text" data-c="titulo" value="${escapar(i.titulo)}" placeholder="Título" aria-label="Título">
  <input type="number" data-c="anio" value="${i.anio || ''}" placeholder="Año" aria-label="Año">
  <select data-c="tipo" aria-label="Tipo">${opciones([['Película', 'Película'], ['Serie', 'Serie']], i.tipo)}</select>
  <select data-c="nivel" aria-label="Importancia">${opciones(Object.entries(NIVELES), i.nivel)}</select>
  <select data-c="rama" aria-label="Relación">${opciones(Object.entries(RAMAS), i.rama)}</select>
  <button data-quitar>Quitar</button></li>`;
const pintarEditor = () => $('filas').innerHTML = editando.items.map(filaEditor).join('');

async function abrirEditor() {
  const id = (location.hash.match(/^#editar=([a-z0-9-]+)$/) || [])[1];
  const conocida = publicadas.find(l => l.id === id);
  if (!conocida || !llave()) return;
  $('creacion').hidden = true;
  $('edicion').hidden = false;
  $('encabezado').textContent = 'Editar lista';
  try {
    const texto = await leerDeGitHub(`listas/${conocida.categoria}/${id}.js`);
    editando = limpiar(JSON.parse(texto.slice(texto.indexOf('(') + 1, texto.lastIndexOf(')'))));
  } catch (e) { $('avisoEdicion').textContent = 'No se pudo abrir: ' + e.message; return; }
  $('nombreLista').value = editando.titulo;
  pintarEditor();
}
$('filas').oninput = e => {
  const campo = e.target.dataset.c;
  if (campo) editando.items[e.target.closest('li').dataset.n][campo] = e.target.value;
};
$('filas').onclick = e => {
  if (e.target.dataset.quitar === undefined) return;
  editando.items.splice(e.target.closest('li').dataset.n, 1);
  pintarEditor();
};
$('anadir').onclick = () => {
  if (!editando) return;
  editando.items.push({ titulo:'', anio:'', tipo:'Película', nivel:'recomendado', porque:'', estado:'', rama:'principal' });
  pintarEditor();
  $('filas').lastElementChild.querySelector('input').focus();
};
$('guardarCambios').onclick = async () => {
  if (!editando) return;
  const lista = limpiar({ ...editando, titulo:$('nombreLista').value.trim() || editando.titulo });
  if (!lista.items.length) { $('avisoEdicion').textContent = 'La lista necesita al menos un título.'; return; }
  $('guardarCambios').disabled = true;
  $('avisoEdicion').textContent = 'Guardando...';
  try {
    await publicarLista(lista);
    $('avisoEdicion').textContent = 'Guardado. En unos minutos lo ven todos.';
  } catch (e) { $('avisoEdicion').textContent = 'No se pudo guardar: ' + e.message; }
  $('guardarCambios').disabled = false;
};
$('cualEditar').onchange = e => { if (e.target.value) location.hash = 'editar=' + e.target.value; };

// ---- Cambiar la palabra secreta ----
$('cambiarPalabra').onclick = async () => {
  const palabra = $('palabraNueva').value.trim();
  if (!/^[\p{L}\p{N}_-]{8,}$/u.test(palabra)) { $('avisoPalabra').textContent = 'Usa 8 letras o números o más, sin espacios ni símbolos.'; return; }
  $('cambiarPalabra').disabled = true;
  $('avisoPalabra').textContent = 'Guardando...';
  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(palabra));
    const huella = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    const config = await leerDeGitHub('js/config.js');
    await guardarEnGitHub('Cambiar palabra secreta', () => [['js/config.js', config.replace(/HUELLA_SECRETA = '[0-9a-f]*'/, `HUELLA_SECRETA = '${huella}'`)]]);
    estado.admin = huella;
    guardar();
    const enlace = new URL('../#' + palabra, location.href).href;
    $('avisoPalabra').textContent = `Cambiada. Guarda este enlace (en unos 10 minutos funciona): ${enlace}`;
  } catch (e) { $('avisoPalabra').textContent = 'No se pudo cambiar: ' + e.message; }
  $('cambiarPalabra').disabled = false;
};
