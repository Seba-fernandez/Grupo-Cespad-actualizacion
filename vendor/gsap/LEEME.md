# GSAP 3.15.1 (alojado en el sitio)

Copiado sin cambios del paquete npm `gsap@3.15.1`
(integridad del paquete `sha512-63yjWRFWj3QRP1UOuD8kcidCcy3nxb1mMRpwHr/xJRvPfm9GtWOXFAYUiL0ro1fgPq2nY53LR+98pAgy9BumBg==`, verificada al bajarlo).
Licencia: GSAP Standard "no charge" license, https://gsap.com/standard-license.

Sólo `gsap.min.js` (28 KB gzip) y `SplitText.min.js` (4 KB gzip).
ScrollTrigger no hace falta: las apariciones al entrar en pantalla usan el
IntersectionObserver que ya tiene `main.js`.
Se carga con `defer` desde el propio dominio, así la CSP `script-src 'self'`
no cambia. Para actualizar: `npm pack gsap`, verificar la integridad y
reemplazar los dos archivos.
