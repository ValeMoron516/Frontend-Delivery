export const ETAPAS = ['ASIGNADO', 'RETIRADO', 'ENTREGADO'] as const;
export type Etapa = (typeof ETAPAS)[number];

/** Item de GET /envios/{envioId}/registro-etapas (HistorialItem del controller) */
export interface HistorialItem {
  idRegistro: number;
  etapaAlcanzada: string;
  fechaHora: string; // LocalDateTime serializado como ISO-8601
  /** El backend todavía no lo devuelve en el historial; si lo suman, la línea de tiempo ya lo usa. */
  fueValido?: boolean;
}

/** Cuerpo de POST /registro-etapas-delivery (RegistroEtapaDeliveryRequest.java) */
export interface RegistroEtapaRequest {
  envioId: number;
  etapaAlcanzada: string;
  fueValido: boolean;
}

/** Respuesta de POST /registro-etapas-delivery (RegistroEtapaDeliveryResponse.java) */
export interface RegistroEtapa {
  idRegistro: number;
  envioId: number;
  etapaAlcanzada: string;
  fechaHora: string;
  fueValido: boolean;
}
