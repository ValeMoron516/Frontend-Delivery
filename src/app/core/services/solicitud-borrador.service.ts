import { Injectable } from '@angular/core';
import { DatosPaqueteEnvio, OpcionCotizacion } from '../models/envio.model';

export interface BorradorSolicitud {
  paquete: DatosPaqueteEnvio;
  opcion: OpcionCotizacion;
  origen: string;
  destino: string;
  claveSolicitud: string;
}

/** Persistencia temporal por pestaña: permite reintentar sin duplicar solicitudes. */
@Injectable({ providedIn: 'root' })
export class SolicitudBorradorService {
  private readonly clave = 'deliveryapp.solicitudPendiente.v1';

  guardar(datos: Omit<BorradorSolicitud, 'claveSolicitud'>): void {
    const anterior = this.obtener();
    const misma = anterior && anterior.paquete.clienteId === datos.paquete.clienteId &&
      anterior.opcion.tarifaId === datos.opcion.tarifaId &&
      anterior.opcion.precio === datos.opcion.precio &&
      JSON.stringify(anterior.paquete) === JSON.stringify(datos.paquete);
    const valor: BorradorSolicitud = {
      ...datos,
      claveSolicitud: misma ? anterior!.claveSolicitud : crypto.randomUUID()
    };
    sessionStorage.setItem(this.clave, JSON.stringify(valor));
  }

  obtener(): BorradorSolicitud | null {
    try {
      const s = sessionStorage.getItem(this.clave);
      if (!s) return null;
      const d = JSON.parse(s) as BorradorSolicitud;
      if (!d.paquete?.clienteId || !d.paquete?.direccionOrigenId ||
          !d.paquete?.direccionDestinoId || !d.opcion?.tarifaId ||
          !Number.isFinite(d.opcion?.precio) || !d.claveSolicitud) return null;
      return d;
    } catch { return null; }
  }

  limpiar(): void { sessionStorage.removeItem(this.clave); }
}
