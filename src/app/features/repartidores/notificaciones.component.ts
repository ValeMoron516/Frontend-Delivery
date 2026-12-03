import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { NotificacionRepartidor } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-notificaciones-repartidor', standalone: true, imports: [CommonModule],
  styles: [`
    .nt-page{max-width:900px;margin:0 auto;color:#102a52}
    .nt-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:16px 0 22px}
    .nt-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.03em;margin:6px 0 8px}
    .nt-head p{color:#607795;font-size:13px;line-height:1.6;margin:0}
    .nt-eyebrow{font-size:11px;font-weight:850;letter-spacing:.12em;color:#1c68d6}
    .nt-btn{font:inherit;font-size:12px;font-weight:750;background:#f2f7ff;border:1px solid #c9dafa;color:#1859ba;border-radius:11px;padding:10px 16px;min-height:40px;cursor:pointer}
    .nt-btn:hover:not(:disabled){background:#e5f0ff}.nt-btn:disabled{opacity:.55;cursor:not-allowed}
    .nt-btn.primary{background:#1d65db;border-color:#1d65db;color:#fff}.nt-btn.primary:hover:not(:disabled){background:#104eaf}
    .nt-count{display:inline-block;background:#eaf3ff;color:#1d60be;font-weight:750;font-size:12px;padding:6px 12px;border-radius:30px;margin-bottom:16px}
    .nt-list{display:grid;gap:12px}
    .nt-item{display:flex;align-items:flex-start;gap:14px;background:#fff;border:1px solid #dce6f5;border-radius:16px;padding:16px 18px}
    .nt-item.sin-leer{border-color:#9dc0f5;background:#f4f8ff}
    .nt-dot{flex:none;height:10px;width:10px;border-radius:50%;margin-top:6px;background:#c9d6ea}
    .sin-leer .nt-dot{background:#1d65db}
    .nt-body{flex:1;min-width:0}.nt-body h3{font-size:14px;margin:0 0 4px}
    .nt-body p{font-size:13px;color:#4c6381;margin:2px 0;overflow-wrap:anywhere}
    .nt-meta{font-size:11px;color:#7a8ca6}
    .nt-msg{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
    .nt-empty{padding:24px;color:#687b94;font-size:13px;background:#fff;border:1px dashed #dce6f5;border-radius:16px}
  `],
  template: `
  <section class="nt-page">
    <header class="nt-head">
      <div><span class="nt-eyebrow">DELIVERYAPP · REPARTIDORES</span><h1>Mis notificaciones</h1>
        <p>Avisos que el sistema te genera cuando avanza uno de tus envíos.</p></div>
      <button type="button" class="nt-btn" [disabled]="cargando" (click)="cargar()">{{ cargando ? 'Actualizando…' : 'Actualizar' }}</button>
    </header>
    <p class="nt-msg" *ngIf="error" role="alert">{{ error }}</p>
    <p class="nt-empty" *ngIf="cargando && !notificaciones.length">Cargando tus notificaciones…</p>
    <ng-container *ngIf="!cargando || notificaciones.length">
      <span class="nt-count">{{ sinLeer }} sin leer · {{ notificaciones.length }} en total</span>
      <p class="nt-empty" *ngIf="!notificaciones.length && !error">Todavía no tenés notificaciones.</p>
      <div class="nt-list">
        <article class="nt-item" [class.sin-leer]="!esLeida(n)" *ngFor="let n of notificaciones; trackBy: identificar">
          <span class="nt-dot" aria-hidden="true"></span>
          <div class="nt-body">
            <h3>{{ n.titulo }}</h3>
            <p>{{ n.contenidoMensaje }}</p>
            <p class="nt-meta">{{ n.envioId ? 'Envío #' + n.envioId + ' · ' : '' }}{{ n.fechaNotificacion | date:'dd/MM/yyyy HH:mm' }}</p>
          </div>
          <button type="button" class="nt-btn primary" *ngIf="!esLeida(n)" [disabled]="marcando === n.id" (click)="marcar(n)">Marcar como leída</button>
        </article>
      </div>
    </ng-container>
  </section>`
})
export class NotificacionesRepartidorComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  notificaciones: NotificacionRepartidor[] = [];
  cargando = true;
  marcando: number | null = null;
  error = '';

  get sinLeer(): number { return this.notificaciones.filter(n => !this.esLeida(n)).length; }
  esLeida(n: NotificacionRepartidor): boolean { return n.estadoEnvio === 'READ'; }
  identificar(_: number, n: NotificacionRepartidor): number { return n.id; }

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.sesion().subscribe({
      next: s => {
        this.api.notificaciones(s.usuarioId).subscribe({
          next: lista => { this.notificaciones = lista; this.cargando = false; this.cd.markForCheck(); },
          error: e => this.fallar(e, 'No pudimos cargar tus notificaciones.')
        });
      },
      error: e => this.fallar(e, 'No pudimos verificar tu sesión. Volvé a iniciar sesión.')
    });
  }

  marcar(n: NotificacionRepartidor): void {
    this.marcando = n.id; this.error = ''; this.cd.markForCheck();
    this.api.marcarLeida(n.id).subscribe({
      next: actualizada => {
        this.notificaciones = this.notificaciones.map(x => x.id === n.id ? actualizada : x);
        this.marcando = null; this.cd.markForCheck();
      },
      error: e => { this.marcando = null; this.fallar(e, 'No pudimos marcar la notificación como leída.'); }
    });
  }

  private fallar(e: unknown, porDefecto: string): void {
    const estado = e instanceof HttpErrorResponse ? e.status : 0;
    this.error = estado === 403 ? 'No tenés permiso para ver estas notificaciones. Solo los repartidores habilitados pueden verlas.'
      : estado === 0 ? 'No hay conexión con el servidor. Revisá que el backend esté encendido.'
      : porDefecto;
    this.cargando = false; this.cd.markForCheck();
  }
}