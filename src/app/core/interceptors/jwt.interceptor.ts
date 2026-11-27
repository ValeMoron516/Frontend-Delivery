import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Interceptor funcional para Spring Security (JWT).
 *
 * ¿Qué hace este archivo?
 * 1) Si hay un token JWT guardado en `localStorage`, agrega a cada petición
 *    la cabecera `Authorization: Bearer <token>`.
 * 2) Si el servidor responde 401 (token vencido o inválido) estando con sesión,
 *    cierra la sesión y lleva al usuario a /login con un aviso.
 *
 * El 401 de /auth/login o /auth/registro NO cuenta: ahí significa
 * "correo o contraseña incorrectos" y lo muestra la propia pantalla.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = localStorage.getItem('token');

  const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  const esAutenticacion = /\/auth\/(login|registro)$/.test(req.url);

  return next(peticion).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && token && !esAutenticacion) {
        auth.logout();
        void router.navigate(['/login'], { queryParams: { vencida: 1 } });
      }
      return throwError(() => error);
    }),
  );
};
