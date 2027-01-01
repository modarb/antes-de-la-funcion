"""Añade a cada lista las películas de sus sagas que faltan, según las colecciones de TMDB.
Uso:  python herramientas/franquicias.py          (solo muestra lo que falta)
      python herramientas/franquicias.py --escribir"""
import datetime, functools, glob, json, os, pathlib, re, sys, urllib.parse, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CLAVE = os.environ.get('TMDB_KEY') or (RAIZ / 'tmdb.txt').read_text().strip()
HOY = datetime.date.today().isoformat()
# La propia película que la gente quiere ver, y repetidas que TMDB llama de otra forma
NO_AGREGAR = {'Demon Slayer: Kimetsu no Yaiba Castillo infinito', 'Avatar: Fuego y ceniza', 'Avengers: Doomsday', 'Creed III',
    'Duna: Parte tres', 'El diablo viste a la moda 2', 'Frozen III', 'Gladiador II', 'Jumanji: En el mundo real',
    'Kingsman: El círculo dorado', 'Moana 2', 'Shrek 5', 'Spider-Man: Más allá del Spider-Verso', 'Super Mario Galaxy: La película',
    'Batman: Parte 2', 'Top Gun: Maverick', 'Toy Story 5', 'Zootopia 2', 'John Wick 2: Un Nuevo Día para Matar',
    'El hobbit 3: La batalla de los cinco ejércitos', 'Revival of Evangelion', 'Attack on Titan, temporada 4', *[f'Demon Slayer, temporada {n}' for n in (2, 3, 4, 5)], 'Evangelion: Death (True)²'}

@functools.lru_cache(maxsize=None)
def pedir(ruta, **datos):
    datos.update(api_key=CLAVE, language='es-MX')
    with urllib.request.urlopen(f'https://api.themoviedb.org/3/{ruta}?' + urllib.parse.urlencode(datos), timeout=30) as r:
        return json.load(r)

def hallar(titulo, anio):
    res = pedir('search/movie', query=titulo, year=anio)['results']
    igual = [x for x in res if titulo.lower() == x['title'].lower()]
    return (igual or res or [None])[0]

for ruta in sorted(glob.glob(str(RAIZ / 'listas' / '*' / '*.js'))):
    texto = pathlib.Path(ruta).read_text(encoding='utf-8')
    d = json.loads(texto[texto.index('(') + 1:texto.rindex(')')])
    tengo, colecciones = set(), {}
    for i in d['items']:
        if i['tipo'] != 'Película':
            continue
        x = hallar(i['titulo'], i['anio'])
        if not x:
            continue
        tengo.add(x['id'])
        c = pedir(f"movie/{x['id']}").get('belongs_to_collection')
        if c:
            colecciones[c['id']] = c['name']
    ultimo = max((i['anio'] or 0 for i in d['items']), default=0)
    nuevas = []
    for c in colecciones:
        for p in pedir(f'collection/{c}')['parts']:
            fecha = p.get('release_date') or ''
            anio = int(fecha[:4]) if fecha else 0
            repetida = any(i['titulo'].lower() == p['title'].lower() and i['anio'] == anio for i in d['items'])
            # Sin fecha o sin votos ya estrenada: cortos, especiales o proyectos sin confirmar
            if p['title'] in NO_AGREGAR or p['id'] in tengo or repetida or not anio or (fecha <= HOY and p.get('vote_count', 0) < 50):
                continue
            tengo.add(p['id'])
            nuevas.append({'titulo': p['title'], 'anio': anio, 'tipo': 'Película', 'nivel': 'opcional' if anio < ultimo else 'extra', 'porque': '', 'rama': 'conectada' if anio < ultimo else 'secuela'})
    # Temporadas que faltan de las series que ya están
    series = {}
    for i in d['items']:
        m = re.match(r'(.*), temporada (\d+)$', i['titulo'])
        if i['tipo'] == 'Serie' and m:
            series.setdefault(m[1], {})[int(m[2])] = i
    for nombre, hay in series.items():
        res = pedir('search/tv', query=nombre)['results']
        igual = [x for x in res if nombre.lower() == x['name'].lower()]
        if not res:
            continue
        for t in pedir(f"tv/{(igual or res)[0]['id']}")['seasons']:
            n, fecha = t['season_number'], t.get('air_date') or ''
            if f'{nombre}, temporada {n}' not in NO_AGREGAR and n > 0 and n not in hay and fecha and fecha <= HOY and t.get('episode_count'):
                nuevas.append({'titulo': f'{nombre}, temporada {n}', 'anio': int(fecha[:4]), 'tipo': 'Serie', 'nivel': 'opcional' if n < max(hay) else 'extra', 'porque': '', 'rama': 'secuela'})
    if not nuevas:
        continue
    print(d['id'], '<-', ' | '.join(f"{n['titulo']} ({n['anio']}, {n['nivel']})" for n in nuevas), '  [', ', '.join(colecciones.values()), ']')
    if '--escribir' in sys.argv:
        d['items'] += nuevas
        pathlib.Path(ruta).write_text('registrar(' + json.dumps(d, ensure_ascii=False, indent=2) + ');\n', encoding='utf-8')
