import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/auth.model';
import { textoDeError } from '../../../core/utils/mensaje-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  credenciales: LoginRequest = {
    email: '',
    password: '',
  };

  cargando = signal<boolean>(false);
  mensajeError = signal<string | null>(null);

  /** Aviso que deja el interceptor cuando el token venció (/login?vencida=1). */
  sesionVencida = signal<boolean>(this.ruta.snapshot.queryParamMap.has('vencida'));

  /**
   * Envía las credenciales al servidor. Si son válidas, AuthService guarda
   * el token JWT en localStorage y redirigimos al usuario a su panel.
   */
  iniciarSesion(): void {
    this.cargando.set(true);
    this.mensajeError.set(null);
    this.sesionVencida.set(false);

    this.authService.login(this.credenciales).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/panel']);
      },
      error: (err) => {
        this.cargando.set(false);
        this.mensajeError.set(
          'No se pudo iniciar sesión. ' +
            textoDeError(err, { 401: 'Correo o contraseña incorrectos.' }),
        );
      },
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}
