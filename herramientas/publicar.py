"""Publicar y borrar listas en los archivos del proyecto. Lo usa administrar.py."""
import json, pathlib, re, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CATALOGO = RAIZ / 'listas' / 'catalogo.js'

def datos(programa):
    subprocess.run([sys.executable, str(RAIZ / 'herramientas' / programa), '--nuevos'], check=True)

def publicar(d):
    if d.get('categoria') not in ('peliculas', 'series', 'anime') or not re.fullmatch(r'[a-z0-9-]+', str(d.get('id', ''))) or not d.get('items'):
        raise ValueError('La lista no es válida.')
    ruta = f"listas/{d['categoria']}/{d['id']}.js"
    (RAIZ / ruta).write_text('registrar(' + json.dumps(d, ensure_ascii=False, indent=2) + ');\n', encoding='utf-8')
    texto = CATALOGO.read_text(encoding='utf-8')
    if ruta not in texto:
        CATALOGO.write_text(texto.replace('];', f"  '{ruta}',\n];"), encoding='utf-8')
    datos('duraciones.py')
    datos('imagenes.py')

def borrar(ident):
    """Saca la lista del catálogo. El archivo va a papelera/ por si quieres recuperarlo."""
    texto = CATALOGO.read_text(encoding='utf-8')
    linea = re.search(rf"  '(listas/(?:peliculas|series|anime)/{re.escape(ident)}\.js)',\n", texto)
    if not linea or not re.fullmatch(r'[a-z0-9-]+', ident):
        raise ValueError('No encontré esa lista.')
    archivo = RAIZ / linea[1]
    papelera = RAIZ / 'papelera'
    papelera.mkdir(exist_ok=True)
    if archivo.exists():
        archivo.replace(papelera / archivo.name)
    CATALOGO.write_text(texto.replace(linea[0], ''), encoding='utf-8')
