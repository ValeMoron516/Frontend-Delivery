/** Contratos reales del backend DeliveryApp. No se usan IDs editables de otros usuarios. */
export interface SesionRepartidor { token: string; usuarioId: number; nombre: string; email: string; roles: string[]; }
export interface RepartidorPerfil {
  idRepartidor: number; fotoUrl: string | null; disponible: number;
  saldoAcumulado: number; calificacionPromedio: number; vehiculoActId: number | null;
  ocupado: boolean; puedeRecibirEnvios: boolean;
}
export interface DireccionOperativa { calle: string; numero: string; ciudad: string; codigoPostal: string; indicacionesExtra: string | null; }
export interface DireccionesRepartidor { origen: DireccionOperativa | null; destino: DireccionOperativa | null; }
export interface EnvioRepartidor {
  idEnvio: number; estado: string; costoEnvio: number; descripcionPaquete: string;
  pesoPaqueteKg: number; fechaSolicitud: string; repartidorId: number | null;
}
/** Envío del historial: suma los datos de la entrega (cuando ya se entregó). */
export interface EnvioHistorial extends EnvioRepartidor {
  fechaEntrega: string | null;
  receptorNombre: string | null;
  observacionesEntrega: string | null;
}
export interface OfertaRepartidor { idEnvio: number; tipoVehiculo: string; costoEnvio: number; }
export interface GananciaRepartidor {
  idGanancia: number; envioId: number; montoLiquidado: number; fechaLiquidacion: string;
}
/** Datos de paginación que devuelve el backend junto con la lista. */
export interface MetaPaginacion {
  totalItems: number; itemCount: number; itemsPerPage: number; totalPages: number; currentPage: number;
}
export interface PaginaGanancias { data: GananciaRepartidor[]; meta?: MetaPaginacion; }

/** Aviso que el sistema le genera al repartidor en cada etapa de un envío. estadoEnvio: 'SENT' = sin leer, 'READ' = leída. */
export interface NotificacionRepartidor {
  id: number;
  repartidorId: number;
  envioId: number | null;
  tipoCanal: string;
  titulo: string;
  contenidoMensaje: string;
  estadoEnvio: 'SENT' | 'READ' | string;
  fechaNotificacion: string;
}
export interface NoLeidasRepartidor { repartidorId: number; noLeidas: number; }

/** Una calificación se publica solo cuando está APROBADA; con comentario empieza PENDIENTE hasta que la revisa un administrador. */
export type EstadoModeracion = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

/** Calificación que un cliente le dejó al repartidor por un envío (el cliente es anónimo). */
export interface CalificacionRecibida {
  id: number;
  repartidorId: number;
  envioId: number;
  estrellas: number;
  comentarioAnonimo: string | null;
  estadoModeracion: EstadoModeracion;
}
export interface PromedioCalificaciones { repartidorId: number; promedio: number; cantidad: number; }

export interface SolicitudRepartidor {
  usuarioId: number;
  nombre: string;
  email: string;
  estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
  motivoRechazo: string | null;
  vehiculoActId: number | null;
  fechaSolicitud: string;
  fechaResolucion: string | null;
}