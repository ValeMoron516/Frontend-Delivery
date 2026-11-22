import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageMeta } from '../../core/models/page-response.model';
import { TIPOS_VEHICULO, Vehiculo } from '../../core/models/vehiculo.model';
import { VehiculoService } from '../../core/services/vehiculo.service';
import { mensajeDeError } from '../../core/utils/error-message';

const POR_PAGINA = 10;

@Component({
  selector: 'app-vehiculos',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="pagina">
      <header class="cabecera">
        <div>
          <h1>Vehículos</h1>
          <p class="sub">Tipos de vehículo que los repartidores pueden registrar.</p>
        </div>
        <button type="button" class="btn btn-primario" (click)="abrirNuevo()">Nuevo vehículo</button>
      </header>

      @if (aviso()) {
        <p class="aviso" role="status">{{ aviso() }}</p>
      }
      @if (error()) {
        <p class="error" role="alert">
          {{ error() }}
          <button type="button" class="btn-link" (click)="cargar()">Reintentar</button>
        </p>
      }

      @if (formAbierto()) {
        <form class="formulario" (ngSubmit)="guardar()" #f="ngForm">
          <h2>{{ editando() ? 'Editar vehículo' : 'Nuevo vehículo' }}</h2>

          <label for="tipo">Tipo</label>
          <select id="tipo" name="tipo" required [ngModel]="tipo()" (ngModelChange)="tipo.set($event)">
            <option value="" disabled>Elegí un tipo</option>
            @for (t of tipos; track t) {
              <option [value]="t">{{ t }}</option>
            }
          </select>

          <label for="descripcion">Descripción</label>
          <input
            id="descripcion"
            name="descripcion"
            type="text"
            maxlength="255"
            required
            placeholder="Por ejemplo: Motocicleta. Requiere patente."
            [ngModel]="descripcion()"
            (ngModelChange)="descripcion.set($event)"
          />

          @if (errorForm()) {
            <p class="error" role="alert">{{ errorForm() }}</p>
          }

          <div class="acciones">
            <button type="button" class="btn" (click)="cerrarForm()" [disabled]="guardando()">Cancelar</button>
            <button type="submit" class="btn btn-primario" [disabled]="!formValido() || guardando()">
              {{ guardando() ? 'Guardando…' : 'Guardar cambios' }}
            </button>
          </div>
        </form>
      }

      @if (cargando()) {
        <p class="estado">Cargando vehículos…</p>
      } @else if (items().length === 0 && !error()) {
        <p class="estado">Todavía no hay vehículos. Creá el primero con «Nuevo vehículo».</p>
      } @else if (items().length > 0) {
        <div class="tabla-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Tipo</th>
                <th scope="col">Descripción</th>
                <th scope="col"><span class="visualmente-oculto">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              @for (v of items(); track v.idVehiculo) {
                <tr>
                  <td class="tipo">{{ v.tipo }}</td>
                  <td>{{ v.descripcion }}</td>
                  <td class="celda-acciones">
                    <button type="button" class="btn" (click)="abrirEditar(v)">Editar</button>
                    <button type="button" class="btn btn-peligro" (click)="pedirBorrado(v)">Eliminar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (meta(); as m) {
          @if (m.totalPages > 1) {
            <nav class="paginacion" aria-label="Paginación">
              <button type="button" class="btn" (click)="cargar(pagina() - 1)" [disabled]="pagina() <= 1">Anterior</button>
              <span>Página {{ pagina() }} de {{ m.totalPages }}</span>
              <button type="button" class="btn" (click)="cargar(pagina() + 1)" [disabled]="pagina() >= m.totalPages">Siguiente</button>
            </nav>
          }
        }
      }
    </section>

    @if (aBorrar(); as v) {
      <div class="fondo" (click)="cancelarBorrado()">
        <div class="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="titulo-borrar" (click)="$event.stopPropagation()">
          <h2 id="titulo-borrar">¿Eliminar el vehículo {{ v.tipo }}?</h2>
          <p>
            Los repartidores que lo tienen registrado lo van a perder, y los que lo usan hoy
            se quedan sin vehículo actual. Esta acción no se puede deshacer.
          </p>
          @if (errorBorrado()) {
            <p class="error" role="alert">{{ errorBorrado() }}</p>
          }
          <div class="acciones">
            <button type="button" class="btn" (click)="cancelarBorrado()" [disabled]="borrando()">Cancelar</button>
            <button type="button" class="btn btn-peligro-solido" (click)="confirmarBorrado()" [disabled]="borrando()">
              {{ borrando() ? 'Eliminando…' : 'Eliminar vehículo' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    :host {
      --tinta: #1d2420;
      --tinta-suave: #5b665f;
      --fondo: #f5f6f4;
      --superficie: #ffffff;
      --linea: #d9dedb;
      --verde: #1f7a4d;
      --verde-oscuro: #17613d;
      --rojo: #b3261e;
      display: block;
      color: var(--tinta);
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    }
    .pagina { max-width: 860px; margin: 0 auto; padding: 24px 16px 48px; }
    .cabecera { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
    h1 { margin: 0; font-size: 1.75rem; }
    h2 { margin: 0 0 12px; font-size: 1.15rem; }
    .sub { margin: 4px 0 0; color: var(--tinta-suave); }
    .btn {
      font: inherit; padding: 8px 14px; border-radius: 6px; cursor: pointer;
      border: 1px solid var(--linea); background: var(--superficie); color: var(--tinta);
    }
    .btn:hover:not(:disabled) { border-color: var(--tinta-suave); }
    .btn:focus-visible, select:focus-visible, input:focus-visible, .btn-link:focus-visible { outline: 3px solid #7fb89b; outline-offset: 2px; }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-primario { background: var(--verde); border-color: var(--verde); color: #fff; }
    .btn-primario:hover:not(:disabled) { background: var(--verde-oscuro); border-color: var(--verde-oscuro); }
    .btn-peligro { color: var(--rojo); }
    .btn-peligro-solido { background: var(--rojo); border-color: var(--rojo); color: #fff; }
    .btn-link { font: inherit; background: none; border: 0; color: var(--verde-oscuro); text-decoration: underline; cursor: pointer; padding: 0 0 0 8px; }
    .aviso, .error { padding: 10px 12px; border-radius: 6px; margin: 0 0 16px; }
    .aviso { background: #e5f2ea; color: #134a2e; }
    .error { background: #fbe9e7; color: #7a1a14; }
    .estado { color: var(--tinta-suave); padding: 24px 0; }
    .formulario { background: var(--superficie); border: 1px solid var(--linea); border-radius: 8px; padding: 16px; margin-bottom: 20px; display: grid; gap: 8px; }
    .formulario label { font-weight: 600; }
    select, input { font: inherit; padding: 8px 10px; border: 1px solid var(--linea); border-radius: 6px; width: 100%; box-sizing: border-box; background: #fff; }
    .acciones { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
    .tabla-wrap { overflow-x: auto; background: var(--superficie); border: 1px solid var(--linea); border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--linea); vertical-align: middle; }
    tbody tr:last-child td { border-bottom: 0; }
    th { font-size: 0.875rem; color: var(--tinta-suave); font-weight: 600; }
    .tipo { font-weight: 600; white-space: nowrap; }
    .celda-acciones { display: flex; gap: 8px; justify-content: flex-end; }
    .paginacion { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 16px; }
    .fondo { position: fixed; inset: 0; background: rgba(20, 28, 24, 0.5); display: grid; place-items: center; padding: 16px; z-index: 10; }
    .dialogo { background: var(--superficie); border-radius: 10px; padding: 20px; max-width: 440px; width: 100%; }
    .dialogo p { color: var(--tinta-suave); line-height: 1.5; }
    .visualmente-oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `
})
export class VehiculosComponent implements OnInit {
  private readonly api = inject(VehiculoService);

  readonly tipos = TIPOS_VEHICULO;

  readonly items = signal<Vehiculo[]>([]);
  readonly meta = signal<PageMeta | null>(null);
  readonly pagina = signal(1);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(null);

  readonly formAbierto = signal(false);
  readonly editando = signal<Vehiculo | null>(null);
  readonly tipo = signal('');
  readonly descripcion = signal('');
  readonly guardando = signal(false);
  readonly errorForm = signal<string | null>(null);
  readonly formValido = computed(() => this.tipo().trim() !== '' && this.descripcion().trim() !== '');

  readonly aBorrar = signal<Vehiculo | null>(null);
  readonly borrando = signal(false);
  readonly errorBorrado = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(pagina: number = this.pagina()): void {
    this.cargando.set(true);
    this.error.set(null);
    this.api.listar(pagina, POR_PAGINA).subscribe({
      next: (r) => {
        this.items.set(r.data);
        this.meta.set(r.meta);
        this.pagina.set(pagina);
        this.cargando.set(false);
      },
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editando.set(null);
    this.tipo.set('');
    this.descripcion.set('');
    this.errorForm.set(null);
    this.aviso.set(null);
    this.formAbierto.set(true);
  }

  abrirEditar(v: Vehiculo): void {
    this.editando.set(v);
    this.tipo.set(v.tipo);
    this.descripcion.set(v.descripcion);
    this.errorForm.set(null);
    this.aviso.set(null);
    this.formAbierto.set(true);
  }

  cerrarForm(): void {
    this.formAbierto.set(false);
    this.editando.set(null);
  }

  guardar(): void {
    if (!this.formValido() || this.guardando()) return;
    const cuerpo = { tipo: this.tipo().trim(), descripcion: this.descripcion().trim() };
    const actual = this.editando();

    this.guardando.set(true);
    this.errorForm.set(null);

    const peticion = actual
      ? this.api.actualizar(actual.idVehiculo, cuerpo)
      : this.api.crear(cuerpo);

    peticion.subscribe({
      next: (guardado) => {
        this.guardando.set(false);
        this.cerrarForm();
        this.aviso.set(actual ? `Vehículo ${guardado.tipo} actualizado.` : `Vehículo ${guardado.tipo} creado.`);
        this.cargar();
      },
      error: (e) => {
        this.guardando.set(false);
        this.errorForm.set(
          mensajeDeError(e, {
            409: `Ya existe un vehículo de tipo ${cuerpo.tipo}.`,
            404: 'Este vehículo ya no existe. Cerrá el formulario y actualizá la lista.'
          })
        );
      }
    });
  }

  pedirBorrado(v: Vehiculo): void {
    this.errorBorrado.set(null);
    this.aviso.set(null);
    this.aBorrar.set(v);
  }

  cancelarBorrado(): void {
    if (this.borrando()) return;
    this.aBorrar.set(null);
  }

  confirmarBorrado(): void {
    const v = this.aBorrar();
    if (!v || this.borrando()) return;

    this.borrando.set(true);
    this.errorBorrado.set(null);
    this.api.eliminar(v.idVehiculo).subscribe({
      next: () => {
        this.borrando.set(false);
        this.aBorrar.set(null);
        this.aviso.set(`Vehículo ${v.tipo} eliminado.`);
        // Si era el único de la última página, volvemos a la anterior.
        const destino = this.items().length === 1 && this.pagina() > 1 ? this.pagina() - 1 : this.pagina();
        this.cargar(destino);
      },
      error: (e) => {
        this.borrando.set(false);
        if (e?.status === 404) {
          this.aBorrar.set(null);
          this.aviso.set(`El vehículo ${v.tipo} ya no existía.`);
          this.cargar();
          return;
        }
        this.errorBorrado.set(mensajeDeError(e));
      }
    });
  }
}
