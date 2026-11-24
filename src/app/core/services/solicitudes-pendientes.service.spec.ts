import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { SolicitudesPendientesService } from './solicitudes-pendientes.service';
import { environment } from '../../../environments/environment';

describe('Solicitudes pendientes - llamadas al backend', () => {
  let servicio: SolicitudesPendientesService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/api/v1/solicitudes-pendientes`;
  beforeEach(() => {
    TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});
    servicio=TestBed.inject(SolicitudesPendientesService);
    http=TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('crea un borrador sin enviar peso ni medidas inventadas', () => {
    servicio.crear({tipo:'RECIBIR',direccionOrigenId:16,direccionDestinoId:17,descripcionPaquete:'Libros'}).subscribe();
    const req=http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.tipo).toBe('RECIBIR');
    expect(req.request.body.pesoKg).toBeUndefined();
    req.flush({solicitud:{id:'abc'},tokenCompartir:'clave',expiraEn:null});
  });
  it('cotiza un borrador sin crear un envío', () => {
    servicio.cotizar('abc').subscribe();
    const req=http.expectOne(`${url}/abc/cotizar`);
    expect(req.request.method).toBe('POST');
    req.flush({opciones:[],tarifaRecomendadaId:null,precioRecomendado:null,hayRepartidorDisponible:false,mensaje:''});
  });
  it('confirma con tarifa y precio aceptados, sin confiar en el precio del navegador como definitivo', () => {
    servicio.confirmar('abc',1,1608).subscribe();
    const req=http.expectOne(`${url}/abc/confirmar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({tarifaId:1,precioAceptado:1608});
    req.flush({idEnvio:15});
  });
  it('el enlace público solo envía las medidas y no crea envíos', () => {
    servicio.completarInvitado('un-token', {descripcionPaquete:'Libros',pesoKg:1,largoCm:20,anchoCm:20,altoCm:20}).subscribe();
    const req=http.expectOne(`${environment.apiUrl}/api/v1/paquetes-compartidos/un-token`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).not.toHaveProperty('clienteId');
    expect(req.request.body).not.toHaveProperty('tarifaId');
    req.flush(null);
  });
});
