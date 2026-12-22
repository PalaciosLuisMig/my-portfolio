---
title: "Asistente financiero con IA"
description: "Demo progresiva con Google ADK: de un chatbot que solo conversa a un agente que registra gastos, compara presupuestos y envía reportes, siempre con confirmación humana."
pubDate: "Dec 19 2026"
important: true
badge: "Agentes IA"
heroImage: "/projects/del-chatbot-al-agente-portada.webp"
github: "https://github.com/PalaciosLuisMig/del-chatbot-al-agente"
# website: ""
tags: ["Back-end","IA","Agentes","ADK","Gemini","Gemma","MCP","Python"]
skills: [{"logo":"python","name":"Python"},{"logo":"google","name":"Google ADK"},{"logo":"googlegemini","name":"Gemini"},{"logo":"ollama","name":"Ollama"},{"logo":"modelcontextprotocol","name":"MCP"},{"logo":"googlesheets","name":"Google Sheets"},{"logo":"notion","name":"Notion"},{"logo":"resend","name":"Resend"},{"logo":"github","name":"GitHub"}]
---

Proyecto que construí como demo para mi charla **"Del chatbot al agente: cómo una IA aprende a usar herramientas"** en el **DevFest Cuenca 2026**. El objetivo: mostrar, paso a paso, cómo un modelo que solo conversa se convierte en un agente que consulta datos y ejecuta acciones con permiso.

📝 **<a href="/blog/devfest-cuenca-2026-del-chatbot-al-agente">Leer el resumen de la charla</a>**

## 🚀 Acerca del proyecto

Un asistente financiero personal con el que hablas en lenguaje natural. Todos los datos son ficticios, y es una demo educativa, no asesoría financiera.

- **Consulta** gastos, presupuesto y saldos por cuenta.
- **Compara** lo gastado con el presupuesto y avisa qué categorías están excedidas o en riesgo.
- **Registra** gastos, ingresos y transferencias entre cuentas.
- **Envía** el reporte de flujo de efectivo del mes al correo o correos que yo le especifique.
- **Planifica** metas de ahorro y las guarda en Notion.

## 🪜 6 agentes, de menos a más

| Agente | Qué enseña | Herramientas |
|---|---|---|
| **1. Chatbot básico** | Un modelo que solo conversa | Ninguna |
| **2. Consultor de gastos** | La primera herramienta | Leer gastos |
| **3. Analista de presupuesto** | Combinar herramientas y razonar | Leer gastos, Leer presupuesto, Comparar presupuesto |
| **4. Asistente financiero** | Acciones con consecuencias | 11: 5 de lectura y 6 que piden confirmación |
| **5. Asistente financiero local** | El mismo agente, con Gemma en la laptop | Las del agente 4, sin el envío de correo |
| **6. Planificador de metas** | Conectarse a otro servicio por MCP | Leer saldos + 6 de Notion |

## 📸 La demo en acción

### Consultar: el agente elige la herramienta

A la izquierda, ADK Web muestra qué herramienta se usó; a la derecha, la conversación. Ante "¿cuánto gasté en octubre?", el agente llama a Leer gastos con el mes correcto y responde con los datos.

<img loading="lazy" width="1099" height="674" src="/projects/del-chatbot-al-agente-consultor-gastos.webp" alt="El consultor de gastos usa la herramienta Leer gastos y responde con el total de octubre por categoría" style="width: 100%; height: auto;">

### Registrar: primero pregunta, después pide permiso

Al registrar un gasto, el agente pregunta la cuenta y la forma de pago en lugar de asumirlas. Luego se detiene en *Approval requested* y solo guarda cuando llega el *Approved*.

<img loading="lazy" width="550" height="674" src="/projects/del-chatbot-al-agente-confirmar-gasto.webp" alt="El asistente financiero pide confirmación antes de registrar un gasto de taxi de 2.50 dólares" style="width: 100%; height: auto; max-width: 550px; margin-inline: auto;">

### Enviar: el reporte llega a los correos que yo le especifique

