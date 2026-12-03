import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { EnvioHistorial } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-historial-repartidor', standalone: true, imports: [CommonModule, FormsModule],
  styles: [`
    .hs-page{max-width:900px;margin:0 auto;color:#102a52}
    .hs-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:16px 0 22px}
    .hs-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.03em;margin:6px 0 8px}
    .hs-head p{color:#607795;font-size:13px;line-height:1.6;margin:0}
    .hs-eyebrow{font-size:11px;font-weight:850;letter-spacing:.12em;color:#1c68d6}
    .hs-btn{font:inherit;font-size:12px;font-weight:750;background:#f2f7ff;border:1px solid #c9dafa;color:#1859ba;border-radius:11px;padding:10px 16px;min-height:40px;cursor:pointer}
    .hs-btn:hover:not(:disabled){background:#e5f0ff}.hs-btn:disabled{opacity:.55;cursor:not-allowed}
    .hs-filtro{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}
    .hs-filtro label{font-size:12px;font-weight:750;color:#183660}
    .hs-filtro select{font:inherit;font-size:13px;border:1px solid #bed0ee;border-radius:10px;padding:9px 12px;background:#fff;color:#102a52}
    .hs-count{background:#eaf3ff;color:#1d60be;font-weight:750;font-size:12px;padding:6px 12px;border-radius:30px}
    .hs-list{display:grid;gap:12px}
    .hs-item{background:#fff;border:1px solid #dce6f5;border-radius:16px;padding:16px 18px}
    .hs-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .hs-top strong{font-size:14px}
    .hs-estado{font-size:11px;font-weight:750;padding:4px 10px;border-radius:30px;background:#fff6db;color:#94620e}
    .hs-estado.entregado{background:#e6f8ee;color:#177342}
    .hs-estado.cancelado{background:#fdecec;color:#a02a2a}
    .hs-item p{font-size:13px;color:#4c6381;margin:6px 0 0;overflow-wrap:anywhere}
    .hs-meta{font-size:11px;color:#7a8ca6}
    .hs-msg{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
    .hs-empty{padding:24px;color:#687b94;font-size:13px;background:#fff;border:1px dashed #dce6f5;border-radius:16px}
  `],
  template: `
  <section class="hs-page">
    <header class="hs-head">
      <div><span class="hs-eyebrow">DELIVERYAPP · REPARTIDORES</span><h1>Historial de entregas</h1>
        <p>Todos los envíos que pasaron por tu cuenta, con su estado final.</p></div>
      <button type="button" class="hs-btn" [disabled]="cargando" (click)="cargar()">{{ cargando ? 'Actualizando…' : 'Actualizar' }}</button>
    </header>
    <p class="hs-msg" *ngIf="error" role="alert">{{ error }}</p>
    <div class="hs-filtro">
      <label for="hs-estado">Filtrar por estado</label>
      <select id="hs-estado" [(ngModel)]="filtro" (ngModelChange)="cargar()" [disabled]="cargando">
        <option *ngFor="let o of opciones" [value]="o.valor">{{ o.texto }}</option>
      </select>
      <span class="hs-count">{{ envios.length }} {{ envios.length === 1 ? 'envío' : 'envíos' }}</span>
    </div>
    <p class="hs-empty" *ngIf="cargando && !envios.length">Cargando tu historial…</p>
    <p class="hs-empty" *ngIf="!cargando && !envios.length && !error">No hay envíos para mostrar con este filtro.</p>
    <div class="hs-list">
      <article class="hs-item" *ngFor="let e of envios; trackBy: identificar">
        <div class="hs-top">
          <strong>Envío #{{ e.idEnvio }}</strong>
          <span class="hs-estado" [class.entregado]="e.estado === 'ENTREGADO'" [class.cancelado]="e.estado === 'CANCELADO'">{{ e.estado.replaceAll('_', ' ') }}</span>
        </div>
        <p>{{ e.descripcionPaquete || 'Paquete sin descripción' }} · {{ e.costoEnvio | currency:'ARS':'symbol-narrow':'1.0-0' }}</p>
        <p class="hs-meta">Solicitado: {{ e.fechaSolicitud | date:'dd/MM/yyyy HH:mm' }}<ng-container *ngIf="e.fechaEntrega"> · Entregado: {{ e.fechaEntrega | date:'dd/MM/yyyy HH:mm' }}</ng-container></p>
        <p class="hs-meta" *ngIf="e.receptorNombre">Recibió: {{ e.receptorNombre }}<ng-container *ngIf="e.observacionesEntrega"> · {{ e.observacionesEntrega }}</ng-container></p>
      </article>
    </div>
  </section>`
})
export class HistorialRepartidorComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  envios: EnvioHistorial[] = [];
  cargando = true;
  error = '';
  filtro = '';
  readonly opciones = [
    { valor: '', texto: 'Todos' },
    { valor: 'ENTREGADO', texto: 'Entregados' },
    { valor: 'CANCELADO', texto: 'Cancelados' },
    { valor: 'INCIDENCIA', texto: 'Con incidencia' },
    { valor: 'EN_CAMINO', texto: 'En camino' },
    { valor: 'EN_ORIGEN', texto: 'En origen' },
    { valor: 'REPARTIDOR_ASIGNADO', texto: 'Asignados' }
  ];

  identificar(_: number, e: EnvioHistorial): number { return e.idEnvio; }

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.sesion().subscribe({
      next: s => this.api.historial(s.usuarioId, this.filtro || undefined).subscribe({
        next: lista => { this.envios = lista; this.cargando = false; this.cd.markForCheck(); },
        error: e => this.fallar(e)
      }),
      error: e => this.fallar(e)
    });
  }

  private fallar(e: unknown): void {
    const estado = e instanceof HttpErrorResponse ? e.status : 0;
    this.error = estado === 0 ? 'No hay conexión con el servidor. Revisá que el backend esté encendido.'
      : estado === 401 || estado === 403 ? 'No tenés permiso para ver este historial.'
      : 'No pudimos cargar tu historial.';
    this.cargando = false; this.cd.markForCheck();
  }
}