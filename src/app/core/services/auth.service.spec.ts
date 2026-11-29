import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('Autenticación y espacios por rol', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); localStorage.clear(); });

  function ingresar(roles: string[]) {
    auth.login({ email: 'cuenta@example.com', password: 'clave-segura' }).subscribe();
    const request = http.expectOne(`${environment.apiUrl}/api/v1/auth/login`);
    expect(request.request.method).toBe('POST');
    request.flush({ token: 'jwt-prueba', usuarioId: 9, nombre: 'Cuenta', email: 'cuenta@example.com', roles });
  }

  it('reconoce ADMIN desde roles[] sin inventar CLIENTE', () => {
    ingresar(['ADMIN']);
    expect(auth.esAdministrador()).toBe(true);
    expect(auth.rolesActuales()).toEqual(['ADMIN']);
    expect(auth.modoActivo()).toBe('ADMIN');
  });
  it('permite alternar CLIENTE y REPARTIDOR sin destruir sesión', () => {
    ingresar(['CLIENTE','REPARTIDOR']);
    expect(auth.modoActivo()).toBe('CLIENTE');
    expect(auth.seleccionarModo('REPARTIDOR')).toBe(true);
    expect(auth.modoActivo()).toBe('REPARTIDOR');
    expect(auth.obtenerToken()).toBe('jwt-prueba');
    expect(auth.seleccionarModo('CLIENTE')).toBe(true);
    expect(auth.modoActivo()).toBe('CLIENTE');
  });
  it('impide cambiar a un rol no concedido', () => {
    ingresar(['CLIENTE']);
    expect(auth.seleccionarModo('ADMIN')).toBe(false);
    expect(auth.esAdministrador()).toBe(false);
  });
  it('cierra sesión y limpia los permisos', () => {
    ingresar(['CLIENTE','REPARTIDOR']);
    auth.logout();
    expect(auth.estaAutenticado()).toBe(false);
    expect(auth.rolesActuales()).toEqual([]);
    expect(auth.obtenerToken()).toBeNull();
  });
});
