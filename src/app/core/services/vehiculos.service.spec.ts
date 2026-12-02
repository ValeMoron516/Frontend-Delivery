import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { VehiculosService } from './vehiculos.service';
import { environment } from '../../../environments/environment';

describe('Vehículos - operaciones HTTP (sin conexión real)', () => {
  let servicio: VehiculosService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/api/v1/vehiculos`;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(VehiculosService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lista tipos de vehículos paginados sin modificar datos', () => {
    servicio.listar().subscribe(r => expect(r.data[0].tipo).toBe('BICICLETA'));
    const r = http.expectOne(req => req.url === url);
    expect(r.request.method).toBe('GET');
    expect(r.request.params.get('page')).toBe('1');
    expect(r.request.params.get('limit')).toBe('100');
    r.flush({ data: [{ idVehiculo: 1, tipo: 'BICICLETA', descripcion: 'Ligera' }], meta: { totalItems: 1, totalPages: 1, currentPage: 1, itemsPerPage: 100 } });
  });
  it('envía tipo y descripción al registrar un vehículo (solo ADMIN)', () => {
    servicio.crear({ tipo: 'MOTO', descripcion: 'Moto urbana' }).subscribe();
    const r = http.expectOne(url);
    expect(r.request.method).toBe('POST');
    expect(r.request.body).toEqual({ tipo: 'MOTO', descripcion: 'Moto urbana' });
    r.flush({ idVehiculo: 2, tipo: 'MOTO', descripcion: 'Moto urbana' });
  });
  it('edita y elimina únicamente el tipo indicado', () => {
    servicio.actualizar(2, { tipo: 'MOTO', descripcion: 'Moto liviana' }).subscribe();
    const cambio = http.expectOne(`${url}/2`);
    expect(cambio.request.method).toBe('PATCH');
    cambio.flush({ idVehiculo: 2, tipo: 'MOTO', descripcion: 'Moto liviana' });
    servicio.eliminar(2).subscribe();
    const borrar = http.expectOne(`${url}/2`);
    expect(borrar.request.method).toBe('DELETE');
    borrar.flush(null);
  });
});
