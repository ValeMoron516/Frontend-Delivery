import { MontoArsPipe } from '../../shared/monto-ars.pipe';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription, switchMap, timeout } from 'rxjs';
import { EnvioHistorial } from '../../core/models/repartidor.model';
import { RepartidoresService } from '../../core/services/repartidores.service';

type FiltroHistorial = 'TODOS' | 'ENTREGADO' | 'CANCELADO' | 'INCIDENCIA' | 'ACTIVOS';
type OrdenHistorial = 'recientes' | 'antiguos';

@Component({
  selector: 'app-historial-repartidor',
  standalone: true,
  imports: [CommonModule, FormsModule, MontoArsPipe],
  styles: [`
    .hs-page{max-width:1060px;margin:0 auto;color:#102a52}
    .hs-head{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin:12px 0 24px}
    .hs-eyebrow{font-size:11px;font-weight:850;letter-spacing:.1em;color:#1c68d6}
    .hs-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.035em;margin:8px 0}
    .hs-head p{color:#607795;font-size:13px;line-height:1.55;margin:0}
    .hs-btn{font:inherit;font-size:13px;font-weight:750;background:#f2f7ff;border:1px solid #c9dafa;color:#1859ba;border-radius:11px;padding:10px 16px;min-height:42px;cursor:pointer;white-space:nowrap}
    .hs-btn:hover:not(:disabled){background:#e5f0ff}.hs-btn:disabled{opacity:.65;cursor:wait}
    .hs-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:22px}
    .hs-stat{padding:17px 19px;background:#fff;border:1px solid #dce6f5;border-radius:16px}
    .hs-stat strong{display:block;margin-top:7px;font-size:26px;letter-spacing:-.05em;color:#102a52}
    .hs-stat span{font-size:12px;color:#627793;font-weight:650}
    .hs-controls{padding:17px 18px;background:#fff;border:1px solid #dce6f5;border-radius:16px;margin-bottom:16px}
    .hs-filter-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:13px}
    .hs-filter-head strong{font-size:14px}
    .hs-pills{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    .hs-pill{font:inherit;font-size:12px;font-weight:750;border:1px solid #dce6f5;border-radius:999px;padding:8px 13px;background:#f7faff;color:#385573;cursor:pointer;transition:background .15s,border-color .15s}
    .hs-pill:hover{border-color:#a5c5f5}.hs-pill.active{color:#fff;background:#1f63dc;border-color:#1f63dc}
    .hs-tools{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-top:15px}
    .hs-field{display:flex;flex-direction:column;gap:6px;flex:1 1 180px;min-width:0}
    .hs-field label{font-size:11px;font-weight:750;color:#516984}
    .hs-field input,.hs-field select{font:inherit;font-size:13px;min-height:42px;box-sizing:border-box;width:100%;border:1px solid #cbdaf0;border-radius:10px;padding:9px 12px;background:#fff;color:#102a52}
    .hs-field input:focus-visible,.hs-field select:focus-visible,.hs-pill:focus-visible,.hs-btn:focus-visible{outline:3px solid #a7cbff;outline-offset:2px}
    .hs-field-search{flex:2 1 260px}
    .hs-reset{font:inherit;font-size:12px;font-weight:700;border:0;background:transparent;color:#1e62c8;cursor:pointer;padding:10px 0}
    .hs-results{font-size:12px;color:#607795;font-weight:650;margin:0 0 12px}
    .hs-list{display:grid;gap:12px}
    .hs-item{background:#fff;border:1px solid #dce6f5;border-radius:16px;padding:20px 22px}
    .hs-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .hs-top strong{display:block;font-size:16px;letter-spacing:-.02em}
    .hs-desc{color:#4c6381;font-size:13px;margin:5px 0 0;overflow-wrap:anywhere}
    .hs-money{font-size:19px;font-weight:850;letter-spacing:-.03em;color:#15365f;white-space:nowrap}
    .hs-state{font-size:11px;font-weight:800;padding:5px 10px;border-radius:999px;background:#eaf3ff;color:#1b5bb3;white-space:nowrap}
    .hs-state.entregado{background:#e6f8ee;color:#177342}.hs-state.cancelado{background:#fdecec;color:#a02a2a}.hs-state.incidencia{background:#fff2d9;color:#8c5a08}
    .hs-date-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;border-top:1px solid #edf1f7;margin-top:15px;padding-top:14px}
    .hs-date-grid span{display:block;font-size:11px;color:#72849e;margin-bottom:4px}
    .hs-date-grid strong{font-size:12px;font-weight:750;color:#304a6e}
    .hs-recipient{background:#f4f8fe;border-radius:10px;padding:11px 13px;margin-top:13px;font-size:12px;color:#455f7e;overflow-wrap:anywhere}
    .hs-recipient strong{color:#183d6b}
    .hs-msg{padding:13px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
    .hs-empty{padding:36px 24px;color:#687b94;font-size:13px;text-align:center;background:#fff;border:1px dashed #dce6f5;border-radius:16px}
    .hs-empty strong{display:block;color:#203c63;font-size:15px;margin-bottom:8px}
    @media(max-width:680px){.hs-head{flex-wrap:wrap}.hs-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.hs-item{padding:17px}.hs-date-grid{grid-template-columns:1fr}.hs-tools{align-items:stretch}.hs-reset{text-align:left}}
  `],
  template: `
    <section class="hs-page">
      <header class="hs-head">
        <div>
          <span class="hs-eyebrow">REPARTIDOR / HISTORIAL</span>
          <h1>Historial de entregas</h1>
          <p>Revisá tus envíos, sus fechas y el resultado de cada entrega.</p>
        </div>
        <button type="button" class="hs-btn" (click)="cargar()" [disabled]="cargando" [attr.aria-busy]="cargando">
          {{ cargando ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </header>

      <p *ngIf="error" class="hs-msg" role="alert">{{ error }} <button type="button" class="hs-reset" (click)="cargar()">Reintentar</button></p>

      <div class="hs-stats" *ngIf="cargado" aria-label="Resumen de tu historial">
        <div class="hs-stat"><span>Total de envíos</span><strong>{{ envios.length }}</strong></div>
        <div class="hs-stat"><span>Entregados</span><strong>{{ contar('ENTREGADO') }}</strong></div>
        <div class="hs-stat"><span>Cancelados</span><strong>{{ contar('CANCELADO') }}</strong></div>
        <div class="hs-stat"><span>Incidencias</span><strong>{{ contar('INCIDENCIA') }}</strong></div>
      </div>

      <section class="hs-controls" aria-label="Filtros del historial">
        <div class="hs-filter-head">
          <strong>Filtrar envíos</strong>
          <div class="hs-pills" role="group" aria-label="Estado del envío">
            <button *ngFor="let opcion of filtros" type="button" class="hs-pill"
              [class.active]="filtro === opcion.valor" [attr.aria-pressed]="filtro === opcion.valor"
              (click)="filtro = opcion.valor">{{ opcion.texto }}</button>
          </div>
        </div>
        <div class="hs-tools">
          <div class="hs-field hs-field-search">
            <label for="hs-buscar">Buscar por número o paquete</label>
            <input id="hs-buscar" type="search" [(ngModel)]="busqueda" placeholder="Ej.: 12 o caja de libros" />
          </div>
          <div class="hs-field">
            <label for="hs-orden">Ordenar</label>
            <select id="hs-orden" [(ngModel)]="orden">
              <option value="recientes">Más recientes primero</option>
              <option value="antiguos">Más antiguos primero</option>
            </select>
          </div>
          <button type="button" class="hs-reset" *ngIf="hayFiltros" (click)="limpiarFiltros()">Limpiar filtros</button>
        </div>
      </section>

      <p class="hs-results" *ngIf="cargado && !error" aria-live="polite">
        {{ enviosVisibles.length }} {{ enviosVisibles.length === 1 ? 'envío' : 'envíos' }} {{ filtro === 'TODOS' ? 'en el historial' : 'con este filtro' }}
      </p>
      <div class="hs-empty" *ngIf="!cargado && cargando" role="status">Cargando el historial…</div>
      <div class="hs-empty" *ngIf="cargado && !enviosVisibles.length && !error">
        <strong>{{ envios.length ? 'No encontramos coincidencias' : 'Todavía no tenés envíos registrados' }}</strong>
        {{ envios.length ? 'Probá otro estado o borrá la búsqueda.' : 'Tus entregas aparecerán acá cuando tengas actividad.' }}
        <div *ngIf="envios.length"><button type="button" class="hs-reset" (click)="limpiarFiltros()">Ver todos los envíos</button></div>
      </div>
      <div class="hs-list" *ngIf="enviosVisibles.length">
        <article class="hs-item" *ngFor="let e of enviosVisibles; trackBy: identificar">
          <div class="hs-top">
            <div>
              <strong>Envío #{{ e.idEnvio }}</strong>
              <p class="hs-desc">{{ e.descripcionPaquete || 'Paquete sin descripción' }}</p>
            </div>
            <span class="hs-state" [class.entregado]="e.estado === 'ENTREGADO'"
              [class.cancelado]="e.estado === 'CANCELADO'" [class.incidencia]="e.estado === 'INCIDENCIA'">
              {{ e.estado.replaceAll('_', ' ') }}
            </span>
          </div>
          <p class="hs-money">{{ e.costoEnvio | montoArs }}</p>
          <div class="hs-date-grid">
            <div><span>Solicitado</span><strong>{{ e.fechaSolicitud | date:'dd/MM/yyyy HH:mm' }}</strong></div>
            <div *ngIf="e.fechaEntrega"><span>Entregado</span><strong>{{ e.fechaEntrega | date:'dd/MM/yyyy HH:mm' }}</strong></div>
          </div>
          <div class="hs-recipient" *ngIf="e.receptorNombre || e.observacionesEntrega">
            <div *ngIf="e.receptorNombre"><strong>Recibió:</strong> {{ e.receptorNombre }}</div>
            <div *ngIf="e.observacionesEntrega"><strong>Observaciones:</strong> {{ e.observacionesEntrega }}</div>
          </div>
        </article>
      </div>
    </section>
  `
})
export class HistorialRepartidorComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private peticion?: Subscription;

  envios: EnvioHistorial[] = [];
  cargando = false;
  cargado = false;
  error = '';
  filtro: FiltroHistorial = 'TODOS';
  orden: OrdenHistorial = 'recientes';
  busqueda = '';

  readonly filtros: { valor: FiltroHistorial; texto: string }[] = [
    { valor: 'TODOS', texto: 'Todos' },
    { valor: 'ENTREGADO', texto: 'Entregados' },
    { valor: 'CANCELADO', texto: 'Cancelados' },
    { valor: 'INCIDENCIA', texto: 'Incidencias' },
    { valor: 'ACTIVOS', texto: 'En curso' }
  ];

  constructor() { this.destroyRef.onDestroy(() => this.peticion?.unsubscribe()); }
  ngOnInit(): void { this.cargar(); }

  get hayFiltros(): boolean {
    return this.filtro !== 'TODOS' || this.busqueda.trim() !== '' || this.orden !== 'recientes';
  }

  contar(estado: string): number {
    return this.envios.filter(e => e.estado === estado).length;
  }

  get enviosVisibles(): EnvioHistorial[] {
    const q = this.busqueda.trim().toLocaleLowerCase('es');
    return this.envios.filter(e => {
      const coincideEstado = this.filtro === 'TODOS'
        || (this.filtro === 'ACTIVOS' ? !['ENTREGADO', 'CANCELADO'].includes(e.estado) : e.estado === this.filtro);
      const coincideTexto = !q || `${e.idEnvio} ${e.descripcionPaquete ?? ''} ${e.receptorNombre ?? ''}`.toLocaleLowerCase('es').includes(q);
      return coincideEstado && coincideTexto;
    }).sort((a, b) => this.orden === 'recientes' ? b.idEnvio - a.idEnvio : a.idEnvio - b.idEnvio);
  }

  limpiarFiltros(): void {
    this.filtro = 'TODOS';
    this.orden = 'recientes';
    this.busqueda = '';
  }

  identificar(_: number, e: EnvioHistorial): number { return e.idEnvio; }

  cargar(): void {
    // Cancelar la solicitud anterior evita respuestas fuera de orden al pulsar Actualizar varias veces.
    this.peticion?.unsubscribe();
    this.cargando = true;
    this.error = '';
    this.cd.markForCheck();

    // Una consulta trae todos los estados. Filtrar localmente mantiene contador y tarjetas sincronizados.
    this.peticion = this.api.sesion().pipe(
      switchMap(s => this.api.historial(s.usuarioId)),
      timeout(15000)
    ).subscribe({
      next: lista => {
        this.envios = Array.isArray(lista) ? lista : [];
        this.cargado = true;
        this.cargando = false;
        this.cd.markForCheck();
      },
      error: e => {
        const codigo = e instanceof HttpErrorResponse ? e.status : 0;
        this.error = e instanceof Error && e.name === 'TimeoutError'
          ? 'La actualización tardó demasiado. Revisá la conexión e intentá nuevamente.'
          : codigo === 0 ? 'No se pudo conectar al backend. Comprobá que Spring Boot esté iniciado.'
          : codigo === 401 || codigo === 403 ? 'Tu sesión no tiene permiso para consultar este historial.'
          : 'No se pudo actualizar el historial. Probá de nuevo.';
        this.cargando = false;
        this.cd.markForCheck();
      }
    });
  }
}
