/** DTO expuesto por /api/v1/tarifas. No existen GPS ni kilómetros en esta tarifa. */
export interface TarifaVehiculo {
  id?: number;
  tipoVehiculo: string;
  pesoMaxKg: number;
  largoMaxCm: number;
  anchoMaxCm: number;
  altoMaxCm: number;
  precioBaseVehiculo: number;
  precioPorPesoKg: number;
  precioPorVolumenCm3: number;
}
export type TarifaEdicion = Omit<TarifaVehiculo, 'id'>;
