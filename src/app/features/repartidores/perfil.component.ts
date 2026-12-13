import { formatearMontoArs } from '../../shared/monto-ars.pipe';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, of, timeout } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { PromedioCalificaciones, RepartidorPerfil } from '../../core/models/repartidor.model';
import { VehiculoCatalogo, VehiculosService } from '../../core/services/vehiculos.service';
import { textoDeError } from '../../core/utils/mensaje-error';

@Component({
  selector: 'app-perfil-repartidor', standalone: true, imports: [CommonModule, FormsModule],
  styles: [`
    .pf-page{max-width:900px;margin:0 auto;color:#102a52}
    .pf-head{margin:16px 0 22px}
    .pf-head h1{font-size:clamp(26px,3vw,34px);letter-spacing:-.03em;margin:6px 0 8px}
    .pf-head p{color:#607795;font-size:13px;line-height:1.6;margin:0}
    .pf-eyebrow{font-size:11px;font-weight:850;letter-spacing:.12em;color:#1c68d6}
    .pf-card{background:#fff;border:1px solid #dce6f5;border-radius:18px;padding:22px 24px;margin-bottom:18px}
    .pf-card h2{font-size:16px;margin:0 0 14px}
    .pf-top{display:flex;align-items:center;gap:18px}
    .pf-foto{height:84px;width:84px;border-radius:50%;object-fit:cover;background:#e6f8f6;border:1px solid #dce6f5;flex:none}
    .pf-sinfoto{display:grid;place-items:center;font-size:30px;font-weight:850;color:#078f91}
    .pf-datos{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;margin-top:18px}
    .pf-datos small{display:block;color:#6a7d96;font-size:12px;margin-bottom:4px}
    .pf-datos strong{font-size:15px;color:#15365f}
    .pf-nota{font-size:12px;color:#667892;line-height:1.6;margin:14px 0 0}
    .pf-card label{display:block;font-size:12px;font-weight:750;color:#183660;margin-bottom:6px}
    .pf-card input,.pf-card select{width:100%;box-sizing:border-box;border:1px solid #bed0ee;border-radius:10px;padding:11px 12px;font:inherit;font-size:13px;margin-bottom:12px;background:#fff}
    .pf-btn{font:inherit;font-size:13px;font-weight:700;color:#fff;background:#1d65db;border:0;border-radius:10px;padding:11px 18px;cursor:pointer}
    .pf-btn:disabled{opacity:.55;cursor:not-allowed}
    .pf-ghost{font:inherit;font-size:13px;font-weight:700;color:#1859ba;background:#f2f7ff;border:1px solid #c9dafa;border-radius:10px;padding:10px 16px;cursor:pointer;margin-left:8px}
    .pf-ok{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#effbf4;border:1px solid #b7e2cb;color:#17633e}
    .pf-err{padding:12px 16px;border-radius:12px;font-size:13px;margin-bottom:16px;background:#fff2ed;border:1px solid #ffd0bd;color:#a13f20}
  `],
  template: `
  <section class="pf-page">
    <header class="pf-head"><span class="pf-eyebrow">DELIVERYAPP · REPARTIDORES</span><h1>Mi perfil</h1>
      <p>Configurá tu vehículo y tus datos.</p></header>
    <p class="pf-err" *ngIf="error" role="alert">{{ error }}</p>
    <p class="pf-ok" *ngIf="mensaje" role="status">{{ mensaje }}</p>
    <p class="pf-card" *ngIf="cargando">Cargando tu perfil…</p>
    <ng-container *ngIf="perfil as p">
      <article class="pf-card">
        <div class="pf-top">
          <img class="pf-foto" *ngIf="p.fotoUrl && fotoValida(p.fotoUrl); else sinFoto" [src]="p.fotoUrl" alt="Tu foto de perfil" />
          <ng-template #sinFoto><span class="pf-foto pf-sinfoto" aria-hidden="true">R</span></ng-template>
          <div><h2>Repartidor #{{ p.idRepartidor }}</h2></div>
        </div>
        <div class="pf-datos">
          <div><small>Calificación promedio</small><strong>{{ promedioAprobado ? (calificacionTexto(promedioAprobado.promedio) + ' ★') : 'Sin datos' }}</strong></div>
          <div><small>Saldo acumulado</small><strong>{{ dinero(p.saldoAcumulado) }}</strong></div>
          <div><small>Vehículo activo</small><strong>{{ nombreVehiculo(p.vehiculoActId) }}</strong></div>
          <div><small>Estado ahora</small><strong>{{ p.ocupado ? 'Ocupado con un envío' : (p.puedeRecibirEnvios ? 'Disponible' : 'Fuera de línea') }}</strong></div>
        </div>
        <p class="pf-err" *ngIf="p.suspendido" role="alert">Tu cuenta de repartidor está suspendida por administración. Motivo: {{ p.motivoSuspension || 'Consultá a administración' }}. Podés seguir usando tu cuenta como cliente.</p>
        <p class="pf-nota">Tu disponibilidad se actualiza al abrir «Entregas y ofertas».</p>
      </article>
      <article class="pf-card">
        <h2>Mi vehículo</h2>
        <p class="pf-nota">Elegí tu vehículo para recibir ofertas compatibles.</p>
        <p *ngIf="errorVehiculos" class="pf-err" role="alert">{{errorVehiculos}}</p>
        <p *ngIf="cargandoVehiculos" class="pf-nota">Cargando vehículos disponibles…</p>
        <label for="pf-vehiculo">Tipo de vehículo</label>
        <select id="pf-vehiculo" name="vehiculo" [(ngModel)]="vehiculoSeleccionado" [disabled]="cargandoVehiculos || guardandoVehiculo || p.ocupado || !vehiculos.length">
          <option [ngValue]="null">Seleccioná un vehículo</option>
          <option *ngFor="let v of vehiculos" [ngValue]="v.idVehiculo">{{v.tipo}} — {{v.descripcion}}</option>
        </select>
        <button type="button" class="pf-btn" [disabled]="guardandoVehiculo || p.ocupado || !vehiculoSeleccionado || vehiculoSeleccionado === p.vehiculoActId" (click)="guardarVehiculo(p)">{{guardandoVehiculo ? 'Guardando…' : 'Asignar vehículo'}}</button>
        <p *ngIf="!cargandoVehiculos && !vehiculos.length && !errorVehiculos" class="pf-nota">Todavía no hay vehículos registrados. Pedile a un administrador que los cargue desde el menú Vehículos.</p>
      </article>
      <article class="pf-card">
        <h2>Cambiar foto de perfil</h2>
        <label for="pf-url">Enlace de la imagen (empieza con https://)</label>
        <input id="pf-url" type="url" [(ngModel)]="fotoNueva" maxlength="500" placeholder="https://..." [disabled]="guardando" />
        <button type="button" class="pf-btn" [disabled]="guardando || !puedeGuardar(p)" (click)="guardar(p)">{{ guardando ? 'Guardando…' : 'Guardar foto' }}</button>
        <button type="button" class="pf-ghost" *ngIf="p.fotoUrl" [disabled]="guardando" (click)="quitar(p)">Quitar foto</button>
      </article>
    </ng-container>
  </section>`
})
export class PerfilRepartidorComponent implements OnInit {
  private readonly api = inject(RepartidoresService);
  private readonly vehiculosApi = inject(VehiculosService);
  private readonly cd = inject(ChangeDetectorRef);
  perfil: RepartidorPerfil | null = null;
  promedioAprobado: PromedioCalificaciones | null = null;
  vehiculos: VehiculoCatalogo[] = [];
  vehiculoSeleccionado: number | null = null;
  cargandoVehiculos = true;
  guardandoVehiculo = false;
  errorVehiculos = '';
  fotoNueva = '';
  cargando = true;
  guardando = false;
  error = '';
  mensaje = '';
  private id = 0;

