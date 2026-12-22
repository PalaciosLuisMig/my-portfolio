---
title: "🤖 DevFest Cuenca 2026: del chatbot al agente"
description: "Resumen de mi charla en el DevFest Cuenca 2026: qué diferencia a un chatbot de un agente, 6 agentes hechos con Google ADK y por qué una IA que actúa debe pedir permiso."
pubDate: "Dec 21 2026"
updatedDate: "Dec 21 2026"
heroImage: "/blogs/devfest-cuenca-2026-portada.webp"
badge: "Google"
tags: ["DevFest","GDG","IA","Agentes","ADK","Gemini","Gemma","MCP","Charlas"]
url: "devfest-cuenca-2026-del-chatbot-al-agente"
---

El sábado 19 de diciembre fui speaker en el **DevFest Cuenca 2026**, organizado por [GDG Cuenca](https://www.linkedin.com/company/gdg-cuenca/) en Nuhaus, Cuenca. En 25 minutos, y sin tanto tecnicismo, presenté **"Del chatbot al agente: cómo una IA aprende a usar herramientas"**.

La pregunta de fondo era sencilla: ¿qué cambia cuando un modelo deja de solo conversar y empieza a actuar? Aquí tienes el resumen y el código de la demo para probarla en tu máquina.

📌 **Nota:** al final del post encontrarás [la presentación completa](#presentacion).

## Cinco conceptos para empezar

- **Modelo:** el cerebro. Un programa entrenado con mucha información que predice la siguiente palabra. Ejemplos: Gemini y Gemma.
- **Instrucción:** el texto que define su rol, su tono y sus límites. Por ejemplo: "Eres un asistente financiero personal; nunca inventes cifras".
- **Herramienta:** una función que el modelo puede pedir que se ejecute, como leer una hoja de cálculo o enviar un correo.
- **Chatbot:** modelo + instrucción. Conversa con lo que aprendió, pero no ve tus datos.
- **Agente:** modelo + instrucción + herramientas. Consulta tus datos, decide el siguiente paso y actúa, con límites y permisos.

> El chatbot conversa. El agente actúa.

## El ciclo del agente

Imagina que preguntas: *"¿En qué me estoy pasando este mes?"*. Un chatbot solo puede darte consejos generales. Un agente hace esto:

1. **Decide.** Entiende que necesita datos y elige la herramienta **Comparar presupuesto**.
2. **Llama.** Pide ejecutarla para el mes de noviembre. La ejecuta tu código, no el modelo.
3. **Lee.** Recibe lo presupuestado, lo gastado y el estado de cada categoría.
4. **Responde**, o vuelve al paso 1 si todavía le falta algo.

Con los datos ficticios de la demo, esto es parte de lo que recibe:

| Categoría | Presupuesto | Gastado | Estado |
|---|---|---|---|
| Comida y bebidas | $420,00 | $515,30 | 🔴 Excedido por $95,30 |
| Vida y entretenimiento | $130,00 | $151,97 | 🔴 Excedido por $21,97 |
| Vivienda | $430,00 | $397,60 | 🟡 En riesgo (92 % del tope) |
| Transporte | $60,00 | $21,00 | 🟢 Bien |

Fíjate en que los cálculos los hace la función, no el modelo. El modelo interpreta la pregunta y explica el resultado; **las cuentas se las dejamos al código**.

### ¿Cómo sabe qué herramienta usar?

Por su nombre, sus parámetros y su descripción. En ADK, una herramienta puede ser una simple función de Python, y el modelo lee su *docstring* para saber cuándo le sirve:

```python
def leer_gastos(mes: str) -> dict:
    """Devuelve los gastos registrados de un mes.

    Úsala cuando el usuario pregunte cuánto gastó, en qué gastó o quiera ver
    sus movimientos de un mes concreto.
    """
```

Por eso, documentar bien una función ya no es solo cortesía con tu equipo: influye directamente en cómo se comporta el agente.

## La demo: 6 agentes, paso a paso

Construí un **asistente financiero personal** con [Agent Development Kit (ADK)](https://adk.dev), el framework open source de Google para crear agentes. En lugar de mostrar solo el resultado final, lo dividí en 6 agentes, y cada uno enseña una idea nueva:

| Agente | Qué enseña | Herramientas |
|---|---|---|
| **1. Chatbot básico** | Un modelo que solo conversa | Ninguna |
| **2. Consultor de gastos** | La primera herramienta | Leer gastos |
| **3. Analista de presupuesto** | Combinar herramientas y razonar | Leer gastos, Leer presupuesto, Comparar presupuesto |
| **4. Asistente financiero** | Acciones con consecuencias | Las 3 anteriores + Leer saldos, Leer catálogos, Registrar gasto, Registrar ingreso, Registrar transferencia, Crear categoría, Crear cuenta, Enviar reporte de flujo de efectivo (al correo o correos que yo le especifique) |
| **5. Asistente financiero local** | El mismo agente, sin salir de tu laptop | Las del agente 4, excepto Enviar reporte de flujo de efectivo |
| **6. Planificador de metas** | Conectarse a otro servicio por MCP | Leer saldos + 6 de Notion: Buscar, Consultar base, Leer esquema, Leer página, Crear página, Editar página |

Lo que más me gusta de este recorrido es que el salto de chatbot a agente cabe en una línea, además de contarle en la instrucción cuándo usar la herramienta:

```python
root_agent = Agent(
    name="a2_consultor_de_gastos",
    model=gemini_con_respaldo(),
    instruction="...",
    tools=[leer_gastos],  # <- una herramienta
)
```

### Arquitectura de la demo: cómo encajan las piezas

<img loading="lazy" width="1600" height="1130" src="/blogs/devfest-cuenca-2026-arquitectura.webp" alt="Arquitectura de la demo: modelos Gemini y Gemma, seis agentes, sus herramientas y los servicios Google Sheets, Resend y Notion" style="width: 100%; height: auto;">

- **Google Sheets** guarda los gastos, el presupuesto y las cuentas. Si prefieres no configurar nada en la nube, la demo también funciona con archivos CSV.
- **Resend** envía el reporte del mes (ingresos, gastos, neto y saldos por cuenta) al correo o correos que yo le especifique. Si no se los doy, el agente me los pregunta; tiene la instrucción de no inventarlos.
- **Notion** guarda las metas de ahorro. El agente se conecta por **MCP** (*Model Context Protocol*), un protocolo abierto que permite usar un servicio externo sin programar la integración desde cero.

## Human-in-the-loop: actuar con permiso

Este fue el mensaje central de la charla:

> Un agente útil no es el que actúa solo, sino el que actúa con permiso y con respaldo.

Que un agente lea mal un gasto es molesto. Que registre una transferencia equivocada o envíe un correo a quien no debía ya es un problema. Por eso separé las herramientas del asistente financiero en dos grupos:

- 👀 **Leen, y corren solas:** Leer gastos, Leer presupuesto, Comparar presupuesto, Leer saldos y Leer catálogos.
- ✋ **Escriben o envían, y piden confirmación:** Registrar gasto, Registrar ingreso, Registrar transferencia, Crear categoría, Crear cuenta y Enviar reporte de flujo de efectivo al correo o correos que yo le especifique.

El agente propone la acción, tú ves los datos exactos y solo se ejecuta si confirmas. En ADK se activa con un parámetro:

```python
tools=[
    leer_gastos,
    leer_saldos,
    # Las que ESCRIBEN o ENVÍAN piden permiso antes:
    FunctionTool(registrar_gasto, require_confirmation=True),
    FunctionTool(registrar_transferencia, require_confirmation=True),
    FunctionTool(enviar_reporte_flujo_efectivo, require_confirmation=True),
]
```

El detalle importante es que la confirmación vive en el código, no en la instrucción. Decirle al modelo "pregunta antes de guardar" es una sugerencia; `require_confirmation=True` es una barrera.

## Actuar con respaldo: Gemini primero, Gemma si falla

¿Y si el modelo no responde en plena demo? Si Gemini devuelve un error por límite de uso o del servidor, la misma petición se reintenta con **Gemma**, que corre en la laptop con Ollama. ADK lo resuelve con `FallbackModel`:

```python
FallbackModel(models=[_gemini_tolerante(), gemma_local()])
```

Conviene conocer sus límites:

- **Sin internet, este respaldo no se activa**, porque no llega ningún código de error. Para ese caso está el agente 5, que usa Gemma y archivos CSV locales desde el principio. De paso, tus datos no salen de tu equipo.
- **Un modelo pequeño puede responder peor que Gemini.** El respaldo evita que el servicio se caiga; no iguala la calidad.

## Cuatro ideas para llevarte

1. **Empieza con una sola herramienta.** Ya con ella, el modelo pasa de dar consejos generales a responder con tus datos.
2. **Describe bien cada herramienta.** El modelo decide a partir de esa descripción.
3. **Pide confirmación en todo lo que escribe o envía**, y hazlo en el código.
4. **Sigue mejorando la instrucción.** Casi nunca queda bien a la primera; la sección de *bloopers* de la presentación lo demuestra.

## Pruébalo tú

El código está en [github.com/PalaciosLuisMig/del-chatbot-al-agente](https://github.com/PalaciosLuisMig/del-chatbot-al-agente). Necesitas Python 3.11 o superior y una [clave gratuita de Gemini](https://aistudio.google.com/apikey):

```bash
git clone https://github.com/PalaciosLuisMig/del-chatbot-al-agente.git
cd del-chatbot-al-agente
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                # pega tu GOOGLE_API_KEY
./run.sh                                            # abre http://localhost:8000
```

Ollama solo hace falta para el agente 5 y para el respaldo; Node.js, para el agente de Notion.

Para notar la diferencia, prueba en este orden:

- **Agentes 1 y 2:** "¿Cuánto gasté en comida en noviembre?". La misma pregunta, dos respuestas muy distintas.
- **Agente 3:** "¿En qué me estoy pasando este mes?".
- **Agente 4:** "Registra 12.50 de almuerzo hoy en comida y bebidas". Te preguntará la cuenta y la forma de pago, y no guardará nada hasta que confirmes.
- **Agente 6:** "Crea una meta Laptop de 1200 para marzo en Cuenta Ahorros".

Si te sirve, deja tu ⭐ en el repositorio.

## Gracias

Gracias a todo el equipo de **GDG Cuenca** por la organización, a quienes me acompañaron en la sala y a quienes se quedaron con preguntas después. 🙌

¿Ya estás probando agentes en tus proyectos? Me encantaría saber qué casos de uso estás explorando: [escríbeme](/contact).

<div style="
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
">

  <img loading="lazy" width="952" height="1269" src="/blogs/devfest-cuenca-2026-letra-g.webp" alt="Luis Miguel Palacios junto a la letra G de Google en el DevFest Cuenca 2026" style="width: 100%; height: auto;">

  <img loading="lazy" width="952" height="1269" src="/blogs/devfest-cuenca-2026-gafete.webp" alt="Gafete de speaker de Luis Miguel Palacios en el DevFest Cuenca 2026" style="width: 100%; height: auto;">

</div>

<div id="presentacion" style="scroll-margin-top: 80px;"></div>

## La presentación

<iframe loading="lazy" src="https://docs.google.com/presentation/d/1cYoR0kDDtgV9XAzvYmao6Q_jrQqGGu9971w4z_WDbQY/embed?start=false&loop=false" title="Presentación: Del chatbot al agente, cómo una IA aprende a usar herramientas" style="width: 100%; aspect-ratio: 960 / 569; height: auto; border: 0;" allowfullscreen></iframe>

Estas son las diapositivas completas de la charla. Si no las ves bien, [ábrelas en Google Slides](https://docs.google.com/presentation/d/1cYoR0kDDtgV9XAzvYmao6Q_jrQqGGu9971w4z_WDbQY/preview).
