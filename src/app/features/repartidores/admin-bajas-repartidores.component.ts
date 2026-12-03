import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { RepartidorPerfil, SolicitudRepartidor } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-admin-bajas-repartidores', standalone: true, imports: [CommonModule, FormsModule],
  styles: [`
    .ba-page{max-width:1000px;margin:14px auto;color:#102a52}
    .ba-page h1{font-size:clamp(26px,3vw,34px);margin:5px 0 8px}
    .ba-page p{font-size:13px;line-height:1.6;color:#607795}
    .ba-card{background:white;border:1px solid #dce6f5;border-radius:16px;padding:20px;margin:12px 0}
    .ba-list{display:grid;gap:12px}.ba-row{display:flex;gap:18px;justify-content:space-between;flex-wrap:wrap}
    .ba-body{flex:1;min-width:210px}.ba-body small{display:block;color:#617993;margin:6px 0}
    .ba-actions{display:flex;flex-direction:column;gap:9px;min-width:230px}
    .ba-input{font:inherit;font-size:13px;width:100%;box-sizing:border-box;padding:10px;border:1px solid #b9cee9;border-radius:10px}
    .ba-btn{font:inherit;background:#1d65db;border:0;border-radius:10px;color:white;font-size:12px;font-weight:700;padding:10px 14px;cursor:pointer}
    .ba-btn:disabled{opacity:.5;cursor:not-allowed}.ba-danger{background:#a13f20}.ba-plain{background:#ecf5ff;color:#1859ba;border:1px solid #c9dafa}
    .ba-alert{color:#9d341c!important}.ba-ok{color:#17633e!important}.ba-tag{display:inline-block;background:#e7f5e9;color:#17633e;border-radius:20px;padding:4px 9px;font-size:11px}
    .ba-tag.off{background:#fff0e9;color:#a13f20}
  `],
  template: `
    <section class="ba-page">
      <span style="font-size:11px;letter-spacing:.1em;color:#1c68d6;font-weight:800">DELIVERYAPP · ADMINISTRACIÓN</span>
      <h1>Baja de repartidores</h1>
      <p>Suspender impide recibir nuevas entregas, sin borrar el historial ni deshabilitar la cuenta de cliente. No se permite suspender con entregas activas.</p>
      <button type="button" class="ba-btn ba-plain" [disabled]="cargando || procesando !== null" (click)="cargar()">Actualizar lista</button>
      <p class="ba-alert" role="alert" *ngIf="error">{{error}}</p>
      <p class="ba-ok" role="status" *ngIf="mensaje">{{mensaje}}</p>
      <p *ngIf="cargando">Cargando repartidores…</p>
      <p *ngIf="!cargando && !lista.length && !error">No hay repartidores aprobados.</p>
      <div class="ba-list">
        <article class="ba-card ba-row" *ngFor="let r of lista; trackBy: track">
          <div class="ba-body">
            <strong>{{datos(r.idRepartidor)?.nombre || ('Repartidor #' + r.idRepartidor)}}</strong>
            <small>{{datos(r.idRepartidor)?.email || ('Usuario #' + r.idRepartidor)}}</small>
            <span class="ba-tag" [class.off]="r.suspendido">{{r.suspendido ? 'Suspendido' : 'Habilitado'}}</span>
            <small>Vehículo: {{r.vehiculoActId ?? 'Sin asignar'}} · {{r.ocupado ? 'En una entrega' : 'Sin entrega activa'}}</small>
            <small *ngIf="r.suspendido">Motivo: {{r.motivoSuspension || 'No informado'}}</small>
          </div>
          <div class="ba-actions">
            <ng-container *ngIf="!r.suspendido; else reactivar">
              <label [for]="'ba-motivo-' + r.idRepartidor">Motivo de la suspensión</label>
              <textarea class="ba-input" [id]="'ba-motivo-' + r.idRepartidor" rows="2" maxlength="500" [(ngModel)]="motivos[r.idRepartidor]" placeholder="Indicá el motivo"></textarea>
              <button type="button" class="ba-btn ba-danger" [disabled]="procesando !== null || r.ocupado || !(motivos[r.idRepartidor] || '').trim()" (click)="suspender(r)">Suspender repartidor</button>
            </ng-container>
            <ng-template #reactivar><button type="button" class="ba-btn" [disabled]="procesando !== null" (click)="rehabilitar(r)">Rehabilitar repartidor</button></ng-template>
          </div>
        </article>
      </div>
    </section>`
})
export class AdminBajasRepartidoresComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  lista: RepartidorPerfil[] = [];
  solicitudes: SolicitudRepartidor[] = [];
  motivos: Record<number, string> = {};
  procesando: number | null = null;
  cargando = true;
  error = '';
  mensaje = '';
  ngOnInit(): void { this.cargar(); }
  track(_: number, r: RepartidorPerfil) { return r.idRepartidor; }
  datos(id: number) { return this.solicitudes.find(s => s.usuarioId === id); }
  cargar(): void {
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    forkJoin({ perfiles: this.api.listar(), solicitudes: this.api.solicitudes() }).subscribe({
      next: ({perfiles, solicitudes}) => {
        this.solicitudes = solicitudes;
        const aprobadas = new Set(solicitudes.filter(s => s.estado === 'APROBADA').map(s => s.usuarioId));
        this.lista = perfiles.filter(r => aprobadas.has(r.idRepartidor));
        this.cargando = false; this.cd.markForCheck();
      }, error: () => { this.error = 'No se pudieron cargar los repartidores. Revisá la conexión y tu rol ADMIN.'; this.cargando = false; this.cd.markForCheck(); }
    });
  }
  suspender(r: RepartidorPerfil): void {
    const motivo = (this.motivos[r.idRepartidor] || '').trim();
    if (!motivo || r.ocupado || this.procesando !== null) return;
    if (!window.confirm('¿Suspender a este repartidor? No podrá tomar nuevos envíos.')) return;
    this.procesando = r.idRepartidor; this.error = ''; this.mensaje = '';
    this.api.suspender(r.idRepartidor, motivo).subscribe({
      next: () => { this.procesando = null; this.mensaje = 'Repartidor suspendido.'; this.cargar(); },
      error: e => { this.procesando = null; this.error = e.status === 409 ? 'No se puede suspender: tiene entregas activas o ya está suspendido.' : 'No se pudo suspender al repartidor.'; this.cd.markForCheck(); }
    });
  }
  rehabilitar(r: RepartidorPerfil): void {
    if (this.procesando !== null) return;
    this.procesando = r.idRepartidor; this.error = ''; this.mensaje = '';
    this.api.rehabilitar(r.idRepartidor).subscribe({
      next: () => { this.procesando = null; this.mensaje = 'Repartidor rehabilitado.'; this.cargar(); },
      error: () => { this.procesando = null; this.error = 'No se pudo rehabilitar al repartidor.'; this.cd.markForCheck(); }
    });
  }
}
