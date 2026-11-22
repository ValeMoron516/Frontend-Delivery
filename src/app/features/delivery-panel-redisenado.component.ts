import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { UiIconComponent } from '../shared/ui-icon.component';

/** Accesos de cada rol: datos reales, sin métricas inventadas. */
@Component({
  selector: 'app-delivery-panel-renovado',
  standalone: true,
  imports: [RouterLink, UiIconComponent],
  template: `
    @if (auth.modoActivo() === 'ADMIN' && auth.esAdministrador()) {
      <section class="dv-role-banner dv-role-admin"><div><span class="dv-role-kicker">CENTRO DE OPERACIONES · ADMINISTRACIÓN</span>
        <h1>Todo el servicio, bajo control.</h1><p>Supervisá envíos, repartidores, solicitudes y tarifas con herramientas fáciles de encontrar.</p>
        <a routerLink="/envios" class="dv-role-button">Gestionar envíos <span aria-hidden="true">→</span></a></div>
        <div class="dv-role-symbol" aria-hidden="true"><app-ui-icon name="shield" /></div></section>
      <div class="dv-role-heading"><span class="dv-kicker">GESTIÓN DE LA PLATAFORMA</span><h2>¿Qué necesitás administrar?</h2>
        <p>Entrá al módulo correspondiente. Los datos y permisos los valida el servidor.</p></div>
      <section class="dv-actions-grid" aria-label="Módulos de administración">
        <a routerLink="/envios" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="package" /></span><strong>Envíos</strong><span>Consultá solicitudes y etapas.</span><small>ABRIR MÓDULO →</small></a>
        <a routerLink="/repartidores" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="truck" /></span><strong>Repartidores</strong><span>Perfiles, vehículos y asignaciones.</span><small>ABRIR MÓDULO →</small></a>
        <a routerLink="/repartidores/aprobaciones" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="check" /></span><strong>Aprobaciones</strong><span>Revisá las solicitudes de alta.</span><small>REVISAR SOLICITUDES →</small></a>
        <a routerLink="/tarifas" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="tag" /></span><strong>Tarifas</strong><span>Base, peso, volumen y vehículo.</span><small>VER TARIFAS →</small></a>
      </section>
    } @else if (auth.modoActivo() === 'REPARTIDOR' && auth.esRepartidor()) {
      <section class="dv-role-banner dv-role-driver"><div><span class="dv-role-kicker">ESPACIO DEL REPARTIDOR</span>
        <h1>Tu jornada, organizada.</h1><p>Consultá tus asignaciones, disponibilidad y etapas de las entregas.</p>
        <a routerLink="/repartidores" class="dv-role-button">Ir a mis tareas <span aria-hidden="true">→</span></a></div>
        <div class="dv-role-symbol" aria-hidden="true"><app-ui-icon name="truck" /></div></section>
      <div class="dv-role-heading"><span class="dv-kicker">TU TRABAJO</span><h2>Todo listo para la próxima entrega</h2>
        <p>Consultá solicitudes y estados desde el módulo de repartidores.</p></div>
      <section class="dv-actions-grid dv-actions-narrow" aria-label="Herramientas del repartidor">
        <a routerLink="/repartidores" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="truck" /></span><strong>Mis asignaciones</strong><span>Consultá y gestioná tus trabajos.</span><small>VER ASIGNACIONES →</small></a>
        <a routerLink="/repartidores" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="clock" /></span><strong>Disponibilidad</strong><span>Administrá tu estado desde el panel.</span><small>GESTIONAR ESTADO →</small></a>
        <a routerLink="/repartidores" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="check" /></span><strong>Etapas y entregas</strong><span>Registrá los avances habilitados.</span><small>ABRIR ENTREGAS →</small></a>
      </section>
    } @else {
      <section class="dv-role-banner dv-role-client"><div><span class="dv-role-kicker">MI CUENTA · CLIENTE</span>
        <h1>Tu próximo envío empieza acá.</h1><p>Prepará un paquete, cotizá sin distancia y seguí cada etapa de tus solicitudes.</p>
        <a routerLink="/envios/nuevo" class="dv-role-button">Preparar un envío <span aria-hidden="true">→</span></a></div>
        <div class="dv-role-symbol" aria-hidden="true"><app-ui-icon name="package" /></div></section>
      <div class="dv-role-heading"><span class="dv-kicker">TUS HERRAMIENTAS</span><h2>¿Qué querés hacer hoy?</h2>
        <p>Elegí una acción. Los datos y precios se obtienen de tu cuenta y del servidor.</p></div>
      <section class="dv-actions-grid" aria-label="Acciones del cliente">
        <a routerLink="/envios/nuevo" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="package" /></span><strong>Preparar envío</strong><span>Elegí origen, destino y paquete.</span><small>EMPEZAR →</small></a>
        <a routerLink="/envios/cotizar" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="calculator" /></span><strong>Cotizar</strong><span>Precio según peso, volumen y vehículo.</span><small>CALCULAR PRECIO →</small></a>
        <a routerLink="/envios/mis-envios" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="list" /></span><strong>Mis envíos</strong><span>Historial y seguimiento por etapas.</span><small>VER HISTORIAL →</small></a>
        <a routerLink="/envios/pendientes" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="clock" /></span><strong>Pendientes</strong><span>Completá y retomá solicitudes.</span><small>VER PENDIENTES →</small></a>
      </section>
      <div class="dv-role-tip"><app-ui-icon name="truck"/><span>¿Querés realizar entregas? <a routerLink="/repartidores/solicitar-alta">Solicitá ser repartidor</a> desde tu cuenta.</span></div>
    }
  `
})
export class DeliveryPanelPage { readonly auth = inject(AuthService); }
