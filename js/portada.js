// Portada: buscador, categorías y tarjetas
let categoria = '', genero = '', subgenero = '';
const POR_PAGINA = 50;
let pagina = 1;
const FLECHA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
// Los números de página son cuadros de una tira de película
function pintarPaginas(total) {
  const cerca = [1, total, pagina - 1, pagina, pagina + 1].filter(n => n >= 1 && n <= total);
  const numeros = [...new Set(cerca)].sort((a, b) => a - b);
  const boton = (n, dentro, extra = '') => `<button data-pagina="${n}" ${extra}>${dentro}</button>`;
  $('paginas').hidden = total < 2;
  $('paginas').innerHTML = boton(pagina - 1, FLECHA('M16 4L6 12l10 8z'), `aria-label="${tr('anterior')}" ${pagina === 1 ? 'disabled' : ''}`)
    + numeros.map((n, k) => (k && n - numeros[k - 1] > 1 ? '<span>…</span>' : '') + boton(n, n, n === pagina ? 'aria-current="page"' : '')).join('')
    + boton(pagina + 1, FLECHA('M8 4l10 8-10 8z'), `aria-label="${tr('siguiente')}" ${pagina === total ? 'disabled' : ''}`);
}
// El anime toma sus géneros de AniList; lo demás, de TMDB
const generosDe = l => [...new Set([...(typeof GENEROS_ANIME === 'object' && GENEROS_ANIME[l.id] || typeof GENEROS === 'object' && GENEROS[l.id] || []),
  ...l.etiquetas.filter(e => GENEROS_NOMBRE[e] || TEMAS_NOMBRE[e])])];
const nombreGenero = g => { const n = GENEROS_NOMBRE[g] || TEMAS_NOMBRE[g]; return n ? n[col] || n[0] : g; };

