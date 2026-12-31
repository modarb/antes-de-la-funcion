// Página del dueño: pregunta para la IA y creación de listas
let nueva;
if (!esAdmin()) location.replace('../index.html');
cargarCatalogo();

$('copiarPregunta').onclick = () => {
  const t = $('titulo').value.trim().replace(/"/g, "'");
  if (!t) { $('aviso').textContent = 'Escribe primero el título.'; return $('titulo').focus(); }
  copiar(`Quiero ver "${t}". Busca en internet qué películas o series debo ver antes para entenderlo (precuelas, entregas anteriores, spin-offs). No inventes títulos. Responde solo con un JSON así:
{"titulo":"${t}","categoria":"peliculas | series | anime","tema":"cine | aventura | heroes | espacio | terror | vaqueros","etiquetas":["infantil, adolescentes o adultos según el público","3 palabras clave"],"items":[{"titulo":"","anio":2000,"tipo":"Película o Serie","nivel":"obligatorio | recomendado | opcional","rama":"principal | precuela | spinoff | secuela | conectada | adaptacion","porque":"una frase corta sin spoilers","estado":"proxima | emision | sigue | terminada"}]}
Pon cada temporada como un item aparte, con el título "Nombre, temporada N". Ordena los items en el orden en que conviene verlos. Si no hace falta ver nada, deja "items" vacío.`,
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
  $('ver').href = rutaDe(nueva);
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
$('salir').onclick = () => { localStorage.removeItem(LLAVE); pintarConexion(); };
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
    $('instrucciones').textContent = 'Publicada. En unos minutos la ven todos, con su imagen y sus datos.';
  } catch (e) {
    $('publicar').disabled = false;
    $('instrucciones').textContent = 'No se pudo publicar: ' + e.message;
  }
};
