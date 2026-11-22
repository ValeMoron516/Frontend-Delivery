import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ETAPAS, Etapa, HistorialItem } from '../../core/models/registro-etapa.model';
import { RegistroEtapaService } from '../../core/services/registro-etapa.service';
import { mensajeDeError } from '../../core/utils/error-message';

const ROTULOS: Record<Etapa, string> = {
  ASIGNADO: 'Asignado',
  RETIRADO: 'Retirado',
  ENTREGADO: 'Entregado'
};

/**
 * Pantalla del envío activo del repartidor.
 * Ruta sugerida: envios/:envioId/etapas
 */
@Component({
  selector: 'app-etapas-envio',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="pagina">
      <h1>Envío #{{ envioId() ?? '—' }}</h1>

      @if (aviso()) {
        <p class="aviso" role="status">{{ aviso() }}</p>
      }
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }

      @if (envioId() !== null) {
        <h2>Registrar etapa</h2>
        <div class="botones">
          @for (e of etapas; track e) {
            <button
              type="button"
              class="etapa"
              [class.hecha]="registradas().has(e)"
              [class.siguiente]="siguiente() === e"
              [disabled]="siguiente() !== e || enviando() !== null"
              (click)="registrar(e)"
            >
              <span class="marca" aria-hidden="true">{{ registradas().has(e) ? '✓' : '' }}</span>
              <span>{{ enviando() === e ? 'Enviando…' : rotulo(e) }}</span>
            </button>
          }
        </div>
        @if (siguiente() === null && !cargando()) {
          <p class="nota">El envío ya pasó por todas las etapas.</p>
        }

        <h2>Historial</h2>
        @if (cargando()) {
          <p class="nota">Cargando historial…</p>
        } @else if (historial().length === 0) {
          <p class="nota">Todavía no se registró ninguna etapa de este envío.</p>
        } @else {
          <ol class="linea">
            @for (h of historial(); track h.idRegistro) {
              <li [class.rechazado]="h.fueValido === false">
                <strong>{{ rotuloDe(h.etapaAlcanzada) }}</strong>
                <span class="hora">{{ h.fechaHora | date: 'dd/MM/yyyy HH:mm' }}</span>
                @if (h.fueValido === false) {
                  <span class="etiqueta">Intento rechazado</span>
                }
              </li>
            }
          </ol>
        }
      }
    </section>
  `,
  styles: `
    :host {
      --tinta: #1d2420;
      --tinta-suave: #5b665f;
      --linea: #d9dedb;
      --verde: #1f7a4d;
      --verde-oscuro: #17613d;
      --rojo: #b3261e;
      display: block;
      color: var(--tinta);
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    }
    .pagina { max-width: 560px; margin: 0 auto; padding: 24px 16px 48px; }
    h1 { margin: 0 0 16px; font-size: 1.75rem; }
    h2 { margin: 28px 0 12px; font-size: 1.1rem; }
    .aviso, .error { padding: 10px 12px; border-radius: 6px; margin: 0 0 16px; }
    .aviso { background: #e5f2ea; color: #134a2e; }
    .error { background: #fbe9e7; color: #7a1a14; }
    .nota { color: var(--tinta-suave); }
    .botones { display: flex; gap: 12px; flex-wrap: wrap; }
    .etapa {
      min-width: 96px; min-height: 96px; padding: 8px; border-radius: 12px;
      font: inherit; font-weight: 600; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
      border: 2px solid var(--linea); background: #f0f2f1; color: var(--tinta-suave);
    }
    .etapa.siguiente { background: var(--verde); border-color: var(--verde); color: #fff; }
    .etapa.siguiente:hover:not(:disabled) { background: var(--verde-oscuro); }
    .etapa.hecha { background: #e5f2ea; border-color: #b9dcc8; color: #134a2e; }
    .etapa:disabled:not(.hecha):not(.siguiente) { opacity: 0.6; }
    .etapa:disabled { cursor: default; }
    .etapa.siguiente:disabled { cursor: progress; }
    .etapa:focus-visible { outline: 3px solid #7fb89b; outline-offset: 3px; }
    .marca { font-size: 1.4rem; line-height: 1; min-height: 1.4rem; }
    .linea { list-style: none; margin: 0; padding: 0 0 0 20px; border-left: 2px solid var(--linea); display: grid; gap: 16px; }
    .linea li { position: relative; display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; }
    .linea li::before { content: ''; position: absolute; left: -27px; top: 0.45em; width: 10px; height: 10px; border-radius: 50%; background: var(--verde); }
    .linea li.rechazado::before { background: var(--rojo); }
    .linea li.rechazado strong { color: var(--rojo); }
    .hora { color: var(--tinta-suave); font-size: 0.9rem; }
    .etiqueta { font-size: 0.8rem; color: var(--rojo); border: 1px solid var(--rojo); border-radius: 4px; padding: 0 6px; }
    @media (prefers-reduced-motion: no-preference) { .etapa { transition: background 0.15s; } }
  `
})
export class EtapasEnvioComponent implements OnInit {
  private readonly api = inject(RegistroEtapaService);
  private readonly ruta = inject(ActivatedRoute);

  readonly etapas = ETAPAS;
  readonly envioId = signal<number | null>(null);
  readonly historial = signal<HistorialItem[]>([]);
  readonly cargando = signal(false);
  readonly enviando = signal<Etapa | null>(null);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(null);

  /** El backend rechaza repetir una etapa, así que cualquier registro cuenta como hecho. */
  readonly registradas = computed(() => new Set(this.historial().map((h) => h.etapaAlcanzada)));
  readonly siguiente = computed<Etapa | null>(
    () => ETAPAS.find((e) => !this.registradas().has(e)) ?? null
  );

  ngOnInit(): void {
    const id = Number(this.ruta.snapshot.paramMap.get('envioId'));
    if (!Number.isInteger(id) || id < 1) {
      this.error.set('El número de envío de la dirección no es válido.');
      return;
    }
    this.envioId.set(id);
    this.recargar();
  }

  rotulo(e: Etapa): string {
    return ROTULOS[e];
  }

  rotuloDe(etapa: string): string {
    return ROTULOS[etapa as Etapa] ?? etapa;
  }

  registrar(etapa: Etapa): void {
    const envioId = this.envioId();
    if (envioId === null || this.enviando() !== null) return;

    this.enviando.set(etapa);
    this.error.set(null);
    this.aviso.set(null);

    this.api.registrar({ envioId, etapaAlcanzada: etapa, fueValido: true }).subscribe({
      next: () => {
        this.enviando.set(null);
        this.aviso.set(`Etapa «${ROTULOS[etapa]}» registrada.`);
        this.recargar();
      },
      error: (e) => {
        this.enviando.set(null);
        this.error.set(
          mensajeDeError(e, {
            409: `La etapa «${ROTULOS[etapa]}» ya estaba registrada para este envío.`,
            400: 'Faltan datos para registrar la etapa.'
          })
        );
        this.recargar();
      }
    });
  }

  private recargar(): void {
    const envioId = this.envioId();
    if (envioId === null) return;
    this.cargando.set(true);
    this.api.listarPorEnvio(envioId).subscribe({
      next: (h) => {
        this.historial.set(h);
        this.cargando.set(false);
      },
      error: (e) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(e));
      }
    });
  }
}
