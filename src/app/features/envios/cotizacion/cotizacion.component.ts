import { MontoArsPipe } from '../../../shared/monto-ars.pipe';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SolicitudBorradorService } from '../../../core/services/solicitud-borrador.service';
import { finalize, switchMap, timeout } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EnvioService } from '../../../core/services/envio.service';
import { CotizacionEnvio, DatosPaqueteEnvio } from '../../../core/models/envio.model';
import { UiIconComponent } from '../../../shared/ui-icon.component';
import { textoDeError } from '../../../core/utils/mensaje-error';

interface SesionActual {
  usuarioId: number;
  email: string;
  roles: string[];
}
interface NuevaDireccion {
  calle: string;
  numero: string;
  ciudad: string;
  codigoPostal: string;
  indicacionesExtra: string;
}

interface Direccion {
  id: number;
  usuarioId: number;
  calle: string;
  numero: string;
  ciudad: string;
  codigoPostal: string;
  indicacionesExtra?: string | null;
}

@Component({
  selector: 'app-cotizacion-envio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, UiIconComponent, MontoArsPipe],
  templateUrl: './cotizacion.component.html',
  styleUrl: './cotizacion.component.css',
})
export class CotizacionEnvioComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  tipoSolicitud: 'enviar' | 'recibir' = 'enviar';
  private readonly borrador = inject(SolicitudBorradorService);
  private readonly http = inject(HttpClient);
  private readonly envios = inject(EnvioService);
  private readonly apiUrl = `${environment.apiUrl}/api/v1`;

  cargandoDirecciones = false;
  cotizando = false;
  sesionNecesaria = false;
  errorDirecciones = '';
  errorCotizacion = '';
  direcciones: Direccion[] = [];
  cotizacion: CotizacionEnvio | null = null;
  mostrandoFormularioDireccion = false;
  guardandoDireccion = false;
  errorGuardarDireccion = '';
  mensajeDireccion = '';
  nuevaDireccion: NuevaDireccion = {
    calle: '',
    numero: '',
    ciudad: '',
    codigoPostal: '',
    indicacionesExtra: '',
  };

  paquete: DatosPaqueteEnvio = {
    clienteId: 0,
    direccionOrigenId: 0,
    direccionDestinoId: 0,
    pesoPaqueteKg: 1,
    largoPaqueteCm: 20,
    anchoPaqueteCm: 20,
    altoPaqueteCm: 20,
    descripcionPaquete: '',
  };

  ngOnInit(): void {
    this.tipoSolicitud =
      this.ruta.snapshot.queryParamMap.get('tipo') === 'recibir' ? 'recibir' : 'enviar';
    this.cargarDirecciones();
  }

  seleccionarTipo(tipo: 'enviar' | 'recibir'): void {
    if (this.tipoSolicitud === tipo) return;
    this.tipoSolicitud = tipo;
    this.paquete.direccionOrigenId = 0;
    this.paquete.direccionDestinoId = 0;
    this.invalidarCotizacion();
    this.cdr.markForCheck();
  }

  cargarDirecciones(): void {
    if (this.cargandoDirecciones) return;
    this.errorDirecciones = '';
    if (!localStorage.getItem('token')) {
      this.sesionNecesaria = true;
      this.cargandoDirecciones = false;
      return;
    }
    this.sesionNecesaria = false;
    this.cargandoDirecciones = true;
    this.http
      .get<SesionActual>(`${this.apiUrl}/auth/me`)
      .pipe(
        timeout(12000),
        switchMap((sesion) => {
          if (!sesion?.usuarioId) throw new Error('La sesión no contiene usuarioId');
          this.paquete.clienteId = sesion.usuarioId;
          this.cdr.markForCheck();
          return this.http
            .get<Direccion[]>(`${this.apiUrl}/usuarios/${sesion.usuarioId}/direcciones`)
            .pipe(timeout(12000));
        }),
        finalize(() => {
          this.cargandoDirecciones = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (direcciones) => {
          this.direcciones = Array.isArray(direcciones) ? direcciones : [];
          const ids = new Set(this.direcciones.map((d) => d.id));
          if (!ids.has(this.paquete.direccionOrigenId)) this.paquete.direccionOrigenId = 0;
          if (!ids.has(this.paquete.direccionDestinoId)) this.paquete.direccionDestinoId = 0;
          // Facilita el alta de las primeras direcciones sin salir de la cotización.
          if (this.direcciones.length < 2) this.mostrandoFormularioDireccion = true;
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse | Error) => {
          const status = error instanceof HttpErrorResponse ? error.status : 0;
          this.sesionNecesaria = status === 401 || status === 403;
          this.errorDirecciones =
            error.name === 'TimeoutError'
              ? 'La consulta tardó demasiado. Confirmá que el servidor siga funcionando y reintentá.'
              : status === 401
                ? 'Tu sesión venció. Volvé a iniciar sesión y reintentá.'
                : status === 403
                  ? 'No tenés permiso para consultar estas direcciones. Iniciá sesión con una cuenta de cliente.'
                  : 'No se pudieron consultar tus direcciones. ' + textoDeError(error);
          this.cdr.markForCheck();
        },
      });
  }

  guardarDireccion(formulario: NgForm): void {
    this.errorGuardarDireccion = '';
    this.mensajeDireccion = '';
    if (formulario.invalid || this.guardandoDireccion || this.paquete.clienteId <= 0) {
      this.errorGuardarDireccion =
        'Completá los datos de dirección y cargá tu sesión antes de guardar.';
      return;
    }
    this.guardandoDireccion = true;
    const datos = {
      calle: this.nuevaDireccion.calle.trim(),
      numero: this.nuevaDireccion.numero.trim(),
      ciudad: this.nuevaDireccion.ciudad.trim(),
      codigoPostal: this.nuevaDireccion.codigoPostal.trim(),
      indicacionesExtra: this.nuevaDireccion.indicacionesExtra.trim(),
    };
    this.http
      .post<Direccion>(`${this.apiUrl}/usuarios/${this.paquete.clienteId}/direcciones`, datos)
      .pipe(
        timeout(12000),
        finalize(() => {
          this.guardandoDireccion = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.mostrandoFormularioDireccion = false;
          this.nuevaDireccion = {
            calle: '',
            numero: '',
            ciudad: '',
            codigoPostal: '',
            indicacionesExtra: '',
          };
          this.mensajeDireccion = 'Dirección guardada. Seleccionala como origen o destino.';
          this.cargarDirecciones();
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse | Error) => {
          const status = error instanceof HttpErrorResponse ? error.status : 0;
          this.errorGuardarDireccion =
            error.name === 'TimeoutError'
              ? 'No hubo respuesta del servidor. Comprobá si la dirección se creó antes de volver a intentarlo.'
              : status === 401 || status === 403
                ? 'No tenés autorización para guardar esta dirección. Volvé a iniciar sesión.'
                : 'No se pudo guardar la dirección. ' + textoDeError(error);
          this.cdr.markForCheck();
        },
      });
  }

  cotizar(formulario: NgForm): void {
    this.errorCotizacion = '';
    this.cotizacion = null;
    if (
      formulario.invalid ||
      this.cotizando ||
      this.paquete.clienteId <= 0 ||
      !this.paquete.direccionOrigenId ||
      !this.paquete.direccionDestinoId
    ) {
      this.errorCotizacion = 'Completá todos los datos y seleccioná ambas direcciones.';
      return;
    }
    if (this.paquete.direccionOrigenId === this.paquete.direccionDestinoId) {
      this.errorCotizacion = 'El origen y el destino deben ser direcciones distintas.';
      return;
    }
    if (
      [
        this.paquete.pesoPaqueteKg,
        this.paquete.largoPaqueteCm,
        this.paquete.anchoPaqueteCm,
        this.paquete.altoPaqueteCm,
      ].some((valor) => !Number.isFinite(valor) || valor <= 0)
    ) {
      this.errorCotizacion = 'El peso y las tres medidas deben ser mayores que cero.';
      return;
    }

    this.cotizando = true;
    this.envios
      .cotizar({ ...this.paquete, descripcionPaquete: this.paquete.descripcionPaquete.trim() })
      .pipe(
        finalize(() => {
          this.cotizando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (cotizacion) => {
          this.cotizacion = {
            ...cotizacion,
            opciones: cotizacion.opciones.filter(
              (opcion) => !/^E2E(?:_|$)/i.test(opcion.tipoVehiculo),
            ),
          };
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.errorCotizacion =
            error.status === 401 || error.status === 403
              ? 'Tu sesión no tiene permisos para cotizar. Iniciá sesión nuevamente.'
              : error.status === 409
                ? 'No hay tarifas compatibles para este paquete.'
                : 'No se pudo obtener la cotización. ' + textoDeError(error);
          this.cdr.markForCheck();
        },
      });
  }

  elegirOpcion(tarifaId: number): void {
    const opcion = this.cotizacion?.opciones.find((o) => o.tarifaId === tarifaId);
    if (!opcion || this.paquete.clienteId <= 0) return;
    const origen = this.direcciones.find((d) => d.id === this.paquete.direccionOrigenId);
    const destino = this.direcciones.find((d) => d.id === this.paquete.direccionDestinoId);
    if (!origen || !destino) return;
    this.borrador.guardar({
      paquete: { ...this.paquete, descripcionPaquete: this.paquete.descripcionPaquete.trim() },
      opcion: { ...opcion },
      origen: this.etiquetaDireccion(origen),
      destino: this.etiquetaDireccion(destino),
    });
    void this.router.navigate(['/envios/solicitar']);
  }

  invalidarCotizacion(): void {
    this.cotizacion = null;
    this.errorCotizacion = '';
  }

  etiquetaDireccion(d: Direccion): string {
    return `${d.calle} ${d.numero}, ${d.ciudad} (${d.codigoPostal})`;
  }
}
