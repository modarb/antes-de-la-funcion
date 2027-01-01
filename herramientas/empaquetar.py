"""Junta las listas en un solo archivo y separa los nombres de capítulos por lista,
para que la página cargue rápido aunque haya cientos."""
import json, pathlib, re, shutil

LISTAS = pathlib.Path(__file__).resolve().parent.parent / 'listas'
rutas = re.findall(r"'(listas/[a-z]+/[a-z0-9-]+\.js)'", (LISTAS / 'catalogo.js').read_text(encoding='utf-8'))
texto = (LISTAS / 'capitulos.js').read_text(encoding='utf-8')
capitulos = json.loads(texto[texto.index('{'):texto.rindex('}') + 1])
# Fuera de listas/: ahí cada subcarpeta se lee como listas
destino = LISTAS.parent / 'capitulos'
shutil.rmtree(destino, ignore_errors=True)
destino.mkdir()
paquete = {}
for ruta in rutas:
    t = (LISTAS.parent / ruta).read_text(encoding='utf-8')
    d = paquete[ruta] = json.loads(t[t.index('(') + 1:t.rindex(')')])
    suyos = {k: capitulos[k] for k in (f"{i['titulo']}|{i['anio']}" for i in d['items']) if k in capitulos}
    if suyos:
        (destino / f"{d['id']}.js").write_text('Object.assign(CAPITULOS, ' + json.dumps(suyos, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf-8', newline='\n')
(LISTAS / 'todas.js').write_text('// Generado por herramientas/empaquetar.py\nconst PAQUETE = ' + json.dumps(paquete, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8', newline='\n')
print(len(paquete), 'listas empaquetadas')
