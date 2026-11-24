import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIconComponent } from './ui-icon.component';

/** Página de inicio pública de DeliveryApp. Solo navegación real, sin datos simulados. */
@Component({
  selector: 'app-inicio-redisenado',
  standalone: true,
  imports: [RouterLink, UiIconComponent],
  template: `
    <section class="dv-hero" aria-labelledby="dv-hero-title">
      <div class="dv-hero-main">
        <div class="dv-overline"><span class="dv-pulse" aria-hidden="true"></span> DELIVERYAPP · UNA FORMA MÁS CLARA DE ENVIAR</div>
        <h1 id="dv-hero-title">Tus envíos, <span>más simples desde el primer paso.</span></h1>
        <p>Enviá o recibí paquetes, compará precios y consultá cada etapa. Todo organizado, desde tu cuenta y sin complicaciones.</p>
        <div class="dv-hero-actions">
          <a routerLink="/registro" class="dv-cta dv-cta-primary">Empezar ahora <span aria-hidden="true">→</span></a>
          <a routerLink="/como-funciona" class="dv-cta dv-cta-outline">Cómo funciona</a>
        </div>
        <div class="dv-hero-highlight"><span class="dv-highlight-number">01 / 03</span><span>Precios claros, solicitudes sencillas y seguimiento sin GPS en vivo.</span></div>
        <div class="dv-trust-row">
          <span><app-ui-icon name="check" /> Tarifa clara</span>
          <span><app-ui-icon name="package" /> Seguimiento por etapas</span>
          <span><app-ui-icon name="map" /> Sin GPS en vivo</span>
        </div>
      </div>
      <div class="dv-hero-art">
        <img src="/branding/delivery-ruta.svg" alt="Ilustración de un paquete que recorre una ruta con etapas de retiro y entrega" width="620" height="460" />
      </div>
    </section>

    <div class="dv-home-intro"><span>ENVÍOS Y RECEPCIONES</span><strong>La misma plataforma para quien envía y para quien recibe.</strong><a routerLink="/registro">Empezar →</a></div>

    <section class="dv-process" aria-labelledby="dv-process-title">
      <div class="dv-section-heading">
        <div><span class="dv-kicker">UNA RUTA MÁS SIMPLE</span><h2 id="dv-process-title">Tres pasos. Un mismo lugar.</h2>
          <p>El proceso de principio a fin, sin cálculos por kilómetros ni mapas de ubicación en vivo.</p></div>
        <a routerLink="/como-funciona" class="dv-text-link">Ver cómo funciona <span aria-hidden="true">→</span></a>
      </div>
      <div class="dv-step-grid">
        <article class="dv-step-card"><span class="dv-step-index">01</span><div class="dv-step-icon"><app-ui-icon name="calculator" /></div>
          <h3>Cotizá</h3><p>Indicá peso, medidas y vehículo. El cálculo no utiliza distancia.</p><span class="dv-step-foot">PRECIO SIN SORPRESAS</span></article>
        <article class="dv-step-card"><span class="dv-step-index">02</span><div class="dv-step-icon"><app-ui-icon name="package" /></div>
          <h3>Solicitá</h3><p>Elegí origen y destino, revisá el resumen y confirmá el envío.</p><span class="dv-step-foot">DATOS A TU ALCANCE</span></article>
        <article class="dv-step-card"><span class="dv-step-index">03</span><div class="dv-step-icon"><app-ui-icon name="check" /></div>
          <h3>Seguí las etapas</h3><p>Consultá los estados que registra el repartidor hasta la entrega.</p><span class="dv-step-foot">SEGUIMIENTO POR ESTADOS</span></article>
      </div>
    </section>

    <section class="dv-feature-grid" aria-label="Información importante del servicio">
      <article class="dv-feature dv-feature-blue">
        <div class="dv-feature-badge"><app-ui-icon name="calculator" /></div>
        <div><span class="dv-kicker">CÓMO SE CALCULA</span><h2>Precios que podés entender.</h2>
          <p>Tarifa base, peso, volumen y tipo de vehículo. Sin costos por kilómetros.</p></div>
      </article>
      <article class="dv-feature dv-feature-mint">
        <div class="dv-feature-badge"><app-ui-icon name="truck" /></div>
        <div><span class="dv-kicker">PARA CADA ROL</span><h2>Un espacio para cada tarea.</h2>
          <p>Clientes, repartidores y administradores tienen accesos claros según sus permisos.</p></div>
      </article>
    </section>

    <section class="dv-bottom-cta">
      <div><span class="dv-kicker">EMPEZÁ POR ACÁ</span><h2>Tu próximo envío empieza con un clic.</h2>
        <p>Registrate como cliente. Después podés solicitar ser repartidor desde tu cuenta.</p></div>
      <a routerLink="/registro" class="dv-cta dv-cta-primary">Crear cuenta <span aria-hidden="true">→</span></a>
    </section>
  `
})
export class InicioComponent {}
