"""Busca en TMDB la imagen de cada lista y la anota en listas/imagenes.js.
Uso, desde la carpeta del proyecto:  python herramientas/imagenes.py
La clave se lee de tmdb.txt, que no se sube a GitHub."""
import os, glob, json, pathlib, sys, urllib.parse, urllib.request

import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from concurrent.futures import ThreadPoolExecutor
from paises import cines, plataformas

RAIZ = pathlib.Path(__file__).resolve().parent.parent
# En GitHub la clave llega como secreto; en tu PC se lee de tmdb.txt
CLAVE = os.environ.get('TMDB_KEY') or (RAIZ / 'tmdb.txt').read_text().strip()

# Cuando el nombre de la lista no sirve para buscar: (tipo, texto, año)
AJUSTES = {
    'frozen-3': ('movie', 'Frozen II', 2019),
    'dark': ('tv', 'Dark', 2017),
    'my-hero-academia': ('tv', 'My Hero Academia', 2016),
    'como-entrenar-a-tu-dragon': ('movie', 'How to Train Your Dragon', 2010),
    'avengers-doomsday': ('movie', 'Avengers: Doomsday', None),
    'dutton-ranch': ('tv', 'Dutton Ranch', None),
    'demon-slayer-castillo-infinito': ('movie', 'Demon Slayer Infinity Castle', 2025),
    'la-casa-de-papel': ('tv', 'La casa de papel', 2017),
    'star-wars': ('movie', 'Star Wars', 1977),
    'breaking-bad': ('tv', 'Breaking Bad', 2008),
    'john-wick': ('movie', 'John Wick', 2014),
    'el-senor-de-los-anillos': ('movie', 'El señor de los anillos: La comunidad del anillo', 2001),
    'dune-parte-tres': ('movie', 'Dune: Part Three', None),
    'harry-potter': ('movie', 'Harry Potter y la piedra filosofal', 2001),
    'alien': ('movie', 'Alien', 1979),
    'jumanji-3': ('movie', 'Jumanji: Open World', None),
    'jurassic': ('movie', 'Jurassic World', 2015),
    'mi-villano-favorito': ('movie', 'Despicable Me', 2010),
    'the-batman-2': ('movie', 'The Batman', 2022),
    'spider-verse': ('movie', 'Spider-Man: Across the Spider-Verse', 2023),
    'matrix': ('movie', 'The Matrix', 1999),
    'piratas-del-caribe': ('movie', 'Pirates of the Caribbean: The Curse of the Black Pearl', 2003),
    'indiana-jones': ('movie', 'Raiders of the Lost Ark', 1981),
    'rapidos-y-furiosos': ('movie', 'Fast Five', 2011),
    'terminator-2': ('movie', 'Terminator 2: Judgment Day', 1991),
    'super-mario': ('movie', 'The Super Mario Galaxy Movie', 2026),
    'zootopia': ('movie', 'Zootopia 2', 2025),
    'moana': ('movie', 'Moana 2', 2024),
    'juego-de-tronos': ('tv', 'Game of Thrones', 2011),
    'cobra-kai': ('tv', 'Cobra Kai', 2018),
    'la-leyenda-de-korra': ('tv', 'The Legend of Korra', 2012),
    'vikingos-valhalla': ('tv', 'Vikings: Valhalla', 2022),
    'dragon-ball': ('tv', 'Dragon Ball Daima', 2024),
    'naruto-boruto': ('tv', 'Naruto Shippuden', 2007),
    'chainsaw-man-reze': ('movie', 'Chainsaw Man Reze', 2025),
    'frieren': ('tv', 'Frieren', 2023),
    'evangelion': ('tv', 'Neon Genesis Evangelion', 1995),
}

def buscar(tipo, texto, anio):
    datos = {'api_key': CLAVE, 'query': texto, 'language': 'es-MX'}
    if anio:
        datos['year' if tipo == 'movie' else 'first_air_date_year'] = anio
    url = f'https://api.themoviedb.org/3/search/{tipo}?' + urllib.parse.urlencode(datos)
    with urllib.request.urlopen(url, timeout=30) as r:
        return [x for x in json.load(r)['results'] if x.get('backdrop_path') or x.get('poster_path')]

