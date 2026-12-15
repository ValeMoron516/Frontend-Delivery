import { MontoArsPipe } from '../../../shared/monto-ars.pipe';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Envio } from '../../../core/models/envio.model';
import { EnvioService } from '../../../core/services/envio.service';
import { textoDeError } from '../../../core/utils/mensaje-error';
import { CalificarRepartidorComponent } from './calificar-repartidor.component';

@Component({
  selector: 'app-mis-envios',
  standalone: true,
  imports: [MontoArsPipe, DatePipe, RouterLink, CalificarRepartidorComponent],
  template: `
    <section class="da-list-page">
      <div class="da-list-header">
        <div><span class="da-kicker">ENVÍOS · HISTORIAL</span><h1>Mis envíos</h1><p>Consultá el estado y seguimiento de tus envíos.</p></div>
        <button type="button" class="da-list-outline" (click)="cargar()" [disabled]="cargando()">{{ cargando() ? 'Actualizando…' : 'Actualizar' }}</button>
      </div>
      @if (aviso()) {
        <div class="da-list-aviso" role="status">{{ aviso() }}</div>
      }
      @if (cargando()) {
        <div class="da-list-state" role="status">Consultando tus envíos…</div>
      } @else if (error()) {
        <div class="da-list-state da-list-error" role="alert"><p>{{ error() }}</p><button class="da-list-primary" (click)="cargar()">Reintentar</button></div>
      } @else if (!envios().length) {
        <div class="da-list-state"><h2>Todavía no tenés envíos</h2><p>Cuando confirmes una solicitud, aparecerá acá.</p><a routerLink="/envios/cotizar" class="da-list-primary">Cotizar un envío</a></div>
      } @else {
        <div class="da-list-summary">{{ envios().length }} {{ envios().length === 1 ? 'envío registrado' : 'envíos registrados' }}</div>
        <div class="da-list-items">
          @for (envio of envios(); track envio.idEnvio) {
            <article class="da-list-card">
              <div class="da-list-card-head"><div><span class="da-kicker">ENVÍO #{{ envio.idEnvio }}</span><h2>{{ envio.descripcionPaquete || 'Paquete sin descripción' }}</h2></div><span class="da-list-status" [class.da-status-done]="envio.estado === 'ENTREGADO'" [class.da-status-wait]="envio.estado === 'BUSCANDO_REPARTIDOR'" [class.da-status-danger]="envio.estado === 'CANCELADO'">{{ estadoLegible(envio.estado) }}</span></div>
              <div class="da-list-facts">
                <div><small>Fecha de solicitud</small><strong>{{ envio.fechaSolicitud ? (envio.fechaSolicitud | date:'dd/MM/yyyy HH:mm') : 'No informada' }}</strong></div>
                <div><small>Precio confirmado</small><strong>{{ envio.costoEnvio | montoArs }}</strong></div>
                <div><small>Peso</small><strong>{{ envio.pesoPaqueteKg }} kg</strong></div>
                <div><small>Asignación</small><strong>{{ envio.repartidorId ? 'Con repartidor' : 'Sin asignar' }}</strong></div>
              </div>
              <div class="da-list-actions">
                <a class="da-list-primary" [routerLink]="['/envios/seguimiento']" [queryParams]="{id:envio.idEnvio}">Ver seguimiento →</a>
                @if (envio.estado === 'BUSCANDO_REPARTIDOR' && !envio.repartidorId) {
                  @if (confirmandoId() === envio.idEnvio) {
                    <span class="da-cancel-text">¿Cancelar el envío #{{ envio.idEnvio }}? No se puede deshacer.</span>
                    <button type="button" class="da-list-danger" (click)="cancelar(envio.idEnvio)" [disabled]="cancelandoId() === envio.idEnvio">{{ cancelandoId() === envio.idEnvio ? 'Cancelando…' : 'Sí, cancelar envío' }}</button>
                    <button type="button" class="da-list-outline" (click)="confirmandoId.set(null)" [disabled]="cancelandoId() === envio.idEnvio">Volver</button>
                  } @else {
                    <button type="button" class="da-list-outline" (click)="confirmandoId.set(envio.idEnvio)">Cancelar envío</button>
                  }
                }
              </div>
              @if (envio.estado === 'ENTREGADO' && envio.repartidorId) {
                <app-calificar-repartidor [envioId]="envio.idEnvio" [repartidorId]="envio.repartidorId" />
              }
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .da-list-page{max-width:1120px;margin:auto}.da-list-header{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:24px}.da-list-header h1{font-size:clamp(28px,3vw,38px);color:#112b4f;letter-spacing:-.6px;margin:8px 0}.da-list-header p{color:#667892;margin:0}.da-list-outline,.da-list-primary{display:inline-flex;align-items:center;justify-content:center;border-radius:10px;padding:11px 16px;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none}.da-list-outline{border:1px solid #cbd9ed;background:#fff;color:#1d4ed8}.da-list-outline:disabled{opacity:.6}.da-list-primary{color:#fff;background:#2563eb;border:0;width:max-content}.da-list-state{border-radius:18px;padding:40px 24px;background:#fff;border:1px solid #e1e8f3;color:#536982;text-align:center}.da-list-state h2{color:#13325c}.da-list-state .da-list-primary{margin:12px auto}.da-list-error{border-color:#f5b7a0;background:#fff9f6;color:#9a3412}.da-list-summary{color:#61758f;margin-bottom:12px;font-size:13px;font-weight:700}.da-list-items{display:grid;gap:14px}.da-list-card{background:#fff;border:1px solid #e1e8f3;border-radius:18px;padding:23px;box-shadow:0 8px 24px #0b23470b}.da-list-card-head{display:flex;gap:15px;align-items:start;justify-content:space-between}.da-list-card h2{font-size:19px;color:#143259;margin:8px 0}.da-list-status{color:#1958ab;background:#eaf3ff;border-radius:999px;padding:8px 12px;font-size:12px;font-weight:750}.da-list-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;padding:17px 0 21px}.da-list-facts div{min-width:0}.da-list-facts small{display:block;color:#6a7d96;margin-bottom:6px}.da-list-facts strong{display:block;color:#15365f;font-size:13px;overflow-wrap:anywhere}.da-list-status.da-status-done{color:#0a6a4b;background:#dcf8e9}.da-list-status.da-status-wait{color:#875c06;background:#fff0c3}.da-list-status.da-status-danger{color:#9e3025;background:#ffe7df}.da-list-card{transition:box-shadow .18s}.da-list-card:hover{box-shadow:0 12px 28px #1b44731a}.da-list-card .da-list-primary{min-height:42px}.da-list-card-head .da-kicker{letter-spacing:.05em}@media(max-width:750px){.da-list-facts{grid-template-columns:repeat(2,minmax(0,1fr))}.da-list-header{align-items:start;flex-direction:column}.da-list-card-head{flex-direction:column}}
    .da-list-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.da-list-danger{display:inline-flex;align-items:center;justify-content:center;border-radius:10px;padding:11px 16px;font-size:13px;font-weight:700;cursor:pointer;color:#fff;background:#c0392b;border:0}.da-list-danger:disabled{opacity:.6}.da-cancel-text{color:#9e3025;font-size:13px;font-weight:700}.da-list-aviso{border-radius:12px;padding:12px 16px;margin-bottom:14px;background:#eaf3ff;color:#1958ab;font-size:13px;font-weight:700}
  `]
})
export class MisEnviosComponent implements OnInit {
  private readonly servicio = inject(EnvioService);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly envios = signal<Envio[]>([]);
  readonly confirmandoId = signal<number | null>(null);
  readonly cancelandoId = signal<number | null>(null);
  readonly aviso = signal('');
  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    if (this.cargando()) return;
    this.cargando.set(true); this.error.set('');
    this.servicio.obtenerMisEnvios().subscribe({
      next: datos => { this.envios.set([...datos].sort((a,b) => b.idEnvio - a.idEnvio)); this.cargando.set(false); },
      error: (e: HttpErrorResponse) => { this.cargando.set(false); this.error.set(e.status === 401 || e.status === 403 ? 'No se pudieron consultar tus envíos. Volvé a iniciar sesión.' : 'No se pudieron cargar tus envíos. ' + textoDeError(e)); }
    });
  }
  cancelar(id: number): void {
    if (this.cancelandoId() !== null) return;
    this.cancelandoId.set(id); this.aviso.set('');
    this.servicio.cancelarEnvio(id).subscribe({
      next: () => { this.cancelandoId.set(null); this.confirmandoId.set(null); this.aviso.set('El envío #' + id + ' fue cancelado.'); this.cargar(); },
      error: (e: HttpErrorResponse) => { this.cancelandoId.set(null); this.confirmandoId.set(null); this.aviso.set('No se pudo cancelar el envío #' + id + '. ' + textoDeError(e)); this.cargar(); }
    });
  }
  estadoLegible(estado: string): string { return estado.replaceAll('_', ' '); }
}