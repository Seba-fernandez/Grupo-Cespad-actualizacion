"""Mezcla del reel: voz de Franco por frases, música a 120 pulsos, piques y golpes en su cuadro. REEL_DIR=... python mezclar.py"""
import numpy as np, subprocess, os, json
from scipy.signal import butter, sosfilt, fftconvolve
S = os.environ['REEL_DIR']; SR = 48000; D = 22.5; N = int(D * SR); rng = np.random.default_rng(7)
def cargar(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).astype(np.float64)
db = lambda d: 10 ** (d / 20)
filt = lambda x, t, f: sosfilt(butter(2, f, t, fs=SR, output='sos'), x, axis=0)
def fund(x, a=.004, b=.02):
    a, b = int(a*SR), int(b*SR); x = x.copy(); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
def rms(x): e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(4800) / 4800, 'same')); return np.sqrt((e[e > e.max() * .25] ** 2).mean())
def sumar(b, x, t, g=1.): i = max(0, int(t * SR)); x = x[max(0, -int(t * SR)):][:N - i]; b[i:i + len(x)] += x * g
def sala(x, seg, corte=5000):
    n = int(seg * SR); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 6.9 / seg)[:, None]; ir = filt(ir, 'low', corte); ir /= np.sqrt((ir ** 2).sum(0))
    return np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)
mus, voz, fx = (np.zeros((N, 2)) for _ in range(3)); F = lambda c: c / 24
# música: arranca, se corta en 2,5 s y vuelve entera con el primer pique (4,5 s)
m = cargar(f'{S}/gen/musica1.mp3'); m *= db(-17) / rms(m[:8 * SR])
a = fund(m[:int(2.5 * SR)], .001, .01); sumar(mus, a, 0); sumar(mus, sala(a[-int(.4 * SR):], 1.6), 2.1, .35)
b = m[16 * SR:16 * SR + int(18 * SR)].copy(); k = int(1.4 * SR); b[-k:] *= (np.linspace(1, 0, k) ** 1.5)[:, None]; sumar(mus, fund(b, .001, .01), 4.5, 1.08)
# voz: (desde, hasta en la toma, entra en)
v = filt(cargar(f'{S}/r2/v3.mp3'), 'high', 80)
FR = [(.08, 1.20, .12), (1.50, 2.60, 2.64), (2.80, 3.62, 4.56), (3.76, 4.64, 6.06), (4.72, 5.60, 7.56), (5.68, 6.48, 9.06), (6.60, 7.44, 10.56), (7.59, 8.75, 12.06), (8.98, 12.32, 13.44), (12.66, 17.48, 17.12)]
for i, (p, q, t) in enumerate(FR):
    x = fund(v[int(p*SR):int(q*SR)], .015, .05); x *= db(-16) / rms(x)
    x = np.sign(x) * np.where(np.abs(x) > .25, .25 + (np.abs(x) - .25) * .45, np.abs(x)) * 1.12; x = x + .14 * filt(x, 'high', 3500)
    solo = i == 1; sumar(voz, x, t); sumar(voz, sala(x, 1.5 if solo else .5), t, .13 if solo else .04)
