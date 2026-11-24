import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIconComponent } from '../../../shared/ui-icon.component';

/** Punto de entrada: enviar y recibir son operaciones del mismo rol CLIENTE. */
@Component({
  selector: 'app-nuevo-envio',
  standalone: true,
  imports: [RouterLink, UiIconComponent],
  template: `
    <section class="choice-shell">
      <span class="da-kicker">ENVÍOS · NUEVA SOLICITUD</span>
      <h1>¿Qué necesitás hacer?</h1>
      <p class="intro">Elegí cómo querés usar DeliveryApp. Podés enviar y recibir desde la misma cuenta.</p>
      <div class="choice-grid">
        <a class="choice-card" routerLink="/envios/cotizar" [queryParams]="{tipo:'enviar'}">
          <span class="choice-icon"><app-ui-icon name="package" /></span>
          <h2>Enviar un paquete</h2>
          <p>El paquete está con vos o en tu dirección de retiro.</p>
          <strong>Preparar envío →</strong>
        </a>
        <a class="choice-card" routerLink="/envios/pendientes" [queryParams]="{tipo:'recibir'}">
          <span class="choice-icon"><app-ui-icon name="package" /></span>
          <h2>Recibir un paquete</h2>
          <p>Otra persona tiene el paquete y querés que lo lleven a tu dirección.</p>
          <strong>Preparar recepción →</strong>
        </a>
      </div>
      <p class="note">En Recibir, la otra persona puede completar las medidas mediante un enlace temporal. El precio se calcula únicamente después de informar el peso y las dimensiones reales del paquete. Si todavía no los conocés, no es necesario inventarlos.</p>
    </section>
  `,
  styles: [`
    .choice-shell{max-width:1050px;margin:0 auto;padding:12px 0}
    h1{font-size:clamp(28px,4vw,42px);letter-spacing:-1.2px;color:#102a4c;margin:12px 0 8px}
    .intro{color:#64748b;line-height:1.65;margin:0 0 26px}
    .choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
    .choice-card{display:flex;flex-direction:column;gap:12px;text-decoration:none;color:#102a4c;background:#fff;border:1px solid #dce5f3;border-radius:20px;padding:30px;min-height:220px;transition:border-color .15s,transform .15s,box-shadow .15s}
    .choice-card:hover,.choice-card:focus-visible{border-color:#2563eb;transform:translateY(-2px);box-shadow:0 14px 30px #183b701a;outline:none}
    .choice-card h2{margin:4px 0 0;font-size:22px}
    .choice-card p{color:#64748b;line-height:1.55;margin:0;flex:1}
    .choice-card strong{color:#2563eb}
    .choice-icon{display:grid;place-items:center;width:52px;height:52px;background:#eaf2ff;border-radius:14px;color:#2563eb}
    .note{margin-top:24px;padding:16px 20px;border:1px solid #bfdbfe;border-radius:12px;background:#eff6ff;color:#1e40af;font-size:13px;line-height:1.6}
    @media(max-width:680px){.choice-grid{grid-template-columns:1fr}.choice-card{min-height:0;padding:22px}}
  `]
})
export class NuevoEnvioComponent {}
