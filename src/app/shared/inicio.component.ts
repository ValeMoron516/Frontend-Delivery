import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIconComponent } from './ui-icon.component';

@Component({
  selector: 'app-inicio', standalone: true, imports: [RouterLink, UiIconComponent],
  template: `
    <section class="da-landing-hero">
      <div class="da-landing-copy">
        <span class="da-kicker da-white-kicker">UNA FORMA MÁS SIMPLE DE ENVIAR</span>
        <h1>Tus envíos, <em>bajo control.</em></h1>
        <p>Cotizá con claridad, solicitá una entrega y consultá su progreso en cada etapa. Todo desde un mismo lugar.</p>
        <div class="da-landing-actions"><a class="da-btn da-btn-white" routerLink="/registro">Empezar ahora <span aria-hidden="true">→</span></a><a class="da-btn da-btn-ghost" routerLink="/como-funciona">Cómo funciona</a></div>
      </div>
      <div class="da-landing-art" aria-hidden="true"><span class="da-art-orbit"></span><span class="da-art-package"><app-ui-icon name="package" /></span><span class="da-art-float da-art-float-a"><app-ui-icon name="check" /></span><span class="da-art-float da-art-float-b"><app-ui-icon name="truck" /></span></div>
    </section>
    <section class="da-intro-section"><div><span class="da-kicker">ASÍ DE SIMPLE</span><h2>De la cotización a la entrega</h2><p>Un proceso claro, sin GPS ni cálculos por distancia.</p></div><div class="da-process-grid">
      <article class="da-card da-process"><span class="da-step">01</span><span class="da-card-icon"><app-ui-icon name="calculator" /></span><h3>Cotizá</h3><p>El precio considera la tarifa base, el peso, el volumen y el tipo de vehículo.</p></article>
      <article class="da-card da-process"><span class="da-step">02</span><span class="da-card-icon"><app-ui-icon name="package" /></span><h3>Solicitá</h3><p>Confirmá el origen, el destino y los detalles del paquete.</p></article>
      <article class="da-card da-process"><span class="da-step">03</span><span class="da-card-icon"><app-ui-icon name="check" /></span><h3>Consultá el estado</h3><p>Conocé las etapas registradas durante la entrega, sin ubicación en vivo.</p></article>
    </div></section>
    <section class="da-landing-bottom"><div><span class="da-kicker">TU CUENTA DELIVERYAPP</span><h2>¿Listo para realizar tu primer envío?</h2><p>Creá una cuenta de cliente para guardar direcciones y utilizar el cotizador conectado al sistema.</p></div><a routerLink="/registro" class="da-btn">Crear mi cuenta →</a></section>
  `
})
export class InicioComponent {}
