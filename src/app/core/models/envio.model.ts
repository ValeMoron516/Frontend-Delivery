/** Contratos verificados con los DTO Java actuales de DeliveryApp. */
export type EstadoEnvio =
  | 'BUSCANDO_REPARTIDOR'
  | 'REPARTIDOR_ASIGNADO'
  | 'EN_ORIGEN'
  | 'EN_CAMINO'
  | 'ENTREGADO'
  | 'CANCELADO';

/** Los importes BigDecimal del backend se serializan como números JSON. */
export interface DatosPaqueteEnvio {
  clienteId: number;
  direccionOrigenId: number;
  direccionDestinoId: number;
  pesoPaqueteKg: number;
  largoPaqueteCm: number;
  anchoPaqueteCm: number;
  altoPaqueteCm: number;
  descripcionPaquete: string;
  pedidoExternoId?: number | null;
}

export interface OpcionCotizacion {
  tarifaId: number;
  tipoVehiculo: string;
  precio: number;
  disponibleAhora: boolean;
  recomendada: boolean;
}

export interface CotizacionEnvio {
  opciones: OpcionCotizacion[];
  tarifaRecomendadaId: number | null;
  precioRecomendado: number | null;
  hayRepartidorDisponible: boolean;
  mensaje: string;
}

/** claveSolicitud es un UUID estable para los reintentos de una misma solicitud. */
export interface SolicitudEnvio {
  claveSolicitud: string;
  paquete: DatosPaqueteEnvio;
  tarifaId: number;
  precioAceptado: number;
}

export interface Envio {
  idEnvio: number;
  clienteId: number;
  repartidorId: number | null;
  direccionOrigenId: number;
  direccionDestinoId: number;
  tarifaCalculadaId: number | null;
  fechaSolicitud: string | null;
  fechaEntrega: string | null;
  estado: EstadoEnvio;
  pesoPaqueteKg: number;
  largoPaqueteCm: number;
  anchoPaqueteCm: number;
  altoPaqueteCm: number;
  costoEnvio: number;
  descripcionPaquete: string;
  pedidoExternoId: number | null;
  message?: string | null;
  receptorNombre?: string | null;
  fechaConfirmacion?: string | null;
  observacionesEntrega?: string | null;
  entregaConfirmada?: boolean;
}

export interface ActualizarEnvio {
  descripcionPaquete?: string;
  pesoPaqueteKg?: number;
}

export interface EtapaSeguimiento {
  idRegistro: number;
  envioId: number;
  etapaAlcanzada: string;
  fechaHora: string;
  fueValido: boolean;
}

export interface SeguimientoEnvio {
  idEnvio: number;
  pedidoExternoId: number | null;
  estadoActual: EstadoEnvio;
  repartidorId: number | null;
  fechaSolicitud: string | null;
  fechaEntrega: string | null;
  entregaConfirmada: boolean;
  fechaConfirmacion: string | null;
  historialIncompleto: boolean;
  etapas: EtapaSeguimiento[];
}
