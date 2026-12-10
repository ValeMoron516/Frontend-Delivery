import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Envio, SeguimientoEnvio } from '../../core/models/envio.model';

/** Panel administrativo de solo lectura. No asigna repartidores ni altera estados. */
@Component({
  selector: 'app-admin-envios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="ae-page">
      <header class="ae-head">
        <div>
          <span class="ae-kicker">ADMINISTRACIÓN / ENVÍOS</span>
          <h1>Gestión de envíos</h1>
          <p>Consultá los envíos del sistema y su seguimiento.</p>
        </div>
        <button type="button" class="ae-button ae-outline" (click)="cargar()" [disabled]="cargando()">
          {{ cargando() ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </header>

      @if (error()) {
        <div class="ae-error" role="alert">{{ error() }}
          <button type="button" class="ae-link" (click)="cargar()">Reintentar</button>
        </div>
      }

      @if (cargando() && !cargado()) { <div class="ae-empty" role="status">Cargando envíos…</div> }

      @if (cargado()) {
        <div class="ae-stats" aria-label="Resumen de envíos">
          <div class="ae-stat"><span>Total</span><strong>{{ resumen().total }}</strong></div>
          <div class="ae-stat"><span>Buscando repartidor</span><strong>{{ resumen().buscando }}</strong></div>
          <div class="ae-stat"><span>En curso</span><strong>{{ resumen().curso }}</strong></div>
          <div class="ae-stat"><span>Entregados</span><strong>{{ resumen().entregados }}</strong></div>
          <div class="ae-stat"><span>Cancelados</span><strong>{{ resumen().cancelados }}</strong></div>
        </div>

        <section class="ae-filters" aria-label="Filtros de envíos">
          <div class="ae-filters-top">
            <strong>Buscar y filtrar</strong>
            <span class="ae-total">{{ filtrados().length }} de {{ envios().length }} envíos</span>
          </div>
          <div class="ae-filter-controls">
            <label>Buscar por número, paquete o usuario
              <input type="search" [ngModel]="busqueda()" (ngModelChange)="cambiarBusqueda($event)" placeholder="Ej.: 12, libros, cliente 9" autocomplete="off" />
            </label>
            <label>Ordenar
              <select [ngModel]="orden()" (ngModelChange)="cambiarOrden($event)">
                <option value="recientes">Más recientes primero</option>
                <option value="antiguos">Más antiguos primero</option>
              </select>
            </label>
          </div>
          <div class="ae-tabs" aria-label="Filtrar por estado">
            @for (opcion of opciones; track opcion.valor) {
              <button type="button" [class.ae-active]="filtro() === opcion.valor"
                [attr.aria-pressed]="filtro() === opcion.valor" (click)="cambiarFiltro(opcion.valor)">
                {{ opcion.texto }}
              </button>
            }
          </div>
        </section>

        @if (!envios().length && !error()) {
          <div class="ae-empty">Todavía no hay envíos registrados.</div>
        } @else if (!filtrados().length) {
          <div class="ae-empty">No hay envíos que coincidan con la búsqueda o el filtro.
            <button type="button" class="ae-link" (click)="limpiar()">Limpiar filtros</button>
          </div>
        } @else {
          <div class="ae-list" aria-live="polite">
            @for (envio of visibles(); track envio.idEnvio) {
              <article class="ae-card">
                <div class="ae-card-head">
                  <div><strong>Envío #{{ envio.idEnvio }}</strong><p>{{ envio.descripcionPaquete || 'Paquete sin descripción' }}</p></div>
                  <span class="ae-badge" [class.ae-done]="envio.estado === 'ENTREGADO'"
                    [class.ae-cancel]="envio.estado === 'CANCELADO'" [class.ae-progress]="enCurso(envio.estado)">
                    {{ nombreEstado(envio.estado) }}
                  </span>
                </div>
                <div class="ae-card-data">
                  <div><small>Importe</small><strong>{{ importe(envio.costoEnvio) }}</strong></div>
                  <div><small>Cliente</small><strong>#{{ envio.clienteId }}</strong></div>
                  <div><small>Repartidor</small><strong>{{ envio.repartidorId != null ? '#' + envio.repartidorId : 'Sin asignar' }}</strong></div>
                  <div><small>Solicitud</small><strong>{{ envio.fechaSolicitud ? (envio.fechaSolicitud | date:'dd/MM/yyyy HH:mm') : 'Sin fecha' }}</strong></div>
                </div>
                <div class="ae-card-actions">
                  <button type="button" class="ae-button ae-outline" [attr.aria-expanded]="seleccionado() === envio.idEnvio"
                    (click)="alternarDetalle(envio.idEnvio)">
                    {{ seleccionado() === envio.idEnvio ? 'Ocultar seguimiento' : 'Ver seguimiento' }}
                  </button>
                </div>
                @if (seleccionado() === envio.idEnvio) {
                  <div class="ae-detail">
                    @if (cargandoDetalle()) { <p role="status">Cargando seguimiento…</p> }
                    @else if (errorDetalle()) {
                      <p class="ae-detail-error" role="alert">{{ errorDetalle() }}</p>
                      <button type="button" class="ae-link" (click)="cargarDetalle(envio.idEnvio)">Reintentar</button>
                    } @else if (detalle(); as seguimiento) {
                      <div class="ae-detail-head"><strong>Historial de etapas</strong><small>Estado actual: {{ nombreEstado(seguimiento.estadoActual) }}</small></div>
                      @if (seguimiento.historialIncompleto) { <p class="ae-detail-error">El historial puede estar incompleto.</p> }
                      @if (seguimiento.etapas.length) {
                        <ol class="ae-timeline">
                          @for (etapa of seguimiento.etapas; track etapa.idRegistro) {
                            <li><strong>{{ nombreEstado(etapa.etapaAlcanzada) }}</strong>
                              <small>{{ etapa.fechaHora | date:'dd/MM/yyyy HH:mm' }}</small>
                              @if (!etapa.fueValido) { <small>Registro no validado</small> }
                            </li>
                          }
                        </ol>
                      } @else { <p>No hay etapas registradas para este envío.</p> }
                    }
                  </div>
                }
              </article>
            }
          </div>
          @if (filtrados().length > limite()) {
            <div class="ae-more"><button type="button" class="ae-button ae-outline" (click)="mostrarMas()">Mostrar más ({{ filtrados().length - visibles().length }} restantes)</button></div>
          }
        }
      }
    </section>
  `,
  styles: [`
    .ae-page{max-width:1100px;margin:12px auto 40px;color:#102a52}.ae-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 24px}.ae-head h1{font-size:clamp(28px,3vw,36px);letter-spacing:-.035em;margin:7px 0}.ae-head p{color:#627991;font-size:13px;margin:0}.ae-kicker{font-size:11px;letter-spacing:.12em;font-weight:850;color:#1763d0}.ae-button{font:inherit;font-size:13px;font-weight:750;border-radius:11px;padding:11px 16px;cursor:pointer}.ae-outline{border:1px solid #c4d8f4;background:#f1f6ff;color:#1556b5}.ae-outline:hover:not(:disabled){background:#e8f0ff}.ae-button:disabled{opacity:.6;cursor:wait}.ae-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:11px;margin:0 0 18px}.ae-stat{background:white;border:1px solid #dce7f7;padding:17px;border-radius:15px;display:grid;gap:7px}.ae-stat span{color:#587392;font-size:12px}.ae-stat strong{font-size:25px;line-height:1.1}.ae-filters{background:white;border:1px solid #dce7f7;border-radius:17px;padding:17px;margin:0 0 18px}.ae-filters-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}.ae-filters-top strong{font-size:15px}.ae-total{font-size:12px;color:#516f92}.ae-filter-controls{display:grid;grid-template-columns:minmax(0,2fr) minmax(200px,1fr);gap:12px;margin-bottom:14px}.ae-filter-controls label{display:grid;gap:6px;font-size:12px;font-weight:700;color:#23476f}.ae-filter-controls input,.ae-filter-controls select{box-sizing:border-box;width:100%;height:42px;padding:9px 12px;border-radius:10px;border:1px solid #c5d8ef;background:#fff;color:#153358;font:inherit;font-size:13px}.ae-tabs{display:flex;flex-wrap:wrap;gap:8px}.ae-tabs button{border:1px solid #d5e4f8;background:#f8fbff;color:#174875;border-radius:30px;padding:8px 12px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.ae-tabs button.ae-active{border-color:#2563eb;background:#2563eb;color:#fff}.ae-error{display:flex;align-items:center;flex-wrap:wrap;gap:14px;background:#fff1ed;color:#94361b;border:1px solid #ffcbb6;border-radius:11px;padding:13px 16px;margin-bottom:16px;font-size:13px}.ae-link{background:none;border:0;padding:0;color:#1258ba;text-decoration:underline;font:inherit;font-size:12px;font-weight:750;cursor:pointer}.ae-list{display:grid;gap:12px}.ae-card{padding:18px 20px;border:1px solid #dce7f7;border-radius:16px;background:#fff}.ae-card-head{display:flex;align-items:start;justify-content:space-between;gap:16px}.ae-card-head strong{font-size:15px}.ae-card-head p{font-size:13px;color:#59718c;margin:6px 0}.ae-badge{white-space:nowrap;background:#fff4dc;color:#936315;padding:6px 10px;border-radius:30px;font-size:11px;font-weight:800}.ae-badge.ae-done{background:#e3f7ed;color:#14723f}.ae-badge.ae-cancel{background:#fff0ec;color:#aa3a25}.ae-badge.ae-progress{background:#e5f0ff;color:#1758aa}.ae-card-data{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px;border-top:1px solid #e9eff8;margin:13px 0 0;padding-top:14px}.ae-card-data div{display:grid;gap:5px}.ae-card-data small{font-size:11px;color:#687e96}.ae-card-data strong{font-size:13px;overflow-wrap:anywhere}.ae-card-actions{display:flex;justify-content:flex-end;margin-top:13px}.ae-detail{margin-top:16px;border-top:1px solid #e5edf7;padding:16px 2px 0;color:#15375f;font-size:13px}.ae-detail-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.ae-detail-head small{color:#667d94}.ae-detail-error{color:#a13f20}.ae-timeline{border-left:2px solid #c0d6f7;list-style:none;margin:17px 0 0 8px;padding:0 0 0 20px}.ae-timeline li{position:relative;display:grid;gap:4px;margin-bottom:17px}.ae-timeline li::before{content:'';position:absolute;left:-27px;top:3px;width:10px;height:10px;border:3px solid white;background:#2563eb;box-shadow:0 0 0 2px #b9d1f5;border-radius:50%}.ae-timeline li small{color:#677f98}.ae-empty{border:1px dashed #ccdff5;border-radius:15px;background:#fff;padding:26px;color:#607790;font-size:13px}.ae-more{text-align:center;margin:20px 0}@media(max-width:850px){.ae-stats{grid-template-columns:repeat(3,minmax(0,1fr))}.ae-card-data{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:570px){.ae-head{align-items:start;flex-direction:column}.ae-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ae-filter-controls{grid-template-columns:1fr}.ae-card{padding:15px}.ae-card-head{flex-wrap:wrap}}
  `]
})
export class AdminEnviosComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api/v1/envios`;
  readonly envios = signal<Envio[]>([]);
  readonly cargado = signal(false);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly filtro = signal('TODOS');
  readonly orden = signal('recientes');
  readonly limite = signal(25);
  readonly seleccionado = signal<number | null>(null);
  readonly detalle = signal<SeguimientoEnvio | null>(null);
  readonly cargandoDetalle = signal(false);
  readonly errorDetalle = signal('');

  readonly opciones = [
    { valor:'TODOS', texto:'Todos' }, { valor:'BUSCANDO', texto:'Buscando' },
    { valor:'CURSO', texto:'En curso' }, { valor:'ENTREGADO', texto:'Entregados' },
    { valor:'CANCELADO', texto:'Cancelados' }, { valor:'INCIDENCIA', texto:'Incidencias' }
  ];

  readonly resumen = computed(() => {
    const lista = this.envios();
    return {
      total: lista.length,
      buscando: lista.filter(e => e.estado === 'BUSCANDO_REPARTIDOR').length,
      curso: lista.filter(e => this.enCurso(e.estado)).length,
      entregados: lista.filter(e => e.estado === 'ENTREGADO').length,
      cancelados: lista.filter(e => e.estado === 'CANCELADO').length
    };
  });
  readonly filtrados = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase('es-AR');
    const filtro = this.filtro();
    return [...this.envios()].filter(e => {
      const estado = String(e.estado);
      if (filtro === 'BUSCANDO' && estado !== 'BUSCANDO_REPARTIDOR') return false;
      if (filtro === 'CURSO' && !this.enCurso(estado)) return false;
      if (filtro !== 'TODOS' && filtro !== 'BUSCANDO' && filtro !== 'CURSO' && estado !== filtro) return false;
      if (!termino) return true;
      return String(e.idEnvio).includes(termino) || (e.descripcionPaquete ?? '').toLocaleLowerCase('es-AR').includes(termino)
        || `cliente ${e.clienteId}`.includes(termino) || `repartidor ${e.repartidorId ?? ''}`.includes(termino);
    }).sort((a,b) => this.orden() === 'recientes' ? b.idEnvio - a.idEnvio : a.idEnvio - b.idEnvio);
  });
  readonly visibles = computed(() => this.filtrados().slice(0, this.limite()));

  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    if (this.cargando()) return;
    this.cargando.set(true); this.error.set('');
    this.http.get<Envio[]>(this.api).pipe(timeout(15000)).subscribe({
      next: lista => {
        this.envios.set(Array.isArray(lista) ? lista : []);
        this.cargado.set(true); this.cargando.set(false);
      },
      error: (e: unknown) => {
        const status = e instanceof HttpErrorResponse ? e.status : 0;
        this.error.set(status === 401 || status === 403
          ? 'Se requiere una sesión de administrador para consultar los envíos.'
          : status === 0 ? 'El servidor no respondió. Comprobá que Spring Boot esté ejecutándose en el puerto 8080.'
          : 'No se pudieron cargar los envíos. Revisá la conexión e intentá de nuevo.');
        this.cargando.set(false);
      }
    });
  }
  cambiarBusqueda(valor: string): void { this.busqueda.set(valor); this.limite.set(25); }
  cambiarFiltro(valor: string): void { this.filtro.set(valor); this.limite.set(25); }
  cambiarOrden(valor: string): void { this.orden.set(valor); this.limite.set(25); }
  limpiar(): void { this.busqueda.set(''); this.filtro.set('TODOS'); this.limite.set(25); }
  mostrarMas(): void { this.limite.update(n => n + 25); }
  enCurso(estado: string): boolean { return ['REPARTIDOR_ASIGNADO','EN_ORIGEN','EN_CAMINO'].includes(estado); }
  nombreEstado(estado: string): string { return estado.replaceAll('_', ' '); }
  importe(monto: number): string { return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(Number(monto) || 0); }
  alternarDetalle(id: number): void {
    if (this.seleccionado() === id) { this.seleccionado.set(null); this.detalle.set(null); return; }
    this.seleccionado.set(id); this.cargarDetalle(id);
  }
  cargarDetalle(id: number): void {
    this.detalle.set(null); this.errorDetalle.set(''); this.cargandoDetalle.set(true);
    this.http.get<SeguimientoEnvio>(`${this.api}/${id}/seguimiento`).pipe(timeout(15000)).subscribe({
      next: resultado => {
        if (this.seleccionado() !== id) return;
        this.detalle.set(resultado); this.cargandoDetalle.set(false);
      },
      error: (e: unknown) => {
        if (this.seleccionado() !== id) return;
        const status = e instanceof HttpErrorResponse ? e.status : 0;
        this.errorDetalle.set(status === 403 || status === 404
          ? 'No se encontró el seguimiento de este envío.'
          : 'No se pudo cargar el seguimiento. Intentá nuevamente.');
        this.cargandoDetalle.set(false);
      }
    });
  }
}
