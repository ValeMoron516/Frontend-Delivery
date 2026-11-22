import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageResponse } from '../models/page-response.model';
import { Vehiculo, VehiculoRequest } from '../models/vehiculo.model';

@Injectable({ providedIn: 'root' })
export class VehiculoService {
  private readonly http = inject(HttpClient);
  // Se asume environment.apiUrl = 'http://localhost:8080/api/v1'
  private readonly url = `${environment.apiUrl}/vehiculos`;

  /** `page` empieza en 1, igual que en el backend. */
  listar(page = 1, limit = 20): Observable<PageResponse<Vehiculo>> {
    return this.http.get<PageResponse<Vehiculo>>(this.url, { params: { page, limit } });
  }

  obtener(id: number): Observable<Vehiculo> {
    return this.http.get<Vehiculo>(`${this.url}/${id}`);
  }

  crear(body: VehiculoRequest): Observable<Vehiculo> {
    return this.http.post<Vehiculo>(this.url, body);
  }

  actualizar(id: number, body: Partial<VehiculoRequest>): Observable<Vehiculo> {
    return this.http.patch<Vehiculo>(`${this.url}/${id}`, body);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
