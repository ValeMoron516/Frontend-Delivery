import { ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { EnvioRepartidor, SolicitudRepartidor } from '../../core/models/repartidor.model';
import { RepartidoresService } from '../../core/services/repartidores.service';

@Component({
 selector:'app-admin-altas', standalone:true, imports:[CommonModule, FormsModule],
 styleUrls:['./admin-altas.component.css'], template:`
 <section class="approval-page">
   <header class="approval-heading">
     <div><span class="approval-eyebrow">DELIVERYAPP · ADMINISTRACIÓN</span><h1>Solicitudes de repartidores</h1>
       <p>Revisá quién quiere trabajar como repartidor. Cada decisión se guarda en el servidor.</p></div>
     <button type="button" class="approval-button outline" [disabled]="cargando" (click)="cargar()">{{cargando?'Actualizando…':'Actualizar lista'}}</button>
   </header>
   <div class="approval-info"><strong>Proceso de habilitación</strong><div class="approval-steps">
     <span><b>01</b> Cliente solicita</span><span><b>02</b> Administración decide</span><span><b>03</b> Repartidor configura su vehículo</span>
   </div></div>
   <p class="approval-message" [class.failure]="error" role="status" *ngIf="mensaje">{{mensaje}}</p>
   <section class="approval-list">
     <div class="approval-section-header"><div><h2>Pendientes de revisión</h2><p>Solamente solicitudes que aún pueden aprobarse o rechazarse.</p></div><span class="approval-count">{{pendientes.length}} pendientes</span></div>
     <p class="approval-empty" *ngIf="!cargando && pendientes.length===0">No hay solicitudes pendientes.</p>
     <article class="approval-person" *ngFor="let s of pendientes; trackBy: identificar">
       <span class="approval-avatar">{{s.nombre.charAt(0).toUpperCase()}}</span>
       <div class="approval-person-data"><h3>{{s.nombre}}</h3><p>{{s.email}}</p>
          <p>Usuario #{{s.usuarioId}} · {{s.vehiculoActId ? 'Vehículo #' + s.vehiculoActId : 'Sin vehículo asignado'}}</p>
          <span class="approval-state">Pendiente de revisión</span>
       </div>
       <div class="approval-person-actions">
         <button type="button" class="approval-button" [disabled]="procesando!==null" (click)="aprobar(s)">Aprobar</button>
         <button type="button" class="approval-button outline" [disabled]="procesando!==null" (click)="abrirRechazo(s)">Rechazar</button>
       </div>
       <div class="approval-rejection" *ngIf="rechazando===s.usuarioId">
         <label [for]="'motivo-'+s.usuarioId">Motivo del rechazo (obligatorio)</label>
         <textarea [id]="'motivo-'+s.usuarioId" [(ngModel)]="motivo" maxlength="500" rows="3" placeholder="Explicá por qué se rechaza la solicitud"></textarea>
         <div class="approval-person-actions"><button type="button" class="approval-button" [disabled]="procesando!==null || !motivo.trim()" (click)="confirmarRechazo(s)">Confirmar rechazo</button>
         <button type="button" class="approval-button outline" (click)="rechazando=null">Cancelar</button></div>
       </div>
     </article>
   </section>
   <section class="approval-list">
     <div class="approval-section-header"><div><h2>Solicitudes resueltas</h2><p>Historial de decisiones. No se pueden volver a modificar desde esta pantalla.</p></div><span class="approval-count">{{resueltas.length}}</span></div>
     <p class="approval-empty" *ngIf="!cargando && resueltas.length===0">Todavía no hay decisiones registradas.</p>
     <article class="approval-person" *ngFor="let s of resueltas; trackBy: identificar">
       <span class="approval-avatar">{{s.nombre.charAt(0).toUpperCase()}}</span>
       <div class="approval-person-data"><h3>{{s.nombre}}</h3><p>{{s.email}} · Usuario #{{s.usuarioId}}</p>
         <span class="approval-state" [class.approved]="s.estado==='APROBADA'">{{s.estado==='APROBADA'?'Aprobado':'Rechazado'}}</span>
         <p *ngIf="s.motivoRechazo">Motivo: {{s.motivoRechazo}}</p>
       </div>
     </article>
   </section>
   <section class="approval-list approval-incidents"><div class="approval-section-header"><div><h2>Incidencias de envíos</h2><p>Operaciones separadas de las solicitudes de repartidores.</p></div><span class="approval-count">{{incidencias.length}}</span></div>
     <p class="approval-empty" *ngIf="!incidencias.length">No hay incidencias para resolver.</p>
     <article class="approval-person" *ngFor="let e of incidencias"><div class="approval-person-data"><h3>Envío #{{e.idEnvio}}</h3><p>Repartidor #{{e.repartidorId}}</p></div><div class="approval-person-actions">
       <button class="approval-button" (click)="resolver(e.idEnvio,false)">Autorizar continuar</button>
       <button class="approval-button outline" (click)="resolver(e.idEnvio,true)">Cancelar si fue devuelto</button></div></article>
   </section>
 </section>`
})
export class AdminAltasComponent implements OnInit {
 private cdr=inject(ChangeDetectorRef); private api=inject(RepartidoresService);
 private http=inject(HttpClient);
 private base=environment.apiUrl+'/api/v1';
 solicitudes:SolicitudRepartidor[]=[]; incidencias:EnvioRepartidor[]=[];
 mensaje=''; error=false; cargando=false; procesando:number|null=null; rechazando:number|null=null; motivo='';
 get pendientes(){return this.solicitudes.filter(s=>s.estado==='PENDIENTE');}
 get resueltas(){return this.solicitudes.filter(s=>s.estado!=='PENDIENTE');}
 identificar(_i:number,s:SolicitudRepartidor){return s.usuarioId;}
 ngOnInit(){this.cargar();}
 cargar(){
   this.cargando=true;
   this.api.solicitudes().subscribe({next:r=>{this.solicitudes=r;this.cargando=false;this.cdr.markForCheck();},error:e=>{this.cargando=false;this.cdr.markForCheck();this.error=true;this.mensaje=`No se pudieron cargar las solicitudes (HTTP ${e.status||'sin conexión'}). Comprobá que aplicaste la migración y reiniciaste el backend.`;}});
   this.http.get<EnvioRepartidor[]>(this.base+'/envios').subscribe({next:r=>this.incidencias=r.filter(e=>e.estado==='INCIDENCIA'),error:()=>this.incidencias=[]});
 }
 aprobar(s:SolicitudRepartidor){
   if(!confirm('¿Aprobar a '+s.nombre+' como repartidor?'))return;
   this.procesando=s.usuarioId;
   this.api.aprobarSolicitud(s.usuarioId).subscribe({next:()=>{this.procesando=null;this.cdr.markForCheck();this.error=false;this.mensaje='Solicitud aprobada. El usuario debe iniciar sesión nuevamente para actualizar sus permisos.';this.cargar();},error:e=>this.fallo(e)});
 }
 abrirRechazo(s:SolicitudRepartidor){this.rechazando=s.usuarioId;this.motivo='';}
 confirmarRechazo(s:SolicitudRepartidor){if(!this.motivo.trim())return;
   this.procesando=s.usuarioId;
   this.api.rechazarSolicitud(s.usuarioId,this.motivo.trim()).subscribe({next:()=>{this.procesando=null;this.cdr.markForCheck();this.rechazando=null;this.motivo='';this.error=false;this.mensaje='Solicitud rechazada y motivo registrado.';this.cargar();},error:e=>this.fallo(e)});
 }
 private fallo(e:any){this.procesando=null;this.cdr.markForCheck();this.error=true;this.mensaje=e.status===409?'Esta solicitud ya fue resuelta. Actualizá la lista.':`La operación no se completó (HTTP ${e.status||'sin conexión'}).`;}
 resolver(id:number,devuelto:boolean){if(!confirm(devuelto?'Confirmo que el paquete fue devuelto.':'Autorizo continuar la entrega.'))return;
   this.http.patch(this.base+'/envios/'+id+'/resolver-incidencia',{paqueteDevuelto:devuelto}).subscribe({next:()=>{this.cargar();this.mensaje='Incidencia resuelta.';},error:()=>{this.error=true;this.mensaje='No se pudo resolver la incidencia.';}});
 }
}
