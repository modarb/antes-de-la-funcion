// Funciones que usan todas las páginas
const RAIZ = document.body.dataset.raiz || '';
const CLAVE = 'antes-de-la-funcion';
const NIVELES = { obligatorio:tr('obligatorio'), recomendado:tr('recomendado'), opcional:tr('opcional'), extra:tr('extra') };
const RAMAS = { principal:tr('principal'), precuela:tr('precuela'), spinoff:tr('spinoff'), secuela:tr('secuela'), conectada:tr('conectada'), adaptacion:tr('adaptacion') };
const CATEGORIAS = { peliculas:tr('peliculas'), series:tr('series'), anime:tr('anime') };
const AVATARES = {
  cine:     ['🍿','🎬','🎟️','🎞️','🤩','😴'],
  aventura: ['🦏','🐘','🗺️','🧭','🐍','🎲'],
  heroes:   ['🦸','🦹','⚡','🛡️','🕷️','💥'],
  espacio:  ['🚀','👽','🤖','🪐','🌌','🛸'],
  terror:   ['👻','🧟','🦇','🗡️','🕯️','😱'],
  vaqueros: ['🤠','🐎','🌵','🔥','🐂','🥾']
};

const ICONOS = {'🦸':'superhero','🦹':'supervillain','🧟':'zombie','🍿':'popcorn','🎬':'clapper-board','🎟️':'admission-tickets','🎞️':'film-frames','🤩':'star-struck','😴':'sleeping-face','🦏':'rhinoceros','🐘':'elephant','🗺️':'world-map','🧭':'compass','🐍':'snake','🎲':'game-die','⚡':'high-voltage','🛡️':'shield','🕷️':'spider','💥':'collision','🚀':'rocket','👽':'alien','🤖':'robot','🪐':'ringed-planet','🌌':'milky-way','🛸':'flying-saucer','👻':'ghost','🦇':'bat','🗡️':'dagger','🕯️':'candle','😱':'face-screaming-in-fear','🤠':'cowboy-hat-face','🐎':'horse','🌵':'cactus','🔥':'fire','🐂':'ox','🥾':'hiking-boot'};
// Si falta la imagen se muestra el emoji
const icono = e => ICONOS[e] ? `<img class="icono" src="${RAIZ}imagenes/avatares/${ICONOS[e]}.png" alt="">` : e;

