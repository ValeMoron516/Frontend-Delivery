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
  readonly menuAbierto = signal(false);
  readonly esRutaPublica = computed(() => ['/', '/como-funciona', '/login', '/registro'].includes(this.path()) || this.path().startsWith('/paquete/compartido/'));
  readonly nombreModo = computed(() => {
    const ruta = this.path();
    // En las páginas de trabajo identificamos el espacio por la ruta visible.
    // Evita rotular como «Cliente» el historial del repartidor tras navegar directamente.
    if (ruta === '/repartidores/aprobaciones' || ruta === '/repartidores/bajas'
        || ruta === '/calificaciones/moderacion' || ruta === '/vehiculos' || ruta === '/tarifas') {
      return 'Administración';
    }
    if ((ruta === '/repartidores' || ruta.startsWith('/repartidores/'))
        && ruta !== '/repartidores/solicitar-alta' && this.auth.esRepartidor()) {
      return 'Repartidor';
    }
    return this.auth.modoActivo() === 'ADMIN' ? 'Administración'
      : this.auth.modoActivo() === 'REPARTIDOR' ? 'Repartidor' : 'Cliente';
  });
  readonly tituloActual = computed(() => {
    const ruta = this.path();
    const titulos: Record<string, string> = {
      '/panel': 'Mi panel', '/envios': 'Envíos', '/envios/nuevo': 'Nuevo envío', '/envios/cotizar': 'Cotizar envío',
      '/envios/solicitar': 'Confirmar envío', '/envios/mis-envios': 'Mis envíos', '/envios/seguimiento': 'Seguimiento',
      '/envios/pendientes': 'Recepciones pendientes', '/repartidores': 'Entregas y ofertas',
      '/repartidores/historial': 'Historial', '/repartidores/ganancias': 'Ganancias',
      '/repartidores/notificaciones': 'Avisos', '/repartidores/calificaciones': 'Calificaciones',
      '/repartidores/perfil': 'Mi perfil', '/repartidores/solicitar-alta': 'Ser repartidor',
      '/repartidores/aprobaciones': 'Solicitudes de alta', '/repartidores/bajas': 'Repartidores',
      '/calificaciones/moderacion': 'Moderación', '/vehiculos': 'Vehículos', '/tarifas': 'Tarifas'
    };
    return titulos[ruta] ?? 'DeliveryApp';
  });

  constructor() {
    this.router.events.pipe(filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd))
      .subscribe(evento => { this.path.set(evento.urlAfterRedirects.split('?')[0]); this.menuAbierto.set(false); });
  }

  sincronizarRuta(): void {
    const ruta = this.router.getCurrentNavigation()?.finalUrl?.toString() || this.router.url;
    this.path.set(ruta.split('?')[0]);
  }

  cambiarModo(modo: 'CLIENTE' | 'REPARTIDOR' | 'ADMIN'): void {
    this.menuAbierto.set(false);
    if (this.auth.seleccionarModo(modo)) void this.router.navigate(['/panel']);
  }

  cerrarSesion(): void {
    this.menuAbierto.set(false);
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
