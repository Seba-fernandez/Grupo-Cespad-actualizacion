"""Mezcla: música a 120 BPM + voz por frases sobre los cortes + efectos sincronizados. REEL_DIR=... python mezclar.py"""
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve
S = os.environ['REEL_DIR']; SR = 48000; D = 18.5; HUECO = float(os.environ.get('HUECO', .6)); N = int(D * SR); rng = np.random.default_rng(7)
def cargar(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/gen/{f}', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
    return x.astype(np.float64)
db = lambda d: 10 ** (d / 20)
filt = lambda x, t, f: sosfilt(butter(2, f, t, fs=SR, output='sos'), x, axis=0)
def fund(x, a=.004, b=.02):
    a, b = int(a*SR), int(b*SR); x = x.copy(); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
def rms(x):
    e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(4800) / 4800, 'same')); return np.sqrt((e[e > e.max() * .25] ** 2).mean())
def sumar(b, x, t, g=1.):
    i = int(t * SR); j = max(0, -i); i = max(0, i); x = x[j:j + N - i]; b[i:i + len(x)] += x * g
def sala(x, seg, corte=5000):
    n = int(seg * SR); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 6.9 / seg)[:, None]; ir = filt(ir, 'low', corte); ir /= np.sqrt((ir ** 2).sum(0))
    return np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)
mus, voz, fx = (np.zeros((N, 2)) for _ in range(3))
# música: el tema ya cae en la grilla; silencio de 8.5 a 11
m = cargar('musica1.mp3'); m *= db(-17.5) / rms(m[:8 * SR])
a = fund(m[:int(8.5 * SR)], .001, .012); sumar(mus, a, 0); sumar(mus, sala(a[-int(.5 * SR):], 1.4), 8.0, .30)
b = m[11 * SR: int(18.5 * SR)].copy(); k = int(1.6 * SR); b[-k:] *= (np.linspace(1, 0, k) ** 1.5)[:, None]; sumar(mus, fund(b, .001, .01), 11.0, 1.12)
# voz: cada frase se nivela sola y entra justo después del corte
v = cargar('voz-uriel.mp3'); v = filt(v, 'high', 85)
mc = filt(cargar('marca.wav'), 'high', 85)                        # toma aparte: «Grupo CESPAD» con la D bien dicha
FR = [(.12, 1.42, .22), (2.02, 3.12, 2.14), (3.55, 4.76, 3.64), (4.90, 6.20, 5.62), (6.34, 7.86, 7.08), (8.16, 9.40, 8.82), (None, None, 11.06), (11.30, 14.05, 12.62), (14.32, 16.04, 15.72)]
for i, (p, q, t) in enumerate(FR):
    x = fund(mc if p is None else v[int(p*SR):int(q*SR)], .02, .05); x *= db(-16) / rms(x)
    x = np.sign(x) * np.where(np.abs(x) > .25, .25 + (np.abs(x) - .25) * .45, np.abs(x)) * 1.12     # compresión suave
    x = x + .16 * filt(x, 'high', 3500); g = db(-3.0) if i == 5 else 1.
    sumar(voz, x, t, g); sumar(voz, sala(x, 1.6 if i == 5 else .7), t, .16 if i == 5 else .055)
# efectos (tiempo = momento del golpe; se descuenta el ataque del archivo)
def efe(f, t, g, at=0., rec=None, grave=None, agudo=None):
    x = cargar(f'x-{f}.mp3'); x /= np.abs(x).max()
    if rec: x = x[:int(rec*SR)]
    if grave: x = filt(x, 'high', grave)
    if agudo: x = filt(x, 'low', agudo)
    sumar(fx, fund(x, .001, .08), t - at, db(g))