// Iconos para distinguir película, serie y anime
const dibujo = d => `<svg class="tipo" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONO_TIPO = {
  Película: dibujo('<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9l1-4 17-2v4z M8 5l3 3 M14 4l3 3"/>'),
  Serie: dibujo('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M7 2l5 5 5-5"/>'),
  anime: dibujo('<path d="M12 2l2.6 6.6L21 9l-5 4.4L17.5 20 12 16.4 6.5 20 8 13.4 3 9l6.4-.4z"/>')
};

const $ = id => document.getElementById(id);
const escapar = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Para buscar sin importar mayúsculas, tildes ni #
const simple = t => String(t).normalize('NFD').replace(/[\u0300-\u036f#]/g, '').toLowerCase().trim();
const crearId = t => simple(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lista';

// Valida cualquier lista, venga de un archivo, de la IA o de un enlace
function limpiar(d) {
  if (!d || !Array.isArray(d.items)) return null;
  const titulo = String(d.titulo || 'Mi lista');
  return {
    id: crearId(d.id || titulo), titulo,
    // Con qué nombre está en TMDB, para buscar su imagen
    ...(Array.isArray(d.buscar) && { buscar:d.buscar }),
    categoria: Object.hasOwn(CATEGORIAS, d.categoria) ? d.categoria : 'peliculas',
    tema: Object.hasOwn(AVATARES, d.tema) ? d.tema : 'cine',
    etiquetas: (Array.isArray(d.etiquetas) ? d.etiquetas : []).map(e => simple(e).replace(/\s+/g, '')).filter(Boolean).slice(0, 8),
    items: d.items.filter(i => i && i.titulo).slice(0, 100).map(i => ({
      titulo:String(i.titulo), anio:Number(i.anio) || '', tipo:['Película','Serie'].includes(i.tipo) ? i.tipo : '',
      nivel:Object.hasOwn(NIVELES, i.nivel) ? i.nivel : 'recomendado', porque:String(i.porque || ''),
      estado:['proxima','emision','sigue','terminada'].includes(i.estado) ? i.estado : '',
      rama:['precuela','spinoff','secuela','conectada','adaptacion'].includes(i.rama) ? i.rama : 'principal'
    }))
  };
}

// Imagen: primero un .jpg o .webp tuyo, si no la ilustración, si no la del tema
function fondoDe(l) {
  const base = `${RAIZ}imagenes/${l.categoria}/${l.id}`;
  const tmdb = typeof IMAGENES === 'object' && IMAGENES[l.id];
  // Con imagen real no se pone la ilustración debajo: se vería un instante mientras carga
  const respaldo = tmdb ? [tmdb] : [`${base}.svg`, `${RAIZ}imagenes/temas/${l.tema}.svg`];
  return [`${base}.jpg`, `${base}.webp`, ...respaldo].map(u => `url('${u}')`).join(',');
}

let estado = { propias:[], vistos:{}, caps:{}, eps:{}, final:{}, nick:'', avatar:0 };
try { Object.assign(estado, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
estado.propias = (estado.propias || []).map(limpiar).filter(Boolean);
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) {} };

const publicadas = [];
function registrar(d) { publicadas.push(limpiar(d)); }
// Carga los archivos de listas/ (funciona también con doble clic, sin servidor)
const cargarArchivo = ruta => new Promise(listo => {
  const s = document.createElement('script');
  // En internet, se pide de nuevo cada minuto para no mostrar una versión vieja
  s.src = RAIZ + ruta + (location.protocol === 'file:' ? '' : '?v=' + Math.floor(Date.now() / 60000)); s.async = false;
  s.onload = s.onerror = listo;
  document.head.append(s);
});
// Las listas vienen juntas en todas.js. Una recién publicada se carga de su propio archivo
async function cargarCatalogo() {
  await cargarArchivo('listas/todas.js');
  const paquete = typeof PAQUETE === 'object' ? PAQUETE : {};
  await Promise.all(CATALOGO.map(ruta => paquete[ruta] ? registrar(paquete[ruta]) : cargarArchivo(ruta)));
}
const todas = () => [...publicadas, ...estado.propias.filter(p => !publicadas.some(l => l.id === p.id))];

const claveDe = (l, i) => `${l.titulo}|${i.titulo}|${i.anio}`;
// Minutos y capítulos de un título (listas/duraciones.js)
const duracionDe = i => (typeof DURACIONES === 'object' && DURACIONES[`${i.titulo}|${i.anio}`]) || { min: 0 };
const tiempo = m => m >= 60 ? tr('horas', { h:Math.floor(m / 60), m:m % 60 }) : tr('min', { m });
// Nombres en el idioma elegido. Las claves guardadas siguen en español.
const nombreDe = i => (col && duracionDe(i).n?.[col - 1]) || i.titulo;
const listaDe = l => (col && (LISTAS_TRADUCIDAS[l.id]?.[col - 1] || (typeof NOMBRES === 'object' && NOMBRES[l.id]?.[col - 1]))) || l.titulo;
// Nombre original, solo si es distinto del que se ve
const debajo = (original, visto) => original && simple(original) !== simple(visto) ? `<span class="original">${escapar(original)}</span>` : '';
const originalDe = l => FRANQUICIAS.includes(l.id) ? '' : debajo(typeof ORIGINALES === 'object' && ORIGINALES[l.id], listaDe(l));
// Orden recomendado: el de estreno, que es como se fue contando la historia.
// Sin fecha se usa el año.
const fechaDe = i => duracionDe(i).f || `${i.anio || 9999}-12-31`;
// Lo necesario, más lo que ya se vio del resto de la franquicia: es lo que se comparte
const paraCompartir = l => enOrden(l).filter(i => soloNecesario(l) ? i.nivel === 'obligatorio' : i.nivel !== 'extra' || estado.vistos[claveDe(l, i)]);
// El filtro se recuerda; en una lista sin obligatorios no aplica
const hayFiltro = l => l.items.some(i => i.nivel === 'obligatorio') && l.items.some(i => i.nivel !== 'obligatorio');
const soloNecesario = l => Boolean(estado.necesario) && hayFiltro(l);
const enOrden = l => [...l.items].sort((a, b) => fechaDe(a).localeCompare(fechaDe(b)));

// En cines, próximo estreno o plataformas, según el país elegido
const fichaDe = l => (typeof FICHAS === 'object' && FICHAS[l.id]) || {};
function cineDe(d) {
  const fecha = d.c?.[PAIS];
  if (!fecha) return '';
  const hoy = new Date().toISOString().slice(0, 10);
  if (fecha > hoy) return tr('estreno', { f:new Date(fecha + 'T12:00').toLocaleDateString(IDIOMA) });
  return (Date.now() - Date.parse(fecha)) / 864e5 <= 60 ? tr('enCines') : '';
}
function dondeVer(d) {
  const lugares = d.p?.[PAIS];
  if (lugares) return tr('verEn', { p:lugares.join(', ') });
  return cineDe(d) || !d.p ? '' : tr('sinPlataforma', { pais:nombrePais(PAIS) });
}
const marcasDe = d => [cineDe(d) && `<span class="cine">${cineDe(d)}</span>`, dondeVer(d) && `<span class="donde">${escapar(dondeVer(d))}</span>`].filter(Boolean).join('');
// Calificación de la lista: la del título buscado; en franquicias, el promedio
const FRANQUICIAS = ['star-wars','el-senor-de-los-anillos','harry-potter','alien','jurassic','rapidos-y-furiosos','matrix','indiana-jones','volver-al-futuro','john-wick','piratas-del-caribe','scream','el-conjuro','mision-imposible','juegos-del-hambre','deadpool','terminator-2','breaking-bad','la-casa-de-papel','naruto-boruto','mi-villano-favorito','kung-fu-panda'];
function notaDe(l) {
  if (!FRANQUICIAS.includes(l.id) && typeof NOTAS === 'object' && NOTAS[l.id]) return { valor:NOTAS[l.id], etiqueta:tr('nota') };
  const v = FRANQUICIAS.includes(l.id) ? l.items.map(i => duracionDe(i).r).filter(Boolean) : [];
  return v.length ? { valor:Math.round(v.reduce((a, b) => a + b) * 10 / v.length) / 10, etiqueta:tr('promedio') } : null;
}
// Capítulos vistos, por posición (0 es el primero)
function capitulosDe(l, i) {
  const k = claveDe(l, i), total = duracionDe(i).caps || 0;
  if (estado.eps[k]) return new Set(estado.eps[k].filter(n => n < total));
  // Avance guardado antes como un número
  const n = estado.caps[k] ?? (estado.vistos[k] ? total : 0);
  return new Set(Array.from({ length:Math.min(n, total) }, (_, c) => c));
}
const capsVistos = (l, i) => capitulosDe(l, i).size;
function guardarCapitulos(l, i, vistos) {
  estado.eps[claveDe(l, i)] = [...vistos];
  estado.vistos[claveDe(l, i)] = vistos.size === duracionDe(i).caps;
}
// Marca o desmarca un título entero
function marcar(l, i, visto) {
  const total = duracionDe(i).caps;
  if (total) guardarCapitulos(l, i, new Set(visto ? Array.from({ length:total }, (_, c) => c) : []));
  else estado.vistos[claveDe(l, i)] = Boolean(visto);
}
function resumen(l) {
  const base = l.items.filter(i => i.nivel === 'obligatorio');
  // El resto de la franquicia no cuenta para el avance
  const meta = base.length ? base : l.items.filter(i => i.nivel !== 'extra');
  let vistos = 0, total = 0, hecho = 0;
  for (const i of meta) {
    const d = duracionDe(i), completo = estado.vistos[claveDe(l, i)];
    if (completo) vistos++;
    total += d.min;
    hecho += d.caps ? d.min * capsVistos(l, i) / d.caps : completo ? d.min : 0;
  }
  hecho = Math.round(hecho);
  let pct = !meta.length ? 100 : total ? Math.round(hecho * 100 / total) : Math.round(vistos * 100 / meta.length);
  if (pct > 99 && vistos < meta.length) pct = 99;
  return { meta, vistos, pct, total, hecho, obligatorios: base.length };
}

const codificar = l => btoa(Array.from(new TextEncoder().encode(JSON.stringify(l)), b => String.fromCharCode(b)).join(''));
const decodificar = t => limpiar(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t), c => c.charCodeAt(0)))));
// Las publicadas tienen enlace corto; las demás viajan completas en el enlace
const rutaDe = l => `${RAIZ}paginas/lista.html#` + (publicadas.some(p => p.id === l.id) ? 'id=' + l.id : 'l=' + codificar(l));

