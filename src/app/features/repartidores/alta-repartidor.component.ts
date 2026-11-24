import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RepartidoresService } from '../../core/services/repartidores.service';

@Component({selector:'app-alta-repartidor', standalone:true, imports:[CommonModule],template:`
<section class="da-card" style="padding:24px">
  <h2>Quiero trabajar como repartidor</h2>
  <p>Enviá una solicitud para que administración la revise. Tu cuenta seguirá siendo CLIENTE hasta su aprobación.</p>
  <button type="button" [disabled]="enviando" (click)="solicitar()">Solicitar habilitación</button>
  <p role="status" *ngIf="mensaje">{{mensaje}}</p>
</section>`})
export class AltaRepartidorComponent {
 private api=inject(RepartidoresService);
 enviando=false; mensaje='';
 solicitar(){this.enviando=true;this.api.solicitarAlta().subscribe({
  next:()=>{this.mensaje='Solicitud registrada. Administración debe aprobarla.';this.enviando=false;},
  error:e=>{this.mensaje=e.status===409?'Ya existe una solicitud o perfil pendiente.':'No se pudo registrar la solicitud.';this.enviando=false;}
 });}
}
