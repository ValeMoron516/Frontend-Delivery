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
export interface OfertaRepartidor { idEnvio: number; tipoVehiculo: string; costoEnvio: number; }
export interface GananciaRepartidor {
  idGanancia: number; envioId: number; montoLiquidado: number; fechaLiquidacion: string;
}
export interface PaginaGanancias { data: GananciaRepartidor[]; meta?: unknown; }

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
