import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { textoDeError } from '../../core/utils/mensaje-error';
import { DatosVehiculo, VehiculoCatalogo, VehiculosService } from '../../core/services/vehiculos.service';

@Component({
  selector: 'app-vehiculos-admin', standalone: true, imports: [CommonModule, FormsModule],
  template: `
  <section class="va-page">
    <header class="va-head"><span class="va-eyebrow">DELIVERYAPP · ADMINISTRACIÓN</span>
      <h1>Vehículos de reparto</h1>
      <p>Gestioná los tipos de vehículos disponibles para los repartidores. Las tarifas se administran por separado.</p>
    </header>
    <div class="va-info">Los repartidores pueden elegir un tipo registrado desde su perfil. La disponibilidad se calcula automáticamente cuando ingresan a sus tareas con un vehículo asignado.</div>
    <p *ngIf="error" class="va-error" role="alert">{{error}}</p>
    <p *ngIf="mensaje" class="va-ok" role="status">{{mensaje}}</p>
    <div class="va-layout">
      <section class="va-card">
        <div class="va-title"><h2>Tipos registrados</h2><button type="button" class="va-secondary" [disabled]="cargando || ocupado" (click)="cargar()">{{cargando ? 'Actualizando…' : 'Actualizar'}}</button></div>
        <p *ngIf="cargando" class="va-note">Consultando vehículos…</p>
        <p *ngIf="!cargando && !vehiculos.length" class="va-note">Todavía no hay tipos de vehículo registrados. Agregá el primero con el formulario.</p>
        <div class="va-item" *ngFor="let v of vehiculos">
          <div><strong>{{v.tipo}}</strong><p>{{v.descripcion}}</p><small>Identificador #{{v.idVehiculo}}</small></div>
          <div class="va-actions"><button type="button" class="va-secondary" [disabled]="ocupado" (click)="editar(v)">Editar</button><button type="button" class="va-delete" [disabled]="ocupado" (click)="eliminar(v)">Eliminar</button></div>
        </div>
        <div class="va-pages" *ngIf="paginas > 1"><button type="button" class="va-secondary" [disabled]="ocupado || cargando || pagina <= 1" (click)="cambiarPagina(-1)">Anterior</button><span>Página {{pagina}} de {{paginas}}</span><button type="button" class="va-secondary" [disabled]="ocupado || cargando || pagina >= paginas" (click)="cambiarPagina(1)">Siguiente</button></div>
      </section>
      <section class="va-card">
        <h2>{{ editandoId === null ? 'Agregar tipo de vehículo' : 'Editar vehículo #' + editandoId }}</h2>
        <form (ngSubmit)="guardar()" #frm="ngForm" class="va-form">
          <label for="va-tipo">Tipo de vehículo</label>
          <input id="va-tipo" name="tipo" [(ngModel)]="datos.tipo" required maxlength="100" placeholder="Ej.: BICICLETA, MOTO, AUTO" [disabled]="ocupado" />
          <label for="va-descripcion">Descripción</label>
          <textarea id="va-descripcion" name="descripcion" [(ngModel)]="datos.descripcion" required maxlength="255" rows="3" placeholder="Ej.: Repartos pequeños y livianos" [disabled]="ocupado"></textarea>
          <div class="va-actions"><button type="submit" class="va-primary" [disabled]="ocupado || frm.invalid || !validos()">{{ocupado ? 'Guardando…' : (editandoId === null ? 'Agregar vehículo' : 'Guardar cambios')}}</button>
          <button type="button" *ngIf="editandoId !== null" class="va-secondary" [disabled]="ocupado" (click)="nuevo()">Cancelar</button></div>
        </form>
        <p class="va-note">No se podrá eliminar un vehículo que esté asignado a un repartidor, ni cambiar su tipo mientras tenga repartidores asociados.</p>
      </section>
    </div>
  </section>`,
  styles: [`
    .va-page{max-width:1230px;margin:0 auto;color:#102a52;padding:16px 16px 45px}.va-eyebrow{color:#1767d7;font-size:11px;letter-spacing:.14em;font-weight:800}.va-head{margin:10px 0 22px}.va-head h1{font-size:clamp(25px,3.5vw,35px);letter-spacing:-.03em;margin:7px 0}.va-head p{font-size:14px;color:#5e7491;line-height:1.6}.va-info{background:#eaf5ff;color:#174778;border:1px solid #d0e3ff;padding:15px 18px;border-radius:12px;font-size:13px;margin:16px 0 20px}.va-layout{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(310px,1fr);gap:18px}.va-card{background:#fff;border:1px solid #dce6f5;border-radius:18px;padding:24px;box-shadow:0 7px 20px #16376808;min-width:0}.va-card h2{font-size:19px;margin:0 0 17px}.va-title{display:flex;justify-content:space-between;align-items:center;gap:10px}.va-item{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:18px 0;border-top:1px solid #e3edf8;overflow-wrap:anywhere}.va-item strong{font-size:15px}.va-item p{color:#617895;font-size:13px;margin:5px 0}.va-item small,.va-note{font-size:12px;color:#6c809a;line-height:1.6}.va-actions{display:flex;gap:8px;flex-wrap:wrap}.va-page button{font:inherit;font-size:12px;font-weight:750;cursor:pointer;padding:10px 13px;border-radius:9px}.va-page button:disabled{opacity:.5;cursor:not-allowed}.va-primary{background:#1d63db;color:white;border:1px solid #1d63db}.va-secondary{background:#f3f7ff;color:#1b5fc5;border:1px solid #c9daf4}.va-delete{background:#fff4f3;color:#b13b30;border:1px solid #fad5d0}.va-form{display:flex;flex-direction:column;gap:9px}.va-form label{font-size:13px;font-weight:750}.va-form input,.va-form textarea{padding:11px 12px;border:1px solid #c6d5eb;border-radius:10px;font:inherit;font-size:13px;max-width:100%;box-sizing:border-box}.va-form .va-actions{margin-top:10px}.va-pages{display:flex;align-items:center;gap:14px;margin-top:20px}.va-pages span{font-size:12px;color:#657895}.va-error,.va-ok{padding:12px 15px;border-radius:12px;font-size:13px;margin:13px 0}.va-error{background:#fff0ed;color:#a83a2e}.va-ok{background:#e7fff3;color:#146447}@media(max-width:850px){.va-layout{grid-template-columns:minmax(0,1fr)}}@media(max-width:530px){.va-page{padding:8px}.va-card{padding:17px}.va-item{align-items:flex-start;flex-direction:column}.va-actions button{min-height:43px}}
  `]
})
export class VehiculosAdminComponent implements OnInit {
  private readonly api = inject(VehiculosService);
  private readonly cd = inject(ChangeDetectorRef);
  vehiculos: VehiculoCatalogo[] = [];
  pagina = 1;
  paginas = 1;
  cargando = false;
  ocupado = false;
  error = '';
  mensaje = '';
  editandoId: number | null = null;
  datos: DatosVehiculo = { tipo: '', descripcion: '' };

  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    if (this.cargando) return;
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.listar(this.pagina, 30).pipe(finalize(() => { this.cargando = false; this.cd.markForCheck(); })).subscribe({
      next: r => { this.vehiculos = r.data ?? []; this.paginas = Math.max(1, r.meta?.totalPages ?? 1); this.cd.markForCheck(); },
      error: e => { this.vehiculos = []; this.error = 'No se pudieron cargar los vehículos. ' + textoDeError(e); this.cd.markForCheck(); }
    });
  }
  cambiarPagina(delta: number): void { this.pagina = Math.max(1, Math.min(this.paginas, this.pagina + delta)); this.cargar(); }
  editar(v: VehiculoCatalogo): void { this.editandoId = v.idVehiculo; this.datos = { tipo: v.tipo, descripcion: v.descripcion }; this.error = ''; this.mensaje = ''; }
  nuevo(): void { this.editandoId = null; this.datos = { tipo: '', descripcion: '' }; }
  validos(): boolean { return !!this.datos.tipo.trim() && !!this.datos.descripcion.trim(); }
  guardar(): void {
    if (this.ocupado || !this.validos()) return;
    const datos = { tipo: this.datos.tipo.trim(), descripcion: this.datos.descripcion.trim() };
    const editando = this.editandoId;
    this.ocupado = true; this.error = ''; this.mensaje = '';
    const req = editando === null ? this.api.crear(datos) : this.api.actualizar(editando, datos);
    req.pipe(finalize(() => { this.ocupado = false; this.cd.markForCheck(); })).subscribe({
      next: () => { this.mensaje = editando === null ? 'Vehículo registrado.' : 'Cambios guardados.'; this.nuevo(); this.pagina = 1; this.cargar(); },
      error: e => { this.error = 'No se pudo guardar el vehículo. ' + textoDeError(e); this.cd.markForCheck(); }
    });
  }
  eliminar(v: VehiculoCatalogo): void {
    if (this.ocupado || !confirm(`¿Eliminar el tipo ${v.tipo}? Solo se permite si ningún repartidor lo utiliza.`)) return;
    this.ocupado = true; this.error = ''; this.mensaje = '';
    this.api.eliminar(v.idVehiculo).pipe(finalize(() => { this.ocupado = false; this.cd.markForCheck(); })).subscribe({
      next: () => { this.mensaje = 'Vehículo eliminado.'; this.cargar(); },
      error: e => { this.error = 'No se pudo eliminar el vehículo. ' + textoDeError(e); this.cd.markForCheck(); }
    });
  }
}
