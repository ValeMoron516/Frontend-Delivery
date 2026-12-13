import { formatearMontoArs } from '../../shared/monto-ars.pipe';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ChangeDetectorRef, Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, forkJoin, map, of, switchMap, interval, Subscription, timeout } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../core/services/repartidores.service';
import { VehiculoCatalogo, VehiculosService } from '../../core/services/vehiculos.service';
import { CalificacionRecibida, DireccionOperativa, DireccionesRepartidor, EnvioRepartidor, GananciaRepartidor, OfertaRepartidor, PromedioCalificaciones, RepartidorPerfil, SesionRepartidor } from '../../core/models/repartidor.model';

@Component({
  selector: 'app-repartidores-panel', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './repartidores-panel.component.html',
  styleUrl: './repartidores-panel.component.css'
})
export class RepartidoresPanelComponent implements OnInit, OnDestroy {
  private readonly api = inject(RepartidoresService);
  private readonly vehiculosApi = inject(VehiculosService);
  private readonly cd = inject(ChangeDetectorRef);
  sesion: SesionRepartidor | null = null;
  perfil: RepartidorPerfil | null = null;
  activos: EnvioRepartidor[] = [];
  direcciones: Record<number, DireccionesRepartidor> = {};
  errorDirecciones: Record<number, boolean> = {};
  ofertas: OfertaRepartidor[] = [];
  ganancias: GananciaRepartidor[] = [];
  balance: number | null = null;
  promedioAprobado: PromedioCalificaciones | null = null;
  cargandoCalificacion = true;
  cargando = true;
  ocupada = false;
  mensaje = '';
  error = '';
  nombreReceptor: Record<number, string> = {};
  observaciones: Record<number, string> = {};
  vehiculoId: number | null = null;
  vehiculos: VehiculoCatalogo[] = [];
  errorVehiculos = '';
  cargandoVehiculos = true;
  esRepartidor = false;
  private latido?: Subscription;
  private suscripcionCalificacion?: Subscription;
  ngOnInit(): void { this.cargar(); this.cargarVehiculos(); }
  cargarVehiculos(): void {
    this.cargandoVehiculos = true; this.errorVehiculos = '';
    this.vehiculosApi.listar().subscribe({
      next: r => { this.vehiculos = r.data ?? []; this.cargandoVehiculos = false; this.actualizar(); },
      error: e => { this.cargandoVehiculos = false; this.errorVehiculos = this.errorTexto(e); this.actualizar(); }
    });
  }
  nombreVehiculo(id: number | null): string {
    if (!id) return 'Sin vehículo';
    return this.vehiculos.find(v => v.idVehiculo === id)?.tipo ?? 'Vehículo #' + id;
  }
  ngOnDestroy(): void {
    this.suscripcionCalificacion?.unsubscribe();
    this.latido?.unsubscribe();
    if (this.sesion && this.esRepartidor) this.api.salir(this.sesion.usuarioId).subscribe({ error: () => {} });
  }
  private iniciarPresencia(id: number): void {
    if (this.latido) return;
    // El primer registro de presencia se completa en cargar(), antes de consultar ofertas.
    this.latido = interval(20000).subscribe(() => this.api.presencia(id).subscribe({ error: () => {} }));
  }
  private actualizar(): void { this.cd.markForCheck(); }
  cargar(): void {
    this.suscripcionCalificacion?.unsubscribe();
    this.promedioAprobado = null;
    this.cargandoCalificacion = true;
    this.cargando = true; this.error = ''; this.mensaje = ''; this.actualizar();
    this.api.sesion().pipe(switchMap(s => {
      this.sesion = s;
      this.esRepartidor = s.roles.some(r => r.replace('ROLE_', '').toUpperCase() === 'REPARTIDOR');
      if (!this.esRepartidor) {
        return of({
          perfil: null as RepartidorPerfil | null,
          activos: [] as EnvioRepartidor[],
          ofertas: [] as OfertaRepartidor[],
          ganancias: { data: [] as GananciaRepartidor[] },
          balance: null as number | null
        });
      }
      // Registrar disponibilidad ANTES de solicitar las ofertas: si se hacen
      // en paralelo, el backend puede devolver una lista vacia por una carrera.
      return this.api.presencia(s.usuarioId).pipe(
        catchError(() => of(null)), // Un repartidor suspendido puede seguir viendo su historial.
        switchMap(() => {
          this.iniciarPresencia(s.usuarioId);
          return forkJoin({
            perfil: this.api.perfil(s.usuarioId),
            activos: this.api.misEnvios(s.usuarioId),
            ofertas: this.api.ofertas(),
            ganancias: this.api.ganancias(s.usuarioId),
            balance: this.api.balance(s.usuarioId)
          });
        })
      );
    }), finalize(() => { this.cargando = false; this.actualizar(); })).subscribe({
      next: data => {
        this.perfil = data.perfil;
        this.vehiculoId = data.perfil?.vehiculoActId ?? null;
        this.activos = data.activos;
        this.direcciones = {};
        this.errorDirecciones = {};
        for (const envio of this.activos) {
          this.api.direccionesEnvio(envio.idEnvio).subscribe({
            next: direcciones => { this.direcciones[envio.idEnvio] = direcciones; this.actualizar(); },
            error: () => { this.errorDirecciones[envio.idEnvio] = true; this.actualizar(); }
          });
        }
        this.ofertas = data.ofertas;
        this.ganancias = data.ganancias.data;
        this.balance = data.balance;
        if (this.esRepartidor && this.sesion) {
          // Consultar el promedio DESPUÉS de las operaciones: no saturar el backend
          // con seis peticiones simultáneas ni perder la nota por un timeout corto.
          this.cargarCalificacion(this.sesion.usuarioId);
        } else {
          this.cargandoCalificacion = false;
        }
        this.actualizar();
      },
      error: e => {
        // Una respuesta de presencia puede llegar antes del error de carga.
        // Nunca mostrar datos parciales ni seguir enviando latidos si falla.
        this.latido?.unsubscribe();
        this.latido = undefined;
        this.perfil = null;
        this.vehiculoId = null;
        this.activos = [];
        this.direcciones = {};
        this.errorDirecciones = {};
        this.ofertas = [];
        this.ganancias = [];
        this.balance = null;
        this.promedioAprobado = null;
        this.cargandoCalificacion = false;
        this.error = this.errorTexto(e);
        this.actualizar();
      }
    });
  }

