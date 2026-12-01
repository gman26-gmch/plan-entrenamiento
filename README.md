# Plan de entrenamiento — Gerardo

App web instalable (PWA) para seguir el plan de 15 semanas (30 nov 2026 – 14 mar 2027): qué toca cada día, registro de series (carga, reps, RIR, descanso, dolor), temporizador de descanso, sugerencia de cuándo subir peso, fotos y notas por ejercicio, pichangas, peso y cintura.

- **Hosting:** GitHub Pages (archivos estáticos, sin build).
- **Datos:** Supabase (Postgres + Auth + Storage), con RLS: cada usuario solo ve lo suyo.
- **Sin conexión:** la app abre sin señal y guarda las series en el celular; se suben solas cuando vuelve la conexión.

## Puesta en marcha

1. **Supabase:** crea un proyecto, abre *SQL Editor* y ejecuta `supabase/schema.sql`.
2. **Auth:** en *Authentication → URL Configuration*, pon como *Site URL* la dirección de GitHub Pages (por ejemplo `https://TU_USUARIO.github.io/plan-entrenamiento/`).
3. **Claves:** en *Project Settings → API* copia el *Project URL* y la *anon / publishable key* en `js/config.js`. Nunca pongas la `service_role`.
4. **GitHub Pages:** en el repositorio, *Settings → Pages → Deploy from a branch → main / (root)*.
5. Abre la dirección en el celular, crea tu cuenta y usa *Agregar a pantalla de inicio* para instalarla.

## Estructura

| Archivo | Qué hace |
| --- | --- |
| `js/plan.js` | Ejercicios (técnica), sesiones, cargas iniciales, ciclos |
| `js/logic.js` | Semana/ciclo por fecha, prescripción, regla de progresión, resumen |
| `js/app.js` | Interfaz y conexión con Supabase |
| `supabase/schema.sql` | Tablas, seguridad (RLS) y bucket privado de fotos |
| `sw.js` | Funcionamiento sin conexión |

## Reglas que aplica la app

- Semanas 1–5 de cada ciclo: RIR 3 → 2 → 1–2 (+1 serie en ★) → serie de prueba con RIR 1 → descarga (mitad de series, RIR 4).
- Doble progresión: todas las series en el tope del rango con el RIR de la semana → sube carga; bajo el mínimo → −5–10 %.
- Hip thrust nunca por debajo de RIR 2 (mareo previo). Accesorios nunca por debajo de RIR 2.
