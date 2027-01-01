"""Dónde ver cada título y fechas de cine, para los países del selector."""
import datetime, time, urllib.error, urllib.request

_abrir = urllib.request.urlopen
def _con_reintentos(*a, **k):
    for intento in range(5):
        try:
            return _abrir(*a, **k)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or intento == 4:
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if intento == 4:
                raise
        time.sleep(2 ** intento)
urllib.request.urlopen = _con_reintentos

PAISES = ('PE', 'MX', 'AR', 'BO', 'CL', 'CO', 'EC', 'ES', 'US', 'JP')
RECIENTE = (datetime.date.today() - datetime.timedelta(days=75)).isoformat()

def plataformas(respuesta):
    """Solo suscripción o gratis. Datos de JustWatch a través de TMDB."""
    salida = {}
    for pais in PAISES:
        d = respuesta.get('results', {}).get(pais, {})
        nombres = [p['provider_name'] for t in ('flatrate', 'free', 'ads') for p in d.get(t, [])]
        # Quita variantes del mismo servicio ("Netflix with Ads", canales de Amazon...)
        limpios = [n for n in dict.fromkeys(nombres) if not any(x in n for x in ('with Ads', ' Channel', 'Standard'))]
        if limpios:
            salida[pais] = limpios[:4]
    return salida

def cines(respuesta):
    """Fecha de estreno en cines por país, si es reciente o futura."""
    salida = {}
    for r in respuesta.get('results', []):
        fechas = [f['release_date'][:10] for f in r['release_dates'] if f['type'] in (2, 3)]
        if r['iso_3166_1'] in PAISES and fechas and min(fechas) >= RECIENTE:
            salida[r['iso_3166_1']] = min(fechas)
    return salida
