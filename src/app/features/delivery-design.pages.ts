import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { inject } from '@angular/core';
import { UiIconComponent } from '../shared/ui-icon.component';


@Component({
  selector:'app-delivery-section',standalone:true,imports:[RouterLink,UiIconComponent],
  template:`
    <div class="da-page-head"><div><span class="da-kicker">{{ area }}</span><h1 class="da-h1">{{ titulo }}</h1><p class="da-lead">{{ descripcion }}</p></div><span class="da-pill">Estructura visual</span></div>
    <section class="da-workflow-intro da-card"><span class="da-card-icon"><app-ui-icon [name]="icono" /></span><div><h2>Todo en un mismo lugar</h2><p>{{ resumen }}</p></div></section>
    <section class="da-module-grid">
      @for (item of opciones; track item.titulo) {
        <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon [name]="item.icono" /></span><h3>{{item.titulo}}</h3><p>{{item.texto}}</p>
          @if (item.ruta) { <a [routerLink]="item.ruta" class="da-inline-link">Abrir página →</a> }
          @else { <span class="da-pending">Pendiente de integración</span> }
        </article>
      }
    </section>
    <div class="da-note">Esta pantalla presenta la estructura del módulo. Las operaciones pendientes se conectarán al backend en las siguientes etapas; no se muestran datos ficticios.</div>
  `
})
export class DeliverySectionPage {
  private readonly ruta = inject(ActivatedRoute);
  readonly area = this.ruta.snapshot.data['area'] ?? 'DELIVERYAPP';
  readonly titulo = this.ruta.snapshot.data['titulo'] ?? 'Módulo';
  readonly descripcion = this.ruta.snapshot.data['descripcion'] ?? '';
  readonly resumen = this.ruta.snapshot.data['resumen'] ?? '';
  readonly icono = this.ruta.snapshot.data['icono'] ?? 'package';
  readonly opciones: {titulo:string;texto:string;icono:string;ruta?:string}[] = this.ruta.snapshot.data['opciones'] ?? [];
}

