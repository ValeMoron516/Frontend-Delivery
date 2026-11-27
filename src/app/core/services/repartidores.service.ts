import { timeout } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DireccionesRepartidor, EnvioRepartidor, OfertaRepartidor, PaginaGanancias, RepartidorPerfil, SesionRepartidor, SolicitudRepartidor } from '../models/repartidor.model';

/** Peticiones JWT; Angular no decide quién puede recibir ni cuánto cuesta un envío. */
@Injectable({ providedIn: 'root' })
export class RepartidoresService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/v1`;
  sesion() { return this.http.get<SesionRepartidor>(`${this.base}/auth/me`); }
  perfil(id: number) { return this.http.get<RepartidorPerfil>(`${this.base}/repartidores/${id}`); }
  solicitarAlta() { return this.http.post<SolicitudRepartidor>(`${this.base}/solicitudes-repartidor`, {}); }
  miSolicitud() { return this.http.get<SolicitudRepartidor>(`${this.base}/solicitudes-repartidor/mia`).pipe(timeout(10000)); }
  solicitudes() { return this.http.get<SolicitudRepartidor[]>(`${this.base}/solicitudes-repartidor`); }
  aprobarSolicitud(usuarioId: number) { return this.http.post<SolicitudRepartidor>(`${this.base}/solicitudes-repartidor/${usuarioId}/aprobar`, {}); }
  rechazarSolicitud(usuarioId: number, motivo: string) { return this.http.post<SolicitudRepartidor>(`${this.base}/solicitudes-repartidor/${usuarioId}/rechazar`, { motivo }); }
  presencia(id: number) { return this.http.post<RepartidorPerfil>(`${this.base}/repartidores/${id}/presencia`, {}); }
  salir(id: number) { return this.http.post<void>(`${this.base}/repartidores/${id}/salir`, {}); }
  vehiculoActivo(id: number, vehiculoActId: number) {
    return this.http.patch<RepartidorPerfil>(`${this.base}/repartidores/${id}/vehiculo-activo`, { vehiculoActId });
  }
  ofertas() { return this.http.get<OfertaRepartidor[]>(`${this.base}/envios/disponibles`); }
  incidencia(idEnvio: number, motivo: string) { return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/incidencia`, { motivo }); }
  desistir(idEnvio: number, motivo: string) { return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/desistir`, { motivo }); }
  aceptar(idEnvio: number) { return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/aceptar`, {}); }
  direccionesEnvio(idEnvio: number) {
    return this.http.get<DireccionesRepartidor>(`${this.base}/envios/${idEnvio}/direcciones-repartidor`);
  }
  misEnvios(id: number) { return this.http.get<EnvioRepartidor[]>(`${this.base}/repartidores/${id}/envios-activos`); }
  historial(id: number) { return this.http.get<EnvioRepartidor[]>(`${this.base}/repartidores/${id}/historial-pedidos`); }
  ganancias(id: number) { return this.http.get<PaginaGanancias>(`${this.base}/repartidores/${id}/ganancias`, { params: { page: 1, limit: 20 } }); }
  balance(id: number) { return this.http.get<number>(`${this.base}/repartidores/${id}/balance`); }
  avanzar(idEnvio: number, estado: 'EN_ORIGEN'|'EN_CAMINO') {
    return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/estado`, { estado });
  }
  confirmarEntrega(idEnvio: number, receptorNombre: string, observaciones: string) {
    return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/confirmar-entrega`, {
      receptorNombre, recibido: true, observaciones
    });
  }
}