  ngOnInit(): void { this.cargar(); this.cargarVehiculos(); }

  calificacionTexto(promedio: number): string { return new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(promedio); }
  dinero(monto: number | null | undefined): string {
    return formatearMontoArs(monto ?? 0);
  }

  nombreVehiculo(id: number | null): string {
    if (!id) return 'Sin vehículo';
    const v = this.vehiculos.find(x => x.idVehiculo === id);
    return v ? v.tipo : 'Vehículo #' + id;
  }
  cargarVehiculos(): void {
    this.cargandoVehiculos = true; this.errorVehiculos = '';
    this.vehiculosApi.listar().subscribe({
      next: r => { this.vehiculos = r.data ?? []; this.cargandoVehiculos = false; this.cd.markForCheck(); },
      error: e => { this.cargandoVehiculos = false; this.errorVehiculos = 'No se pudo cargar el catálogo de vehículos. ' + textoDeError(e); this.cd.markForCheck(); }
    });
  }
  guardarVehiculo(p: RepartidorPerfil): void {
    const id = this.vehiculoSeleccionado;
    if (!id || p.ocupado || this.guardandoVehiculo || !this.vehiculos.some(v => v.idVehiculo === id)) return;
    this.guardandoVehiculo = true; this.errorVehiculos = ''; this.mensaje = '';
    this.api.vehiculoActivo(this.id, id).subscribe({
      next: actualizado => { this.perfil = actualizado; this.vehiculoSeleccionado = actualizado.vehiculoActId; this.guardandoVehiculo = false; this.mensaje = 'Vehículo asignado correctamente.'; this.cd.markForCheck(); },
      error: e => { this.guardandoVehiculo = false; this.errorVehiculos = 'No se pudo asignar el vehículo. ' + textoDeError(e); this.cd.markForCheck(); }
    });
  }