async function copiar(texto, mensaje, destino) {
  try { await navigator.clipboard.writeText(texto); $(destino).textContent = mensaje; }
  catch (e) { prompt(tr('copiaTexto'), texto); }
}
const copiarEnlace = (l, destino) => copiar(new URL(rutaDe(l), location.href).href,
  tr(location.protocol === 'file:' ? 'copiadoLocal' : 'copiado'), destino);

// Publicar y eliminar: la página guarda los cambios directamente en GitHub
const REPOSITORIO = 'modarb/antes-de-la-funcion';
// La llave vive solo en este navegador; nunca va en los archivos del sitio
const LLAVE = 'llave-github';
const llave = () => localStorage.getItem(LLAVE) || '';
const esAdmin = () => Boolean(llave()) || estado.admin === HUELLA_SECRETA;

async function github(ruta, datos, method = datos ? 'POST' : 'GET') {
  const r = await fetch(`https://api.github.com/repos/${REPOSITORIO}/${ruta}`, {
    method, cache:'no-store', body:datos && JSON.stringify(datos),
    headers:{ Authorization:'Bearer ' + llave(), Accept:'application/vnd.github+json' }
  });
  if (!r.ok) throw new Error(r.status === 401 ? 'La llave no es válida o ya venció.'
    : r.status === 403 || r.status === 404 ? 'La llave no tiene permiso para cambiar el sitio.'
    : r.status === 422 ? 'El sitio cambió mientras guardabas. Inténtalo otra vez.' : 'GitHub respondió ' + r.status);
  return r.json();
}
// El contenido más reciente, sin esperar a que el sitio se actualice
async function leerDeGitHub(ruta, ref = 'main') {
  const { content } = await github(`contents/${ruta}?ref=${ref}`);
  return new TextDecoder().decode(Uint8Array.from(atob(content.replace(/\s/g, '')), c => c.charCodeAt(0)));
}
// Un solo cambio con todos los archivos. "cambiar" recibe el catálogo actual y devuelve [ruta, contenido]
async function guardarEnGitHub(message, cambiar) {
  const base = (await github('git/ref/heads/main')).object.sha;
  const { tree } = await github('git/commits/' + base);
  const catalogo = await leerDeGitHub('listas/catalogo.js', base);
  const arbol = await github('git/trees', { base_tree:tree.sha, tree:cambiar(catalogo).map(([path, texto]) =>
    ({ path, mode:'100644', type:'blob', ...(texto === null ? { sha:null } : { content:texto }) })) });
  const nuevo = await github('git/commits', { message, tree:arbol.sha, parents:[base] });
  await github('git/refs/heads/main', { sha:nuevo.sha }, 'PATCH');
}
const publicarLista = l => guardarEnGitHub(`Publicar ${l.titulo}`, catalogo => {
  const ruta = `listas/${l.categoria}/${l.id}.js`;
  const cambios = [[ruta, `registrar(${JSON.stringify(l, null, 2)});\n`]];
  if (!catalogo.includes(`'${ruta}'`)) cambios.push(['listas/catalogo.js', catalogo.replace('];', `  '${ruta}',\n];`)]);
  return cambios;
});
// El archivo borrado se puede recuperar desde el historial de GitHub
const borrarLista = l => guardarEnGitHub(`Eliminar ${l.titulo}`, catalogo => {
  const linea = catalogo.match(new RegExp(`[ \\t]*'(listas/(?:peliculas|series|anime)/${l.id}\\.js)',\\r?\\n`));
  if (!linea) throw new Error('No encontré esa lista.');
  return [[linea[1], null], ['listas/catalogo.js', catalogo.replace(linea[0], '')]];
});

