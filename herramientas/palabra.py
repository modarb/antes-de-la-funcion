"""Cambia la palabra secreta que muestra "Crear lista". Solo guarda su huella, no la palabra.
Uso, desde la carpeta del proyecto:  python herramientas/palabra.py"""
import getpass, hashlib, pathlib, re

ruta = pathlib.Path(__file__).resolve().parent.parent / 'js' / 'config.js'
palabra = getpass.getpass('Palabra secreta nueva (no se ve al escribir): ').strip()
if len(palabra) < 8 or ' ' in palabra:
    raise SystemExit('Usa 8 caracteres o más, sin espacios.')
huella = hashlib.sha256(palabra.encode()).hexdigest()
texto = ruta.read_text(encoding='utf-8')
ruta.write_text(re.sub(r"HUELLA_SECRETA = '[0-9a-f]*'", f"HUELLA_SECRETA = '{huella}'", texto), encoding='utf-8')
print('Listo. Entra con index.html#tu-palabra')
