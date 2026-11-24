import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SolicitudesPendientesService, MedidasPaquete } from '../../../core/services/solicitudes-pendientes.service';
@Component({selector:'app-paquete-compartido',standalone:true,imports:[FormsModule,RouterLink],template:`
  <main class="outer"><section class="card"><span class="kicker">DELIVERYAPP · INFORMACIÓN DEL PAQUETE</span><h1>Preparar un paquete para retirar</h1>
  <p>Quien solicitó la entrega te pidió informar el peso y las medidas. No necesitás registrarte y <b>no estás aceptando ningún precio ni creando un envío</b>.</p>
  @if(error){<p class="error" role="alert">{{error}}</p>}
  @if(listo){<p class="success" role="status">Datos recibidos. La persona que solicitó el servicio podrá consultar el precio y confirmar su envío.</p>}
  @if(!listo && valido){<form #form="ngForm" (ngSubmit)="guardar(form)">
    <label>Descripción<input name="descripcion" maxlength="255" [(ngModel)]="datos.descripcionPaquete" placeholder="Ej.: caja pequeña de libros" /></label>
    <label>Peso (kg)<input required name="peso" type="number" min="0.001" step="any" [(ngModel)]="datos.pesoKg" /></label>
    <div class="columns"><label>Largo (cm)<input required name="largo" type="number" min="0.001" step="any" [(ngModel)]="datos.largoCm" /></label><label>Ancho (cm)<input required name="ancho" type="number" min="0.001" step="any" [(ngModel)]="datos.anchoCm" /></label><label>Alto (cm)<input required name="alto" type="number" min="0.001" step="any" [(ngModel)]="datos.altoCm" /></label></div>
    <button type="submit" [disabled]="trabajando||form.invalid">{{trabajando?'Guardando…':'Enviar datos del paquete'}}</button>
  </form>}
  </section></main>
  `,styles:[`.outer{padding:48px 16px;min-height:75vh;background:#f5f8fd;color:#102a4c}.card{max-width:620px;margin:auto;background:white;border:1px solid #dce5f3;border-radius:20px;padding:32px;box-shadow:0 8px 30px #1e3a8a0c}.kicker{color:#2563eb;font-weight:800;font-size:12px}h1{font-size:30px}p{line-height:1.6;color:#64748b}.columns{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}label{display:block;margin:16px 0;font-weight:650}input{box-sizing:border-box;width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin-top:7px;font:inherit}button{padding:14px 20px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:750;cursor:pointer}button:disabled{opacity:.5}.error{padding:12px;background:#fff7ed;color:#9a3412}.success{padding:12px;background:#f0fdf4;color:#166534}@media(max-width:550px){.columns{grid-template-columns:1fr}}`]})
export class PaqueteCompartidoComponent implements OnInit {
 private readonly route=inject(ActivatedRoute);private readonly api=inject(SolicitudesPendientesService);private readonly cdr=inject(ChangeDetectorRef);
 token=''; trabajando=false;valido=false;listo=false;error='';
 datos:MedidasPaquete={descripcionPaquete:'',pesoKg:1,largoCm:20,anchoCm:20,altoCm:20};
 ngOnInit(){this.token=this.route.snapshot.paramMap.get('token')||'';this.api.consultarInvitado(this.token).subscribe({next:r=>{this.valido=true;this.datos.descripcionPaquete=r.descripcionPaquete||'';this.cdr.markForCheck();},error:()=>{this.error='Este enlace venció, ya fue utilizado o no es válido.';this.cdr.markForCheck();}});}
 guardar(f:NgForm){if(f.invalid||this.trabajando)return;this.trabajando=true;this.error='';
 this.api.completarInvitado(this.token,this.datos).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
 .subscribe({next:()=>{this.valido=false;this.listo=true;this.cdr.markForCheck();},error:e=>{this.error=e.error?.message||'No se pudieron guardar los datos; comprobá el enlace.';this.cdr.markForCheck();}});}
}
