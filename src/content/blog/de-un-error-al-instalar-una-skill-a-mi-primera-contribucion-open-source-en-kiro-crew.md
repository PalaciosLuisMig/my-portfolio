---
title: "👻 De un error al instalar una skill a mi primera contribución open source en Kiro Crew"
description: "Una skill válida fallaba al instalarse por un límite de 1 MiB. Mi primera corrección habría multiplicado por cinco el consumo de memoria en otra parte: así lo resolví con un límite aislado, pruebas y una buena revisión."
pubDate: "Dec 24 2026"
updatedDate: "Dec 24 2026"
heroImage: "/blogs/de-un-error-al-instalar-una-skill-a-mi-primera-contribucion-open-source-en-kiro-crew.webp"
badge: "Open Source"
tags: ["Open Source","Kiro","Kiro Crew","Skills","IA","Python","GitHub","Code Review"]
url: "de-un-error-al-instalar-una-skill-a-mi-primera-contribucion-open-source-en-kiro-crew"
---

Quise instalar una skill en Kiro Crew y recibí este error:

```text
Skill 'wheresryan22/anatomy/anatomy' not found or empty on skillsh
```

El identificador era correcto y la skill existía. El registro respondía HTTP 200 con el paquete completo. Aun así, el panel insistía en que no la encontraba.

Ese error terminó en mi primer pull request fusionado en Kiro Crew, el agente de código abierto de Kiro. El arreglo final es pequeño, pero mi primera solución habría creado un problema de memoria en otra parte. Esa es la parte que más me interesa contar.

## El síntoma

Kiro Crew permite buscar e instalar skills desde skills.sh, un registro público. La que yo quería tenía 84 archivos y su descarga pesaba unos 2,48 MiB.

Las skills pequeñas se instalaban sin problema. Un `SKILL.md` suele pesar menos de 50 KB, así que el fallo solo aparecía con las más completas: las que incluyen scripts, reglas o recursos.

## La causa: dos límites que no se conocían

En el camino de instalación había dos límites de tamaño:

| Límite | Dónde | Valor | Qué mide |
|---|---|---|---|
| Lectura de la respuesta | `_http.py` | 1 MiB | El JSON tal como llega |
| Tamaño del paquete | `discover.py` | 5 MiB | Los archivos ya decodificados |

El lector abandona la descarga en cuanto supera su límite y devuelve `None`:

```python
total += len(chunk)
if total > max_bytes:
    logger.warning("Response exceeded %d bytes, aborting read", max_bytes)
    return None
```

Más adelante, el código que instala la skill interpreta esa ausencia como “no existe”:

```python
if not bundle and not content:
    return web.json_response(
        {"error": f"Skill '{skill_id}' not found or empty on {provider_name}"},
        status=404,
    )
```

Cualquier paquete de entre 1 y 5 MiB quedaba atrapado: era válido para el segundo límite, pero el primero lo cortaba antes. Y como `None` no dice por qué falló, el usuario recibía un mensaje que lo mandaba a revisar un identificador que estaba bien.

## Mi primera solución: subir el límite