@Component({selector:'app-delivery-panel',standalone:true,imports:[RouterLink,UiIconComponent],template:`
  @if (esAdministrador) {
    <section class="da-panel-hero"><div><span class="da-kicker da-white-kicker">ADMINISTRACIÓN</span><h1>Panel de gestión</h1><p>Gestioná los envíos, los repartidores y las tarifas desde un mismo lugar.</p><a routerLink="/diseno/modulo/envios" class="da-btn da-btn-white">Gestionar envíos →</a></div><div class="da-panel-art"><app-ui-icon name="package" /></div></section>
    <div class="da-page-head da-panel-heading"><div><span class="da-kicker">TUS MÓDULOS</span><h2 class="da-h1">¿Qué querés gestionar?</h2><p class="da-lead">Accesos administrativos, sin datos simulados.</p></div></div>
    <section class="da-module-grid">
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="package" /></span><h3>Envíos</h3><p>Gestión y seguimiento de solicitudes.</p><a class="da-inline-link" routerLink="/diseno/modulo/envios">Abrir envíos →</a></article>
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="truck" /></span><h3>Repartidores</h3><p>Perfiles, vehículos, disponibilidad y asignaciones.</p><a class="da-inline-link" routerLink="/diseno/modulo/repartidores">Abrir módulo →</a></article>
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="tag" /></span><h3>Tarifas</h3><p>Precios por peso, volumen y tipo de vehículo, sin distancia.</p><a class="da-inline-link" routerLink="/diseno/modulo/tarifas">Abrir módulo →</a></article>
    </section>
  } @else if (esRepartidor) {
    <section class="da-panel-hero"><div><span class="da-kicker da-white-kicker">ESPACIO DEL REPARTIDOR</span><h1>Organizá tus entregas</h1><p>Consultá tu módulo de trabajo, disponibilidad y asignaciones.</p><a routerLink="/diseno/modulo/repartidores" class="da-btn da-btn-white">Ver mis tareas →</a></div><div class="da-panel-art"><app-ui-icon name="truck" /></div></section>
    <div class="da-page-head da-panel-heading"><div><span class="da-kicker">MI TRABAJO</span><h2 class="da-h1">Tu espacio de entregas</h2><p class="da-lead">Las operaciones se conectarán al backend en la etapa funcional.</p></div></div>
    <section class="da-module-grid">
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="truck" /></span><h3>Perfil y vehículo</h3><p>Consultá la información necesaria para realizar entregas.</p><a class="da-inline-link" routerLink="/diseno/modulo/repartidores">Abrir módulo →</a></article>
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="clock" /></span><h3>Disponibilidad y asignaciones</h3><p>Preparado para aceptar trabajos y administrar tu disponibilidad.</p><a class="da-inline-link" routerLink="/diseno/modulo/repartidores">Ver estructura →</a></article>
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="check" /></span><h3>Entregas y ganancias</h3><p>Estados registrados e historial, sin seguimiento GPS.</p><a class="da-inline-link" routerLink="/diseno/modulo/repartidores">Ver estructura →</a></article>
    </section>
  } @else {
    <section class="da-panel-hero"><div><span class="da-kicker da-white-kicker">MI ESPACIO · CLIENTE</span><h1>Tu próximo envío empieza acá.</h1><p>Cotizá con claridad, solicitá tus entregas y consultá el estado de tus envíos.</p><a routerLink="/diseno/modulo/cotizar" class="da-btn da-btn-white">Cotizar envío →</a></div><div class="da-panel-art"><app-ui-icon name="package" /></div></section>
    <div class="da-page-head da-panel-heading"><div><span class="da-kicker">MIS ENVÍOS</span><h2 class="da-h1">¿Qué necesitás hacer?</h2><p class="da-lead">Tus herramientas de cliente, sin opciones administrativas.</p></div></div>
    <section class="da-module-grid">
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="calculator" /></span><h3>Cotizar envío</h3><p>Consultá precios reales por peso, volumen y vehículo.</p><a class="da-inline-link" routerLink="/diseno/modulo/cotizar">Cotizar ahora →</a></article>
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="package" /></span><h3>Solicitar envío</h3><p>Revisá la solicitud antes de confirmar una entrega.</p><a class="da-inline-link" routerLink="/diseno/modulo/solicitar">Abrir solicitud →</a></article>
      <article class="da-card da-module-card"><span class="da-card-icon"><app-ui-icon name="list" /></span><h3>Mis envíos</h3><p>Historial y seguimiento por etapas, sin ubicación en vivo.</p><a class="da-inline-link" routerLink="/diseno/modulo/mis-envios">Ver mis envíos →</a></article>
    </section>
  }
  <div class="da-note">Las pantallas pendientes todavía no realizan nuevas operaciones. Esta base visual no incluye operaciones de negocio.</div>
`})
export class DeliveryPanelPage {
  private readonly ruta = inject(ActivatedRoute);
  readonly esAdministrador = this.ruta.snapshot.data['rol'] === 'admin';
  readonly esRepartidor = this.ruta.snapshot.data['rol'] === 'repartidor';
}

@Component({selector:'app-delivery-como-funciona',standalone:true,imports:[RouterLink,UiIconComponent],template:`
  <div class="da-page-head"><div><span class="da-kicker">CONOCÉ DELIVERYAPP</span><h1 class="da-h1">Así funciona el servicio</h1><p class="da-lead">Tres pasos simples, sin GPS ni cálculos por kilómetros.</p></div></div>
  <section class="da-module-grid">
    <article class="da-card da-module-card"><span class="da-step">01</span><span class="da-card-icon"><app-ui-icon name="calculator" /></span><h3>Cotizá</h3><p>Ingresá los datos del paquete y compará los vehículos compatibles y sus precios.</p></article>
    <article class="da-card da-module-card"><span class="da-step">02</span><span class="da-card-icon"><app-ui-icon name="package" /></span><h3>Solicitá</h3><p>Seleccioná las direcciones guardadas y confirmá los datos cuando el servicio esté habilitado.</p></article>
    <article class="da-card da-module-card"><span class="da-step">03</span><span class="da-card-icon"><app-ui-icon name="check" /></span><h3>Seguí el proceso</h3><p>Consultá el estado y las etapas informadas por el repartidor.</p></article>
  </section><section class="da-landing-bottom"><div><h2>Empezá con tu cuenta</h2><p>El alta pública se realiza como cliente.</p></div><a class="da-btn" routerLink="/registro">Crear cuenta →</a></section>
`})
export class DeliveryComoFuncionaPage {}
