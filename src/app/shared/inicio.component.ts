import { Component } from '@angular/core';

@Component({
  selector: 'app-inicio',
  standalone: true,
  template: `
    <section class="inicio">
      <span class="etiqueta">DELIVERYAPP</span>
      <h1>Tu espacio de trabajo</h1>
      <p>Gestioná las operaciones de DeliveryApp desde una única plataforma.</p>
      <div class="aviso">
        <strong>Bienvenido al equipo</strong>
        <p>Los módulos se incorporarán a medida que cada integrante complete su desarrollo.</p>
      </div>
    </section>
  `,
  styles: [`
    .inicio { max-width: 1050px; padding: 20px 0; }
    .etiqueta { color: #2563eb; font-size: 12px; font-weight: 800; letter-spacing: 1px; }
    h1 { color: #10213b; font-size: clamp(30px, 4vw, 46px); margin: 14px 0; }
    p { color: #64748b; line-height: 1.7; }
    .aviso { margin-top: 36px; padding: 28px; border-radius: 20px;
      background: white; border: 1px solid #e2e8f0;
      box-shadow: 0 8px 24px rgba(15,23,42,.05); }
    .aviso strong { color: #10213b; }
  `]
})
export class InicioComponent {}
