import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RepartidoresService } from './repartidores.service';
import { environment } from '../../../environments/environment';

describe('Repartidores - notificaciones, calificaciones e historial (sin red real)', () => {
  let api: RepartidoresService;
  let http: HttpTestingController;
  const base = `${environment.apiUrl}/api/v1`;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(RepartidoresService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lista las notificaciones del repartidor con GET', () => {
    let lista: any[] = [];
    api.notificaciones(7).subscribe(n => lista = n);
    const r = http.expectOne(`${base}/repartidores/7/notificaciones`);
    expect(r.request.method).toBe('GET');
    r.flush([{ id: 1, repartidorId: 7, envioId: 15, tipoCanal: 'IN_APP', titulo: 'Nuevo envío', contenidoMensaje: 'Te asignaron el envío 15', estadoEnvio: 'SENT', fechaNotificacion: '2026-11-29T10:00:00' }]);
    expect(lista.length).toBe(1);
    expect(lista[0].estadoEnvio).toBe('SENT');
  });

  it('consulta el contador de no leídas', () => {
    let total = -1;
    api.noLeidas(7).subscribe(n => total = n.noLeidas);
    const r = http.expectOne(`${base}/repartidores/7/notificaciones/no-leidas`);
    expect(r.request.method).toBe('GET');
    r.flush({ repartidorId: 7, noLeidas: 3 });
    expect(total).toBe(3);
  });

  it('marca como leída solo la notificación indicada con PATCH', () => {
    api.marcarLeida(4).subscribe();
    const r = http.expectOne(`${base}/notificaciones/4/leida`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({});
    r.flush({ id: 4, estadoEnvio: 'READ' });
  });

  it('consulta calificaciones recibidas y promedio (solo lectura)', () => {
    api.calificaciones(7).subscribe();
    api.promedioCalificaciones(7).subscribe();
    const lista = http.expectOne(`${base}/repartidores/7/calificaciones`);
    expect(lista.request.method).toBe('GET');
    lista.flush([]);
    const prom = http.expectOne(`${base}/repartidores/7/calificaciones/promedio`);
    expect(prom.request.method).toBe('GET');
    prom.flush({ repartidorId: 7, promedio: 4.5, cantidad: 2 });
  });

  it('el historial sin filtro no envía parámetros y con filtro envía el estado', () => {
    api.historial(7).subscribe();
    const sinFiltro = http.expectOne(r => r.url === `${base}/repartidores/7/historial-pedidos`);
    expect(sinFiltro.request.params.keys().length).toBe(0);
    sinFiltro.flush([]);
    api.historial(7, 'ENTREGADO').subscribe();
    const conFiltro = http.expectOne(r => r.url === `${base}/repartidores/7/historial-pedidos`);
    expect(conFiltro.request.params.get('estado')).toBe('ENTREGADO');
    conFiltro.flush([]);
  });

  it('consulta si un envío ya tiene calificación', () => {
    api.calificacionDeEnvio(15).subscribe();
    const r = http.expectOne(`${base}/envios/15/calificacion`);
    expect(r.request.method).toBe('GET');
    r.flush({ id: 1, repartidorId: 7, envioId: 15, estrellas: 5, comentarioAnonimo: null, estadoModeracion: 'APROBADA' });
  });

  it('envía la calificación con estrellas y comentario; sin comentario manda null', () => {
    api.calificar(7, 15, 4, 'Muy amable').subscribe();
    const a = http.expectOne(`${base}/calificaciones`);
    expect(a.request.method).toBe('POST');
    expect(a.request.body).toEqual({ repartidorId: 7, envioId: 15, estrellas: 4, comentarioAnonimo: 'Muy amable' });
    a.flush({ id: 1, repartidorId: 7, envioId: 15, estrellas: 4, comentarioAnonimo: 'Muy amable', estadoModeracion: 'PENDIENTE' });
    api.calificar(7, 16, 5, '').subscribe();
    const b = http.expectOne(`${base}/calificaciones`);
    expect(b.request.body.comentarioAnonimo).toBeNull();
    b.flush({ id: 2, repartidorId: 7, envioId: 16, estrellas: 5, comentarioAnonimo: null, estadoModeracion: 'APROBADA' });
  });

  it('guarda el perfil con PUT reenviando disponibilidad y vehículo sin cambios', () => {
    api.actualizarPerfil(7, 'https://ejemplo.com/foto.png', 1, 3).subscribe();
    const r = http.expectOne(`${base}/repartidores/7`);
    expect(r.request.method).toBe('PUT');
    expect(r.request.body).toEqual({ fotoUrl: 'https://ejemplo.com/foto.png', disponible: 1, vehiculoActId: 3 });
    r.flush({ idRepartidor: 7, fotoUrl: 'https://ejemplo.com/foto.png', vehiculoActId: 3 });
  });

  it('pide las ganancias por página con el tamaño indicado', () => {
    api.ganancias(7, 2, 10).subscribe();
    const r = http.expectOne(x => x.url === `${base}/repartidores/7/ganancias`);
    expect(r.request.method).toBe('GET');
    expect(r.request.params.get('page')).toBe('2');
    expect(r.request.params.get('limit')).toBe('10');
    r.flush({ data: [], meta: { totalItems: 0, itemCount: 0, itemsPerPage: 10, totalPages: 0, currentPage: 2 } });
  });

  it('la cola de moderación pide las calificaciones por estado', () => {
    api.calificacionesPorEstado('PENDIENTE').subscribe();
    const r = http.expectOne(x => x.url === `${base}/calificaciones/moderacion`);
    expect(r.request.method).toBe('GET');
    expect(r.request.params.get('estado')).toBe('PENDIENTE');
    r.flush([]);
  });

  it('aprobar una calificación usa PATCH sobre esa calificación', () => {
    api.aprobarCalificacion(12).subscribe();
    const r = http.expectOne(`${base}/calificaciones/12/aprobar`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({});
    r.flush({ id: 12, estadoModeracion: 'APROBADA' });
  });

  it('rechazar una calificación usa PATCH sobre esa calificación', () => {
    api.rechazarCalificacion(12).subscribe();
    const r = http.expectOne(`${base}/calificaciones/12/rechazar`);
    expect(r.request.method).toBe('PATCH');
    expect(r.request.body).toEqual({});
    r.flush({ id: 12, estadoModeracion: 'RECHAZADA' });
  });
});