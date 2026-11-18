import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RegistroClienteRequest, SesionDeliveryResponse } from '../models/auth.model';

/**
 * Servicio encargado de la Autenticación contra Spring Security (JWT).
 * Maneja el login, el guardado del token en `localStorage` y el cierre de sesión.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  // Endpoint de login en Spring Boot (ajustar si en tu Controller es /api/v1/auth/login)
  private readonly authUrl = `${environment.apiUrl}/api/v1/auth/login`;

  /** Registrar cliente en el backend y utilizar el JWT que devuelve la API. */
  registrarCliente(datos: RegistroClienteRequest): Observable<SesionDeliveryResponse> {
    return this.http.post<SesionDeliveryResponse>(
      `${environment.apiUrl}/api/v1/auth/registro`, datos
    ).pipe(tap((sesion) => this.guardarSesion(sesion.token, sesion.email, sesion.roles)));
  }

  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'usuario_email';
  private readonly ROLES_KEY = 'usuario_roles';
  readonly rolesActuales = signal<string[]>(this.leerRoles());
  // El modo controla la pantalla, no los permisos: Spring Boot sigue autorizando cada acción.
  readonly modoActivo = signal<'CLIENTE' | 'REPARTIDOR' | 'ADMIN'>(this.modoInicial(this.leerRoles()));
  readonly esAdministrador = computed(() => this.rolesActuales().some(rol => rol === 'ADMIN' || rol === 'ADMINISTRADOR'));
  readonly esRepartidor = computed(() => this.rolesActuales().includes('REPARTIDOR')); 

  // Signal reactivo para que la barra de navegación sepa en todo momento si hay sesión activa
  estaAutenticado = signal<boolean>(this.tieneTokenGuardado());
  usuarioActual = signal<string | null>(localStorage.getItem(this.USER_KEY));

  /**
   * Envía las credenciales al backend (POST /auth/login).
   * Cuando Spring Boot responde con el JWT, el operador `tap` lo guarda en localStorage.
   */
  login(credenciales: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.authUrl, credenciales).pipe(
      tap((respuesta) => {
        this.guardarSesion(respuesta.token, respuesta.email, respuesta.roles);
      })
    );
  }

  /**
   * Simula un login exitoso generando un JWT de prueba en localStorage.
   * Ideal para que los alumnos verifiquen en las DevTools (F12 -> Network -> Headers)
   * cómo el `jwtInterceptor` agrega automáticamente `Authorization: Bearer ...` en cada petición.
   */
  loginDePrueba(email: string = 'alumno@tercero.edu.ar'): Observable<LoginResponse> {
    const tokenSimulado =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbHVtbm9AdGVyY2Vyby5lZHUuYXIiLCJyb2wiOiJBRE1JTiJ9.FirmaSimuladaParaClase';

    const respuestaMock: LoginResponse = {
      token: tokenSimulado,
      email,
      roles: ['ADMIN'],
      usuarioId: 0,
      nombre: 'Demostración'
    };

    this.guardarSesion(respuestaMock.token, email, ['ADMIN']);
    return of(respuestaMock);
  }

  /**
   * Elimina el token de localStorage para cerrar la sesión.
   */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.ROLES_KEY);
    this.rolesActuales.set([]);
    this.modoActivo.set('CLIENTE');
    this.estaAutenticado.set(false);
    this.usuarioActual.set(null);
  }

  /**
   * Devuelve el token JWT actual guardado en el navegador (o null si no inició sesión).
   */
  obtenerToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  seleccionarModo(modo: 'CLIENTE' | 'REPARTIDOR' | 'ADMIN'): boolean {
    const rol = modo === 'ADMIN' ? 'ADMIN' : modo;
    if (!this.rolesActuales().includes(rol)) return false;
    this.modoActivo.set(modo);
    return true;
  }

  private modoInicial(roles: string[]): 'CLIENTE' | 'REPARTIDOR' | 'ADMIN' {
    if (roles.includes('CLIENTE')) return 'CLIENTE';
    if (roles.includes('ADMIN')) return 'ADMIN';
    return roles.includes('REPARTIDOR') ? 'REPARTIDOR' : 'CLIENTE';
  }

  private guardarSesion(token: string, email: string, roles: string[]): void {
    if (!token || !Array.isArray(roles) || roles.length === 0) {
      throw new Error('Respuesta de autenticación sin token o sin roles');
    }
    const rolesNormalizados = roles
      .filter((rol): rol is string => typeof rol === 'string')
      .map(rol => rol.trim().toUpperCase().replace(/^ROLE_/, ''))
      .map(rol => rol === 'ADMINISTRADOR' ? 'ADMIN' : rol);
    if (!rolesNormalizados.length) throw new Error('Roles de autenticación inválidos');
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, email);
    localStorage.setItem(this.ROLES_KEY, JSON.stringify(rolesNormalizados));
    this.rolesActuales.set(rolesNormalizados);
    this.modoActivo.set(this.modoInicial(rolesNormalizados));
    this.estaAutenticado.set(true);
    this.usuarioActual.set(email);
  }

  private leerRoles(): string[] {
    try {
      const valor = JSON.parse(localStorage.getItem(this.ROLES_KEY) ?? '[]');
      return Array.isArray(valor) ? valor.filter((rol): rol is string => typeof rol === 'string').map(rol => rol.toUpperCase().replace(/^ROLE_/, '').replace('ADMINISTRADOR','ADMIN')) : [];
    } catch { return []; }
  }

  private tieneTokenGuardado(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }
}
