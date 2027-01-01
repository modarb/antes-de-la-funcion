"""Anota en listas/duraciones.js la duración, calificación y nombre en otros idiomas de cada título.
Uso, desde la carpeta del proyecto:  python herramientas/duraciones.py"""
import os, datetime, functools, glob, json, pathlib, re, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from paises import cines, plataformas

RAIZ = pathlib.Path(__file__).resolve().parent.parent
# En GitHub la clave llega como secreto; en tu PC se lee de tmdb.txt
CLAVE = os.environ.get('TMDB_KEY') or (RAIZ / 'tmdb.txt').read_text().strip()

# Cuando el nombre no sirve para buscar: nombre -> (texto, año)
AJUSTES = {
    'Terminator 3: La rebelión de las máquinas': ('Terminator 3: Rise of the Machines', 2003),
    'El caballero de los Siete Reinos': ('A Knight of the Seven Kingdoms', 2026),
    'El Hobbit: La batalla de los cinco ejércitos': ('The Hobbit: The Battle of the Five Armies', 2014),
    'John Wick: Capítulo 2': ('John Wick: Chapter 2', 2017),
    'The Clone Wars, la película': ('Star Wars: The Clone Wars', 2008),
    'Vikingos': ('Vikings', 2013),
    'Avatar: La leyenda de Aang': ('Avatar: The Last Airbender', 2005),
    'The Walking Dead': ('The Walking Dead', 2010),
    'My Hero Academia': ('My Hero Academia', 2016),
    'Dark': ('Dark', 2017),
    'Berlín': ('Berlín', 2023),
}
# Cuando TMDB ordena distinto: título -> (serie, año, temporada, primer capítulo, último)
TRAMOS = {
    'Demon Slayer: Distrito del entretenimiento': ('Demon Slayer: Kimetsu no Yaiba', 2019, 3, 1, 99),
    'Demon Slayer: Aldea de los herreros': ('Demon Slayer: Kimetsu no Yaiba', 2019, 4, 1, 99),
    'Demon Slayer: Entrenamiento de los pilares': ('Demon Slayer: Kimetsu no Yaiba', 2019, 5, 1, 99),
    'Jujutsu Kaisen, temporada 1': ('Jujutsu Kaisen', 2020, 1, 1, 24),
    'Jujutsu Kaisen, temporada 2': ('Jujutsu Kaisen', 2020, 1, 25, 47),
    'Frieren, temporada 1': ('Frieren', 2023, 1, 1, 28),
    'Dune: La profecía': ('Dune: Prophecy', 2024, 1, 1, 6),
}
# La Casa de Papel según las partes de Netflix (TMDB usa otro corte): minutos aproximados
FIJOS = {f'La Casa de Papel, parte {n}': {'min': c * 48, 'caps': c} for n, c in enumerate((13, 9, 8, 8, 10), 1)}

IDIOMAS = ('en-US', 'ja-JP')
SUFIJO = {'temporada': ('Season {}', 'シーズン{}'), 'parte': ('Part {}', 'パート{}')}

def nota(x):
    # Con menos de 5 votos la media no dice nada
    return round(x.get('vote_average') or 0, 1) if x.get('vote_count', 0) >= 5 else 0

@functools.lru_cache(maxsize=None)
def pedir(ruta, idioma='es-MX', **datos):
    datos.update(api_key=CLAVE, language=idioma)
    with urllib.request.urlopen(f'https://api.themoviedb.org/3/{ruta}?' + urllib.parse.urlencode(datos), timeout=30) as r:
        return json.load(r)

def original(clase, ident):
    """Nombre original; si es japonés, añade la lectura en letras latinas."""
    d = pedir(f'{clase}/{ident}')
    nombre = d.get('original_title') or d.get('original_name')
    if d.get('original_language') != 'ja':
        return nombre
    alt = pedir(f'{clase}/{ident}/alternative_titles')
    lista = [t for t in alt.get('titles') or alt.get('results') or [] if t['iso_3166_1'] == 'JP']
    latinos = [t for t in lista if t['title'].isascii()]
    roma = [t for t in latinos if 'rom' in t.get('type', '').lower()] or latinos
    return f"{nombre} ({roma[0]['title']})" if roma and roma[0]['title'] != nombre else nombre

HOY = datetime.date.today().isoformat()