# Géneros de TMDB, con las claves que usa el filtro de la portada
GENERO = {28:['accion'], 12:['aventura'], 16:['animacion'], 35:['comedia'], 80:['crimen'], 18:['drama'], 10751:['familia'], 14:['fantasia'],
    27:['terror'], 36:['historia'], 37:['western'], 10752:['guerra'], 10768:['guerra'], 10402:['musical'], 9648:['misterio'], 10749:['romance'], 878:['cienciaficcion'], 53:['suspenso'], 10762:['familia'],
    10759:['accion', 'aventura'], 10765:['fantasia', 'cienciaficcion']}
PALABRAS = {'shounen':'shonen', 'shonen':'shonen', 'seinen':'seinen', 'shoujo':'shojo', 'shojo':'shojo', 'josei':'josei', 'isekai':'isekai'}
# Subgéneros: palabra clave de TMDB -> filtro
SUBGENEROS = {'superhero':'superheroes', 'zombie':'zombis', 'vampire':'vampiros', 'spy':'espias', 'espionage':'espias', 'martial arts':'artesmarciales',
    'sports':'deportes', 'biography':'biografia', 'based on true story':'hechosreales', 'romcom':'comediaromantica', 'romantic comedy':'comediaromantica',
    'slasher':'slasher', 'supernatural':'sobrenatural', 'psychological thriller':'psicologico', 'dystopia':'apocalipsis', 'post-apocalyptic future':'apocalipsis',
    'time travel':'tiempo', 'space':'espacio', 'space opera':'espacio', 'magic':'magia', 'high school':'escolar', 'police':'policial', 'detective':'policial',
    'courtroom':'abogados', 'lawyer':'abogados', 'hospital':'medicos', 'doctor':'medicos', 'sitcom':'sitcom', 'mafia':'mafia', 'gangster':'mafia',
    'pirate':'piratas', 'monster':'monstruos', 'robot':'robots', 'christmas':'navidad', 'survival':'supervivencia', 'serial killer':'asesinos', 'heist':'atracos'}
# TMDB no marca a muchos de los más conocidos
PUBLICO = {
    'shonen': 'attack-on-titan jujutsu-kaisen demon-slayer-castillo-infinito my-hero-academia naruto-boruto one-punch-man dragon-ball frieren chainsaw-man-reze death-note fullmetal-alchemist-brotherhood hunter-hunter bleach haikyu bluelock spy-family solo-leveling dr-stone the-promised-neverland mob-psycho-100 black-clover fairy-tail fire-force dan-da-dan yu-yu-hakusho slam-dunk kaiju-no-8 sakamoto-days inuyasha one-piece',
    'seinen': 'tokyo-ghoul vinland-saga kaguya-sama-love-is-war oshi-no-ko cowboy-bebop evangelion',
    'shojo': 'fruits-basket sailor-moon',
}
imagenes, notas, nombres, originales, fichas, generos = {}, {}, {}, {}, {}, {}
if '--nuevos' in sys.argv and (RAIZ / 'listas' / 'imagenes.js').exists():
    for linea in (RAIZ / 'listas' / 'imagenes.js').read_text(encoding='utf-8').split('\nconst '):
        for nombre, destino in (('IMAGENES', imagenes), ('NOTAS', notas), ('NOMBRES', nombres), ('ORIGINALES', originales), ('FICHAS', fichas), ('GENEROS', generos)):
            if nombre + ' = ' in linea:
                destino.update(json.loads(linea[linea.index('{'):linea.rindex('}') + 1]))

def consultar(ruta):
    with urllib.request.urlopen(f'https://api.themoviedb.org/3/{ruta}?' + urllib.parse.urlencode({'api_key': CLAVE}), timeout=30) as r:
        return json.load(r)

def latino(tipo, ident):
    url = f'https://api.themoviedb.org/3/{tipo}/{ident}/alternative_titles?' + urllib.parse.urlencode({'api_key': CLAVE})
    with urllib.request.urlopen(url, timeout=30) as r:
        alt = json.load(r)
    jp = [t for t in alt.get('titles') or alt.get('results') or [] if t['iso_3166_1'] == 'JP' and t['title'].isascii()]
    return ([t for t in jp if 'rom' in t.get('type', '').lower()] or jp or [{}])[0].get('title')
