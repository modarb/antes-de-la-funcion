// Tarjeta en imagen con la portada y el avance, para compartir
const ANCHO = 1080;

function cargarImagen(url) {
  return new Promise(listo => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // sin esto no se puede exportar la imagen
    img.onload = () => listo(img);
    img.onerror = () => listo(null);
    img.src = url;
  });
}

// Una fila por película; las temporadas de una serie se suman en una sola
function filasDeImagen() {
  const filas = new Map();
  for (const i of paraCompartir(lista)) {
    const nombre = nombreDe(i).replace(/(?:, (?:temporada|parte)| Season| Part| シーズン| パート) ?\d+$/, '');
    const d = duracionDe(i), peso = d.min || 1;
    const parte = d.caps ? capsVistos(lista, i) / d.caps : estado.vistos[claveDe(lista, i)] ? 1 : 0;
    const f = filas.get(nombre) || { nombre, peso:0, hecho:0 };
    f.peso += peso; f.hecho += peso * parte;
    filas.set(nombre, f);
  }
  return [...filas.values()].map(f => ({ nombre:f.nombre, pct:Math.floor(f.hecho * 100 / f.peso + 0.001) }));
}

function recortar(c, texto, ancho) {
  if (c.measureText(texto).width <= ancho) return texto;
  while (texto && c.measureText(texto + '…').width > ancho) texto = texto.slice(0, -1);
  return texto + '…';
}

function lineasDe(c, texto, ancho) {
  // Por palabras; el japonés no tiene espacios y se corta por letras
  const trozos = texto.includes(' ') ? texto.split(/(?<= )/) : [...texto];
  let primera = '', k = 0;
  while (k < trozos.length && c.measureText(primera + trozos[k]).width <= ancho) primera += trozos[k++];
  if (k === trozos.length) return [primera];
  if (!primera) return [recortar(c, texto, ancho)];
  return [primera.trim(), recortar(c, trozos.slice(k).join(''), ancho)];
}

function barraDe(c, x, y, ancho, alto, pct, color) {
  c.fillStyle = 'rgba(255,255,255,.18)';
  c.beginPath(); c.roundRect(x, y, ancho, alto, alto / 2); c.fill();
  if (!pct) return;
  c.fillStyle = color;
  c.beginPath(); c.roundRect(x, y, Math.max(alto, ancho * pct / 100), alto, alto / 2); c.fill();
}

