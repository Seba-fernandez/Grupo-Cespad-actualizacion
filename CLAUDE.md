# CLAUDE.md — Grupo CESPAD

Antes de tocar nada, leé en este orden:

1. `docs/CONTEXTO-ACTUAL.md` — el proyecto en una página (estado, reglas, qué no tocar).
2. `docs/DECISIONES.md` — lo elegido, lo descartado, con números y por qué.
3. `docs/PLAN-IDENTIDAD.md` — el plan del rediseño por fases.
4. `CONTEXTO_CLAUDE.md` — la versión completa, para lo que no esté arriba.

Reglas cortas:
- Español rioplatense, definiciones directas (nada de "no es X, es Y").
- Se trabaja en la rama `rediseno-visual`, un commit por paso. El merge a `main` lo decide Sebas.
- Medir cada cambio contra `main`: CLS, LCP, fps, formulario hasta WhatsApp, tabs con teclado, "reducir movimiento", sin desborde de 375 a 1440 px. `python design-system/verificar.py` tiene que dar OK.
- Mostrar opciones con capturas y que Sebas elija; videos sólo si los pide.
- No tocar el `onload` inline ni los hashes del CSP (`vercel.json`); no recolorear el logo.
- No inventar datos, obras ni testimonios.
- Cada decisión nueva se anota en `docs/DECISIONES.md` y en el punto 0 de `CONTEXTO_CLAUDE.md`.
