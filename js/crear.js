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
  $('publicar').hidden = !LOCAL;
  $('publicar').disabled = false;
  $('instrucciones').textContent = LOCAL ? 'Pulsa "Publicar" para guardarla con su imagen y sus datos.'
    : 'Para publicarla: abre administrar.bat, en la carpeta del proyecto, y crea la lista desde ahí.';
};
$('enlace').onclick = () => copiarEnlace(nueva, 'aviso');
$('descargar').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([`registrar(${JSON.stringify(nueva, null, 2)});\n`], { type:'text/javascript' }));
  a.download = nueva.id + '.js';
  a.click();
};

$('publicar').onclick = async () => {
  $('publicar').disabled = true;
  $('instrucciones').textContent = 'Publicando. Puede tardar un minuto...';
  try {
    await pedirAlAdministrador('publicar', nueva);
    estado.propias = estado.propias.filter(l => l.id !== nueva.id);
    guardar();
    $('ver').href = '../paginas/lista.html#id=' + nueva.id;
    $('publicar').hidden = true;
    $('instrucciones').textContent = 'Publicada en tu PC. Para que la vean todos falta subir el sitio a internet.';
  } catch (e) {
    $('publicar').disabled = false;
    $('instrucciones').textContent = 'No se pudo publicar: ' + e.message;
  }
};
