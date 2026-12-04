<div align="center">

<img src="https://cdn.jsdelivr.net/gh/kwy404/breakhound@main/assets/mascot.svg" alt="Sniff, el bloodhound detective de breakhound con una lupa" width="160">

# breakhound

**Apúntalo a cualquier paquete de JavaScript. Olfatea los bugs.**

[![npm version](https://img.shields.io/npm/v/breakhound.svg)](https://www.npmjs.com/package/breakhound)
[![CI](https://github.com/kwy404/breakhound/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/breakhound/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/kwy404/breakhound/blob/main/LICENSE)

[English](https://github.com/kwy404/breakhound/blob/main/README.md) | [Português (Brasil)](https://github.com/kwy404/breakhound/blob/main/i18n/README.pt-BR.md) | Español | [日本語](https://github.com/kwy404/breakhound/blob/main/i18n/README.ja.md)

[Sitio web y demo en vivo](https://kwy404.github.io/breakhound/es/) · [Guías](https://kwy404.github.io/breakhound/es/guides.html) · [npm](https://www.npmjs.com/package/breakhound)

</div>

breakhound lee las declaraciones TypeScript de una biblioteca, le pasa a cada función exportada entradas de casos límite (zonas horarias, fechas anteriores a 1970, emoji, `-0`, `NaN` y más), ejecuta cada llamada en un proceso hijo con timeout y comprueba unas cuantas reglas que las bibliotecas reales rompen todo el tiempo. Cada hallazgo incluye una reproducción mínima y una prueba de Vitest lista para pegar.

## Inicio rápido

```bash
npx breakhound date-fns          # un paquete de npm
npx breakhound ./path/to/my-lib  # una carpeta local
npx breakhound                   # el paquete de la carpeta actual
```

Opciones útiles:

```bash
npx breakhound my-lib --fail-on high            # termina con código 1 si hay hallazgos high
npx breakhound my-lib --json --output report.json
npx breakhound my-lib --only 'format*' --rules nan-leak,roundtrip
```

Ejecuta `npx breakhound --help` para ver todas las opciones. Un error de escritura como `--jsn` recibe una sugerencia "quizás quisiste decir", y lo mismo pasa con una zona horaria desconocida en `--zones` (`America/New_Yrok`) y con un patrón de `--only` que no coincide con ninguna función exportada. `--seed` acepta un número entero igual o mayor que 0, y `--max-calls` y `--timeout` un número entero igual o mayor que 1.

## Comparar dos versiones

Guarda un informe y pásalo como línea base de una ejecución posterior. breakhound lista los hallazgos nuevos y los que se corrigieron, y `--fail-on` cuenta solo los nuevos.

```bash
npx breakhound my-lib@1 --json --output v1.json
npx breakhound my-lib@2 --baseline v1.json --fail-on high
```

`--baseline last` compara con la ejecución anterior guardada en `.breakhound/report.json`. El [sitio web](https://kwy404.github.io/breakhound/es/#try) también tiene una pequeña demo en el navegador: pega dos versiones de una función y mira cada entrada en la que las respuestas difieren.

## Qué comprueba

| Regla | Qué se rompe |
| --- | --- |
| `lone-surrogate-output` | Un emoji o carácter astral se corta por la mitad |
| `timezone-dependent` | La misma entrada da otro resultado cuando cambia `TZ` |
| `unexpected-crash` | Un valor que permiten los tipos lanza un `TypeError` |
| `nan-leak` | Sale `NaN` de una entrada finita |
| `roundtrip` | `decode(encode(x))` no es `x` |
| `not-idempotent` | `normalize(normalize(x))` difiere de `normalize(x)` |
| `negative-zero-sign` | `-0.5` se imprime sin su signo menos |
| `nondeterministic` | La misma llamada devuelve resultados distintos |

Las entradas vienen de [edgegoat](https://kwy404.github.io/edgegoat/), un catálogo de casos límite para JavaScript. breakhound necesita declaraciones TypeScript (archivos `.d.ts` incluidos en el paquete o `@types`); sin ellas, se detiene con un mensaje claro.

Cada hallazgo incluye una prueba como esta:

```ts
import { expect, test } from 'vitest';
import { formatFixed } from 'buggy-lib';

test("formatFixed keeps the sign of -0.5", () => {
  expect(formatFixed(-0.5)).not.toBe(formatFixed(0.5));
});
```

## Úsalo en CI

```yaml
- run: npm ci --ignore-scripts
- run: npx breakhound . --fail-on high
```

Dentro de GitHub Actions, breakhound también escribe anotaciones y un resumen del job. Consulta la [guía de GitHub Actions](https://kwy404.github.io/breakhound/es/automated-testing-in-github-actions.html).

## Seguridad

breakhound **ejecuta el código que analiza**. Úsalo con código de confianza o dentro de un contenedor. Las instalaciones de npm usan `--ignore-scripts`, y cada llamada se ejecuta en un proceso hijo con timeout. Ese aislamiento evita que un bloqueo o un fallo detenga la ejecución; no es un sandbox de seguridad.

## De dónde salen las reglas

Cada regla viene de un bug que Alexandre Kohler corrigió en código abierto, por ejemplo [github/relative-time-element#384](https://github.com/github/relative-time-element/pull/384) (zona horaria), [google/budoux#1411](https://github.com/google/budoux/pull/1411) (pares sustitutos partidos) y [mozilla/pdf.js#22017](https://github.com/mozilla/pdf.js/pull/22017) (signo menos perdido).

## Más de kwy404

- [graphemely](https://kwy404.github.io/graphemely/): utilidades de cadenas que respetan los grafemas.
- [edgegoat](https://kwy404.github.io/edgegoat/): entradas de casos límite para pruebas en JavaScript.
- [vueleap](https://kwy404.github.io/vueleap/): migra de Vue 2 a Vue 3 con un solo comando.
- [numberparrot](https://kwy404.github.io/numberparrot/): interpreta números y monedas localizados.
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): atributos reactivos diminutos para HTML puro.
- [glyphfox](https://kwy404.github.io/glyphfox/): iconos con animación y estados inteligentes.
- [Monsoon](https://kwy404.github.io/monsoon/): CSS utilitario sin paso de compilación.
- [cookieowl](https://kwy404.github.io/cookieowl/): banner de consentimiento de cookies para LGPD y GDPR que bloquea los rastreadores hasta que haya consentimiento.
- [installkite](https://kwy404.github.io/installkite/): haz que un sitio web sea instalable y funcione sin conexión.
- [a11ymedic](https://kwy404.github.io/a11ymedic/): un verificador de accesibilidad que explica cada problema y su solución.
- [fontsketch](https://kwy404.github.io/fontsketch/): convierte tu letra manuscrita en una fuente en el navegador.
- [kastor](https://kwy404.github.io/kastor/): un ORM de TypeScript para muchas bases de datos.

## Autor

Hecho por Alexandre Kohler ([GitHub](https://github.com/kwy404), [LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)).

El [sitio web](https://kwy404.github.io/breakhound/es/) está en inglés, portugués, español y japonés. Hecho con [Monsoon](https://kwy404.github.io/monsoon/), [Voodoo.js](https://kwy404.github.io/Voodoo.js/) y [glyphfox](https://kwy404.github.io/glyphfox/).

## Licencia

[MIT](https://github.com/kwy404/breakhound/blob/main/LICENSE). Copyright (c) Alexandre Kohler