async function dibujarTarjeta() {
  const css = getComputedStyle(document.documentElement);
  const [fondo, luz, acento, texto, suave] = ['--fondo', '--luz', '--acento', '--texto', '--suave'].map(v => css.getPropertyValue(v).trim());
  const { pct, total, hecho } = resumen(lista);
  const filas = filasDeImagen(); // todas: la imagen crece lo necesario
  // Con muchos títulos van dos columnas, para que la imagen no salga tan larga
  const columnas = filas.length > 8 ? 2 : 1;
  const ALTO_FILA = 150, porColumna = Math.ceil(filas.length / columnas);
  const anchoCelda = (ANCHO - 100 - 40 * (columnas - 1)) / columnas;
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = 720 + Math.ceil(filas.length / columnas) * ALTO_FILA + 190;
  const c = lienzo.getContext('2d');
  const titular = (t, px) => { c.font = `900 ${px}px 'Big Shoulders Display', Impact, sans-serif`; return t; };
  const normal = (px, peso = 400) => { c.font = `${peso} ${px}px 'Atkinson Hyperlegible', system-ui, sans-serif`; };
  await Promise.all([document.fonts.load("900 80px 'Big Shoulders Display'"), document.fonts.load("700 32px 'Atkinson Hyperlegible'")]).catch(() => {});

  c.fillStyle = fondo; c.fillRect(0, 0, ANCHO, lienzo.height);

  // Portada
  // El sufijo evita reusar la copia en caché, que no permite exportar
  const portada = typeof IMAGENES === 'object' && IMAGENES[lista.id] ? await cargarImagen(IMAGENES[lista.id] + '?tarjeta') : null;
  if (portada) {
    const escala = Math.max(ANCHO / portada.width, 420 / portada.height);
    const w = portada.width * escala, h = portada.height * escala;
    c.save(); c.beginPath(); c.rect(0, 0, ANCHO, 420); c.clip();
    c.drawImage(portada, (ANCHO - w) / 2, (420 - h) / 2, w, h); c.restore();
  } else { c.fillStyle = luz; c.fillRect(0, 0, ANCHO, 420); }
  const velo = c.createLinearGradient(0, 180, 0, 422);
  velo.addColorStop(0, 'transparent'); velo.addColorStop(1, fondo);
  c.fillStyle = velo; c.fillRect(0, 180, ANCHO, 242);

  // Título y quién
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.fillStyle = texto;
  let px = 92;
  do { titular('', px); px -= 4; } while (c.measureText(listaDe(lista)).width > ANCHO - 120 && px > 48);
  c.fillText(recortar(c, listaDe(lista), ANCHO - 120), 60, 460);
  const emoji = AVATARES[lista.tema][estado.avatar] || AVATARES[lista.tema][0];
  normal(42, 700); c.fillStyle = suave;
  c.fillText(recortar(c, `${emoji}  ${estado.nick || tr('sinNick')}`, ANCHO - 120), 60, 520);

  // Avance general
  c.fillStyle = acento; c.fillText(titular(`${pct}%`, 150), 60, 665);
  const desde = 90 + c.measureText(`${pct}%`).width;
  barraDe(c, desde, 582, ANCHO - 60 - desde, 34, pct, acento);
  normal(34); c.fillStyle = suave;
  if (total) c.fillText(recortar(c, tr('tiempos', { v:tiempo(hecho), q:tiempo(total - hecho) }), ANCHO - 60 - desde), desde, 662);

  // Cada título con su barra, leyendo de arriba abajo y luego la otra columna
  const arriba = 720;
  for (const [k, f] of filas.entries()) {
    const x = 50 + Math.floor(k / porColumna) * (anchoCelda + 40);
    const y = arriba + (k % porColumna) * ALTO_FILA;
    normal(35, 700); c.fillStyle = texto; c.textAlign = 'left';
    lineasDe(c, `${k + 1}. ${f.nombre}`, anchoCelda).forEach((linea, n) => c.fillText(linea, x, y + 34 + n * 44));
    normal(34, 700); c.textAlign = 'right'; c.fillStyle = f.pct ? acento : suave;
    c.fillText(f.pct === 100 ? '✅' : `${f.pct}%`, x + anchoCelda, y + 122);
    barraDe(c, x, y + 102, anchoCelda - 90, 18, f.pct, acento);
  }
  let y = arriba + porColumna * ALTO_FILA + 10;
  c.textAlign = 'center';

  // Marca final y firma
  const vista = estado.final[lista.id];
  c.fillStyle = vista ? acento : 'rgba(255,255,255,.12)';
  c.beginPath(); c.roundRect(60, y, ANCHO - 120, 84, 18); c.fill();
  normal(34, 700); c.fillStyle = vista ? fondo : texto;
  c.fillText(recortar(c, `🎬 ${tr(vista ? 'finalSi' : 'finalNo', { titulo:listaDe(lista) })}`, ANCHO - 160), ANCHO / 2, y + 54);
  normal(24); c.fillStyle = suave;
  c.fillText(`${tr('marca')}  ·  TMDB`, ANCHO / 2, y + 145);
  return lienzo;
}

let archivoTarjeta;
async function mostrarTarjeta() {
  const lienzo = await dibujarTarjeta();
  const blob = await new Promise(listo => lienzo.toBlob(listo, 'image/png'));
  archivoTarjeta = new File([blob], `${lista.id}.png`, { type:'image/png' });
  $('vistaPrevia').src = lienzo.toDataURL('image/png');
  $('vistaPrevia').alt = `${listaDe(lista)} ${resumen(lista).pct}%`;
  // Compartir directo solo existe en celulares y algunos navegadores
  $('compartirImagen').hidden = !navigator.canShare?.({ files:[archivoTarjeta] });
  $('copiarImagen').hidden = !(window.ClipboardItem && navigator.clipboard?.write);
  $('avisoImagen').textContent = '';
  if (!$('tarjeta').open) $('tarjeta').showModal();
}

$('verTarjeta').onclick = mostrarTarjeta;
$('cerrarTarjeta').onclick = () => $('tarjeta').close();
$('compartirImagen').onclick = () => navigator.share({ files:[archivoTarjeta] }).catch(() => {});
$('copiarImagen').onclick = async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png':archivoTarjeta })]);
    $('avisoImagen').textContent = tr('imagenCopiada');
  } catch (e) { $('avisoImagen').textContent = tr('imagenNoCopiada'); }
};
$('descargarImagen').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(archivoTarjeta);
  a.download = archivoTarjeta.name;
  a.click();
};
