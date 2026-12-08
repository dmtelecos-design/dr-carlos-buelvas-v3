# Dr. Carlos Buelvas — Plataforma Clínica SaaS v3.0

MVP Full-Stack en **Next.js (App Router)** con Recepcionista Virtual IA (**Google Gemini Function Calling**), sincronización en tiempo real con **Google Calendar API**, botón dinámico de **WhatsApp Business** y **Dashboard Clínico** (`/admin`).

## Características Principales (v3.0)
- **Frontend Público de Alta Conversión (`/`):** Estética clínica boutique (Marfil, Azul Petróleo, Turquesa Médico y Oro Champán) con indicador en vivo `Agenda Digital Activa • Sincronizada`. Todos los CTAs del Hero, catálogo de tratamientos, casos clínicos y calculador 3D abren el Chatbot IA enviando el contexto del tratamiento seleccionado.
- **Agente Recepcionista IA + Google Calendar (`/api/chat`):**
  - Triaje odontológico inteligente que recopila Nombre completo, Teléfono/WhatsApp y Correo electrónico.
  - Herramienta `check_availability`: consulta Google Calendar en zona horaria `America/Bogota` (Lun–Vie 8:00 AM–6:00 PM, Sáb 8:00 AM–1:00 PM).
  - Herramienta `create_appointment`: agenda eventos `[Cita Web] - {Tratamiento} - {Nombre Paciente}`, registra el paciente en `/admin` y genera enlace de confirmación directa por WhatsApp.
  - **Modo Simulación Realista (Cero Fallos en Vivo):** Si no hay credenciales de Google Calendar o Gemini en el entorno, opera automáticamente en almacenamiento local/memoria sin interrumpir la experiencia.
- **Dashboard Clínico (`/admin`):** Protegido con PIN (`ADMIN_PASSWORD`, por defecto `2026`). Incluye Agenda en Tiempo Real con recordatorios por WhatsApp en 1 clic, CRM de Pacientes (Leads), Gestor de Servicios (CMS) y Analítica Clínica.

## Desarrollo Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Abre `http://localhost:3000` para la web pública y `http://localhost:3000/admin` para el panel clínico.
