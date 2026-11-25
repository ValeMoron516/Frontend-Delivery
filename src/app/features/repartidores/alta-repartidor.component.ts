import { ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { AuthService } from '../../core/services/auth.service';
import { SolicitudRepartidor } from '../../core/models/repartidor.model';

@Component({selector:'app-alta-repartidor',standalone:true,imports:[CommonModule,RouterLink],
styleUrls:['./alta-repartidor.component.css'],template:`
<section class="driver-onboard">
 <div class="driver-onboard-hero"><span class="driver-kicker">MI CUENTA · REPARTIDORES</span><h1>Trabajá como repartidor</h1>
   <p>Enviá tu solicitud y consultá su estado desde tu cuenta.</p></div>
 <div class="driver-onboard-card"><span class="driver-kicker">TU SOLICITUD</span>
  <h2>{{solicitud ? 'Estado: '+etiqueta(solicitud) : '¿Cómo es el proceso?'}}</h2>
  <div class="driver-steps"><div><b>1</b><span><strong>Solicitás el alta</strong><small>Se registra tu solicitud en el servidor.</small></span></div>
   <div><b>2</b><span><strong>Administración decide</strong><small>Puede aprobarla o rechazarla con un motivo.</small></span></div>
   <div><b>3</b><span><strong>Preparás tu vehículo</strong><small>La aprobación no asigna un vehículo automáticamente.</small></span></div></div>
  <div *ngIf="solicitud" class="driver-message" [class.bad]="solicitud.estado==='RECHAZADA'">
    {{solicitud.estado==='PENDIENTE'?'Tu solicitud está esperando la revisión del administrador.':solicitud.estado==='APROBADA'?'Tu perfil fue aprobado. Cerrá sesión y volvé a ingresar para actualizar tus permisos.':'La solicitud fue rechazada.'}}
    <p *ngIf="solicitud.motivoRechazo">Motivo: {{solicitud.motivoRechazo}}</p>
  </div>
  <div *ngIf="mensaje" role="status" class="driver-message" [class.bad]="error">{{mensaje}}</div>
  <div class="driver-actions"><button type="button" *ngIf="!solicitud && !auth.esRepartidor()" [disabled]="enviando" (click)="solicitar()">{{enviando?'Enviando…':'Solicitar ser repartidor'}}</button>
  <button type="button" (click)="cargar()">Actualizar estado</button><a routerLink="/panel">Volver a mi panel</a></div>
  <p class="driver-footnote">Tu cuenta sigue siendo CLIENTE mientras se revisa la solicitud. Las decisiones son definitivas.</p>
 </div>
</section>`})
export class AltaRepartidorComponent implements OnInit {
 private cdr=inject(ChangeDetectorRef); private api=inject(RepartidoresService); readonly auth=inject(AuthService);
 solicitud:SolicitudRepartidor|null=null; enviando=false;cargando=false;error=false;mensaje='';
 ngOnInit(){this.cargar();}
 etiqueta(s:SolicitudRepartidor){return {PENDIENTE:'Pendiente',APROBADA:'Aprobada',RECHAZADA:'Rechazada'}[s.estado];}
 cargar(){this.cargando=true;this.api.miSolicitud().subscribe({next:s=>{this.solicitud=s;this.cargando=false;this.cdr.markForCheck();this.mensaje='';},error:e=>{this.cargando=false;this.cdr.markForCheck();if(e.status!==404){this.error=true;this.mensaje=`No pudimos consultar el estado (HTTP ${e.status||'sin conexión'}).`;}}});}
 solicitar(){if(this.enviando||this.solicitud)return;this.enviando=true;this.error=false;this.mensaje='';
   this.api.solicitarAlta().subscribe({next:s=>{this.solicitud=s;this.enviando=false;this.cdr.markForCheck();this.mensaje='Tu solicitud fue registrada.';},error:e=>{this.enviando=false;this.cdr.markForCheck();this.error=true;this.mensaje=e.status===409?'Ya existe una solicitud. Actualizá el estado.':e.status===401?'Volvé a iniciar sesión.':`No pudimos registrar la solicitud (HTTP ${e.status||'sin conexión'}).`;}});
 }
}
