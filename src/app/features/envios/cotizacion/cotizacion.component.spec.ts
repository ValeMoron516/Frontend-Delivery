import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NgForm } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { CotizacionEnvioComponent } from './cotizacion.component';

/** Pruebas sin red ni escritura sobre Aiven: todas las respuestas HTTP son simuladas. */
describe('Etapa 2 - Cotización automática', () => {
  let pagina: CotizacionEnvioComponent;
  let http: HttpTestingController;
  const formularioValido = { invalid: false } as NgForm;
  const api = 'http://localhost:8080/api/v1';
  const dirA = { id: 11, usuarioId: 9, calle: 'San Martín', numero: '123', ciudad: 'Rojas', codigoPostal: '2705' };
  const dirB = { id: 12, usuarioId: 9, calle: 'Belgrano', numero: '456', ciudad: 'Rojas', codigoPostal: '2705' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
    localStorage.clear();
    // Crear un componente Angular real: así ChangeDetectorRef tiene una vista válida.
    // Sin detectChanges(): cada test controla explícitamente cuándo cargar las direcciones.
    pagina = TestBed.createComponent(CotizacionEnvioComponent).componentInstance;
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function cargarDirecciones(dirs = [dirA, dirB]) {
    localStorage.setItem('token', 'jwt-simulado');
    pagina.cargarDirecciones();
    http.expectOne(`${api}/auth/me`).flush({ usuarioId: 9, email: 'qa@example.com', roles: ['CLIENTE'] });
    http.expectOne(`${api}/usuarios/9/direcciones`).flush(dirs);
  }

  function paqueteValido() {
    cargarDirecciones();
    pagina.paquete.direccionOrigenId = 11;
    pagina.paquete.direccionDestinoId = 12;
    pagina.paquete.descripcionPaquete = 'Caja de prueba';
  }

  it('al elegir recibir, mantiene el mismo cliente y limpia las direcciones anteriores', () => {
    paqueteValido();
    pagina.seleccionarTipo('recibir');
    expect(pagina.tipoSolicitud).toBe('recibir');
    expect(pagina.paquete.clienteId).toBe(9);
    expect(pagina.paquete.direccionOrigenId).toBe(0);
    expect(pagina.paquete.direccionDestinoId).toBe(0);
  });

  it('al cambiar entre enviar y recibir, invalida una cotización previa', () => {
    pagina.cotizacion = {
      opciones: [], tarifaRecomendadaId: null, precioRecomendado: null,
      hayRepartidorDisponible: false, mensaje: 'Anterior'
    };
    pagina.seleccionarTipo('recibir');
    expect(pagina.cotizacion).toBeNull();
  });

  it('no consulta la API sin sesión', () => {
    pagina.cargarDirecciones();
    expect(pagina.sesionNecesaria).toBe(true);
    expect(pagina.cargandoDirecciones).toBe(false);
    http.expectNone(`${api}/auth/me`);
  });

  it('carga la sesión y las direcciones del cliente autenticado', () => {
    cargarDirecciones();
    expect(pagina.paquete.clienteId).toBe(9);
    expect(pagina.direcciones.length).toBe(2);
    expect(pagina.cargandoDirecciones).toBe(false);
  });

  it('acepta que un cliente nuevo no tenga direcciones', () => {
    cargarDirecciones([]);
    expect(pagina.direcciones).toEqual([]);
    expect(pagina.cargandoDirecciones).toBe(false);
  });

  it('informa 401 al consultar la sesión y termina la carga', () => {
    localStorage.setItem('token', 'jwt-vencido');
    pagina.cargarDirecciones();
    http.expectOne(`${api}/auth/me`).flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
    expect(pagina.cargandoDirecciones).toBe(false);
    expect(pagina.sesionNecesaria).toBe(true);
    expect(pagina.errorDirecciones.length).toBeGreaterThan(0);
  });

  it('informa que el backend no responde y termina la carga', () => {
    localStorage.setItem('token', 'jwt-simulado');
    pagina.cargarDirecciones();
    http.expectOne(`${api}/auth/me`).flush({ message: 'Proxy error' }, { status: 502, statusText: 'Bad Gateway' });
    expect(pagina.cargandoDirecciones).toBe(false);
    expect(pagina.errorDirecciones).toContain('No se pudo conectar con el servidor');
  });

  it('guarda una dirección y vuelve a cargar el listado', () => {
    cargarDirecciones([]);
    pagina.nuevaDireccion = { calle: 'San Martín', numero: '123', ciudad: 'Rojas', codigoPostal: '2705', indicacionesExtra: '' };
    pagina.mostrandoFormularioDireccion = true;
    pagina.guardarDireccion(formularioValido);
    const crear = http.expectOne(`${api}/usuarios/9/direcciones`);
    expect(crear.request.method).toBe('POST');
    expect(crear.request.body.calle).toBe('San Martín');
    crear.flush(dirA, { status: 201, statusText: 'Created' });
    http.expectOne(`${api}/auth/me`).flush({ usuarioId: 9, email: 'qa@example.com', roles: ['CLIENTE'] });
    http.expectOne(`${api}/usuarios/9/direcciones`).flush([dirA]);
    expect(pagina.guardandoDireccion).toBe(false);
    expect(pagina.direcciones.length).toBe(1);
  });

  it('rechaza origen y destino iguales sin llamar a cotizar', () => {
    paqueteValido();
    pagina.paquete.direccionDestinoId = 11;
    pagina.cotizar(formularioValido);
    expect(pagina.errorCotizacion).toContain('distintas');
    http.expectNone(`${api}/envios/cotizar`);
  });

  it('rechaza peso o medidas negativas sin llamar a la API', () => {
    paqueteValido();
    pagina.paquete.pesoPaqueteKg = -1;
    pagina.cotizar(formularioValido);
    expect(pagina.errorCotizacion).toContain('mayores que cero');
    http.expectNone(`${api}/envios/cotizar`);
  });

  it('cotiza mediante POST y muestra el precio sin crear un envío', () => {
    paqueteValido();
    pagina.cotizar(formularioValido);
    const req = http.expectOne(`${api}/envios/cotizar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.clienteId).toBe(9);
    expect(req.request.body.direccionOrigenId).toBe(11);
    expect(req.request.body.direccionDestinoId).toBe(12);
    expect(req.request.body.pesoPaqueteKg).toBe(1);
    req.flush({
      opciones: [{ tarifaId: 1, tipoVehiculo: 'BICICLETA', precio: 1200, disponibleAhora: true, recomendada: true }],
      tarifaRecomendadaId: 1,
      precioRecomendado: 1200,
      hayRepartidorDisponible: true,
      mensaje: 'Cotización disponible'
    });
    expect(pagina.cotizacion?.precioRecomendado).toBe(1200);
    expect(pagina.cotizando).toBe(false);
    http.expectNone(`${api}/envios/solicitar`);
  });

  it('muestra un error cuando no hay tarifa compatible', () => {
    paqueteValido();
    pagina.cotizar(formularioValido);
    http.expectOne(`${api}/envios/cotizar`).flush(
      { message: 'Sin tarifa' }, { status: 409, statusText: 'Conflict' }
    );
    expect(pagina.errorCotizacion).toContain('tarifas compatibles');
    expect(pagina.cotizando).toBe(false);
  });
});