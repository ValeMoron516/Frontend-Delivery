// Menú compartido. Coordinar cambios de rutas con el equipo.
export const gruposNavegacion = [
  {
    nombre: "Flujo del cliente",
    enlaces: [
      { nombre: "Inicio", ruta: "/" },
      { nombre: "Cotización", ruta: "/cotizar" },
      { nombre: "Solicitar envío", ruta: "/solicitar" },
      { nombre: "Seguimiento", ruta: "/seguimiento" },
    ],
  },
  {
    nombre: "Operaciones",
    enlaces: [
      { nombre: "Envíos", ruta: "/envios" },
      { nombre: "Entregas", ruta: "/entregas" },
      { nombre: "Envíos activos", ruta: "/envios-activos" },
      { nombre: "Repartidores", ruta: "/repartidores" },
      { nombre: "Vehículos", ruta: "/vehiculos" },
      { nombre: "Tarifas", ruta: "/tarifas" },
    ],
  },
  {
    nombre: "Gestión",
    enlaces: [
      { nombre: "Direcciones", ruta: "/direcciones" },
      { nombre: "Usuarios", ruta: "/usuarios" },
      { nombre: "Roles", ruta: "/roles" },
    ],
  },
  {
    nombre: "Historial y calidad",
    enlaces: [
      { nombre: "Registro de etapas", ruta: "/registro-etapas" },
      { nombre: "Historial de ganancias", ruta: "/historial-ganancias" },
      { nombre: "Calificaciones", ruta: "/calificaciones" },
      { nombre: "Notificaciones", ruta: "/notificaciones" },
    ],
  },
];
