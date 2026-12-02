import { timeout } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CalificacionRecibida, EstadoModeracion, DireccionesRepartidor, EnvioHistorial, EnvioRepartidor, NoLeidasRepartidor, NotificacionRepartidor, OfertaRepartidor, PaginaGanancias, PromedioCalificaciones, RepartidorPerfil, SesionRepartidor, SolicitudRepartidor } from '../models/repartidor.model';

/** Peticiones JWT; Angular no decide quién puede recibir ni cuánto cuesta un envío. */
@Injectable({ providedIn: 'root' })
export class RepartidoresService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/v1`;
  sesion() { return this.http.get<SesionRepartidor>(`${this.base}/auth/me`); }
  perfil(id: number) { return this.http.get<RepartidorPerfil>(`${this.base}/repartidores/${id}`); }
  listar() { return this.http.get<RepartidorPerfil[]>(`${this.base}/repartidores`); }
  suspender(id: number, motivo: string) { return this.http.patch<RepartidorPerfil>(`${this.base}/repartidores/${id}/suspender`, { motivo }); }
  rehabilitar(id: number) { return this.http.patch<RepartidorPerfil>(`${this.base}/repartidores/${id}/rehabilitar`, {}); }
  /** Solo cambia la foto: se reenvían tal cual la disponibilidad y el vehículo actuales (el sistema calcula la disponibilidad). */
  actualizarPerfil(id: number, fotoUrl: string | null, disponible: number, vehiculoActId: number | null) {
    return this.http.put<RepartidorPerfil>(`${this.base}/repartidores/${id}`, { fotoUrl, disponible, vehiculoActId });
  }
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
  historial(id: number, estado?: string) {
    return this.http.get<EnvioHistorial[]>(`${this.base}/repartidores/${id}/historial-pedidos`, { params: estado ? { estado } : {} });
  }
  ganancias(id: number, page = 1, limit = 20) {
    return this.http.get<PaginaGanancias>(`${this.base}/repartidores/${id}/ganancias`, { params: { page, limit } });
  }
  balance(id: number) { return this.http.get<number>(`${this.base}/repartidores/${id}/balance`); }
  notificaciones(id: number) { return this.http.get<NotificacionRepartidor[]>(`${this.base}/repartidores/${id}/notificaciones`); }
  noLeidas(id: number) { return this.http.get<NoLeidasRepartidor>(`${this.base}/repartidores/${id}/notificaciones/no-leidas`); }
  marcarLeida(idNotificacion: number) { return this.http.patch<NotificacionRepartidor>(`${this.base}/notificaciones/${idNotificacion}/leida`, {}); }
  calificaciones(id: number) { return this.http.get<CalificacionRecibida[]>(`${this.base}/repartidores/${id}/calificaciones`); }
  promedioCalificaciones(id: number) { return this.http.get<PromedioCalificaciones>(`${this.base}/repartidores/${id}/calificaciones/promedio`); }
  calificacionDeEnvio(idEnvio: number) { return this.http.get<CalificacionRecibida>(`${this.base}/envios/${idEnvio}/calificacion`); }
  calificar(repartidorId: number, envioId: number, estrellas: number, comentarioAnonimo: string) {
    return this.http.post<CalificacionRecibida>(`${this.base}/calificaciones`, { repartidorId, envioId, estrellas, comentarioAnonimo: comentarioAnonimo || null });
  }
  calificacionesPorEstado(estado: EstadoModeracion) {
    return this.http.get<CalificacionRecibida[]>(`${this.base}/calificaciones/moderacion`, { params: { estado } });
  }
  aprobarCalificacion(id: number) { return this.http.patch<CalificacionRecibida>(`${this.base}/calificaciones/${id}/aprobar`, {}); }
  rechazarCalificacion(id: number) { return this.http.patch<CalificacionRecibida>(`${this.base}/calificaciones/${id}/rechazar`, {}); }
  avanzar(idEnvio: number, estado: 'EN_ORIGEN'|'EN_CAMINO') {
    return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/estado`, { estado });
  }
  confirmarEntrega(idEnvio: number, receptorNombre: string, observaciones: string) {
    return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/confirmar-entrega`, {
      receptorNombre, recibido: true, observaciones
    });
  }
}