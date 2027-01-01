// Vista de una lista: avance, avatar y checklist
let lista;

const marca = i => estado.vistos[claveDe(lista, i)] ? '✅' : capsVistos(lista, i) ? `▶️ ${capsVistos(lista, i)}/${duracionDe(i).caps}` : '⬜';

// Una línea por película; las temporadas de una serie van juntas en la misma línea
function detalleDe(items) {
  const lineas = new Map();
  for (const i of items) {
    const [, serie, n] = nombreDe(i).match(/^(.*?)(?:, (?:temporada|parte)| Season| Part| シーズン| パート) ?(\d+)$/) || [];
    const nombre = serie || nombreDe(i);
    if (!lineas.has(nombre)) lineas.set(nombre, []);
    lineas.get(nombre).push(n ? `T${n} ${marca(i)}` : marca(i));
  }
  return [...lineas].map(([nombre, m]) => m.length === 1 && !m[0].startsWith('T') ? `${m[0]} ${nombre}` : `• ${nombre}: ${m.join('  ')}`);
}

function mensajeAvance(emoji, pct, tiempos) {
  const llenos = Math.floor(pct / 10);
  const bloques = ['', `*${tr('porOrden')}*`, ...detalleDe(paraCompartir(lista)).map((linea, k) => `${k + 1}. ${linea.replace(/^• /, '')}`)];
  return [
    `🎟️ ${tr('compartir', { nick:`${estado.nick || tr('alguien')} ${emoji}`, titulo:`*${listaDe(lista)}*` })}`,
    `${'🟩'.repeat(llenos)}${'⬜'.repeat(10 - llenos)} ${pct}%`,
    $('detalle').textContent,
    tiempos && `⏱️ ${tiempos}`,
    ...bloques,
    '',
    `🎬 ${tr(estado.final[lista.id] ? 'finalSi' : 'finalNo', { titulo:listaDe(lista) })}`,
    // Un enlace a tu propia PC no le sirve a nadie
    ...(location.protocol === 'file:' ? [] : ['', new URL(rutaDe(lista), location.href).href])
  ].join('\n').replace(/\n{3,}/g, '\n\n');
}

function pintarAvance() {
  const { meta, vistos, pct, total, hecho, obligatorios } = resumen(lista);
  const emoji = AVATARES[lista.tema][estado.avatar] || AVATARES[lista.tema][0];
  const faltan = meta.length - vistos;
  $('nombreLista').textContent = listaDe(lista);
  $('original').innerHTML = originalDe(lista);
  $('ficha').innerHTML = marcasDe(fichaDe(lista));
  $('generosLista').innerHTML = generosDe(lista).map(g => `<b>${nombreGenero(g)}</b>`).join('');
  const nota = notaDe(lista);
  $('calificacion').textContent = nota ? `★ ${nota.valor} ${nota.etiqueta} TMDB` : '';
  $('detalle').textContent = !meta.length ? tr('nada')
    : `${tr(obligatorios ? 'deObligatorios' : 'deTitulos', { v:vistos, m:meta.length })} ${!faltan ? tr('listo') : faltan === 1 ? tr('faltaUno') : tr('faltan', { n:faltan })}`;
  const tiempos = total ? tr('tiempos', { v:tiempo(hecho), q:tiempo(total - hecho) }) : '';
  $('tiempos').textContent = tiempos;
  $('relleno').style.width = pct + '%';
  // Cuántas películas y cuántas series van
  $('conteo').innerHTML = ['Película', 'Serie'].map(tipo => {
    const grupo = meta.filter(i => (i.tipo || 'Película') === tipo);
    const listos = grupo.filter(i => estado.vistos[claveDe(lista, i)]).length;
    return grupo.length ? `<span>${ICONO_TIPO[tipo]} ${tr(tipo === 'Serie' ? 'series' : 'peliculas')}: <b>${listos}/${grupo.length}</b></span>` : '';
  }).join('');
  $('porcentaje').textContent = pct + '%';
  $('pctBarra').textContent = pct + '%';
  $('avatarGrande').innerHTML = icono(emoji);
  $('quien').textContent = estado.nick || tr('sinNick');
  // Resumen de solo lectura al final de la lista
  $('pieQuien').textContent = estado.nick || tr('sinNick');
  $('pieAvatar').innerHTML = icono(emoji);
  $('pieRelleno').style.width = pct + '%';
  $('piePct').textContent = pct + '%';
  // wa.me daña los emojis; api.whatsapp.com los respeta
  $('whatsapp').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(mensajeAvance(emoji, pct, tiempos));
  const yaVista = Boolean(estado.final[lista.id]);
  $('final').checked = yaVista;
  $('finalTexto').textContent = tr(yaVista ? 'finalSi' : 'finalNo', { titulo:listaDe(lista) });
}

