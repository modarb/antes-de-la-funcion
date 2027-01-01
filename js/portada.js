// Portada: buscador, categorías y tarjetas
let categoria = '';

function pintar() {
  const palabras = simple($('buscar').value).split(/\s+/).filter(Boolean);
  const visibles = todas().filter(l => {
    const texto = simple([l.titulo, listaDe(l), CATEGORIAS[l.categoria], ...l.etiquetas, ...l.etiquetas.map(etiquetaDe), ...l.items.flatMap(i => [i.titulo, nombreDe(i), duracionDe(i).o]), typeof ORIGINALES === 'object' ? ORIGINALES[l.id] : ''].join(' '));
    return (!categoria || l.categoria === categoria) && palabras.every(p => texto.includes(p));
  });
  visibles.sort((a, b) => listaDe(a).localeCompare(listaDe(b), IDIOMA));
  $('cuenta').textContent = tr(visibles.length === 1 ? 'cuentaUna' : 'cuenta', { n:visibles.length });
  $('categorias').innerHTML = [['', tr('todo')], ...Object.entries(CATEGORIAS)].map(([id, nombre]) =>
    `<button data-categoria="${id}" aria-pressed="${id === categoria}">${nombre}</button>`).join('');
  $('galeria').innerHTML = visibles.map(l => {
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

$('buscar').oninput = pintar;
$('categorias').onclick = e => {
  const b = e.target.closest('[data-categoria]');
  if (b) { categoria = b.dataset.categoria; pintar(); }
};
$('galeria').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.final) { estado.final[b.dataset.final] = !estado.final[b.dataset.final]; guardar(); pintar(); }
  else if (b.dataset.eliminar) eliminarLista(todas().find(l => l.id === b.dataset.eliminar)).then(ok => ok && pintar());
  else if (b.dataset.etiqueta) { $('buscar').value = '#' + etiquetaDe(b.dataset.etiqueta); pintar(); window.scrollTo(0, 0); }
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
