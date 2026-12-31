"""Abre el sitio en tu PC con los botones Publicar y Eliminar. Solo responde en esta computadora."""
import functools, http.server, json, pathlib, sys, webbrowser

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from publicar import RAIZ, borrar, publicar

PUERTO = 8765
DIRECCION = f'127.0.0.1:{PUERTO}'
PRIVADO = ('tmdb.txt', 'herramientas', 'papelera', '.git')

class Manejador(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        partes = pathlib.Path(self.translate_path(self.path)).resolve().parts
        if self.headers.get('Host') != DIRECCION or any(p.lower().startswith(PRIVADO) for p in partes[len(RAIZ.parts):]):
            self.send_error(404)
            return None
        return super().send_head()

    def do_POST(self):
        # La cabecera propia impide que otra página web dé órdenes a este programa
        if self.headers.get('Host') != DIRECCION or self.headers.get('X-Admin') != '1':
            return self.send_error(403)
        try:
            cuerpo = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
            if self.path == '/api/publicar':
                publicar(cuerpo)
            elif self.path == '/api/borrar':
                borrar(cuerpo['id'])
            else:
                return self.send_error(404)
            estado, respuesta = 200, {'ok': True}
        except Exception as e:
            print('Error:', e)
            estado, respuesta = 400, {'error': str(e)}
        self.send_response(estado)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(respuesta).encode())

if __name__ == '__main__':
    servidor = http.server.ThreadingHTTPServer(('127.0.0.1', PUERTO), functools.partial(Manejador, directory=str(RAIZ)))
    print(f'Administrador abierto en http://{DIRECCION}/index.html\nCierra esta ventana para terminar.')
    if '--sin-navegador' not in sys.argv:
        webbrowser.open(f'http://{DIRECCION}/index.html')
    servidor.serve_forever()
