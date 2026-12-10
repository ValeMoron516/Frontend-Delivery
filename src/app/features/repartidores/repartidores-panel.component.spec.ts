import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { NEVER, of, throwError } from 'rxjs';
import { RepartidoresPanelComponent } from './repartidores-panel.component';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { VehiculosService } from '../../core/services/vehiculos.service';

/** Todas las respuestas son simuladas; estas pruebas NO escriben en Aiven. */
describe('Repartidores - panel y operaciones', () => {
  const perfil = { idRepartidor: 7, fotoUrl: null, disponible: 1, saldoAcumulado: 2500,
    calificacionPromedio: 4.5, vehiculoActId: 3, ocupado: false, puedeRecibirEnvios: true };
  const envio = { idEnvio: 15, estado: 'REPARTIDOR_ASIGNADO', costoEnvio: 1608,
    descripcionPaquete: 'Caja de libros', pesoPaqueteKg: 1, fechaSolicitud: '2026-11-12T12:18:00', repartidorId: 7 };
  let pagina: RepartidoresPanelComponent;
  let api: {
    sesion: ReturnType<typeof vi.fn>; perfil: ReturnType<typeof vi.fn>;
    misEnvios: ReturnType<typeof vi.fn>; ofertas: ReturnType<typeof vi.fn>;
    ganancias: ReturnType<typeof vi.fn>; balance: ReturnType<typeof vi.fn>;
    promedioCalificaciones: ReturnType<typeof vi.fn>; calificaciones: ReturnType<typeof vi.fn>;
    presencia: ReturnType<typeof vi.fn>; salir: ReturnType<typeof vi.fn>; vehiculoActivo: ReturnType<typeof vi.fn>;
    aceptar: ReturnType<typeof vi.fn>; avanzar: ReturnType<typeof vi.fn>; desistir: ReturnType<typeof vi.fn>; incidencia: ReturnType<typeof vi.fn>;
    confirmarEntrega: ReturnType<typeof vi.fn>; direccionesEnvio: ReturnType<typeof vi.fn>;
  };
  beforeEach(() => {
    api = {
      sesion: vi.fn().mockReturnValue(of({ usuarioId: 7, nombre: 'Repartidor de prueba', email: 'test@example.com', token: '', roles: ['REPARTIDOR'] })),
      perfil: vi.fn().mockReturnValue(of({ ...perfil })),
      misEnvios: vi.fn().mockReturnValue(of([envio])),
      ofertas: vi.fn().mockReturnValue(of([])),
      ganancias: vi.fn().mockReturnValue(of({ data: [] })),
      balance: vi.fn().mockReturnValue(of(2500)),
      promedioCalificaciones: vi.fn().mockReturnValue(of({ repartidorId: 7, promedio: 5, cantidad: 1 })),
      calificaciones: vi.fn().mockReturnValue(of([{ id: 1, repartidorId: 7, envioId: 15, estrellas: 5, comentarioAnonimo: 'Bien', estadoModeracion: 'APROBADA' }])),
      presencia: vi.fn().mockReturnValue(of({ ...perfil })),
      salir: vi.fn().mockReturnValue(of(void 0)),
      vehiculoActivo: vi.fn().mockReturnValue(of({ ...perfil, vehiculoActId: 4 })),
      aceptar: vi.fn().mockReturnValue(of(envio)),
      desistir: vi.fn().mockReturnValue(of(envio)),
      incidencia: vi.fn().mockReturnValue(of(envio)),
      avanzar: vi.fn().mockReturnValue(of({ ...envio, estado: 'EN_ORIGEN' })),
      direccionesEnvio: vi.fn().mockReturnValue(of({ origen: { calle: 'San Martin', numero: '10', ciudad: 'Rojas', codigoPostal: '2705', indicacionesExtra: null }, destino: { calle: 'Belgrano', numero: '22', ciudad: 'Rojas', codigoPostal: '2705', indicacionesExtra: null } })),
      confirmarEntrega: vi.fn().mockReturnValue(of({ ...envio, estado: 'ENTREGADO' }))
    };
    TestBed.configureTestingModule({ providers: [
      { provide: RepartidoresService, useValue: api },
      { provide: VehiculosService, useValue: { listar: () => of({ data: [{ idVehiculo: 3, tipo: 'BICICLETA', descripcion: 'Ligera' }, { idVehiculo: 4, tipo: 'MOTO', descripcion: 'Moto' }], meta: { totalPages: 1 } }) } }
    ] });
    pagina = TestBed.createComponent(RepartidoresPanelComponent).componentInstance;
  });

  it('carga perfil, asignaciones, ofertas y ganancias del repartidor', () => {
    pagina.cargar();
    expect(pagina.cargando).toBe(false);
    expect(pagina.esRepartidor).toBe(true);
    expect(pagina.perfil?.idRepartidor).toBe(7);
    expect(pagina.activos[0].idEnvio).toBe(15);
    expect(pagina.direcciones[15].destino?.calle).toBe('Belgrano');
    expect(pagina.balance).toBe(2500);
  });

  it('no consulta operaciones de repartidor si la sesión solo tiene CLIENTE', () => {
    api.sesion.mockReturnValue(of({ usuarioId: 9, nombre: 'Cliente', email: 'cliente@example.com', token: '', roles: ['CLIENTE'] }));
    pagina.cargar();
    expect(pagina.esRepartidor).toBe(false);
    expect(api.misEnvios).not.toHaveBeenCalled();
    expect(api.ofertas).not.toHaveBeenCalled();
    expect(api.ganancias).not.toHaveBeenCalled();
  });

  it('activa la presencia de forma automática al abrir el panel', () => {
    pagina.cargar();
    expect(api.presencia).toHaveBeenCalledWith(7);
  });

  it('no cambia vehículo si el ID introducido no es válido', () => {
    pagina.cargar();
    pagina.vehiculoId = -1;
    pagina.cambiarVehiculo();
    expect(api.vehiculoActivo).not.toHaveBeenCalled();
  });

  it('muestra error de permisos al recibir 403 sin inventar resultados', () => {
    api.perfil.mockReturnValue(throwError(() => ({ status: 403 })));
    pagina.cargar();
    expect(pagina.cargando).toBe(false);
    expect(pagina.error).toContain('permisos');
    expect(pagina.perfil).toBeNull();
  });

  it('no confirma entrega sin nombre del receptor', () => {
    pagina.cargar();
    pagina.entregar(envio);
    expect(pagina.error).toContain('nombre');
    expect(api.confirmarEntrega).not.toHaveBeenCalled();
  });

  it('muestra el promedio aprobado en Entregas y ofertas', () => {
    pagina.cargar();
    expect(pagina.promedioAprobado).toEqual({ repartidorId: 7, promedio: 5, cantidad: 1 });
    expect(pagina.cargandoCalificacion).toBe(false);
  });

  it('recupera la nota desde las calificaciones aprobadas si falla el promedio', () => {
    api.promedioCalificaciones.mockReturnValue(throwError(() => new Error('Consulta demorada')));
    api.calificaciones.mockReturnValue(of([
      { id: 1, repartidorId: 7, envioId: 15, estrellas: 5, estadoModeracion: 'APROBADA' },
      { id: 2, repartidorId: 7, envioId: 14, estrellas: 1, estadoModeracion: 'RECHAZADA' }
    ]));
    pagina.cargar();
    expect(pagina.promedioAprobado?.promedio).toBe(5);
    expect(pagina.promedioAprobado?.cantidad).toBe(1);
  });

  it('no bloquea las entregas si la consulta de calificaciones sigue pendiente', () => {
    api.promedioCalificaciones.mockReturnValue(NEVER);
    pagina.cargar();
    expect(pagina.cargando).toBe(false);
    expect(pagina.perfil?.idRepartidor).toBe(7);
    expect(pagina.cargandoCalificacion).toBe(true);
  });
});
