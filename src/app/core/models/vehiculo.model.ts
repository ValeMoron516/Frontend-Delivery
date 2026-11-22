export const TIPOS_VEHICULO = ['MOTO', 'AUTO', 'BICICLETA'] as const;
export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number];

/** Respuesta de GET /vehiculos (VehiculoResponse.java) */
export interface Vehiculo {
  idVehiculo: number;
  tipo: string;
  descripcion: string;
}

/** Cuerpo de POST /vehiculos y PATCH /vehiculos/{id} (VehiculoRequest.java) */
export interface VehiculoRequest {
  tipo: string;
  descripcion: string;
}