def buscar(tipo, texto, anio):
    campo = 'year' if tipo == 'movie' else 'first_air_date_year'
    res = (pedir(f'search/{tipo}', query=texto, **{campo: anio}) if anio else {}).get('results') or pedir(f'search/{tipo}', query=texto)['results']
    # Primero el que se llama exactamente igual
    igual = [x for x in res if texto.lower() in (str(x.get('name') or x.get('title')).lower(), str(x.get('original_name') or x.get('original_title')).lower())]
    candidatos = igual or res
    # Dos con el mismo nombre (Halloween 1978 y 2018): gana el del año pedido
    mismo = [x for x in candidatos if anio and str(x.get('release_date') or x.get('first_air_date') or '').startswith(str(anio))]
    return (mismo or candidatos or [None])[0]

# Un nombre como "Episodio 3" no dice nada: la página ya numera los capítulos
GENERICO = re.compile(r'^(episodio|capítulo|episode|chapter)\s*\d+$|^第?\s*\d+\s*話$|^エピソード\s*\d+$', re.I)
limpio = lambda t: '' if not t or GENERICO.match(t.strip()) else t.strip()

def nombres_de_capitulos(serie_id, numeros, eps):
    salida = [[limpio(e.get('name')) for e in eps]]
    for idioma in IDIOMAS:
        otros = {e['id']: e.get('name') for n in numeros for e in pedir(f'tv/{serie_id}/season/{n}', idioma)['episodes']}
        salida.append([limpio(otros.get(e['id'])) for e in eps])
    salida.append([e.get('still_path') or '' for e in eps])  # miniatura de cada capítulo
    return salida

def medir(item):
    titulo, anio, tipo = item
    temporada, tramo, sufijo = None, None, None
    texto, a = titulo, anio
    m = re.match(r'(.*), (temporada|parte) (\d+|final)$', titulo)
    if titulo in FIJOS:
        texto, a = 'La casa de papel', 2017
    elif titulo in TRAMOS:
        texto, a, temporada, desde, hasta = TRAMOS[titulo]
        tramo = (desde, hasta)
    elif tipo == 'Serie' and m:
        texto, temporada = m[1], 4 if m[3] == 'final' else int(m[3])
        a = None  # el año del item es el de la temporada
    if m:
        sufijo = (m[2], temporada if m[3] == 'final' else int(m[3]))
    # Las listas generadas dicen con qué nombre y año está la serie en TMDB
    if tipo == 'Serie' and m and m[1] in PISTAS:
        texto, a = PISTAS[m[1]]
    texto, a = AJUSTES.get(texto, (texto, a))
    x = buscar('movie' if tipo == 'Película' else 'tv', texto, a)
    if not x:
        return item, None, 'SIN RESULTADO'
    clase = 'movie' if tipo == 'Película' else 'tv'
    nombre = f"{x.get('title') or x.get('name')} ({(x.get('release_date') or x.get('first_air_date') or '')[:4]})"
    otros = [pedir(f"{clase}/{x['id']}", i) for i in IDIOMAS]
    nombres = [o.get('title') or o.get('name') for o in otros]
    de_origen = original(clase, x['id'])

    if titulo in FIJOS or (m and tipo == 'Serie'):
        n = int(titulo.rsplit(' ', 1)[1]) if titulo.rsplit(' ', 1)[1].isdigit() else 0
        partes = SUFIJO[m[2]]
        nombres = [f'{base} {partes[k].format(n)}' if n else f"{base} {('Final Season', 'ファイナルシーズン')[k]}" for k, base in enumerate(nombres)]
    elif titulo in TRAMOS and temporada > 1:
        arcos = [pedir(f"tv/{x['id']}/season/{temporada}", i).get('name') for i in IDIOMAS]
        if 'Jujutsu' in titulo:
            arcos = ['Season 2', 'シーズン2']
        nombres = [f'{base}: {arco}' for base, arco in zip(nombres, arcos)]

    if titulo in FIJOS:
        return item, dict(FIJOS[titulo], r=nota(x), n=nombres, o=de_origen, i=x.get('poster_path') or ''), 'fijo'
    if tipo == 'Película':
        d = pedir(f"movie/{x['id']}")
        datos = {'f': d.get('release_date') or '', 'min': d['runtime'] or 0, 'r': nota(d), 'n': nombres, 'o': de_origen, 'i': d.get('poster_path') or ''}
        if not d.get('release_date') or d['release_date'] > HOY:
            datos['s'] = 'proxima'
        datos['p'] = plataformas(pedir(f"movie/{x['id']}/watch/providers"))
        datos['c'] = cines(pedir(f"movie/{x['id']}/release_dates"))
        return item, datos, nombre

    serie = pedir(f"tv/{x['id']}")
    numeros = [temporada] if temporada else [s['season_number'] for s in serie['seasons'] if s['season_number'] > 0]
    eps, temporadas = [], []
    for n in numeros:
        try:
            temporadas.append(pedir(f"tv/{x['id']}/season/{n}"))
        except OSError:
            return item, None, f'{nombre}: NO TIENE TEMPORADA {n}'
        eps += temporadas[-1]['episodes']
    if tramo:
        eps = [e for n, e in enumerate(eps, 1) if tramo[0] <= n <= tramo[1]]
    conocidos = [e['runtime'] for e in eps if e.get('runtime')]
    if not conocidos:
        conocidos = serie.get('episode_run_time') or []
    media = round(sum(conocidos) / len(conocidos)) if conocidos else 0
    notas = [nota(e) for e in eps]
    validas = [v for v in notas if v]
    if temporada and not tramo and temporadas[0].get('vote_average'):
        general = round(temporadas[0]['vote_average'], 1)
    elif temporada:
        general = round(sum(validas) / len(validas), 1) if validas else 0
    else:
        general = nota(serie)
    datos = {'min': sum(e.get('runtime') or media for e in eps), 'caps': len(eps), 'r': general, 'n': nombres, 'o': de_origen}
    datos['f'] = min((e['air_date'] for e in eps if e.get('air_date')), default='')
    datos['i'] = (temporada and not tramo and temporadas[0].get('poster_path')) or serie.get('poster_path') or ''
    datos['_ep'] = nombres_de_capitulos(x['id'], numeros, eps)
    datos['p'] = plataformas(pedir(f"tv/{x['id']}/watch/providers"))
    if validas:
        datos['e'] = notas
    emitidos = sum(1 for e in eps if e.get('air_date') and e['air_date'] <= HOY)
    if not emitidos:
        datos['s'] = 'proxima'
    elif emitidos < len(eps):
        datos.update(s='emision', al=emitidos)
    elif serie.get('status') in ('Ended', 'Canceled'):
        datos['s'] = 'terminada'
    else:
        datos['s'] = 'sigue'
    return item, datos, nombre

