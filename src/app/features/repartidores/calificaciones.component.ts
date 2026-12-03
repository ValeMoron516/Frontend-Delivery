import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { CalificacionRecibida, PromedioCalificaciones } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-calificaciones-repartidor', standalone: true, imports: [CommonModule],
  styles: [`
    .cl-page{max-width:900px;margin:0 auto;color:#102a52}
    .cl-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:16px 0 22px}
    .cl-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.03em;margin:6px 0 8px}
    .cl-head p{color:#607795;font-size:13px;line-height:1.6;margin:0}
    .cl-eyebrow{font-size:11px;font-weight:850;letter-spacing:.12em;color:#1c68d6}
    .cl-btn{font:inherit;font-size:12px;font-weight:750;background:#f2f7ff;border:1px solid #c9dafa;color:#1859ba;border-radius:11px;padding:10px 16px;min-height:40px;cursor:pointer}
    .cl-btn:hover:not(:disabled){background:#e5f0ff}.cl-btn:disabled{opacity:.55;cursor:not-allowed}
    .cl-resumen{display:flex;align-items:center;gap:22px;background:linear-gradient(110deg,#0d2d65,#1c63c4);color:#fff;border-radius:19px;padding:22px 26px;margin-bottom:20px}
    .cl-promedio{font-size:44px;font-weight:850;letter-spacing:-.04em;line-height:1}
    .cl-resumen small{display:block;color:#cfe3ff;font-size:12px;margin-top:6px}
    .cl-estrellas{color:#ffc83d;letter-spacing:2px;font-size:18px}
    .cl-estrellas .off{color:#c9d6ea}
    .cl-resumen .cl-estrellas .off{color:#5f86c4}
    .cl-list{display:grid;gap:12px}
    .cl-item{background:#fff;border:1px solid #dce6f5;border-radius:16px;padding:16px 18px}
    .cl-item p{font-size:13px;color:#4c6381;margin:6px 0 0;overflow-wrap:anywhere}
    .cl-meta{font-size:11px;color:#7a8ca6}
    .cl-msg{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
    .cl-empty{padding:24px;color:#687b94;font-size:13px;background:#fff;border:1px dashed #dce6f5;border-radius:16px}
  `],
  template: `
  <section class="cl-page">
    <header class="cl-head">
      <div><span class="cl-eyebrow">DELIVERYAPP · REPARTIDORES</span><h1>Mis calificaciones</h1>
        <p>Lo que opinan los clientes de tus entregas. Los comentarios son anónimos.</p></div>
      <button type="button" class="cl-btn" [disabled]="cargando" (click)="cargar()">{{ cargando ? 'Actualizando…' : 'Actualizar' }}</button>
    </header>
    <p class="cl-msg" *ngIf="error" role="alert">{{ error }}</p>
    <p class="cl-empty" *ngIf="cargando && !promedio">Cargando tus calificaciones…</p>
    <div class="cl-resumen" *ngIf="promedio">
      <span class="cl-promedio">{{ promedio.promedio | number:'1.1-2' }}</span>
      <div>
        <span class="cl-estrellas" aria-hidden="true"><ng-container *ngFor="let i of [1,2,3,4,5]"><span [class.off]="i > redondeado">★</span></ng-container></span>
        <small>{{ promedio.cantidad === 1 ? '1 calificación recibida' : promedio.cantidad + ' calificaciones recibidas' }}</small>
      </div>
    </div>
    <ng-container *ngIf="!cargando">
      <p class="cl-empty" *ngIf="!calificaciones.length && !error">Todavía no recibiste calificaciones.</p>
      <div class="cl-list">
        <article class="cl-item" *ngFor="let c of calificaciones; trackBy: identificar">
          <span class="cl-estrellas" [attr.aria-label]="c.estrellas + ' de 5 estrellas'"><ng-container *ngFor="let i of [1,2,3,4,5]"><span [class.off]="i > c.estrellas">★</span></ng-container></span>
          <p *ngIf="c.comentarioAnonimo">“{{ c.comentarioAnonimo }}”</p>
          <p class="cl-meta">Envío #{{ c.envioId }}</p>
        </article>
      </div>
    </ng-container>
  </section>`
})
export class CalificacionesRepartidorComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  calificaciones: CalificacionRecibida[] = [];
  promedio: PromedioCalificaciones | null = null;
  cargando = true;
  error = '';

  get redondeado(): number { return Math.round(this.promedio?.promedio ?? 0); }
  identificar(_: number, c: CalificacionRecibida): number { return c.id; }

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.sesion().subscribe({
      next: s => {
        this.api.promedioCalificaciones(s.usuarioId).subscribe({
          next: p => { this.promedio = p; this.cd.markForCheck(); },
          error: e => this.fallar(e)
        });
        this.api.calificaciones(s.usuarioId).subscribe({
          next: lista => { this.calificaciones = lista; this.cargando = false; this.cd.markForCheck(); },
          error: e => this.fallar(e)
        });
      },
      error: e => this.fallar(e)
    });
  }

  private fallar(e: unknown): void {
    const estado = e instanceof HttpErrorResponse ? e.status : 0;
    this.error = estado === 0 ? 'No hay conexión con el servidor. Revisá que el backend esté encendido.'
      : estado === 401 || estado === 403 ? 'No tenés permiso para ver estas calificaciones.'
      : 'No pudimos cargar tus calificaciones.';
    this.cargando = false; this.cd.markForCheck();
  }
}