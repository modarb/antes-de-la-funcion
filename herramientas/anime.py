"""Géneros, temas y público (shonen, seinen...) de cada anime, según AniList (gratis, sin clave).
Uso:  python herramientas/anime.py          (--nuevos: solo los que faltan)"""
import glob, json, pathlib, sys, time, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DESTINO = RAIZ / 'listas' / 'generos-anime.js'
GENERO = {'Action':'accion', 'Adventure':'aventura', 'Comedy':'comedia', 'Drama':'drama', 'Fantasy':'fantasia', 'Horror':'terror',
    'Mahou Shoujo':'magicalgirl', 'Mecha':'mecha', 'Music':'musical', 'Mystery':'misterio', 'Psychological':'psicologico', 'Romance':'romance',
    'Sci-Fi':'cienciaficcion', 'Slice of Life':'slicelife', 'Sports':'deportes', 'Supernatural':'sobrenatural', 'Thriller':'suspenso'}
PUBLICO = {'Shounen':'shonen', 'Seinen':'seinen', 'Shoujo':'shojo', 'Josei':'josei', 'Kids':'kodomo'}
TEMA = {'Isekai':'isekai', 'School':'escolar', 'Martial Arts':'artesmarciales', 'Military':'guerra', 'Historical':'historia', 'Vampire':'vampiros',
    'Super Power':'superpoderes', 'Samurai':'samurais', 'Time Manipulation':'tiempo', 'Cyberpunk':'cyberpunk', 'Post-Apocalyptic':'apocalipsis',
    'Female Harem':'harem', 'Male Harem':'harem', 'Reincarnation':'reencarnacion', 'Zombie':'zombis', 'Magic':'magia'}

def consultar(nombres):
    consulta = 'query(' + ','.join(f'$n{k}:String' for k in range(len(nombres))) + '){' + ''.join(
        f'a{k}:Page(perPage:1){{media(search:$n{k},type:ANIME,sort:SEARCH_MATCH){{genres tags{{name rank}}}}}}' for k in range(len(nombres))) + '}'
    cuerpo = json.dumps({'query': consulta, 'variables': {f'n{k}': n for k, n in enumerate(nombres)}}).encode()
    peticion = urllib.request.Request('https://graphql.anilist.co', cuerpo, {'Content-Type': 'application/json', 'User-Agent': 'antes-de-la-funcion'})
    for intento in range(5):
        try:
            with urllib.request.urlopen(peticion, timeout=40) as r:
                return json.load(r)['data']
        except OSError:
            if intento == 4:
                raise
            time.sleep(30)  # AniList limita las consultas por minuto

hechos = {}
if '--nuevos' in sys.argv and DESTINO.exists():
    t = DESTINO.read_text(encoding='utf-8')
    hechos = json.loads(t[t.index('{'):t.rindex('}') + 1])
faltan = []
for ruta in sorted(glob.glob(str(RAIZ / 'listas' / 'anime' / '*.js'))):
    t = pathlib.Path(ruta).read_text(encoding='utf-8')
    d = json.loads(t[t.index('(') + 1:t.rindex(')')])
    if d['id'] not in hechos:
        faltan.append((d['id'], d.get('buscar', [0, d['titulo']])[1]))
for k in range(0, len(faltan), 8):
    grupo = faltan[k:k + 8]
    datos = consultar([n for _, n in grupo])
    for j, (ident, nombre) in enumerate(grupo):
        media = datos[f'a{j}']['media']
        if not media:
            print('SIN DATOS', ident, nombre)
            continue
        m = media[0]
        claves = [GENERO[g] for g in m['genres'] if g in GENERO]
        # Los temas poco votados no describen la serie; el público se acepta con menos votos
        claves += [TEMA[x['name']] for x in m['tags'] if x['name'] in TEMA and x['rank'] >= 60]
        claves += [PUBLICO[x['name']] for x in m['tags'] if x['name'] in PUBLICO and x['rank'] >= 30]
        hechos[ident] = list(dict.fromkeys(claves))
    time.sleep(2.5)
DESTINO.write_text('// Generado por herramientas/anime.py. Datos de AniList.\nconst GENEROS_ANIME = ' + json.dumps(dict(sorted(hechos.items())), separators=(',', ':')) + ';\n', encoding='utf-8', newline='\n')
print(len(hechos), 'animes')
