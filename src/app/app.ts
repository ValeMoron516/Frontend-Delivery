import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/services/auth.service';
import { UiIconComponent } from './shared/ui-icon.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, UiIconComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly path = signal(this.router.url.split('?')[0]);
  readonly esRutaPublica = computed(() => ['/', '/como-funciona', '/login', '/registro'].includes(this.path()) || this.path().startsWith('/paquete/compartido/'));

  constructor() {
    this.router.events.pipe(filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd))
      .subscribe(evento => this.path.set(evento.urlAfterRedirects.split('?')[0]));
  }

  cambiarModo(modo: 'CLIENTE' | 'REPARTIDOR' | 'ADMIN'): void {
    if (this.auth.seleccionarModo(modo)) void this.router.navigate(['/panel']);
  }

  cerrarSesion(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
