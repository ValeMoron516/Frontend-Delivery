import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { EnvioRepartidor, OfertaRepartidor, PaginaGanancias, RepartidorPerfil, SesionRepartidor } from '../models/repartidor.model';

/** Peticiones JWT; Angular no decide quién puede recibir ni cuánto cuesta un envío. */
@Injectable({ providedIn: 'root' })
export class RepartidoresService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/v1`;
  sesion() { return this.http.get<SesionRepartidor>(`${this.base}/auth/me`); }
  perfil(id: number) { return this.http.get<RepartidorPerfil>(`${this.base}/repartidores/${id}`); }
  disponibilidad(id: number, disponible: boolean) {
    return this.http.patch<RepartidorPerfil>(`${this.base}/repartidores/${id}/disponibilidad`, { disponible: disponible ? 1 : 0 });
  }
  vehiculoActivo(id: number, vehiculoActId: number) {
    return this.http.patch<RepartidorPerfil>(`${this.base}/repartidores/${id}/vehiculo-activo`, { vehiculoActId });
  }
  ofertas() { return this.http.get<OfertaRepartidor[]>(`${this.base}/envios/disponibles`); }
  aceptar(idEnvio: number) { return this.http.patch<EnvioRepartidor>(`${this.base}/envios/${idEnvio}/aceptar`, {}); }
  misEnvios() { return this.http.get<EnvioRepartidor[]>(`${this.base}/envios/mios`); }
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
