import { formatearMontoArs } from '../../shared/monto-ars.pipe';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { TarifasService } from '../../core/services/tarifas.service';
import { TarifaEdicion, TarifaVehiculo } from '../../core/models/tarifa.model';

function nuevoFormulario(): TarifaEdicion {
  return { tipoVehiculo: '', pesoMaxKg: 1, largoMaxCm: 1, anchoMaxCm: 1,
    altoMaxCm: 1, precioBaseVehiculo: 1, precioPorPesoKg: 0, precioPorVolumenCm3: 0 };
}

@Component({
  selector: 'app-tarifas-panel', standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './tarifas-panel.component.html',
  styleUrl: './tarifas-panel.component.css'
})
export class TarifasPanelComponent implements OnInit {
  private readonly api = inject(TarifasService);
  private readonly cd = inject(ChangeDetectorRef);
  tarifas: TarifaVehiculo[] = [];
  datos: TarifaEdicion = nuevoFormulario();
  editandoId: number | null = null;
  cargando = false;
  guardando = false;
  eliminandoId: number | null = null;
  error = '';
  mensaje = '';
  ngOnInit() { this.recargar(); }
  dinero(valor: number | null | undefined): string {
    return formatearMontoArs(valor ?? 0);
  }
  decimal(valor: number | null | undefined, decimales: number): string {
    return new Intl.NumberFormat('es-AR', { maximumFractionDigits: decimales }).format(valor ?? 0);
  }
  recargar() {
    this.cargando = true; this.error = '';
    this.api.listar().pipe(finalize(() => { this.cargando = false; this.cd.markForCheck(); }))
      .subscribe({next: lista => { this.tarifas = lista; this.cd.markForCheck(); },
        error: (e: HttpErrorResponse) => { this.error = this.errorHttp(e); this.cd.markForCheck(); }});
  }
  editar(t: TarifaVehiculo) {
    if (t.id == null) return;
    this.editandoId = t.id;
    this.datos = { tipoVehiculo:t.tipoVehiculo,pesoMaxKg:t.pesoMaxKg,largoMaxCm:t.largoMaxCm,
      anchoMaxCm:t.anchoMaxCm,altoMaxCm:t.altoMaxCm,precioBaseVehiculo:t.precioBaseVehiculo,
      precioPorPesoKg:t.precioPorPesoKg,precioPorVolumenCm3:t.precioPorVolumenCm3 };
    this.error = '';this.mensaje = '';
  }
  nuevo() { this.editandoId = null; this.datos = nuevoFormulario(); this.error = '';this.mensaje = ''; }
  guardar(formulario: NgForm) {
    if (this.guardando || formulario.invalid || !this.valida()) {
      this.error = 'Revisá el tipo de vehículo, los límites positivos y los precios no negativos.';
      return;
    }
    this.guardando = true; this.error = ''; this.mensaje = '';
    const op = this.editandoId === null ? this.api.crear(this.datos) : this.api.actualizar(this.editandoId, this.datos);
    op.pipe(finalize(() => { this.guardando = false; this.cd.markForCheck(); })).subscribe({
      next: () => { this.mensaje = this.editandoId === null ? 'Tarifa creada.' : 'Nueva versión de tarifa publicada. Las anteriores se conservan.'; this.editandoId = null;
        this.datos = nuevoFormulario();this.recargar();this.cd.markForCheck(); },
      error: (e: HttpErrorResponse) => { this.error = this.errorHttp(e);this.cd.markForCheck(); }
    });
  }
  eliminar(t: TarifaVehiculo) {
    if (t.id == null || this.eliminandoId !== null || this.guardando) return;
    // Confirmación explícita: la eliminación no puede deshacerse.
    if (!window.confirm(`¿Eliminar la tarifa #${t.id} (${t.tipoVehiculo})? Solo se podrá eliminar si no tiene envíos asociados.`)) return;
    this.eliminandoId = t.id;
    this.error = ''; this.mensaje = '';
    this.api.eliminar(t.id).pipe(finalize(() => { this.eliminandoId = null; this.cd.markForCheck(); }))
      .subscribe({
        next: () => {
          if (this.editandoId === t.id) this.nuevo();
          this.mensaje = 'Tarifa eliminada.';
          this.recargar();
          this.cd.markForCheck();
        },
        error: (e: HttpErrorResponse) => { this.error = this.errorHttp(e); this.cd.markForCheck(); }
      });
  }
  private valida() {
    const t=this.datos;return !!t.tipoVehiculo.trim() &&
      [t.pesoMaxKg,t.largoMaxCm,t.anchoMaxCm,t.altoMaxCm,t.precioBaseVehiculo].every(n=>Number.isFinite(n)&&n>0) &&
      [t.precioPorPesoKg,t.precioPorVolumenCm3].every(n=>Number.isFinite(n)&&n>=0);
  }
  private errorHttp(e: HttpErrorResponse) {
    if (e.status === 401) return 'Tu sesión venció. Volvé a iniciar sesión.';
    if (e.status === 403) return 'Solo el administrador puede consultar o administrar estas tarifas.';
    if (e.status === 409) return typeof e.error?.message === 'string' ? e.error.message : 'La tarifa cambió o ya existe una vigente para ese vehículo. Actualizá la lista.';
    const detail = typeof e.error === 'object' && e.error && (e.error.message || e.error.mensaje);
    return typeof detail === 'string' ? detail : 'No se pudo completar la operación. Revisá la conexión y volvé a intentar.';
  }
}
