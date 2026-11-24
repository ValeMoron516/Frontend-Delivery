import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ActualizarEnvio,
  CotizacionEnvio,
  DatosPaqueteEnvio,
  Envio,
  SeguimientoEnvio,
  SolicitudEnvio
} from '../models/envio.model';

/**
 * Acceso HTTP a los envíos de Spring Boot.
 * Las reglas de precio y de estado viven exclusivamente en el backend.
 * El interceptor JWT global agrega Authorization cuando existe sesión.
 */
@Injectable({ providedIn: 'root' })
export class EnvioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/v1/envios`;

  /** Calcula opciones y precio, SIN crear el envío en base de datos. */
  cotizar(paquete: DatosPaqueteEnvio): Observable<CotizacionEnvio> {
    return this.http.post<CotizacionEnvio>(`${this.apiUrl}/cotizar`, paquete);
  }

  /** Confirma una opción. Reutilizar claveSolicitud al reintentar el mismo pedido. */
  solicitar(solicitud: SolicitudEnvio): Observable<Envio> {
    return this.http.post<Envio>(`${this.apiUrl}/solicitar`, solicitud);
  }

  /** El servidor deriva el cliente de JWT; no recibe un ID arbitrario. */
  obtenerMisEnvios(): Observable<Envio[]> {
    return this.http.get<Envio[]>(`${this.apiUrl}/mios`);
  }

  obtenerEnvio(idEnvio: number): Observable<Envio> {
    return this.http.get<Envio>(`${this.apiUrl}/${idEnvio}`);
  }

  obtenerSeguimiento(idEnvio: number): Observable<SeguimientoEnvio> {
    return this.http.get<SeguimientoEnvio>(`${this.apiUrl}/${idEnvio}/seguimiento`);
  }

  /** Sólo editable por el cliente propietario y cuando el estado lo permite. */
  actualizarEnvio(idEnvio: number, datos: ActualizarEnvio): Observable<Envio> {
    return this.http.put<Envio>(`${this.apiUrl}/${idEnvio}`, datos);
  }

  /** Cancelación lógica; puede ser rechazada según el estado actual. */
  cancelarEnvio(idEnvio: number): Observable<Envio> {
    return this.http.delete<Envio>(`${this.apiUrl}/${idEnvio}`);
  }
}
