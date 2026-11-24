import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { TarifaEdicion, TarifaVehiculo } from '../models/tarifa.model';

@Injectable({ providedIn: 'root' })
export class TarifasService {
  private readonly http = inject(HttpClient);
  /** El backend exige ADMIN tanto en lectura como en escritura. */
  private readonly url = `${environment.apiUrl}/api/v1/tarifas`;
  listar() { return this.http.get<TarifaVehiculo[]>(this.url); }
  crear(datos: TarifaEdicion) { return this.http.post<TarifaVehiculo>(this.url, datos); }
  actualizar(id: number, datos: TarifaEdicion) { return this.http.put<TarifaVehiculo>(`${this.url}/${id}`, datos); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
