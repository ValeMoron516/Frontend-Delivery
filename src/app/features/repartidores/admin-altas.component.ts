import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { EnvioRepartidor, RepartidorPerfil } from '../../core/models/repartidor.model';
@Component({selector:'app-admin-altas',standalone:true,imports:[CommonModule],template:`
<section class="da-card" style="padding:24px">
 <h2>Solicitudes de repartidores</h2>
 <p>Los perfiles sin habilitación requieren aprobación administrativa. Para conducir deben registrar un vehículo válido.</p>
 <button type="button" (click)="cargar()">Actualizar</button>
 <p role="status">{{mensaje}}</p>
 <div *ngFor="let p of perfiles" style="padding:12px;border-bottom:1px solid #ccc">
  Usuario #{{p.idRepartidor}} · vehículo {{p.vehiculoActId || 'sin asignar'}}
  <button type="button" (click)="aprobar(p.idRepartidor)">Aprobar perfil</button>
 </div>
 <p>La habilitación solo se aplica a perfiles ya registrados. Si el usuario ya tiene el rol, esta operación no cambia sus permisos.</p>
 <h2>Incidencias de envíos</h2>
 <div *ngFor="let e of incidencias" style="padding:12px;border-bottom:1px solid #ccc">
  Envío #{{e.idEnvio}} · repartidor #{{e.repartidorId}}
  <button type="button" (click)="resolver(e.idEnvio,false)">Autorizar continuar</button>
  <button type="button" (click)="resolver(e.idEnvio,true)">Cancelar (paquete devuelto)</button>
 </div>
</section>`})
export class AdminAltasComponent implements OnInit {
 private http=inject(HttpClient); private base=environment.apiUrl+'/api/v1';
 perfiles:RepartidorPerfil[]=[];incidencias:EnvioRepartidor[]=[];mensaje='';
 ngOnInit(){this.cargar();}
 cargar(){
  this.http.get<RepartidorPerfil[]>(this.base+'/repartidores').subscribe({next:r=>this.perfiles=r,error:()=>this.mensaje='No se pudieron cargar los perfiles.'});
  this.http.get<EnvioRepartidor[]>(this.base+'/envios').subscribe({next:r=>this.incidencias=r.filter(e=>e.estado==='INCIDENCIA'),error:()=>this.mensaje='No se pudieron cargar las incidencias.'});
 }
 resolver(id:number,devuelto:boolean){
  const aviso=devuelto?'Confirmo que el paquete fue devuelto antes de cancelar.':'Autorizo que la entrega continúe.';
  if(!confirm(aviso))return;
  this.http.patch(this.base+'/envios/'+id+'/resolver-incidencia',{paqueteDevuelto:devuelto}).subscribe({
   next:()=>{this.mensaje='Incidencia resuelta.';this.cargar();},error:()=>this.mensaje='No se pudo resolver la incidencia.'
  });
 }
 aprobar(id:number){if(!confirm('¿Habilitar como repartidor al usuario #'+id+'?'))return;
  this.http.post<void>(this.base+'/auth/admin/usuarios/'+id+'/habilitar-repartidor',{}).subscribe({
   next:()=>this.mensaje='Habilitación registrada. El usuario debe volver a iniciar sesión para renovar su JWT.',
   error:()=>this.mensaje='No se pudo habilitar el usuario.'
  });}
}
