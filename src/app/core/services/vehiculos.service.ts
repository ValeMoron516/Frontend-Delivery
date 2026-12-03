import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/** Catálogo de tipos de vehículos. Su administración requiere el rol ADMIN. */
export interface VehiculoCatalogo { idVehiculo: number; tipo: string; descripcion: string; }
export interface DatosVehiculo { tipo: string; descripcion: string; }
export interface PaginaVehiculos {
  data: VehiculoCatalogo[];
  meta: { totalItems: number; totalPages: number; currentPage: number; itemsPerPage: number };
}

@Injectable({ providedIn: 'root' })
export class VehiculosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/v1/vehiculos`;
  /** Listar: ADMIN o REPARTIDOR; las demás operaciones son exclusivas de ADMIN. */
  listar(page = 1, limit = 100) {
    return this.http.get<PaginaVehiculos>(this.url, { params: { page, limit } });
  }
  crear(datos: DatosVehiculo) { return this.http.post<VehiculoCatalogo>(this.url, datos); }
  actualizar(id: number, datos: DatosVehiculo) {
    return this.http.patch<VehiculoCatalogo>(`${this.url}/${id}`, datos);
  }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