  /** La calificación no debe bloquear las ofertas ni depender de otras solicitudes. */
  private cargarCalificacion(id: number): void {
    this.suscripcionCalificacion?.unsubscribe();
    this.cargandoCalificacion = true;
    this.suscripcionCalificacion = this.api.promedioCalificaciones(id).pipe(
      timeout(12000),
      // Si el resumen demora o falla, recuperamos el promedio desde el listado
      // aprobado que ya utiliza la pantalla «Mis calificaciones».
      catchError(() => this.api.calificaciones(id).pipe(
        timeout(12000),
        map((lista: CalificacionRecibida[]): PromedioCalificaciones => {
          const aprobadas = lista.filter(c => c.estadoModeracion === 'APROBADA');
          return {
            repartidorId: id,
            cantidad: aprobadas.length,
            promedio: aprobadas.length
              ? aprobadas.reduce((suma, c) => suma + c.estrellas, 0) / aprobadas.length
              : 0
          };
        })
      )),
      catchError(() => of(null))
    ).subscribe({
      next: promedio => {
        this.promedioAprobado = promedio;
        this.cargandoCalificacion = false;
        this.actualizar();
      }
    });
  }

  private errorTexto(e: unknown): string {
    const err = e as HttpErrorResponse;
    if (err.status === 401) return 'Tu sesión venció. Volvé a iniciar sesión.';
    if (err.status === 403) return 'Esta cuenta no tiene permisos para consultar el módulo.';
    if (err.status === 404) return 'No existe un perfil de repartidor habilitado para esta cuenta. Debe crearlo un administrador.';
    if (err.status === 409) return 'La operación no se pudo completar por el estado actual del envío o vehículo.';
    return 'No se pudo conectar con el backend. Verificá los servidores y volvé a intentar.';
  }
  incidencia(envio: EnvioRepartidor): void {
    if (this.ocupada || envio.estado !== 'EN_CAMINO') return;
    const motivo = prompt('Describí la incidencia con el paquete retirado:')?.trim();
    if (!motivo) return;
    this.ejecutar(() => this.api.incidencia(envio.idEnvio, motivo), () => this.cargar());
  }
  desistir(envio: EnvioRepartidor): void {
    if (this.ocupada || !['REPARTIDOR_ASIGNADO', 'EN_ORIGEN'].includes(envio.estado)) return;
    const motivo = prompt('Motivo para cancelar antes del retiro del paquete:')?.trim();
    if (!motivo) return;
    this.ejecutar(() => this.api.desistir(envio.idEnvio, motivo), () => this.cargar());
  }
  cambiarVehiculo(): void {
    const id = this.vehiculoId;
    if (!this.perfil || this.perfil.ocupado || !id || id < 1 || this.ocupada || !this.vehiculos.some(v => v.idVehiculo === id)) return;
    this.ejecutar(() => this.api.vehiculoActivo(this.perfil!.idRepartidor, id), p => { this.perfil = p; this.vehiculoId = p.vehiculoActId; });
  }
  aceptar(oferta: OfertaRepartidor): void {
    if (this.ocupada || !confirm(`¿Aceptar el envío #${oferta.idEnvio}? Esta acción asignará un envío real a tu cuenta.`)) return;
    this.ejecutar(() => this.api.aceptar(oferta.idEnvio), () => this.cargar());
  }
  avanzar(envio: EnvioRepartidor, estado: 'EN_ORIGEN'|'EN_CAMINO'): void {
    if (this.ocupada || !confirm(`¿Registrar la etapa ${estado.replaceAll('_',' ')} del envío #${envio.idEnvio}?`)) return;
    this.ejecutar(() => this.api.avanzar(envio.idEnvio, estado), () => this.cargar());
  }
  entregar(envio: EnvioRepartidor): void {
    const nombre = (this.nombreReceptor[envio.idEnvio] || '').trim();
    if (!nombre) { this.error = 'Ingresá el nombre de quien recibió el paquete.'; return; }
    if (this.ocupada || !confirm(`¿Confirmar la entrega real del envío #${envio.idEnvio} a ${nombre}?`)) return;
    this.ejecutar(() => this.api.confirmarEntrega(envio.idEnvio, nombre, this.observaciones[envio.idEnvio] || ''), () => this.cargar());
  }
  private ejecutar<T>(operacion: () => import('rxjs').Observable<T>, alCompletar: (resultado: T) => void): void {
    this.ocupada = true; this.error = ''; this.mensaje = ''; this.actualizar();
    operacion().pipe(finalize(() => { this.ocupada = false; this.actualizar(); })).subscribe({
      next: r => { alCompletar(r); this.mensaje = 'Operación registrada correctamente.'; this.actualizar(); },
      error: e => { this.error = this.errorTexto(e); this.actualizar(); }
    });
  }
  formatoDireccion(direccion: DireccionOperativa | null | undefined): string {
    if (!direccion) return 'Dirección no disponible';
    return [direccion.calle, direccion.numero, direccion.ciudad, direccion.codigoPostal]
      .filter(Boolean).join(', ');
  }
  mapaDireccion(direccion: DireccionOperativa | null | undefined): string {
    return 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(this.formatoDireccion(direccion));
  }
  calificacionTexto(promedio: number): string { return new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(promedio); }
  formatoMonto(monto: number | null | undefined): string {
    return formatearMontoArs(monto ?? 0);
  }
}