El agente pregunta los destinatarios, pide confirmación y envía el reporte de flujo de efectivo con Resend.

<div style="
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 24px;
  align-items: start;
">

  <img loading="lazy" width="550" height="757" src="/projects/del-chatbot-al-agente-confirmar-reporte.webp" alt="El asistente financiero pregunta los correos, pide confirmación y envía el reporte de flujo de efectivo" style="width: 100%; height: auto;">

  <img loading="lazy" width="581" height="812" src="/projects/del-chatbot-al-agente-reporte.webp" alt="Reporte de flujo de efectivo de diciembre de 2026 recibido por correo, con ingresos, gastos y saldos por cuenta" style="width: 100%; height: auto;">

</div>

### Planificar: metas de ahorro en Notion

El planificador de metas lee y actualiza esta base de Notion por MCP.

<img loading="lazy" width="1180" height="190" src="/projects/del-chatbot-al-agente-metas-notion.webp" alt="Base de datos Metas de ahorro en Notion con la meta Vacaciones: 150 dólares ahorrados de 1000" style="width: 100%; height: auto;">

## 🏗️ Arquitectura

<img loading="lazy" width="1600" height="1130" src="/blogs/devfest-cuenca-2026-arquitectura.webp" alt="Arquitectura de la demo: modelos Gemini y Gemma, seis agentes, sus herramientas y los servicios Google Sheets, Resend y Notion" style="width: 100%; height: auto;">

- **Modelos:** Gemini en la nube y Gemma en local con Ollama.
- **Agentes:** hechos con Agent Development Kit (ADK) y Python. Se eligen y se prueban desde ADK Web.
- **Herramientas:** funciones de Python compartidas entre los agentes y, para Notion, un servidor MCP.
- **Datos y servicios:** archivos CSV o Google Sheets, Resend para el correo y Notion para las metas.

## ✋ Seguridad: el agente propone, tú confirmas

- **Leer corre solo; escribir o enviar pide confirmación.** Está definido en el código con `require_confirmation=True`, no solo en la instrucción del modelo.
- **En Notion, solo lo necesario:** buscar, consultar, leer, crear y editar. El agente no tiene herramientas para borrar.
- **Claves fuera del repositorio:** van en `.env`, y el servidor de Notion solo recibe su propio token.

## 🛟 Respaldo cuando algo falla

- **Gemini falla:** si responde con un error de límite de uso o del servidor, la misma petición se reintenta con Gemma local.
- **Google Sheets no responde:** las lecturas usan el CSV. Las escrituras devuelven un error, para que los datos no se desincronicen.
- **Sin internet:** el agente 5 funciona con Gemma y archivos CSV locales.

## 🐞 Lo que aprendí de un error

En una prueba, el agente sumó mal: dijo $221,40 en comida cuando el total real era $221,70. El error salió al comparar la respuesta con la hoja de Google Sheets.

<img loading="lazy" width="628" height="560" src="/projects/del-chatbot-al-agente-blooper.webp" alt="El agente reconoce que sumó mal los gastos de comida de octubre: el total correcto era 221.70 dólares" style="width: 100%; height: auto; max-width: 628px; margin-inline: auto;">

La solución fue quitarle las cuentas al modelo: ahora Leer gastos devuelve el total de cada categoría ya calculado, y su descripción le indica que no sume los movimientos a mano. **El modelo conversa; el código calcula.**

## ✅ Pruebas

El repositorio incluye tests con Pytest para las herramientas, los modelos, los agentes, Google Sheets, Notion y el reporte.

## 🔁 Cómo replicarlo

Necesitas Python 3.11 o superior y una [clave gratuita de Gemini](https://aistudio.google.com/apikey):

```bash
git clone https://github.com/PalaciosLuisMig/del-chatbot-al-agente.git
cd del-chatbot-al-agente
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                # pega tu GOOGLE_API_KEY
./run.sh                                            # abre http://localhost:8000
```

Ollama solo hace falta para el agente 5 y para el respaldo; Node.js, para el agente de Notion. La configuración de Google Sheets, Resend y Notion está en el README.