// Sin datos de TMDB se usa lo que dijo la IA
function marcaEstado(i, d) {
  const e = d.s || i.estado;
  if (i.tipo !== 'Serie' && e !== 'proxima') return '';
  if (!e || (e === 'emision' && !d.al)) return e ? `<b data-estado="${e}">${tr('sigue')}</b>` : '';
  return `<b data-estado="${e}">${tr(e, { a:d.al, n:d.caps })}</b>`;
}

// Afiche o miniatura desde TMDB; se descarga solo al verse
const foto = (ruta, ancho, clase) => ruta
  ? `<img class="${clase}" src="https://image.tmdb.org/t/p/${ancho}${escapar(ruta)}" alt="" loading="lazy">`
  : `<span class="${clase} sinFoto">🎬</span>`;

// Árbol de capítulos de una temporada. Se dibuja solo al abrirlo
function arbolDe(i, n, d, vistos) {
  const abierto = abiertos.has(String(n));
  const nombres = (typeof CAPITULOS === 'object' && CAPITULOS[`${i.titulo}|${i.anio}`]) || [];
  const pct = Math.floor(vistos.size * 100 / d.caps);
  const hojas = !abierto ? '' : Array.from({ length:d.caps }, (_, c) => {
    const nombre = nombres[col]?.[c] || nombres[1]?.[c] || '';
    return `<li><label><input type="checkbox" data-n="${n}" data-ep="${c}" ${vistos.has(c) ? 'checked' : ''}>
      ${foto(nombres[3]?.[c], 'w185', 'mini')}
      <span class="num">${c + 1}</span><span class="nombre">${escapar(nombre || tr('capN', { n:c + 1 }))}</span>
      ${d.e?.[c] ? `<span class="estrella">★ ${d.e[c]}</span>` : ''}</label></li>`;
  }).join('');
  return `<details data-abierto="${n}" ${abierto ? 'open' : ''}>
    <summary><span>${tr('capitulos')} (${d.caps})</span><span class="medidor"><i style="width:${pct}%"></i></span><b class="pct">${pct}%</b></summary>
    <ol class="arbol">${hojas}</ol>
  </details>`;
}

function filaDe(i, n, puesto) {
  const d = duracionDe(i);
  const dura = !d.min ? tr('porConfirmar') : !d.caps ? tiempo(d.min)
    : tr('duraSerie', { n:d.caps, c:Math.round(d.min / d.caps), t:tiempo(d.min) });
  const vistos = d.caps ? capitulosDe(lista, i) : null;
  const tipo = i.tipo || 'Película';
  return `<li><label>
      <input type="checkbox" data-n="${n}" ${estado.vistos[claveDe(lista, i)] ? 'checked' : ''}>
      ${foto(d.i, 'w154', 'poster')}
      <span><strong><span class="puesto">${puesto}</span>${escapar(nombreDe(i))}</strong>
      <span class="marcas"><b data-nivel="${i.nivel}">${NIVELES[i.nivel]}</b><b>${lista.categoria === 'anime' ? `${ICONO_TIPO.anime} ${tr('anime')}: ` : ICONO_TIPO[tipo] || ''} ${tr(tipo)}</b>${vista === 'orden' ? `<b>${RAMAS[i.rama]}</b>` : ''}${marcaEstado(i, d)}</span>
      ${debajo(d.o, nombreDe(i).replace(/(, (temporada|parte)| Season| Part| シーズン| パート).*$/, ''))}
      ${d.r ? `<em class="estrella">★ ${d.r}</em>` : ''}
      <span>${escapar([i.anio].filter(Boolean).join(''))}. ${dura}${i.porque ? '. ' + escapar(porqueDe(i.porque)) : ''}</span></span>
    </label>${marcasDe(d) ? `<div class="disponible">${marcasDe(d)}</div>` : ''}${d.caps ? arbolDe(i, n, d, vistos) : ''}</li>`;
}

