import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Restringe la navegación visual; Spring Boot sigue siendo la autoridad de permisos. */
export const gestionRepartidoresGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estaAutenticado() && (auth.esAdministrador() || auth.esRepartidor())
    ? true : inject(Router).createUrlTree(['/panel']);
};
export const administracionGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estaAutenticado() && auth.esAdministrador()
    ? true : inject(Router).createUrlTree(['/panel']);
};
