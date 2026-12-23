"""Mezcla del recambio: voz de Franco, música y sonidos grabados (sin ruido sintético). REEL_DIR=... python mezclar.py"""
import numpy as np, subprocess, os, json
from scipy.signal import butter, sosfilt, fftconvolve
S = os.environ['REEL_DIR']; SR = 48000; D = 24.0; N = int(D * SR); rng = np.random.default_rng(7); F = lambda c: c / 24
def cargar(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/{f}', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).astype(np.float64)
db = lambda d: 10 ** (d / 20)
filt = lambda x, t, f: sosfilt(butter(2, f, t, fs=SR, output='sos'), x, axis=0)
def fund(x, a=.004, b=.02):
    a, b = int(a*SR), int(b*SR); x = x.copy(); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
def rms(x): e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(4800) / 4800, 'same')); return np.sqrt((e[e > e.max() * .25] ** 2).mean())
def sumar(b, x, t, g=1.): i = max(0, int(t * SR)); x = x[max(0, -int(t * SR)):][:N - i]; b[i:i + len(x)] += x * g
def sala(x, seg, corte=4500):
    n = int(seg * SR); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 6.9 / seg)[:, None]; ir = filt(ir, 'low', corte); ir /= np.sqrt((ir ** 2).sum(0)); return np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)
mus, voz, fx = (np.zeros((N, 2)) for _ in range(3))
m = cargar('gen/musica1.mp3'); m *= db(-17) / rms(m[:8 * SR])
# problema: la música llega apagada, como desde afuera; se corta en «Y reservan enfrente»; vuelve entera con el césped nuevo
a = filt(filt(m[:int(7.25 * SR)], 'low', 620), 'low', 900) * 1.25; sumar(mus, fund(a, .02, .015), 0); sumar(mus, sala(a[-int(.4*SR):], 1.4), 6.85, .3)
p = filt(m[int(9 * SR):int(10.4 * SR)], 'low', 700) * np.linspace(.5, 1.1, int(1.4 * SR))[:, None]; sumar(mus, fund(p, .05, .02), 9.0)
b = m[16 * SR:16 * SR + int(12.5 * SR)].copy(); k = int(1.5 * SR); b[-k:] *= (np.linspace(1, 0, k) ** 1.5)[:, None]; sumar(mus, fund(b, .001, .01), 11.5, 1.08)
v = filt(cargar('r3/v1.mp3'), 'high', 80)
FR = [(.05, 1.98, .10), (2.24, 4.02, 2.10), (4.27, 5.65, 4.10), (5.83, 7.56, 5.58), (7.75, 9.02, 7.62), (9.20, 10.76, 9.08), (10.83, 11.88, 10.68), (12.09, 13.62, 12.06), (13.76, 15.33, 13.60), (15.44, 17.26, 15.34), (17.40, 18.44, 17.32), (18.61, 23.45, 18.86)]
for i, (q, w, t) in enumerate(FR):
    x = fund(v[int(q*SR):int(w*SR)], .015, .05); x *= db(-16) / rms(x); x = np.sign(x) * np.where(np.abs(x) > .25, .25 + (np.abs(x) - .25) * .45, np.abs(x)) * 1.12; x = x + .14 * filt(x, 'high', 3500)
    solo = i == 4; sumar(voz, x, t); sumar(voz, sala(x, 1.5 if solo else .5), t, .13 if solo else .04)
def efe(f, t, g, at=0., rec=None, agudo=None, desde=0.):
    x = cargar(f)[int(desde*SR):]; x /= np.abs(x).max(); x = x[:int((at + rec) * SR)] if rec else x; x = filt(x, 'low', agudo) if agudo else x; sumar(fx, fund(x, .002, .08), t - at, db(g))
