import { formatearMontoArs } from '../../shared/monto-ars.pipe';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { GananciaRepartidor, MetaPaginacion } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-ganancias-repartidor', standalone: true, imports: [CommonModule],
  styles: [`
    .gn-page{max-width:900px;margin:0 auto;color:#102a52}
    .gn-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:16px 0 22px}
    .gn-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.03em;margin:6px 0 8px}
    .gn-head p{color:#607795;font-size:13px;line-height:1.6;margin:0}
    .gn-eyebrow{font-size:11px;font-weight:850;letter-spacing:.12em;color:#1c68d6}
    .gn-btn{font:inherit;font-size:12px;font-weight:750;background:#f2f7ff;border:1px solid #c9dafa;color:#1859ba;border-radius:11px;padding:10px 16px;min-height:40px;cursor:pointer}
    .gn-btn:hover:not(:disabled){background:#e5f0ff}.gn-btn:disabled{opacity:.55;cursor:not-allowed}
    .gn-resumen{display:flex;gap:28px;flex-wrap:wrap;background:linear-gradient(110deg,#0d2d65,#1c63c4);color:#fff;border-radius:19px;padding:22px 26px;margin-bottom:20px}
    .gn-resumen small{display:block;color:#cfe3ff;font-size:12px;margin-bottom:6px}
    .gn-resumen strong{font-size:26px;letter-spacing:-.03em}
    .gn-list{display:grid;gap:10px}
    .gn-item{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;border:1px solid #dce6f5;border-radius:14px;padding:14px 18px}
    .gn-item strong{font-size:14px}
    .gn-item small{display:block;color:#7a8ca6;font-size:11px;margin-top:3px}
    .gn-monto{font-size:16px;font-weight:800;color:#177342}
    .gn-pag{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:20px;font-size:13px;color:#4c6381}
    .gn-msg{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
    .gn-empty{padding:24px;color:#687b94;font-size:13px;background:#fff;border:1px dashed #dce6f5;border-radius:16px}
  `],
  template: `
  <section class="gn-page">
    <header class="gn-head">
      <div><span class="gn-eyebrow">DELIVERYAPP · REPARTIDORES</span><h1>Mis ganancias</h1>
        <p>Tu balance y movimientos por entrega.</p></div>
      <button type="button" class="gn-btn" [disabled]="cargando" (click)="cargar(pagina)">{{ cargando ? 'Actualizando…' : 'Actualizar' }}</button>
    </header>
    <p class="gn-msg" *ngIf="error" role="alert">{{ error }}</p>
    <div class="gn-resumen" *ngIf="balance !== null || meta">
      <div *ngIf="balance !== null"><small>Balance acumulado</small><strong>{{ dinero(balance) }}</strong></div>
      <div *ngIf="meta"><small>Liquidaciones registradas</small><strong>{{ meta.totalItems }}</strong></div>
    </div>
    <p class="gn-empty" *ngIf="cargando && !ganancias.length">Cargando tus ganancias…</p>
    <p class="gn-empty" *ngIf="!cargando && !ganancias.length && !error">Todavía no tenés ganancias registradas.</p>
    <div class="gn-list">
      <article class="gn-item" *ngFor="let g of ganancias; trackBy: identificar">
        <div><strong>Envío #{{ g.envioId }}</strong><small>Liquidado el {{ g.fechaLiquidacion | date:'dd/MM/yyyy HH:mm' }}</small></div>
        <span class="gn-monto">{{ dinero(g.montoLiquidado) }}</span>
      </article>
    </div>
    <div class="gn-pag" *ngIf="meta && meta.totalPages > 1">
      <button type="button" class="gn-btn" [disabled]="cargando || pagina <= 1" (click)="cargar(pagina - 1)">← Anterior</button>
      <span>Página {{ meta.currentPage }} de {{ meta.totalPages }}</span>
      <button type="button" class="gn-btn" [disabled]="cargando || pagina >= meta.totalPages" (click)="cargar(pagina + 1)">Siguiente →</button>
    </div>
  </section>`
})
export class GananciasRepartidorComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  ganancias: GananciaRepartidor[] = [];
  meta: MetaPaginacion | null = null;
  balance: number | null = null;
  pagina = 1;
  cargando = true;
  error = '';
  private id = 0;
  private readonly porPagina = 10;

  identificar(_: number, g: GananciaRepartidor): number { return g.idGanancia; }
  dinero(monto: number | null | undefined): string { return formatearMontoArs(monto ?? 0); }

  ngOnInit(): void {
    this.api.sesion().subscribe({
      next: s => { this.id = s.usuarioId; this.api.balance(s.usuarioId).subscribe({ next: b => { this.balance = b; this.cd.markForCheck(); }, error: () => {} }); this.cargar(1); },
      error: e => this.fallar(e)
    });
  }

  cargar(pagina: number): void {
    if (!this.id) return;
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.ganancias(this.id, pagina, this.porPagina).subscribe({
      next: r => {
        this.ganancias = r.data ?? []; this.meta = r.meta ?? null;
        this.pagina = r.meta?.currentPage ?? pagina; this.cargando = false; this.cd.markForCheck();
      },
      error: e => this.fallar(e)
    });
  }

  private fallar(e: unknown): void {
    const estado = e instanceof HttpErrorResponse ? e.status : 0;
    this.error = estado === 0 ? 'No hay conexión con el servidor. Revisá que el backend esté encendido.'
      : estado === 401 || estado === 403 ? 'No tenés permiso para ver estas ganancias.'
      : 'No pudimos cargar tus ganancias.';
    this.cargando = false; this.cd.markForCheck();
  }
}