def efe(f, t, g, at=0., rec=None, vel=1., agudo=None):
    x = cargar(f'{S}/gen/x-{f}.mp3'); x /= np.abs(x).max(); x = x[int(max(0, 0) * SR):]
    if vel != 1: n = int(len(x) / vel); x = np.stack([np.interp(np.arange(n) * vel, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); at /= vel
    if rec: x = x[:int((at + rec) * SR)]
    if agudo: x = filt(x, 'low', agudo)
    sumar(fx, fund(x, .001, .06), t - at, db(g))
imp = cargar(f'{S}/gen/x-impacto.mp3'); imp /= np.abs(imp).max()
def golpe(t, g, r): x = imp[:int(r*SR)].copy(); x *= np.exp(-np.arange(len(x)) / SR * 2.2 / r)[:, None]; sumar(fx, fund(x, .0005, .15), t - .008, db(g))
def pique(t, g, f0, dur, ruido=.25):
    """pelota contra el césped: cuerpo grave que cae de tono y roce de fibra"""
    n = int(.45 * SR); tt = np.arange(n) / SR; y = np.sin(2*np.pi*(f0*tt + f0*.9*(1 - np.exp(-tt*38))/38)) * np.exp(-tt / dur); r = rng.normal(0, 1, n) * np.exp(-tt / .022) * ruido
    x = np.stack([y + r, y + r], 1); sumar(fx, fund(filt(x, 'low', 6500), .0006, .05), t, db(g))
golpe(0, -13, 1.0)
for c in (18, 28, 38, 48, 60): efe('whoosh', F(c), -13, .24)
sube = imp[:int(1.1*SR)][::-1].copy(); sube *= (np.linspace(0, 1, len(sube)) ** 2.6)[:, None]; sumar(fx, filt(sube, 'high', 140), 3.4, db(-10))
n = int(.75 * SR); roll = filt(filt(rng.normal(0, 1, (n, 2)), 'low', 1900), 'high', 160) * (np.hanning(n) ** .7 * (1 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi * 21)))[:, None]; sumar(fx, roll / np.abs(roll).max(), F(80), db(-15))   # el césped se desenrolla
pique(4.5, -3, 165, .07); golpe(4.5, -7, 1.8); efe('padel', F(108 + 17 + 16), -6, .060)
pique(F(144 + 4), -4, 150, .07); golpe(6.0, -15, .8)
pique(F(180 + 2), -3, 92, .10); golpe(7.5, -15, .8); golpe(F(180 + 31), -8, .7); pique(F(180 + 31), -2, 80, .09, .5)
pique(F(216 + 2), -4, 84, .10); efe('rugby', F(216 + 21), -6, .184); golpe(9.0, -15, .8)
efe('hockey', F(252 + 1), -15, .636, .5, .8); efe('hockey', F(252 + 13), -4, .636); golpe(10.5, -16, .8)
for t in (6, 7.5, 9, 10.5, 12, 13.5): efe('whoosh', t, -15, .25)
golpe(12.0, -9, 1.0)
for c in (345, 366, 387): efe('whoosh', F(c) + .06, -17, .2)
golpe(13.5, -14, 1.0); golpe(17.0, -9, 1.4)
sub = lambda t: np.sin(2*np.pi*(46*t + 34*(1-np.exp(-t*22))/22)) * np.exp(-t*4.2)
for t, g in ((0, -12), (4.5, -7), (12, -9), (17, -10)): tt = np.arange(int(1.1*SR))/SR; sumar(fx, np.repeat(sub(tt)[:, None], 2, 1), t, db(g))
# la música y los golpes bajan cuando habla la voz
e = np.abs(voz).max(1); k = int(.02*SR); e = np.convolve(e, np.ones(k)/k, 'same'); al = np.exp(-1/(.14*SR)); s = np.empty(N); y = 0.
for i in range(N): y = e[i] if e[i] > y else y*al + e[i]*(1-al); s[i] = y
duck = np.convolve(1 - .55*np.clip(s/.10, 0, 1), np.ones(960)/960, 'same')[:, None]
lugar = np.interp(np.arange(N) / SR, (12.02, 12.10, 13.10, 13.25), (1, .6, .6, 1))[:, None]          # aire para «Grupo CESPAD»
mix = (mus*duck + fx*(1 - .30*(1 - duck)/.55))*lugar + voz*1.2
mix = filt(mix, 'high', 28); mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]; pk = np.abs(mix).max(); mix = np.tanh(mix/pk*1.25)/np.tanh(1.25)*.89
mix.astype('f4').tofile(f'{S}/r2/mix.f32'); raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2']
def medir(f, *x): o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *x, '-i', f, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; return json.loads(o[o.rindex('{'):])
g = -14 - float(medir(f'{S}/r2/mix.f32', *raw)['input_i'])
subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-i', f'{S}/r2/mix.f32', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.80:level=0:attack=2:release=60,aresample=48000', '-c:a', 'pcm_s24le', f'{S}/r2/mix.wav'], check=True)
q = medir(f'{S}/r2/mix.wav'); print('LUFS', q['input_i'], 'pico', q['input_tp'], 'rango', q['input_lra'])
for t, w in ((0, 2.5), (2.5, 2), (4.5, 1.5), (6, 1.5), (7.5, 1.5), (9, 1.5), (10.5, 1.5), (12, 1.4), (13.5, 3.4), (17, 5)): z = slice(int(t*SR), int((t+w)*SR)); L = lambda x: round(20*np.log10(rms(x[z]) + 1e-9), 1); print(t, 'voz', L(voz*1.2), 'música', L(mus*duck), 'golpes', L(fx))
