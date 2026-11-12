import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RepartidoresService } from './repartidores.service';
import { environment } from '../../../environments/environment';

describe('Repartidores - servicio HTTP (sin red real)', () => {
  let api: RepartidoresService;
  let http: HttpTestingController;
  const base = `${environment.apiUrl}/api/v1`;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(RepartidoresService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('consulta la identidad autenticada sin enviar credenciales adicionales', () => {
    let sesion: any;
    api.sesion().subscribe(s => sesion = s);
    const r = http.expectOne(`${base}/auth/me`);
    expect(r.request.method).toBe('GET');
    r.flush({ usuarioId: 9, nombre: 'Prueba', email: 'repartidor@example.com', token: '', roles: ['REPARTIDOR'] });
    expect(sesion.usuarioId).toBe(9);
  });

  it('consulta el perfil solicitado', () => {
    api.perfil(7).subscribe();
    const r = http.expectOne(`${base}/repartidores/7`);
    expect(r.request.method).toBe('GET');
    r.flush({ idRepartidor: 7, disponible: 1, vehiculoActId: 3 });
  });

  it('activa disponibilidad con 1 y la pausa con 0', () => {
    api.disponibilidad(7, true).subscribe();
    const activar = http.expectOne(`${base}/repartidores/7/disponibilidad`);
    expect(activar.request.method).toBe('PATCH');
    expect(activar.request.body).toEqual({ disponible: 1 });
    activar.flush({ idRepartidor: 7, disponible: 1 });
    api.disponibilidad(7, false).subscribe();
    const pausar = http.expectOne(`${base}/repartidores/7/disponibilidad`);
    expect(pausar.request.body).toEqual({ disponible: 0 });
    pausar.flush({ idRepartidor: 7, disponible: 0 });
  });

  it('cambia solamente el vehículo activo mediante PATCH', () => {
    api.vehiculoActivo(7, 4).subscribe();
    const r = http.expectOne(`${base}/repartidores/7/vehiculo-activo`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({ vehiculoActId: 4 });
    r.flush({ idRepartidor: 7, vehiculoActId: 4 });
  });

  it('consulta ofertas, mis envíos e historial sin crear solicitudes', () => {
    api.ofertas().subscribe();
    api.misEnvios().subscribe();
    api.historial(7).subscribe();
    for (const url of [`${base}/envios/disponibles`, `${base}/envios/mios`, `${base}/repartidores/7/historial-pedidos`]) {
      const r = http.expectOne(url);
      expect(r.request.method).toBe('GET');
      r.flush([]);
    }
  });

  it('acepta exclusivamente el envío indicado', () => {
    api.aceptar(15).subscribe();
    const r = http.expectOne(`${base}/envios/15/aceptar`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({});
    r.flush({ idEnvio: 15, estado: 'REPARTIDOR_ASIGNADO' });
  });

  it('envía la etapa solicitada, sin coordenadas ni distancias', () => {
    api.avanzar(15, 'EN_ORIGEN').subscribe();
    const r = http.expectOne(`${base}/envios/15/estado`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({ estado: 'EN_ORIGEN' });
    r.flush({ idEnvio: 15, estado: 'EN_ORIGEN' });
  });

  it('confirma entrega con receptor y observaciones explícitos', () => {
    api.confirmarEntrega(15, 'Receptor de prueba', 'Entregado en recepción').subscribe();
    const r = http.expectOne(`${base}/envios/15/confirmar-entrega`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({ receptorNombre: 'Receptor de prueba', recibido: true, observaciones: 'Entregado en recepción' });
    r.flush({ idEnvio: 15, estado: 'ENTREGADO' });
  });

  it('consulta balance y ganancias paginadas (solo lectura)', () => {
    api.balance(7).subscribe();
    api.ganancias(7).subscribe();
    const b = http.expectOne(`${base}/repartidores/7/balance`);
    expect(b.request.method).toBe('GET');
    b.flush(2500);
    const g = http.expectOne(r => r.url === `${base}/repartidores/7/ganancias`);
    expect(g.request.method).toBe('GET');
    expect(g.request.params.get('page')).toBe('1');
    expect(g.request.params.get('limit')).toBe('20');
    g.flush({ data: [] });
  });
});