imp = cargar('gen/x-impacto.mp3'); imp /= np.abs(imp).max()
def golpe(t, g, r): x = imp[:int(r*SR)].copy(); x *= np.exp(-np.arange(len(x)) / SR * 2.2 / r)[:, None]; sumar(fx, fund(x, .0005, .15), t - .008, db(g))
def cuerpo(t, g, f0, dur): tt = np.arange(int(.45*SR)) / SR; y = np.sin(2*np.pi*(f0*tt + f0*.9*(1 - np.exp(-tt*38))/38)) * np.exp(-tt / dur); sumar(fx, fund(np.stack([y, y], 1), .0006, .05), t, db(g))
golpe(0, -15, .9)
efe('r3/s-pique2.mp3', F(69), -5, .105, .9, 5000); cuerpo(F(69), -9, 74, .05)                         # pique muerto: seco y grave
efe('r3/s-zapa1.mp3', 4.0, -10, .12, 1.25, 7000)
efe('r3/s-luz1.mp3', F(174 + 5), -7, .11, 1.6); efe('r3/s-luz2.mp3', F(174 + 9), -9, .11, 1.8)
rl = cargar('r3/s-rollo2.mp3')[int(1.2*SR):int(3.45*SR)]; rl /= np.abs(rl).max(); n = int(.85*SR); rl = np.stack([np.interp(np.linspace(0, len(rl)-1, n), np.arange(len(rl)), rl[:, c]) for c in (0, 1)], 1); sumar(fx, fund(rl, .06, .12), F(216 + 32), db(-9))
cuerpo(11.5, -3, 165, .07); golpe(11.5, -7, 1.8); efe('gen/x-padel.mp3', 11.5, -11, .060)                # el césped nuevo devuelve la pelota
cuerpo(F(288 + 4), -5, 150, .07); efe('gen/x-hockey.mp3', F(324 + 13), -6, .636); cuerpo(F(366 + 2), -4, 92, .10); cuerpo(F(366 + 41), -2, 80, .09); golpe(F(366 + 41), -10, .7)
for t in (4.0, 5.5, 12.0, 13.5, 15.25, 17.25): efe('gen/x-whoosh.mp3', t, -20, .25, None, 4200)
for t, g, r in ((12.0, -17, .8), (13.5, -17, .8), (15.25, -17, .8), (17.25, -10, 1.0), (18.75, -10, 1.4)): golpe(t, g, r)
sub = lambda t: np.sin(2*np.pi*(46*t + 34*(1-np.exp(-t*22))/22)) * np.exp(-t*4.2)
for t, g in ((7.46, -12), (11.5, -7), (17.25, -10), (18.75, -11)): tt = np.arange(int(1.1*SR))/SR; sumar(fx, np.repeat(fund(sub(tt)[:, None], .002, .05), 2, 1), t, db(g))
e = np.abs(voz).max(1); k = int(.02*SR); e = np.convolve(e, np.ones(k)/k, 'same'); al = np.exp(-1/(.14*SR)); s = np.empty(N); y = 0.
for i in range(N): y = e[i] if e[i] > y else y*al + e[i]*(1-al); s[i] = y
duck = np.convolve(1 - .55*np.clip(s/.10, 0, 1), np.ones(960)/960, 'same')[:, None]; lugar = np.interp(np.arange(N) / SR, (17.27, 17.34, 18.3, 18.45), (1, .6, .6, 1))[:, None]
mix = (mus*duck + fx*(1 - .30*(1 - duck)/.55))*lugar + voz*1.2; mix = filt(mix, 'high', 28); mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]; mix *= .8 / np.abs(mix).max()
mix.astype('f4').tofile(f'{S}/r3/mix.f32'); raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2']
def medir(f, *x): o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *x, '-i', f, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; return json.loads(o[o.rindex('{'):])
g = -14 - float(medir(f'{S}/r3/mix.f32', *raw)['input_i'])
subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-i', f'{S}/r3/mix.f32', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.80:level=0:attack=3:release=80,aresample=48000', '-c:a', 'pcm_s24le', f'{S}/r3/mix.wav'], check=True)
q = medir(f'{S}/r3/mix.wav'); print('LUFS', q['input_i'], 'pico', q['input_tp'], 'rango', q['input_lra'], 'ganancia', round(g, 1))
for t, w in ((0, 2), (2, 2), (4, 1.5), (5.5, 1.7), (7.3, 1.6), (9, 1.5), (10.5, 1), (11.5, 2), (13.5, 3.7), (17.2, 1.5), (18.8, 5)): z = slice(int(t*SR), int((t+w)*SR)); L = lambda x: round(20*np.log10(rms(x[z]) + 1e-9), 1); print(t, 'voz', L(voz*1.2), 'música', L(mus*duck), 'golpes', L(fx))