  fotoValida(url: string): boolean { return /^https?:\/\//i.test(url.trim()); }
  puedeGuardar(p: RepartidorPerfil): boolean {
    const nueva = this.fotoNueva.trim();
    return this.fotoValida(nueva) && nueva !== (p.fotoUrl ?? '');
  }

  cargar(): void {
    this.cargando = true; this.error = ''; this.cd.markForCheck();
    this.api.sesion().subscribe({
      next: s => {
        this.id = s.usuarioId;
        forkJoin({
          perfil: this.api.perfil(s.usuarioId),
          promedio: this.api.promedioCalificaciones(s.usuarioId).pipe(timeout(6000), catchError(() => of(null)))
        }).subscribe({
          next: ({perfil: p, promedio}) => { this.perfil = p; this.promedioAprobado = promedio; this.vehiculoSeleccionado = p.vehiculoActId; this.fotoNueva = p.fotoUrl ?? ''; this.cargando = false; this.cd.markForCheck(); },
          error: e => this.fallar(e, 'No pudimos cargar tu perfil.')
        });
      },
      error: e => this.fallar(e, 'No pudimos verificar tu sesión.')
    });
  }

  guardar(p: RepartidorPerfil): void { this.enviar(p, this.fotoNueva.trim(), 'Foto actualizada.'); }
  quitar(p: RepartidorPerfil): void { this.enviar(p, null, 'Foto eliminada.'); }

  private enviar(p: RepartidorPerfil, foto: string | null, ok: string): void {
    this.guardando = true; this.error = ''; this.mensaje = ''; this.cd.markForCheck();
    this.api.actualizarPerfil(this.id, foto, p.disponible, p.vehiculoActId).subscribe({
      next: nuevo => { this.perfil = nuevo; this.fotoNueva = nuevo.fotoUrl ?? ''; this.mensaje = ok; this.guardando = false; this.cd.markForCheck(); },
      error: e => { this.guardando = false; this.fallar(e, 'No pudimos guardar el cambio.'); }
    });
  }

  private fallar(e: unknown, porDefecto: string): void {
    const estado = e instanceof HttpErrorResponse ? e.status : 0;
    this.error = estado === 0 ? 'No hay conexión con el servidor. Revisá que el backend esté encendido.'
      : estado === 403 ? 'No tenés permiso para modificar este perfil.'
      : estado === 409 ? 'No se puede cambiar ahora porque tenés un envío activo.'
      : porDefecto;
    this.cargando = false; this.cd.markForCheck();
  }
}