function pintar() {
  const palabras = simple($('buscar').value).split(/\s+/).filter(Boolean);
  const visibles = todas().filter(l => {
    const texto = simple([...generosDe(l).map(nombreGenero), ...generosDe(l), l.titulo, listaDe(l), CATEGORIAS[l.categoria], ...l.etiquetas, ...l.etiquetas.map(etiquetaDe), ...l.items.flatMap(i => [i.titulo, nombreDe(i), duracionDe(i).o]), typeof ORIGINALES === 'object' ? ORIGINALES[l.id] : ''].join(' '));
    return (!categoria || l.categoria === categoria) && (!genero || generosDe(l).includes(genero)) && (!subgenero || generosDe(l).includes(subgenero)) && palabras.every(p => texto.includes(p));
  });
  visibles.sort((a, b) => listaDe(a).localeCompare(listaDe(b), IDIOMA));
  $('cuenta').textContent = tr(visibles.length === 1 ? 'cuentaUna' : 'cuenta', { n:visibles.length });
  $('categorias').innerHTML = [['', tr('todo')], ...Object.entries(CATEGORIAS)].map(([id, nombre]) =>
    `<button data-categoria="${id}" aria-pressed="${id === categoria}">${nombre}</button>`).join('');
  const presentes = new Set(todas().filter(l => !categoria || l.categoria === categoria).flatMap(generosDe));
  $('generos').innerHTML = [['', tr('generos')], ...Object.keys(GENEROS_NOMBRE).filter(g => presentes.has(g)).map(g => [g, nombreGenero(g)])].map(([id, nombre]) =>
    `<button data-genero="${id}" aria-pressed="${id === genero}">${nombre}</button>`).join('');
  // Cuántas listas tiene cada tema dentro de lo elegido
  const cuantas = {};
  todas().filter(l => !categoria || l.categoria === categoria).forEach(l => generosDe(l).forEach(g => cuantas[g] = (cuantas[g] || 0) + 1));
  $('subgeneros').innerHTML = `<option value="">${tr('temas')}</option>` + Object.keys(TEMAS_NOMBRE).filter(g => cuantas[g])
    .sort((a, b) => nombreGenero(a).localeCompare(nombreGenero(b), IDIOMA))
    .map(g => `<option value="${g}" ${g === subgenero ? 'selected' : ''}>${nombreGenero(g)} (${cuantas[g]})</option>`).join('');
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  pagina = Math.min(pagina, paginas);
  pintarPaginas(paginas);
  $('galeria').innerHTML = visibles.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map(l => {
    const { meta, vistos, pct, total, hecho } = resumen(l);
    return `<article class="ficha" data-tema="${l.tema}">
      <div class="caratula" style="background-image:${fondoDe(l)}"></div>
      <div class="cuerpo">
        <h2>${escapar(listaDe(l))}</h2>
        ${originalDe(l)}
        ${notaDe(l) ? `<p class="estrella">★ ${notaDe(l).valor} <small>${notaDe(l).etiqueta} TMDB</small></p>` : ''}
        <p>${CATEGORIAS[l.categoria]}. ${meta.length ? tr('llevas', { v:vistos, m:meta.length }) : tr('nada')} ${total ? tr('quedan', { t:tiempo(total - hecho) }) : ''}</p>
        ${marcasDe(fichaDe(l))}
        <div class="conPct"><div class="medidor"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>
        <div class="chips etiquetas">${l.etiquetas.map(e => `<button data-etiqueta="${escapar(e)}">#${escapar(etiquetaDe(e))}</button>`).join('')}</div>
        <button class="yaVista" data-final="${l.id}" aria-pressed="${Boolean(estado.final[l.id])}">🎬 ${tr(estado.final[l.id] ? 'vista' : 'sinVer')}</button>
        <div class="fila"><a class="boton principal" href="${rutaDe(l)}">${tr('abrir')}</a><button data-copiar="${l.id}">${tr('copiar')}</button>${llave() && publicadas.some(p => p.id === l.id) ? `<a class="boton" href="paginas/crear.html#editar=${l.id}">Editar</a>` : ''}${puedeEliminar(l) ? `<button data-eliminar="${l.id}">${tr('eliminar')}</button>` : ''}</div>
      </div>
    </article>`;
  }).join('');
  $('vacio').hidden = visibles.length > 0;
}

// Otra búsqueda u otro filtro empiezan otra vez desde los primeros
const filtrar = () => { pagina = 1; pintar(); };
$('buscar').oninput = filtrar;
$('paginas').onclick = e => {
  const b = e.target.closest('[data-pagina]');
  if (!b) return;
  pagina = Number(b.dataset.pagina);
  pintar();
  $('cuenta').scrollIntoView({ behavior:'smooth' });
};
$('subgeneros').onchange = e => { subgenero = e.target.value; filtrar(); };
$('generos').onclick = e => {
  const b = e.target.closest('[data-genero]');
  if (b) { genero = b.dataset.genero; filtrar(); }
};
$('categorias').onclick = e => {
  const b = e.target.closest('[data-categoria]');
  if (b) { categoria = b.dataset.categoria; genero = subgenero = ''; filtrar(); }
};
$('galeria').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.final) { estado.final[b.dataset.final] = !estado.final[b.dataset.final]; guardar(); pintar(); }
  else if (b.dataset.eliminar) eliminarLista(todas().find(l => l.id === b.dataset.eliminar)).then(ok => ok && pintar());
  else if (b.dataset.etiqueta) { $('buscar').value = '#' + etiquetaDe(b.dataset.etiqueta); filtrar(); window.scrollTo(0, 0); }
  else copiarEnlace(todas().find(l => l.id === b.dataset.copiar), 'mensaje');
};

async function revisarSecreto() {
  if (location.hash.length > 1) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(decodeURIComponent(location.hash.slice(1))));
    const huella = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    // Se recuerda la huella: si cambias la palabra, el acceso anterior deja de valer.
    // Una palabra equivocada cierra el acceso.
    estado.admin = huella === HUELLA_SECRETA ? huella : '';
    guardar(); history.replaceState(null, '', location.pathname);
  }
  $('crear').hidden = !esAdmin();
}
window.onhashchange = revisarSecreto;

$('abrirPedido').onclick = () => { $('pedidoTitulo').value = $('buscar').value.replace('#', ''); $('pedido').showModal(); };
$('cerrarPedido').onclick = () => $('pedido').close();
$('formPedido').onsubmit = async e => {
  e.preventDefault();
  const datos = new URLSearchParams({
    [CAMPOS.titulo]:$('pedidoTitulo').value.trim(),
    [CAMPOS.nombre]:$('pedidoNombre').value.trim(),
    [CAMPOS.contacto]:$('pedidoContacto').value.trim()
  });
  const boton = $('enviarPedido');
  boton.disabled = true;
  try {
    // Google no deja leer la respuesta; solo se detectan fallos de conexión
    await fetch(FORMULARIO, { method:'POST', mode:'no-cors', body:datos });
    e.target.reset();
    $('pedido').close();
    $('mensaje').textContent = tr('pedidoEnviado');
  } catch (err) { alert(tr('pedidoFallo')); }
  boton.disabled = false;
};

document.title = tr('marca');
revisarSecreto();
cargarCatalogo().then(pintar);
