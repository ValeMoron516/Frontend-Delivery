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
        <h1>Administrá las operaciones</h1><p>Revisá solicitudes, entregas y configuraciones desde un mismo lugar.</p>
        <a routerLink="/envios" class="dv-role-button">Gestionar envíos <span aria-hidden="true">→</span></a></div>
        <div class="dv-role-symbol" aria-hidden="true"><app-ui-icon name="shield" /></div></section>
      <div class="dv-role-heading"><span class="dv-kicker">ACCESOS DIRECTOS</span><h2>Accesos rápidos</h2>
        </div>
      <section class="dv-actions-grid" aria-label="Módulos de administración">
        <a routerLink="/envios" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="package" /></span><strong>Envíos</strong><span>Consultá solicitudes y etapas.</span><small>ABRIR MÓDULO →</small></a>
        <a routerLink="/vehiculos" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="truck" /></span><strong>Vehículos</strong><span>Administrá los tipos de vehículos para repartos.</span><small>GESTIONAR VEHÍCULOS →</small></a>
        <a routerLink="/repartidores/aprobaciones" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="check" /></span><strong>Aprobaciones</strong><span>Revisá las solicitudes de alta.</span><small>REVISAR SOLICITUDES →</small></a>
        <a routerLink="/repartidores/bajas" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="truck" /></span><strong>Repartidores</strong><span>Suspensiones y rehabilitaciones.</span><small>GESTIONAR REPARTIDORES →</small></a>
        <a routerLink="/calificaciones/moderacion" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="shield" /></span><strong>Moderación</strong><span>Aprobá o rechazá comentarios.</span><small>REVISAR CALIFICACIONES →</small></a>
        <a routerLink="/tarifas" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="tag" /></span><strong>Tarifas</strong><span>Base, peso, volumen y vehículo.</span><small>VER TARIFAS →</small></a>
      </section>
    } @else if (auth.modoActivo() === 'REPARTIDOR' && auth.esRepartidor()) {
      <section class="dv-role-banner dv-role-driver"><div><span class="dv-role-kicker">ESPACIO DEL REPARTIDOR</span>
        <h1>Tus entregas, en un lugar</h1><p>Revisá ofertas y avanzá con la entrega que tengas asignada.</p>
        <a routerLink="/repartidores" class="dv-role-button">Ir a mis tareas <span aria-hidden="true">→</span></a></div>
        <div class="dv-role-symbol" aria-hidden="true"><app-ui-icon name="truck" /></div></section>
      <div class="dv-role-heading"><span class="dv-kicker">ACCESOS DIRECTOS</span><h2>Tu actividad</h2>
        </div>
      <section class="dv-actions-grid dv-actions-narrow" aria-label="Herramientas del repartidor">
        <a routerLink="/repartidores" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="truck" /></span><strong>Mis asignaciones</strong><span>Ofertas y entregas en curso.</span><small>VER ASIGNACIONES →</small></a>
        <a routerLink="/repartidores/historial" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="list" /></span><strong>Historial</strong><span>Entregas realizadas y su estado.</span><small>VER HISTORIAL →</small></a>
        <a routerLink="/repartidores/ganancias" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="tag" /></span><strong>Ganancias</strong><span>Movimientos y balance.</span><small>VER GANANCIAS →</small></a>
      </section>
    } @else {
      <section class="dv-role-banner dv-role-client"><div><span class="dv-role-kicker">MI CUENTA · CLIENTE</span>
        <h1>¿Qué querés enviar?</h1><p>Cotizá un paquete o consultá cómo avanza una entrega.</p>
        <a routerLink="/envios/nuevo" class="dv-role-button">Preparar un envío <span aria-hidden="true">→</span></a></div>
        <div class="dv-role-symbol" aria-hidden="true"><app-ui-icon name="package" /></div></section>
      <div class="dv-role-heading"><span class="dv-kicker">ACCESOS DIRECTOS</span><h2>Tus envíos</h2>
        </div>
      <section class="dv-actions-grid" aria-label="Acciones del cliente">
        <a routerLink="/envios/nuevo" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="package" /></span><strong>Nuevo envío</strong><span>Prepará y cotizá tu paquete.</span><small>EMPEZAR →</small></a>
        <a routerLink="/envios/mis-envios" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="list" /></span><strong>Mis envíos</strong><span>Consultá el historial y seguí las etapas de cada paquete.</span><small>VER MIS ENVÍOS →</small></a>
        <a routerLink="/envios/pendientes" class="dv-action-card"><span class="dv-action-icon"><app-ui-icon name="clock" /></span><strong>Solicitudes pendientes</strong><span>Retomá solicitudes de recepción sin completar.</span><small>VER PENDIENTES →</small></a>
      </section>
      @if (!auth.esRepartidor()) {
        <div class="dv-role-tip"><app-ui-icon name="truck"/><span>¿Querés repartir? <a routerLink="/repartidores/solicitar-alta">Solicitá el alta de repartidor</a>.</span></div>
      }
    }
  `
})
export class DeliveryPanelPage { readonly auth = inject(AuthService); }