efe('padel', .0, -7, .060); efe('tenis', 2.0, -10, .45); efe('tenis', 2.02, -15, .9)
efe('gol', 3.5, -13, 0, 2.1); efe('rugby', 5.5, -5, .184); efe('hockey', 7.0, -4, .636)
imp = cargar('x-impacto.mp3'); imp /= np.abs(imp).max()
for t, g, r in ((0, -14, 1.2), (2, -17, .8), (3.5, -16, .9), (5.5, -13, 1.2), (7, -17, .8), (11, -8, 1.0), (15.5, -6, 3.)):
    x = imp[:int(r*SR)].copy(); x *= np.exp(-np.arange(len(x)) / SR * 2.2 / r)[:, None]; sumar(fx, fund(x, .0005, .2), t - .008, db(g))
for t in (2, 3.5, 5.5, 7, 13, 15.5): efe('whoosh', t, -15, .27)
for i, t in enumerate((13.5, 14, 14.5, 15)): efe('whoosh', t + .04, -16, .2); efe('padel', t, -17, .06, .35)
sub = lambda t: np.sin(2*np.pi*(46*t + 34*(1-np.exp(-t*22))/22)) * np.exp(-t*4.2)
for t, g in ((0, -12), (5.5, -10), (11, -7.5), (15.5, -8)): tt = np.arange(int(1.1*SR))/SR; sumar(fx, np.repeat(sub(tt)[:, None], 2, 1), t, db(g))
am = cargar('x-amb.mp3'); am *= db(-37) / rms(am); am = am[int(.3*SR):int(3.2*SR)]; sumar(fx, fund(am, .25, .35), 8.35)
r = imp[:int(1.0*SR)][::-1].copy(); r *= (np.linspace(0, 1, len(r)) ** 2.5)[:, None]; sumar(fx, filt(r, 'high', 150), 10.0, db(-9))  # aire hacia el golpe
# la música baja cuando habla la voz
e = np.abs(voz).max(1); k = int(.02*SR); e = np.convolve(e, np.ones(k)/k, 'same'); al = np.exp(-1/(.16*SR)); s = np.empty(N); y = 0.
for i in range(N): y = e[i] if e[i] > y else y*al + e[i]*(1-al); s[i] = y
duck = np.convolve(1 - .52*np.clip(s/.10, 0, 1), np.ones(960)/960, 'same')[:, None]
# «CESPAD» necesita aire: música y golpe se corren mientras se dice la marca
lugar = np.interp(np.arange(N) / SR, (11.10, 11.24, 12.42, 12.60), (1, HUECO, HUECO, 1))[:, None]
mix = (mus*duck + fx*(1 - .35*(1 - duck)/.52))*lugar + voz*1.18
mix = filt(mix, 'high', 28); mix[-int(.15*SR):] *= np.linspace(1, 0, int(.15*SR))[:, None]
pk = np.abs(mix).max(); mix = np.tanh(mix/pk*1.25)/np.tanh(1.25)*.89
mix.astype('f4').tofile(f'{S}/mix.f32'); voz.astype('f4').tofile(f'{S}/solo-voz.f32')
raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2']
def medir(f, *x): 
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *x, '-i', f, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; import json; return json.loads(o[o.rindex('{'):])
j = medir(f'{S}/mix.f32', *raw); g = -14 - float(j['input_i'])
subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-i', f'{S}/mix.f32', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.80:level=0:attack=2:release=60,aresample=48000', '-c:a', 'pcm_s24le', f'{S}/mix.wav'], check=True)
print({k: medir(f'{S}/mix.wav')[k] for k in ('input_i', 'input_tp', 'input_lra')}, 'ganancia', round(g, 2))
for t, w in ((0, 2), (2, 1.5), (3.5, 2), (5.5, 1.5), (7, 1.5), (8.5, 2.5), (11, 2), (13, 2.5), (15.5, 3)):
    q = slice(int(t*SR), int((t+w)*SR)); f = lambda z: round(20*np.log10(rms(z[q]) + 1e-9), 1); print(t, 'voz', f(voz*1.18), 'mus', f(mus*duck), 'fx', f(fx))
