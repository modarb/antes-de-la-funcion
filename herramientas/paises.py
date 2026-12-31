"""Dónde ver cada título y fechas de cine, para los países del selector."""
import datetime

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
