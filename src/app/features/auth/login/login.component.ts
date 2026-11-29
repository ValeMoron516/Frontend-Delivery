import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/auth.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly endpointLoginUrl = `${environment.apiUrl}/api/v1/auth/login`;

  credenciales: LoginRequest = {
    email: '',
    password: ''
  };

  cargando = signal<boolean>(false);
  mensajeError = signal<string | null>(null);

  /**
   * Envía las credenciales al endpoint POST /auth/login de Spring Boot.
   * Si las credenciales son válidas, AuthService guarda el token JWT en localStorage
   * y redirigimos al usuario al listado de productos.
   */
  iniciarSesion(): void {
    this.cargando.set(true);
    this.mensajeError.set(null);

    this.authService.login(this.credenciales).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/panel']);
      },
      error: (err) => {
        console.error('Error en login JWT:', err);
        this.cargando.set(false);
        const detalle = typeof err.error === 'object' && err.error !== null
          ? (err.error.message || err.error.detail || err.error.error)
          : typeof err.error === 'string' ? err.error : null;
        this.mensajeError.set(
          err.status === 0
            ? 'No se pudo conectar con http://localhost:8080. Revisá Spring Boot y CORS.'
            : `Inicio de sesión rechazado (HTTP ${err.status}): ${detalle || err.message || 'Sin detalle del servidor'}`
        );
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}
