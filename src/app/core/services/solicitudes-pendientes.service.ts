import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CotizacionEnvio, Envio } from '../models/envio.model';

export interface DireccionRetiroCompartida {
  calle: string; numero: string; ciudad: string; codigoPostal: string; indicacionesExtra?: string;
}
export interface MedidasPaquete {
  descripcionPaquete: string; pesoKg: number; largoCm: number; anchoCm: number; altoCm: number;
  direccionRetiro?: DireccionRetiroCompartida | null;
}
export interface SolicitudPendiente {
  id: string; tipo: 'ENVIAR' | 'RECIBIR'; estado: 'ESPERANDO_DATOS' | 'LISTO_PARA_COTIZAR' | 'CONFIRMADO';
  direccionOrigenId: number | null; direccionDestinoId: number; descripcionPaquete: string | null;
  pesoKg: number | null; largoCm: number | null; anchoCm: number | null; altoCm: number | null;
  creadoEn: string; envioId: number | null;
  retiroInformado?: DireccionRetiroCompartida | null;
}
export interface NuevaSolicitud { tipo: 'ENVIAR' | 'RECIBIR'; direccionOrigenId: number | null; direccionDestinoId: number; descripcionPaquete: string; pesoKg?: number; largoCm?: number; anchoCm?: number; altoCm?: number; }
export interface SolicitudCreada { solicitud: SolicitudPendiente; tokenCompartir: string | null; expiraEn: string | null; }
@Injectable({providedIn:'root'})
export class SolicitudesPendientesService {
  private readonly http=inject(HttpClient);
  private readonly base=`${environment.apiUrl}/api/v1/solicitudes-pendientes`;
  private readonly publica=`${environment.apiUrl}/api/v1/paquetes-compartidos`;
  crear(datos: NuevaSolicitud){return this.http.post<SolicitudCreada>(this.base,datos);}
  listar(){return this.http.get<SolicitudPendiente[]>(this.base);}
  aceptarRetiroInformado(id:string){return this.http.post<SolicitudPendiente>(`${this.base}/${encodeURIComponent(id)}/aceptar-retiro`,{});}
  fijarOrigen(id:string,direccionOrigenId:number){return this.http.patch<SolicitudPendiente>(`${this.base}/${encodeURIComponent(id)}/origen`,{direccionOrigenId});}
  regenerarEnlace(id:string){return this.http.post<SolicitudCreada>(`${this.base}/${encodeURIComponent(id)}/enlace`,{});}
  completar(id:string,medidas:MedidasPaquete){return this.http.put<SolicitudPendiente>(`${this.base}/${encodeURIComponent(id)}/paquete`,medidas);}
  cotizar(id:string){return this.http.post<CotizacionEnvio>(`${this.base}/${encodeURIComponent(id)}/cotizar`,{});}
  confirmar(id:string,tarifaId:number,precioAceptado:number){return this.http.post<Envio>(`${this.base}/${encodeURIComponent(id)}/confirmar`,{tarifaId,precioAceptado});}
  consultarInvitado(token:string){return this.http.get<{estado:string;descripcionPaquete:string|null}>(`${this.publica}/${encodeURIComponent(token)}`);}
  completarInvitado(token:string,medidas:MedidasPaquete){return this.http.put<void>(`${this.publica}/${encodeURIComponent(token)}`,medidas);}
}
