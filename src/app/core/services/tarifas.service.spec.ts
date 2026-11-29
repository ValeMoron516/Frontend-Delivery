import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TarifasService } from './tarifas.service';
import { TarifaEdicion } from '../models/tarifa.model';

const datos: TarifaEdicion = {tipoVehiculo:'BICICLETA',pesoMaxKg:10,largoMaxCm:30,anchoMaxCm:25,altoMaxCm:25,precioBaseVehiculo:500,precioPorPesoKg:100,precioPorVolumenCm3:0.1};
describe('TarifasService', () => {
  let api: TarifasService; let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});
    api=TestBed.inject(TarifasService);http=TestBed.inject(HttpTestingController);
  });
  afterEach(()=>http.verify());
  it('consulta tarifas reales de la API administrativa',()=>{
    let n=0;api.listar().subscribe(t=>n=t.length);
    const req=http.expectOne('http://localhost:8080/api/v1/tarifas');expect(req.request.method).toBe('GET');req.flush([{id:1,...datos}]);expect(n).toBe(1);
  });
  it('crea una tarifa con datos y sin distancia',()=>{
    api.crear(datos).subscribe();const req=http.expectOne('http://localhost:8080/api/v1/tarifas');
    expect(req.request.method).toBe('POST');expect(req.request.body).toEqual(datos);
    expect('distancia' in req.request.body).toBe(false);req.flush({id:2,...datos});
  });
  it('actualiza por ID y nunca elimina',()=>{
    api.actualizar(7,datos).subscribe();const req=http.expectOne('http://localhost:8080/api/v1/tarifas/7');
    expect(req.request.method).toBe('PUT');req.flush({id:7,...datos});
  });
});