// Qué listas de capítulos están abiertas, para no cerrarlas al repintar
const abiertos = new Set();
let vista = 'orden';
function pintarChecklist() {
  const todo = enOrden(lista).filter(i => !soloNecesario(lista) || i.nivel === 'obligatorio');
  const necesarios = todo.filter(i => i.nivel !== 'extra'), extras = todo.filter(i => i.nivel === 'extra');
  const filasDe = items => items.map((i, k) => filaDe(i, lista.items.indexOf(i), k + 1));
  const bloque = (rama, nombre, filas) => `<section class="rama" data-rama="${rama}"><h3>${nombre} <small>(${filas.length})</small></h3><ul class="lista">${filas.join('')}</ul></section>`;
  let html;
  if (vista === 'orden') html = necesarios.length ? `<ul class="lista">${filasDe(necesarios).join('')}</ul>` : '';
  else {
    const filas = filasDe(necesarios);
    html = Object.entries(RAMAS).map(([rama, nombre]) => {
      const grupo = filas.filter((_, k) => necesarios[k].rama === rama);
      return grupo.length ? bloque(rama, nombre, grupo) : '';
    }).join('');
  }
  $('checklist').innerHTML = html + (extras.length ? bloque('extra', tr('resto'), filasDe(extras)) : '');
  $('alcance').hidden = !hayFiltro(lista);
  $('alcance').innerHTML = [false, true].map(v => `<button data-necesario="${v ? 1 : ''}" aria-pressed="${v === soloNecesario(lista)}">${tr(v ? 'soloNecesario' : 'todaFranquicia')} (${lista.items.filter(i => !v || i.nivel === 'obligatorio').length})</button>`).join('');
  $('vistas').innerHTML = ['orden', 'bloques'].map(v => `<button data-vista="${v}" aria-pressed="${v === vista}">${tr(v === 'orden' ? 'porOrden' : 'porBloques')}</button>`).join('');
}

function pintar() {
  document.documentElement.dataset.tema = lista.tema;
  document.title = listaDe(lista) + ' | ' + tr('marca');
  $('cartel').style.backgroundImage = fondoDe(lista);
  $('avatares').innerHTML = AVATARES[lista.tema].map((a, n) =>
    `<button data-avatar="${n}" aria-pressed="${n === estado.avatar}" aria-label="Avatar ${a}">${icono(a)}</button>`).join('');
  pintarChecklist();
  pintarAvance();
}

// Guarda el avance y devuelve el foco al control que se usó
function avanzar(n, cambio, foco) {
  const antes = resumen(lista).pct;
  const alturas = [...$('checklist').querySelectorAll('.arbol')].map(a => a.scrollTop);
  cambio();
  guardar(); pintarChecklist(); pintarAvance();
  $('checklist').querySelectorAll('.arbol').forEach((a, k) => a.scrollTop = alturas[k]);
  $('checklist').querySelector(foco)?.focus({ preventScroll:true });
  if (antes < 100 && resumen(lista).pct === 100) mostrarTarjeta();
}

