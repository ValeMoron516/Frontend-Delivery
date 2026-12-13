import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { SolicitudesPendientesService, MedidasPaquete, DireccionRetiroCompartida } from '../../../core/services/solicitudes-pendientes.service';

@Component({selector:'app-paquete-compartido',standalone:true,imports:[FormsModule],template:`
  <main class="outer"><section class="card">
    <span class="kicker">DELIVERYAPP · INFORMACIÓN PARA EL RETIRO</span>
    <h1>Prepará el paquete para retirar</h1>
    <p>Completá los datos del paquete y, si podés, la dirección donde el repartidor debe retirarlo. <b>No necesitás registrarte y no estás contratando el envío.</b></p>
    @if(error){<p class="error" role="alert">{{error}}</p>}
    @if(listo){<p class="success" role="status">¡Datos recibidos! La persona que solicitó el servicio podrá revisar la dirección, consultar el precio y confirmar el envío.</p>}
    @if(!listo && valido){
      <form #form="ngForm" (ngSubmit)="guardar(form)">
        <h2>1. Datos del paquete</h2>
        <label>Descripción<input name="descripcion" maxlength="255" [(ngModel)]="datos.descripcionPaquete" placeholder="Ej.: caja pequeña de libros" /></label>
        <label>Peso (kg)<input required name="peso" type="number" min="0.001" max="999999" step="any" [(ngModel)]="datos.pesoKg" /></label>
        <div class="columns"><label>Largo (cm)<input required name="largo" type="number" min="0.001" max="999999" step="any" [(ngModel)]="datos.largoCm" /></label><label>Ancho (cm)<input required name="ancho" type="number" min="0.001" max="999999" step="any" [(ngModel)]="datos.anchoCm" /></label><label>Alto (cm)<input required name="alto" type="number" min="0.001" max="999999" step="any" [(ngModel)]="datos.altoCm" /></label></div>
        <div class="section-divider"></div>
        <h2>2. ¿Dónde retiramos el paquete?</h2>
        <p class="help">Esta dirección la verá únicamente quien solicitó el servicio, para revisarla antes de cotizar.</p>
        <label class="toggle"><input type="checkbox" name="informarRetiro" [(ngModel)]="informarRetiro" /> Informar dirección de retiro ahora</label>
        @if(informarRetiro){
          <div class="two-cols">
            <label>Calle<input required name="calle" maxlength="20" [(ngModel)]="retiro.calle" placeholder="Ej.: Emilio Mitre" /></label>
            <label>Número<input required name="numero" maxlength="20" [(ngModel)]="retiro.numero" placeholder="Ej.: 777" /></label>
            <label>Ciudad<input required name="ciudad" maxlength="20" [(ngModel)]="retiro.ciudad" placeholder="Ej.: Rojas" /></label>
            <label>Código postal<input required name="codigoPostal" maxlength="20" [(ngModel)]="retiro.codigoPostal" placeholder="Ej.: 2705" /></label>
          </div>
          <label>Indicaciones adicionales (opcional)<input name="indicaciones" maxlength="255" [(ngModel)]="retiro.indicacionesExtra" placeholder="Ej.: timbre, piso o referencia" /></label>
        } @else { <p class="help">Podés enviar solo las medidas. El destinatario completará el retiro después.</p> }
        <button type="submit" [disabled]="trabajando||form.invalid">{{trabajando?'Guardando…':'Enviar información al destinatario'}}</button>
      </form>
    }
  </section></main>
  `,styles:[`.outer{padding:40px 16px;min-height:75vh;background:#f5f8fd;color:#102a4c}.card{max-width:720px;margin:auto;background:white;border:1px solid #dce5f3;border-radius:20px;padding:32px;box-shadow:0 8px 30px #1e3a8a0c}.kicker{color:#2563eb;font-weight:800;font-size:12px}h1{font-size:30px;line-height:1.2}h2{font-size:19px;margin:26px 0 8px}p{line-height:1.6;color:#64748b}.help{font-size:13px}.section-divider{height:1px;background:#dbe5f3;margin-top:28px}.columns{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.two-cols{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}label{display:block;margin:14px 0;font-weight:650}input{box-sizing:border-box;width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin-top:7px;font:inherit}.toggle{display:flex;align-items:center;gap:12px;margin:18px 0}.toggle input{width:18px;height:18px;margin:0;accent-color:#2563eb}button{padding:14px 20px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:750;cursor:pointer}button:disabled{opacity:.5}.error{padding:12px;background:#fff7ed;color:#9a3412}.success{padding:12px;background:#f0fdf4;color:#166534}@media(max-width:550px){.columns,.two-cols{grid-template-columns:1fr}.card{padding:22px}}`]
})
export class PaqueteCompartidoComponent implements OnInit {
 private readonly route=inject(ActivatedRoute);private readonly api=inject(SolicitudesPendientesService);private readonly cdr=inject(ChangeDetectorRef);
 token=''; trabajando=false;valido=false;listo=false;error='';informarRetiro=true;
 datos:MedidasPaquete={descripcionPaquete:'',pesoKg:1,largoCm:20,anchoCm:20,altoCm:20};
 retiro:DireccionRetiroCompartida={calle:'',numero:'',ciudad:'',codigoPostal:'',indicacionesExtra:''};
 ngOnInit(){this.token=this.route.snapshot.paramMap.get('token')||'';this.api.consultarInvitado(this.token).subscribe({next:r=>{this.valido=true;this.datos.descripcionPaquete=r.descripcionPaquete||'';this.cdr.markForCheck();},error:()=>{this.error='Este enlace venció, ya fue utilizado o no es válido.';this.cdr.markForCheck();}});}
 guardar(f:NgForm){if(f.invalid||this.trabajando)return;this.trabajando=true;this.error='';
   const medidas:MedidasPaquete={...this.datos,direccionRetiro:this.informarRetiro ? {
     calle:this.retiro.calle.trim(),numero:this.retiro.numero.trim(),ciudad:this.retiro.ciudad.trim(),
     codigoPostal:this.retiro.codigoPostal.trim(),indicacionesExtra:this.retiro.indicacionesExtra?.trim()
   } : null};
   this.api.completarInvitado(this.token,medidas).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
    .subscribe({next:()=>{this.valido=false;this.listo=true;this.cdr.markForCheck();},error:e=>{this.error=e.error?.message||'No se pudieron guardar los datos; comprobá el enlace.';this.cdr.markForCheck();}});
 }
}
