import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  HistorialItem,
  RegistroEtapa,
  RegistroEtapaRequest
} from '../models/registro-etapa.model';

@Injectable({ providedIn: 'root' })
export class RegistroEtapaService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /** Etapas de un envío, ordenadas de la más antigua a la más nueva. */
  listarPorEnvio(envioId: number): Observable<HistorialItem[]> {
    return this.http
      .get<{ data: HistorialItem[] }>(`${this.base}/envios/${envioId}/registro-etapas`)
      .pipe(map((respuesta) => respuesta.data));
  }

  registrar(body: RegistroEtapaRequest): Observable<RegistroEtapa> {
    return this.http.post<RegistroEtapa>(`${this.base}/registro-etapas-delivery`, body);
  }
}
