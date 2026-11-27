import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { RegistroClienteRequest } from '../../../core/models/auth.model';
import { textoDeError } from '../../../core/utils/mensaje-error';

@Component({
  selector: 'app-registro-cliente',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css',
})
export class RegistroClienteComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  datos: RegistroClienteRequest = {
    nombre: '',
    apellido: '',
    telefono: '',
    email: '',
    password: '',
  };
  confirmarPassword = '';
  readonly cargando = signal(false);
  readonly mensajeError = signal('');

  registrar(formulario: NgForm): void {
    if (formulario.invalid || this.cargando()) return;
    this.mensajeError.set('');
    if (this.datos.password !== this.confirmarPassword) {
      this.mensajeError.set('Las contraseñas no coinciden.');
      return;
    }
    this.cargando.set(true);
    this.auth
      .registrarCliente({
        ...this.datos,
        nombre: this.datos.nombre.trim(),
        apellido: this.datos.apellido.trim(),
        telefono: this.datos.telefono.trim(),
        email: this.datos.email.trim().toLowerCase(),
      })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/envios/cotizar']),
        error: (error: HttpErrorResponse) => {
          this.mensajeError.set(
            error.status === 409
              ? 'El correo ya está registrado o no es válido. Probá con otro.'
              : error.status === 400
                ? 'Revisá los campos. La contraseña debe tener al menos 8 caracteres.'
                : 'No se pudo crear la cuenta. ' + textoDeError(error),
          );
        },
      });
  }
}