def procesar(ruta):
    texto = pathlib.Path(ruta).read_text(encoding='utf-8')
    d = json.loads(texto[texto.index('(') + 1:texto.rindex(')')])
    if '--nuevos' in sys.argv and d['id'] in imagenes:
        return
    tipo, consulta, anio = d.get('buscar') or AJUSTES.get(d['id'], ('movie' if d['categoria'] == 'peliculas' else 'tv', d['titulo'], None))
    hallados = buscar(tipo, consulta, anio)
    if not hallados:
        print(f"SIN IMAGEN  {d['id']}")
        return
    x = hallados[0]
    foto = x.get('backdrop_path')
    imagenes[d['id']] = 'https://image.tmdb.org/t/p/' + ('w780' + foto if foto else 'w500' + x['poster_path'])
    if x.get('vote_count', 0) >= 5:
        notas[d['id']] = round(x['vote_average'], 1)
    otros = []
    for idioma in ('en-US', 'ja-JP'):
        url = f"https://api.themoviedb.org/3/{tipo}/{x['id']}?" + urllib.parse.urlencode({'api_key': CLAVE, 'language': idioma})
        with urllib.request.urlopen(url, timeout=30) as r:
            o = json.load(r)
        otros.append(o.get('title') or o.get('name'))
    nombres[d['id']] = otros
    origen = x.get('original_title') or x.get('original_name')
    if x.get('original_language') == 'ja':
        roma = latino(tipo, x['id'])
        origen = f'{origen} ({roma})' if roma and roma != origen else origen
    originales[d['id']] = origen
    fichas[d['id']] = {'p': plataformas(consultar(f"{tipo}/{x['id']}/watch/providers")),
                       'c': cines(consultar(f"movie/{x['id']}/release_dates")) if tipo == 'movie' else {}}
    claves = [g for n in x.get('genre_ids', []) for g in GENERO.get(n, [])]
    if d['categoria'] != 'anime':
        k = consultar(f"{tipo}/{x['id']}/keywords")
        claves += [SUBGENEROS[w['name'].lower()] for w in k.get('results') or k.get('keywords') or [] if w['name'].lower() in SUBGENEROS]
    if d['categoria'] == 'anime':
        k = consultar(f"{tipo}/{x['id']}/keywords")
        claves += [PALABRAS[w['name'].lower()] for w in k.get('results') or k.get('keywords') or [] if w['name'].lower() in PALABRAS]
        claves += [publico for publico, ids in PUBLICO.items() if d['id'] in ids.split()]
    generos[d['id']] = list(dict.fromkeys(claves))
    fecha = x.get('release_date') or x.get('first_air_date') or ''
    print(f"{d['id']}  ->  {x.get('title') or x.get('name')} ({fecha[:4]})")

# Varias a la vez: con cientos de listas, una por una tarda demasiado
with ThreadPoolExecutor(8) as hilos:
    list(hilos.map(procesar, sorted(glob.glob(str(RAIZ / 'listas' / '*' / '*.js')))))

(RAIZ / 'listas' / 'imagenes.js').write_text(
    '// Generado por herramientas/imagenes.py. Imágenes de TMDB.\nconst IMAGENES = ' + json.dumps(dict(sorted(imagenes.items())), indent=2) + ';\nconst NOTAS = ' + json.dumps(dict(sorted(notas.items()))) + ';\nconst NOMBRES = ' + json.dumps(dict(sorted(nombres.items())), ensure_ascii=False) + ';\nconst ORIGINALES = ' + json.dumps(dict(sorted(originales.items())), ensure_ascii=False) + ';\nconst FICHAS = ' + json.dumps(dict(sorted(fichas.items())), ensure_ascii=False, separators=(',', ':')) + ';\nconst GENEROS = ' + json.dumps(dict(sorted(generos.items())), separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(imagenes), 'imágenes')