// Elimina una lista publicada o una guardada en este navegador
async function eliminarLista(l) {
  if (!confirm(tr('confirmaEliminar', { titulo:l.titulo }))) return false;
  if (publicadas.some(p => p.id === l.id)) {
    try { await borrarLista(l); } catch (e) { alert(e.message); return false; }
    publicadas.splice(publicadas.findIndex(p => p.id === l.id), 1);
    alert('Eliminada. En unos minutos desaparece para todos.');
  }
  estado.propias = estado.propias.filter(x => x.id !== l.id);
  guardar();
  return true;
}
const puedeEliminar = l => esAdmin() && (Boolean(llave()) || !publicadas.some(p => p.id === l.id));

// El anime toma sus géneros de AniList; lo demás, de TMDB
const generosDe = l => [...new Set([...(typeof GENEROS_ANIME === 'object' && GENEROS_ANIME[l.id] || typeof GENEROS === 'object' && GENEROS[l.id] || []),
  ...l.etiquetas.filter(e => GENEROS_NOMBRE[e] || TEMAS_NOMBRE[e])])];
const nombreGenero = g => { const n = GENEROS_NOMBRE[g] || TEMAS_NOMBRE[g]; return n ? n[col] || n[0] : g; };

// Botón para volver arriba
const arriba = document.createElement('button');
arriba.className = 'arriba';
// Claqueta de cine con la flecha; toma los colores del cartel abierto
arriba.innerHTML = `<svg viewBox="0 0 64 68" aria-hidden="true">
  <g class="tapa">
    <path d="M5 17 L55 3 L58 15 L8 29 Z" fill="var(--acento)"/>
    <path d="M15 14.2 L24 23 M28 10.6 L37 19.4 M41 7 L50 15.8" stroke="var(--tinta)" stroke-width="5"/>
  </g>
  <rect x="7" y="28" width="50" height="37" rx="6" fill="var(--acento)"/>
  <path d="M32 33 L46 47 H38 V59 H26 V47 H18 Z" fill="var(--tinta)"/>
</svg>`;
arriba.setAttribute('aria-label', tr('subir'));
arriba.hidden = true;
arriba.onclick = () => window.scrollTo({ top:0, behavior:'smooth' });
document.body.append(arriba);
addEventListener('scroll', () => arriba.hidden = scrollY < 500, { passive:true });