Abrí el [issue #19522](https://github.com/kirodotdev/KiroCrew/issues/19522) con los pasos para reproducirlo y la causa. Luego envié el [pull request #19532](https://github.com/kirodotdev/KiroCrew/pull/19532) con lo que parecía obvio: igualar los dos límites.

```python
# Antes
MAX_RESPONSE_BYTES = 1 * 1024 * 1024

# Mi primera propuesta
MAX_RESPONSE_BYTES = 5 * 1024 * 1024
```

Resolvía el síntoma. La revisión pidió cambios.

## Lo que no vi: la constante era compartida

El importador de GitHub usaba la misma constante, y para dos cosas a la vez: el máximo por archivo y el máximo total. Además, el total solo se comprobaba después de descargar todos los archivos.

Con mi cambio, un repositorio de 50 archivos de unos 4,9 MiB cada uno habría pasado los controles previos:

| | Límite por archivo | Memoria antes de rechazarlo |
|---|---|---|
| Antes de mi cambio | 1 MiB | Unos 50 MiB |
| Con mi primera propuesta | 5 MiB | Unos 245 MiB |

Estaba arreglando la instalación desde skills.sh y, sin darme cuenta, debilitaba una protección en otro proveedor.

La revisión señaló algo más: igualar los límites en 5 MiB tampoco era suficiente, porque no miden lo mismo. Uno cuenta los archivos y el otro, el JSON que los transporta. Al escapar comillas, saltos de línea y barras, ese JSON pesa más que su contenido. En la skill que falló, unos 2,30 MiB de archivos viajaban en 2,48 MiB de respuesta.

## La solución final: un límite solo para quien lo necesita

Dejé la constante compartida en 1 MiB y le di a la descarga de paquetes de skills.sh su propio límite, por encima de los 5 MiB:

```python
_MAX_BUNDLE_RESPONSE_BYTES = 6 * 1024 * 1024
```

La descarga lo pide de forma explícita:

```python
data = await _fetch_json(url, bundle=True)
```

Y el resto de las llamadas conserva el valor de siempre:

```python
max_bytes=_MAX_BUNDLE_RESPONSE_BYTES if bundle else _MAX_RESPONSE_BYTES
```

La búsqueda y el importador de GitHub no cambiaron.

También agregué dos pruebas que protegen la relación entre los límites, no solo sus valores:

- El límite de descarga de paquetes debe ser mayor que los 5 MiB del instalador.
- La búsqueda debe mantener el límite compartido de 1 MiB.

Si alguien cambia uno de los límites de lectura sin pensar en el otro, una prueba falla.

El cambio se aprobó y se fusionó menos de un día después de abrir el pull request. Se publicó en la versión 0.10.0, el 23 de octubre de 2026.

## Lo que quedó fuera

Dos límites conocidos de este arreglo:

- **El margen de 6 MiB es una estimación.** Un paquete cercano a 5 MiB con muchísimos caracteres escapados todavía podría superarlo. La revisión lo consideró un caso extremo y no una regresión.
- **El mensaje de error merecía su propio cambio.** Distinguir “demasiado grande” de “no encontrado” era una mejora aparte, y así lo dejé escrito en el pull request.

## Lo que me llevo

1. **Antes de cambiar una constante, busca quién más la usa.** Una búsqueda en el repositorio me habría mostrado el importador de GitHub.
2. **Si hay varios límites en un mismo camino, escribe cómo se relacionan.** El problema no era que uno fuera de 1 MiB, sino que nadie había dejado claro que debía ser mayor que el otro.
3. **Comprueba que dos límites midan lo mismo antes de igualarlos.** Bytes en la red y bytes decodificados no son equivalentes.
4. **Un `None` esconde la causa.** Si “no existe” y “es demasiado grande” llegan iguales, el usuario recibirá el mensaje equivocado.
5. **Un buen issue ya es una contribución.** Versión, pasos para reproducir, causa y evidencia ahorran trabajo a quien revisa.

Trabajé el cambio con ayuda de IA, y así consta en el commit, que tiene a Claude como coautor. El proyecto también usa revisiones automáticas con IA. Fue una de ellas la que detectó primero el riesgo de memoria, y la revisión posterior lo confirmó en el código antes de pedir cambios. La IA acelera, pero alguien tiene que comprobar y decidir.

## Si quieres contribuir

Kiro Crew es de código abierto, con licencia Apache 2.0. No hace falta empezar con una gran funcionalidad: usa la herramienta, y cuando algo falle, investiga por qué antes de buscar otra salida. Lee primero la guía `CONTRIBUTING.md` y mantén el cambio pequeño.

- [Repositorio de Kiro Crew](https://github.com/kirodotdev/KiroCrew)
- [Issue #19522](https://github.com/kirodotdev/KiroCrew/issues/19522)
- [Pull request #19532](https://github.com/kirodotdev/KiroCrew/pull/19532)
- [Commit fusionado](https://github.com/kirodotdev/KiroCrew/commit/9aae75c269cd83de5e6bd36aa6b77304bb1b68ed)

¿Qué mensaje de error te mandó a buscar en el lugar equivocado, y cuál era la causa real?