items, PISTAS = {}, {}
for ruta in sorted(glob.glob(str(RAIZ / 'listas' / '*' / '*.js'))):
    texto = pathlib.Path(ruta).read_text(encoding='utf-8')
    lista = json.loads(texto[texto.index('(') + 1:texto.rindex(')')])
    for i in lista['items']:
        if lista.get('buscar', [''])[0] == 'tv':
            PISTAS[i['titulo'].split(', temporada')[0]] = tuple(lista['buscar'][1:])
        items[(i['titulo'], i['anio'], i['tipo'])] = 1

duraciones = {}
if '--nuevos' in sys.argv:
    previo = (RAIZ / 'listas' / 'duraciones.js').read_text(encoding='utf-8')
    duraciones = json.loads(previo[previo.index('{'):previo.rindex('}') + 1])
    items = [i for i in items if f'{i[0]}|{i[1]}' not in duraciones]
with ThreadPoolExecutor(8) as hilos:
    for (titulo, anio, tipo), d, nombre in hilos.map(medir, items):
        if d:
            duraciones[f'{titulo}|{anio}'] = d
        if not d:
            print(f"{titulo} [{anio}] => {nombre}")
# Los nombres van aparte: solo los carga la página de una lista
destino = RAIZ / 'listas' / 'capitulos.js'
capitulos = {}
if '--nuevos' in sys.argv and destino.exists():
    previo = destino.read_text(encoding='utf-8')
    capitulos = json.loads(previo[previo.index('{'):previo.rindex('}') + 1])
for clave, d in duraciones.items():
    if '_ep' in d:
        capitulos[clave] = d.pop('_ep')
destino.write_text('// Generado por herramientas/duraciones.py. Nombres: español, inglés, japonés.\nconst CAPITULOS = ' + json.dumps(capitulos, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(duraciones), 'títulos con datos')
(RAIZ / 'listas' / 'duraciones.js').write_text(
    '// Generado por herramientas/duraciones.py. Datos de TMDB.\nconst DURACIONES = ' + json.dumps(duraciones, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')