$('final').onchange = e => { estado.final[lista.id] = e.target.checked; guardar(); pintarAvance(); if (e.target.checked) mostrarTarjeta(); };
$('vistas').onclick = e => {
  const b = e.target.closest('[data-vista]');
  if (b) { vista = b.dataset.vista; pintarChecklist(); }
};
$('nick').value = estado.nick;
$('nick').oninput = e => { estado.nick = e.target.value; guardar(); pintarAvance(); };
$('avatares').onclick = e => {
  const b = e.target.closest('[data-avatar]');
  if (b) { estado.avatar = Number(b.dataset.avatar); guardar(); pintar(); }
};
$('checklist').onchange = e => {
  const { n, ep } = e.target.dataset, i = lista.items[n];
  if (ep === undefined) return avanzar(n, () => marcar(lista, i, e.target.checked), `input[data-n="${n}"]:not([data-ep])`);
  const vistos = capitulosDe(lista, i);
  if (e.target.checked) vistos.add(Number(ep)); else vistos.delete(Number(ep));
  avanzar(n, () => guardarCapitulos(lista, i, vistos), `input[data-n="${n}"][data-ep="${ep}"]`);
};
// "toggle" no sube por la página: hay que escucharlo en la fase de captura
$('checklist').addEventListener('toggle', e => {
  const n = e.target.dataset.abierto;
  if (e.target.open === abiertos.has(n)) return;
  if (e.target.open) abiertos.add(n); else abiertos.delete(n);
  pintarChecklist();
  $('checklist').querySelector(`details[data-abierto="${n}"] summary`)?.focus({ preventScroll:true });
}, true);
$('copiarEnlace').onclick = () => copiarEnlace(lista, 'aviso');
window.onhashchange = () => location.reload();

cargarCatalogo().then(() => {
  const h = location.hash.slice(1);
  try {
    if (h.startsWith('l=')) {
      lista = decodificar(h.slice(2));
      // Se guarda para que aparezca en la portada de quien la recibe
      if (!publicadas.some(l => l.id === lista.id)) {
        estado.propias = [...estado.propias.filter(l => l.id !== lista.id), lista];
        guardar();
      }
    } else lista = todas().find(l => l.id === h.slice(3));
  } catch (e) { lista = null; }
  if (!lista) { $('error').textContent = tr('noLista'); return; }
  $('vista').hidden = false;
  $('eliminar').hidden = !puedeEliminar(lista);
  $('eliminar').onclick = () => eliminarLista(lista).then(ok => ok && location.replace('../index.html'));
  pintar();
  // Los nombres de capítulos de esta lista
  cargarArchivo(`capitulos/${lista.id}.js`).then(pintarChecklist);
  $('editar').hidden = !(llave() && publicadas.some(l => l.id === lista.id));
  $('editar').href = 'crear.html#editar=' + lista.id;
});

// Tocar un afiche o miniatura lo muestra en grande, sin marcar la casilla
$('checklist').addEventListener('click', e => {
  const img = e.target.closest('img.poster, img.mini');
  if (!img) return;
  e.preventDefault();
  $('grande').className = img.className;
  $('grande').src = img.src.replace(/\/w\d+\//, '/w780/');
  $('visor').showModal();
});
// Se cierra con el botón, tocando fuera o con Esc
$('cerrarVisor').onclick = () => $('visor').close();
$('visor').onclick = e => { if (e.target === $('visor') || e.target === $('grande')) $('visor').close(); };
$('visor').onclose = () => $('grande').removeAttribute('src');

$('alcance').onclick = e => {
  const b = e.target.closest('[data-necesario]');
  if (!b) return;
  estado.necesario = Boolean(b.dataset.necesario);
  guardar(); pintarChecklist();
};

// El reporte llega a las respuestas del mismo formulario de los pedidos, marcado como ERROR
$('reportar').onclick = () => $('reporte').showModal();
$('cerrarReporte').onclick = () => $('reporte').close();
$('formReporte').onsubmit = async e => {
  e.preventDefault();
  const datos = new URLSearchParams({
    [CAMPOS.titulo]:`ERROR en ${lista.titulo}: ${$('reporteQue').value.trim()}`,
    [CAMPOS.nombre]:$('reporteNombre').value.trim() || '-',
    [CAMPOS.contacto]:'-'
  });
  $('enviarReporte').disabled = true;
  try {
    await fetch(FORMULARIO, { method:'POST', mode:'no-cors', body:datos });
    e.target.reset();
    $('reporte').close();
    $('avisoReporte').textContent = tr('reporteEnviado');
  } catch (err) { alert(tr('pedidoFallo')); }
  $('enviarReporte').disabled = false;
};
