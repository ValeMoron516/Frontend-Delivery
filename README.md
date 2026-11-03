# Frontend-Delivery

Base compartida para el frontend de **DeliveryApp**, realizada con **Astro**.

> Estado: estructura inicial del equipo. Las páginas son navegables y tienen componentes reutilizables; **no hay CRUD, envío real de solicitudes, autenticación ni conexión activa al backend** todavía.

## Instalación

Node.js y npm (versiones compatibles con Astro 7).

```bash
npm ci
npm run dev
```

Abrir la URL de la terminal (habitualmente `http://localhost:4321`).

```bash
npm run build
```

El proyecto usa un puerto distinto del backend Spring Boot (`localhost:8080`). No hace falta ejecutar el backend para comprobar las pantallas de esta estructura.

## Organización

```text
src/
  components/    Header.astro, Sidebar.astro, ModulePage.astro
  config/        navigation.js (rutas del menú)
  layouts/       MainLayout.astro
  pages/         inicio y páginas de todos los módulos
  services/      api.js y archivos por módulo (pendientes)
  styles/        global.css
```

### Módulos

- Flujo del cliente: Cotización, Solicitar envío, Seguimiento
- Operaciones: Envíos, Entregas, Envíos activos, Repartidores, Vehículos, Tarifas
- Gestión: Direcciones, Usuarios, Roles
- Historial y calidad: Registro de etapas, Historial de ganancias, Calificaciones, Notificaciones

### Reglas de negocio a respetar durante la integración

- `POST /api/v1/envios/cotizar` calcula opciones, pero **no crea** el envío.
- `POST /api/v1/envios/solicitar` crea el envío y puede asignar automáticamente un repartidor.
- Seguimiento consulta etapas y marcas de tiempo; no es rastreo GPS.
- El repartidor registra llegada al origen, salida en camino y confirmación de entrega; hay que implementar autenticación/autorización antes de exponer operaciones reales al público.
- La disponibilidad del repartidor debe distinguir si acepta trabajos y si tiene un envío activo.

Estos puntos describen el comportamiento esperado del backend y **no están implementados en esta base del frontend**.

## Trabajo en equipo

1. Crear ramas por funcionalidad; llevar cambios a `main` mediante Pull Request.
2. Cada integrante desarrolla sus pantallas `src/pages/` y funciones en `src/services/`.
3. Coordinar cambios en archivos comunes: `Header.astro`, `Sidebar.astro`, `MainLayout.astro`, `global.css` y `navigation.js`.
4. No subir secretos, `node_modules`, `.astro`, `dist` ni archivos ZIP.
5. Probar `npm run build` antes de cada PR.

## Configurar la API

Podés copiar `.env.example` a `.env` cuando llegue el momento de integrar el backend. `PUBLIC_API_URL` se expone al navegador y **no debe contener tokens ni contraseñas**. Si las peticiones salen del navegador, se deberá configurar CORS en Spring Boot o un proxy apropiado.
