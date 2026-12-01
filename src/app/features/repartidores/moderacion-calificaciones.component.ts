import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { CalificacionRecibida, EstadoModeracion } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-moderacion-calificaciones', standalone: true, imports: [CommonModule],
  styles: [`
    .md-page{max-width:900px;margin:0 auto;color:#102a52}
    .md-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:16px 0 22px}
    .md-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.03em;margin:6px 0 8px}
    .md-head p{color:#607795;font-size:13px;line-height:1.6;margin:0}
    .md-eyebrow{font-size:11px;font-weight:850;letter-spacing:.12em;color:#1c68d6}
    .md-btn{font:inherit;font-size:12px;font-weight:750;background:#f2f7ff;border:1px solid #c9dafa;color:#1859ba;border-radius:11px;padding:10px 16px;min-height:40px;cursor:pointer}
    .md-btn:hover:not(:disabled){background:#e5f0ff}.md-btn:disabled{opacity:.55;cursor:not-allowed}
    .md-btn.ok{background:#1d65db;border-color:#1d65db;color:#fff}.md-btn.ok:hover:not(:disabled){background:#104eaf}
    .md-btn.no{background:#fff2ed;border-color:#ffd0bd;color:#a13f20}.md-btn.no:hover:not(:disabled){background:#ffe6dc}
    .md-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    .md-tab{font:inherit;font-size:13px;font-weight:700;background:#fff;border:1px solid #dce6f5;color:#4c6381;border-radius:999px;padding:9px 16px;cursor:pointer}
    .md-tab.activa{background:#1d65db;border-color:#1d65db;color:#fff}
    .md-count{display:inline-block;background:#eaf3ff;color:#1d60be;font-weight:750;font-size:12px;padding:6px 12px;border-radius:30px;margin-bottom:14px}
    .md-list{display:grid;gap:12px}
    .md-item{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;background:#fff;border:1px solid #dce6f5;border-radius:16px;padding:16px 18px}
    .md-item.pend{border-color:#f0d9a0;background:#fffaf0}
    .md-body{flex:1;min-width:0}
    .md-estrellas{color:#ffc83d;letter-spacing:2px;font-size:18px}
    .md-estrellas .off{color:#c9d6ea}
    .md-texto{font-size:14px;color:#102a52;margin:8px 0 6px;overflow-wrap:anywhere;white-space:pre-wrap}
    .md-sin{font-size:13px;color:#7a8ca6;font-style:italic;margin:8px 0 6px}
    .md-meta{font-size:11px;color:#7a8ca6}
    .md-acciones{display:flex;flex-direction:column;gap:8px}
    .md-msg{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
    .md-okmsg{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#effbf4;border:1px solid #b7e2cb;color:#17633e}
    .md-empty{padding:24px;color:#687b94;font-size:13px;background:#fff;border:1px dashed #dce6f5;border-radius:16px}
    @media(max-width:650px){.md-item{flex-direction:column}.md-acciones{flex-direction:row}}
  `],
  template: `
  <section class="md-page">
    <header class="md-head">
      <div><span class="md-eyebrow">DELIVERYAPP · ADMINISTRACIÓN</span><h1>Moderar calificaciones</h1>
        <p>Los comentarios quedan pendientes hasta que los revisás. Solo las calificaciones aprobadas se muestran al repartidor y cuentan en su promedio.</p></div>
      <button type="button" class="md-btn" [disabled]="cargando" (click)="cargar()">{{ cargando ? 'Actualizando…' : 'Actualizar' }}</button>
    </header>
    <div class="md-tabs" role="tablist" aria-label="Estado de las calificaciones">
      <button type="button" class="md-tab" role="tab" *ngFor="let p of pestanas" [class.activa]="estado === p.valor"
        [attr.aria-selected]="estado === p.valor" [disabled]="cargando" (click)="elegir(p.valor)">{{ p.texto }}</button>
    </div>
    <p class="md-msg" *ngIf="error" role="alert">{{ error }}</p>
    <p class="md-okmsg" *ngIf="mensaje" role="status">{{ mensaje }}</p>
    <p class="md-empty" *ngIf="cargando && !lista.length">Cargando calificaciones…</p>
    <p class="md-empty" *ngIf="!cargando && !lista.length && !error">No hay calificaciones en este estado.</p>
    <span class="md-count" *ngIf="lista.length">{{ lista.length }} {{ lista.length === 1 ? 'calificación' : 'calificaciones' }}</span>
    <div class="md-list">
      <article class="md-item" [class.pend]="c.estadoModeracion === 'PENDIENTE'" *ngFor="let c of lista; trackBy: identificar">
        <div class="md-body">
          <span class="md-estrellas" [attr.aria-label]="c.estrellas + ' de 5 estrellas'"><ng-container *ngFor="let i of [1,2,3,4,5]"><span [class.off]="i > c.estrellas">★</span></ng-container></span>
          <p class="md-texto" *ngIf="c.comentarioAnonimo">{{ c.comentarioAnonimo }}</p>
          <p class="md-sin" *ngIf="!c.comentarioAnonimo">Sin comentario.</p>
          <p class="md-meta">Envío #{{ c.envioId }} · Repartidor #{{ c.repartidorId }} · {{ etiqueta(c.estadoModeracion) }}</p>
        </div>
        <div class="md-acciones">
          <button type="button" class="md-btn ok" *ngIf="c.estadoModeracion !== 'APROBADA'" [disabled]="procesando === c.id" (click)="aprobar(c)">Aprobar</button>
          <button type="button" class="md-btn no" *ngIf="c.estadoModeracion !== 'RECHAZADA'" [disabled]="procesando === c.id" (click)="rechazar(c)">Rechazar</button>
        </div>
      </article>
    </div>
  </section>`
})
export class ModeracionCalificacionesComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  lista: CalificacionRecibida[] = [];
  estado: EstadoModeracion = 'PENDIENTE';
  cargando = true;
  procesando: number | null = null;
  error = '';
  mensaje = '';
  readonly pestanas: { valor: EstadoModeracion; texto: string }[] = [
    { valor: 'PENDIENTE', texto: 'Pendientes' },
    { valor: 'APROBADA', texto: 'Aprobadas' },
    { valor: 'RECHAZADA', texto: 'Rechazadas' }
  ];

  identificar(_: number, c: CalificacionRecibida): number { return c.id; }
  etiqueta(e: EstadoModeracion): string {
    return e === 'PENDIENTE' ? 'Pendiente de revisión' : e === 'APROBADA' ? 'Aprobada' : 'Rechazada';
  }

  ngOnInit(): void { this.cargar(); }

  elegir(estado: EstadoModeracion): void {
    if (estado === this.estado) return;
    this.estado = estado; this.mensaje = ''; this.cargar();
  }

  cargar(): void {
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.calificacionesPorEstado(this.estado).subscribe({
      next: l => { this.lista = l; this.cargando = false; this.cd.markForCheck(); },
      error: e => this.fallar(e, 'No pudimos cargar las calificaciones.')
    });
  }

  aprobar(c: CalificacionRecibida): void { this.decidir(c, true); }
  rechazar(c: CalificacionRecibida): void { this.decidir(c, false); }

  private decidir(c: CalificacionRecibida, aprobar: boolean): void {
    this.procesando = c.id; this.error = ''; this.mensaje = ''; this.cd.markForCheck();
    const llamada = aprobar ? this.api.aprobarCalificacion(c.id) : this.api.rechazarCalificacion(c.id);
    llamada.subscribe({
      next: () => {
        this.lista = this.lista.filter(x => x.id !== c.id);
        this.mensaje = aprobar ? 'Calificación aprobada: ya se muestra al repartidor.' : 'Calificación rechazada: no se va a mostrar.';
        this.procesando = null; this.cd.markForCheck();
      },
      error: e => { this.procesando = null; this.fallar(e, 'No pudimos guardar la decisión.'); }
    });
  }

  private fallar(e: unknown, porDefecto: string): void {
    const estado = e instanceof HttpErrorResponse ? e.status : 0;
    this.error = estado === 0 ? 'No hay conexión con el servidor. Revisá que el backend esté encendido.'
      : estado === 401 || estado === 403 ? 'Esta pantalla es solo para administración.'
      : estado === 404 ? 'La calificación ya no existe. Actualizá la lista.'
      : porDefecto;
    this.cargando = false; this.cd.markForCheck();
  }
}