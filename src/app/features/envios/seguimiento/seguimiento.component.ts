import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Envio, SeguimientoEnvio } from '../../../core/models/envio.model';
import { EnvioService } from '../../../core/services/envio.service';

@Component({
  selector: 'app-seguimiento-envio',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <section class="da-track-page">
      <span class="da-kicker">ENVÍOS · SEGUIMIENTO</span>
      <h1>Seguimiento del envío</h1>
      <p class="da-track-lead">Cada avance queda registrado con fecha y hora.</p>
      <div class="da-track-picker">
        <label for="envioSeleccionado">Seleccioná tu envío</label>
        <div class="da-track-picker-row">
          <select id="envioSeleccionado" [value]="idSeleccionado() ?? ''" (change)="seleccionar($event)" [disabled]="cargandoLista()">
            <option value="">Elegí un envío</option>
            @for (envio of envios(); track envio.idEnvio) { <option [value]="envio.idEnvio">Envío #{{ envio.idEnvio }} — {{ legible(envio.estado) }}</option> }
          </select>
          <button type="button" (click)="actualizar()" [disabled]="cargandoLista() || cargandoSeguimiento()">Actualizar</button>
        </div>
      </div>
      @if (cargandoLista()) { <div class="da-track-card" role="status">Buscando tus envíos…</div> }
      @else if (errorLista()) { <div class="da-track-card da-track-error" role="alert">{{ errorLista() }} <button (click)="cargarLista()">Reintentar</button></div> }
      @else if (!envios().length) { <div class="da-track-card">Todavía no tenés envíos. <a routerLink="/envios/cotizar">Hacer una cotización</a></div> }
      @else if (cargandoSeguimiento()) { <div class="da-track-card" role="status">Cargando las etapas del envío…</div> }
      @else if (errorSeguimiento()) { <div class="da-track-card da-track-error" role="alert">{{ errorSeguimiento() }} <button (click)="cargarSeguimiento()">Reintentar</button></div> }
      @else if (seguimiento(); as s) {
        <article class="da-track-card">
          <div class="da-track-overview"><div><span class="da-kicker">ENVÍO #{{ s.idEnvio }}</span><h2>{{ legible(s.estadoActual) }}</h2><p>{{ s.repartidorId ? 'Repartidor asignado' : 'En espera de repartidor' }}</p></div><span class="da-track-badge" [class.da-track-complete]="s.estadoActual === 'ENTREGADO'">{{ s.estadoActual === 'ENTREGADO' ? 'Entrega completada' : 'En seguimiento' }}</span></div>
          <h3>Recorrido del paquete</h3>
          @if (s.historialIncompleto) { <p class="da-track-warning">El sistema informa que el historial puede estar incompleto.</p> }
          @if (s.etapas.length) {
            <ol class="da-track-timeline">
              @for (etapa of s.etapas; track etapa.idRegistro) {
                <li [class.da-track-last]="$last"><span class="da-track-dot"></span><div><strong>{{ legible(etapa.etapaAlcanzada) }}</strong><p>{{ etapa.fechaHora | date:'dd/MM/yyyy HH:mm' }}</p>@if (!etapa.fueValido) { <small>Registro no validado</small> }</div></li>
              }
            </ol>
          } @else { <p class="da-track-empty">Todavía no hay etapas registradas. El estado actual se muestra arriba.</p> }
        </article>
      } @else if (envios().length) { <div class="da-track-card">Elegí un envío para consultar su seguimiento.</div> }
      <a class="da-track-back" routerLink="/envios/mis-envios">← Volver a mis envíos</a>
    </section>
  `,
  styles: [`
    .da-track-page{max-width:1000px;margin:auto}.da-track-page h1{font-size:clamp(28px,3vw,38px);margin:8px 0;color:#123052}.da-track-lead{color:#637791;line-height:1.6;margin-bottom:26px}.da-track-picker,.da-track-card{background:#fff;border:1px solid #e0e8f3;border-radius:18px;padding:24px;margin-bottom:17px;box-shadow:0 8px 24px #102a4c0b}.da-track-picker label{display:block;font-weight:700;color:#13325b;margin-bottom:11px}.da-track-picker-row{display:flex;gap:12px}.da-track-picker select{flex:1;min-width:0;border:1px solid #cbd7e8;padding:12px;border-radius:10px;color:#153358;background:#fff}.da-track-picker button,.da-track-error button{border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;padding:12px 18px;cursor:pointer}.da-track-picker button:disabled{opacity:.6}.da-track-error{color:#a34124;background:#fff7ed;border-color:#fdba74}.da-track-overview{display:flex;gap:16px;justify-content:space-between;align-items:start;padding-bottom:22px;border-bottom:1px solid #e6edf6}.da-track-overview h2{font-size:24px;color:#153e73;margin:10px 0}.da-track-overview p{color:#64748b}.da-track-badge{font-size:12px;color:#1456a3;border-radius:999px;background:#eaf3ff;padding:9px 12px}.da-track-card h3{font-size:18px;color:#123052;margin:23px 0}.da-track-timeline{list-style:none;padding:0 0 0 11px;margin:0 0 0 6px;border-left:2px solid #cbdcf5}.da-track-timeline li{position:relative;padding:0 0 23px 24px}.da-track-timeline li:last-child{padding-bottom:0}.da-track-dot{position:absolute;width:13px;height:13px;background:#2563eb;border:3px solid white;box-shadow:0 0 0 2px #b4d0f9;border-radius:100%;left:-8px;top:2px}.da-track-timeline strong{color:#17365e}.da-track-timeline p,.da-track-empty{color:#64748b;margin:6px 0}.da-track-timeline small,.da-track-warning{color:#9a3412}.da-track-back{display:inline-block;color:#1d4ed8;font-size:13px;font-weight:700;margin-top:5px}.da-track-card:has(.da-track-timeline){border-color:#cfdfef}.da-track-timeline{border-left:3px solid #99c2f3;margin-left:12px;padding-left:9px}.da-track-timeline li{padding:0 0 29px 31px}.da-track-dot{width:15px;height:15px;left:-10px;background:#2563eb;box-shadow:0 0 0 2px #e0edfd}.da-track-timeline li.da-track-last .da-track-dot{background:#0aab8a;box-shadow:0 0 0 3px #daf8f1}.da-track-complete{color:#0e694c;background:#dbf8e9}.da-track-overview h2{font-size:27px}.da-track-picker-row button{background:#eef5ff;color:#1e58a7;border:1px solid #cddff5}@media(max-width:650px){.da-track-picker-row{flex-direction:column}.da-track-overview{flex-direction:column}}
  `]
})
export class SeguimientoEnvioComponent implements OnInit {
  private readonly servicio = inject(EnvioService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly envios = signal<Envio[]>([]);
  readonly seguimiento = signal<SeguimientoEnvio | null>(null);
  readonly idSeleccionado = signal<number | null>(null);
  readonly cargandoLista = signal(false);
  readonly cargandoSeguimiento = signal(false);
  readonly errorLista = signal('');
  readonly errorSeguimiento = signal('');
  ngOnInit(): void { this.cargarLista(); }
  cargarLista(): void {
    if (this.cargandoLista()) return;
    this.cargandoLista.set(true); this.errorLista.set('');
    this.servicio.obtenerMisEnvios().subscribe({
      next: datos => {
        this.envios.set([...datos].sort((a,b) => b.idEnvio - a.idEnvio));
        this.cargandoLista.set(false);
        const pedido = Number(this.ruta.snapshot.queryParamMap.get('id'));
        const anterior = this.idSeleccionado();
        const elegido = datos.find(e => e.idEnvio === pedido)?.idEnvio ?? datos.find(e => e.idEnvio === anterior)?.idEnvio ?? datos[0]?.idEnvio ?? null;
        this.idSeleccionado.set(elegido);
        if (elegido !== null) this.cargarSeguimiento(); else this.seguimiento.set(null);
      },
      error: (e: HttpErrorResponse) => { this.cargandoLista.set(false); this.errorLista.set(e.status === 401 || e.status === 403 ? 'No se pudo consultar tu sesión. Volvé a iniciar sesión.' : 'Error al consultar los envíos. Intentá nuevamente.'); }
    });
  }
  seleccionar(evento: Event): void {
    const valor = Number((evento.target as HTMLSelectElement).value);
    this.idSeleccionado.set(valor || null);
    this.seguimiento.set(null); this.errorSeguimiento.set('');
    void this.router.navigate([], {relativeTo:this.ruta,queryParams:{id:valor || null},queryParamsHandling:'merge'});
    if (valor) this.cargarSeguimiento();
  }
  actualizar(): void { this.cargarLista(); }
  cargarSeguimiento(): void {
    const id = this.idSeleccionado();
    if (id === null || this.cargandoSeguimiento()) return;
    this.cargandoSeguimiento.set(true); this.errorSeguimiento.set(''); this.seguimiento.set(null);
    this.servicio.obtenerSeguimiento(id).subscribe({
      next: datos => { if (this.idSeleccionado() === id) this.seguimiento.set(datos); this.cargandoSeguimiento.set(false); },
      error: (e: HttpErrorResponse) => { this.cargandoSeguimiento.set(false); this.errorSeguimiento.set(e.status === 403 || e.status === 404 ? 'No tenés acceso a este envío o no se encontró su seguimiento.' : 'No se pudieron cargar las etapas del envío. Intentá nuevamente.'); }
    });
  }
  legible(valor: string): string { return valor.replaceAll('_',' '); }
}
