import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MontoArsPipe } from '../../../shared/monto-ars.pipe';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CotizacionEnvio } from '../../../core/models/envio.model';
import { SolicitudesPendientesService, SolicitudPendiente, MedidasPaquete } from '../../../core/services/solicitudes-pendientes.service';
interface Direccion {id:number; calle:string; numero:string; ciudad:string; codigoPostal:string;}
@Component({standalone:true, selector:'app-solicitudes-pendientes', imports:[CommonModule,FormsModule,RouterLink,MontoArsPipe],
  templateUrl:'./solicitudes-pendientes.component.html',styleUrl:'./solicitudes-pendientes.component.css'})
export class SolicitudesPendientesComponent implements OnInit {
  private readonly cdr=inject(ChangeDetectorRef);
  private readonly http=inject(HttpClient);
  private readonly api= `${environment.apiUrl}/api/v1`;
  private readonly service=inject(SolicitudesPendientesService);
  private readonly route=inject(ActivatedRoute);
  tipo:'ENVIAR'|'RECIBIR'='RECIBIR';
  origen=0; destino=0; descripcion='';
  direcciones:Direccion[]=[]; solicitudes:SolicitudPendiente[]=[];
  cargando=false; trabajando=false; error=''; mensaje=''; enlace='';
  cotizaciones:Record<string,CotizacionEnvio>={};
  medidas:MedidasPaquete={descripcionPaquete:'',pesoKg:1,largoCm:20,anchoCm:20,altoCm:20};
  mostrarMedidas=false;
  modoDatos:'ENLACE'|'YO'='ENLACE';
  medidasNueva:MedidasPaquete={descripcionPaquete:'',pesoKg:1,largoCm:20,anchoCm:20,altoCm:20};
  medidasNuevasValidas():boolean {
    const d=this.medidasNueva;
    return [d.pesoKg,d.largoCm,d.anchoCm,d.altoCm].every(n=>Number.isFinite(n)&&n>0);
  }
  ngOnInit(){this.tipo=this.route.snapshot.queryParamMap.get('tipo')==='enviar'?'ENVIAR':'RECIBIR';this.recargar();}
  recargar(){this.cargando=true;this.error='';
    this.http.get<{usuarioId:number}>(`${this.api}/auth/me`).pipe(
      switchMap(s=>this.http.get<Direccion[]>(`${this.api}/usuarios/${s.usuarioId}/direcciones`)),
      finalize(()=>{this.cargando=false;this.cdr.markForCheck();})
    ).subscribe({next:ds=>{this.direcciones=ds;this.listar();},error:()=>{this.error='No se pudieron cargar las direcciones. Revisá tu sesión y la conexión.';this.cdr.markForCheck();}});
  }
  listar(){this.service.listar().subscribe({next:s=>{this.solicitudes=s;this.cdr.markForCheck();},error:()=>{this.error='No se pudieron consultar tus solicitudes pendientes.';this.cdr.markForCheck();}});}
  crear(f:NgForm){this.error='';this.mensaje='';this.enlace='';
    const cargarYo=this.tipo==='RECIBIR'&&this.modoDatos==='YO';
    if(f.invalid||!this.destino||(this.tipo==='ENVIAR'&&!this.origen)||(this.origen!==0&&this.origen===this.destino)||this.trabajando||(cargarYo&&!this.medidasNuevasValidas())){
      this.error='Completá la dirección de entrega y, si cargás las medidas vos, ingresá peso y dimensiones mayores que cero.';return;
    }
    this.trabajando=true;
    this.service.crear({tipo:this.tipo,direccionOrigenId:this.origen||null,direccionDestinoId:this.destino,descripcionPaquete:this.descripcion,
      ...(cargarYo?{pesoKg:this.medidasNueva.pesoKg,largoCm:this.medidasNueva.largoCm,
        anchoCm:this.medidasNueva.anchoCm,altoCm:this.medidasNueva.altoCm}:{})
    }).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:r=>{this.mensaje=cargarYo
            ? 'Medidas guardadas por vos. Elegí la dirección de retiro si todavía falta y consultá el precio.'
            : 'Solicitud pendiente guardada. No se creó ningún envío ni se calculó un precio.';
          this.enlace=r.tokenCompartir ? `${window.location.origin}/paquete/compartido/${encodeURIComponent(r.tokenCompartir)}` : '';
          this.listar();this.cdr.markForCheck();},error:e=>{this.error=e.error?.message||'No se pudo guardar la solicitud.';this.cdr.markForCheck();}});
  }
  fijarOrigen(s:SolicitudPendiente,id:number){if(this.trabajando||!id)return;this.trabajando=true;this.error='';
    this.service.fijarOrigen(s.id,id).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:()=>{delete this.cotizaciones[s.id];this.mensaje='Dirección de retiro guardada.';this.listar();},
        error:e=>{this.error=e.error?.message||'No se pudo guardar el origen.';this.cdr.markForCheck();}});
  }
  aceptarRetiroInformado(s:SolicitudPendiente){if(this.trabajando)return;this.trabajando=true;this.error='';
    this.service.aceptarRetiroInformado(s.id).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:()=>{delete this.cotizaciones[s.id];this.mensaje='Dirección informada por el remitente guardada. Ya podés cotizar.';this.recargar();},
        error:e=>{this.error=e.error?.message||'No se pudo guardar la dirección informada.';this.cdr.markForCheck();}});
  }
  regenerar(s:SolicitudPendiente){if(this.trabajando)return;this.trabajando=true;this.error='';
    this.service.regenerarEnlace(s.id).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:r=>{this.enlace=r.tokenCompartir?`${window.location.origin}/paquete/compartido/${encodeURIComponent(r.tokenCompartir)}`:'';
        this.mensaje='Enlace nuevo generado. El anterior ya no sirve.';this.cdr.markForCheck();},
        error:e=>{this.error=e.error?.message||'No se pudo generar el enlace.';this.cdr.markForCheck();}});
  }
  copiar(){if(this.enlace)navigator.clipboard.writeText(this.enlace).then(()=>{this.mensaje='Enlace copiado.';this.cdr.markForCheck();});}
  completar(s:SolicitudPendiente){this.error='';this.trabajando=true;
    this.service.completar(s.id,this.medidas).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:()=>{this.mensaje='Datos guardados. Ya podés cotizar.';this.listar();},error:e=>{this.error=e.error?.message||'No se pudieron guardar las medidas.';this.cdr.markForCheck();}});
  }
  cotizar(s:SolicitudPendiente){this.error='';this.trabajando=true;
    this.service.cotizar(s.id).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:c=>{this.cotizaciones[s.id]=c;this.cdr.markForCheck();},error:e=>{this.error=e.error?.message||'No se pudo cotizar. Comprobá las tarifas.';this.cdr.markForCheck();}});
  }
  confirmar(s:SolicitudPendiente,tarifaId:number,precio:number){if(this.trabajando)return;this.error='';this.trabajando=true;
    this.service.confirmar(s.id,tarifaId,precio).pipe(finalize(()=>{this.trabajando=false;this.cdr.markForCheck();}))
      .subscribe({next:e=>{delete this.cotizaciones[s.id];this.mensaje=`Envío #${e.idEnvio} confirmado. Consultalo en Mis envíos.`;this.listar();},error:e=>{this.error=e.status===409?'La solicitud cambió o el precio ya no es válido. Actualizá y cotizá nuevamente.':e.error?.message||'No se pudo confirmar.';delete this.cotizaciones[s.id];this.cdr.markForCheck();}});
  }
  etiqueta(d:Direccion){return `${d.calle} ${d.numero}, ${d.ciudad} (${d.codigoPostal})`;}
}
