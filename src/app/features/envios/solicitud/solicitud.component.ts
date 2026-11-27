import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { EnvioService } from '../../../core/services/envio.service';
import {
  SolicitudBorradorService,
  BorradorSolicitud,
} from '../../../core/services/solicitud-borrador.service';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Envio } from '../../../core/models/envio.model';
import { textoDeError } from '../../../core/utils/mensaje-error';

@Component({
  selector: 'app-solicitud-envio',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <section class="da-solicitud">
      <span class="da-kicker">ENVÍOS · CONFIRMACIÓN</span>
      <h1>Confirmá tu solicitud</h1>
      <p class="muted">Revisá los datos antes de crear el envío. No se utiliza GPS ni distancia.</p>
      @if (creado; as envio) {
        <div class="da-confirmado" role="status">
          <h2>¡Solicitud registrada!</h2>
          <p>Envío #{{ envio.idEnvio }} · Estado: {{ envio.estado.replaceAll('_', ' ') }}</p>
          <p>Precio confirmado: {{ envio.costoEnvio | currency: 'ARS' : 'symbol' : '1.2-2' }}</p>
          <a class="da-action" routerLink="/envios/mis-envios">Ver mis envíos</a>
        </div>
      } @else if (borrador; as d) {
        <div class="da-summary-grid">
          <article class="da-summary-card">
            <h2>Origen y destino</h2>
            <p><strong>Origen:</strong> {{ d.origen }}</p>
            <p><strong>Destino:</strong> {{ d.destino }}</p>
            <h2>Paquete</h2>
            <p>
              <strong>Contenido:</strong> {{ d.paquete.descripcionPaquete || 'Sin descripción' }}
            </p>
            <p><strong>Peso:</strong> {{ d.paquete.pesoPaqueteKg }} kg</p>
            <p>
              <strong>Medidas:</strong> {{ d.paquete.largoPaqueteCm }} ×
              {{ d.paquete.anchoPaqueteCm }} × {{ d.paquete.altoPaqueteCm }} cm
            </p>
          </article>
          <article class="da-summary-card">
            <span class="da-kicker">OPCIÓN SELECCIONADA</span>
            <h2>{{ d.opcion.tipoVehiculo }}</h2>
            <strong class="da-price">{{
              d.opcion.precio | currency: 'ARS' : 'symbol' : '1.2-2'
            }}</strong>
            <p>
              {{
                d.opcion.disponibleAhora
                  ? 'Había un repartidor disponible al cotizar; no está reservado.'
                  : 'Sin disponibilidad inmediata. La solicitud puede quedar en espera.'
              }}
            </p>
            <p class="muted">
              El sistema verifica nuevamente el precio y asigna un repartidor compatible si hay uno
              disponible.
            </p>
            @if (error) {
              <p class="da-error" role="alert">{{ error }}</p>
            }
            <button
              class="da-action"
              type="button"
              (click)="confirmar()"
              [disabled]="enviando || validandoSesion"
            >
              {{
                enviando
                  ? 'Registrando solicitud…'
                  : validandoSesion
                    ? 'Validando sesión…'
                    : 'Confirmar y solicitar envío'
              }}
            </button>
            <a class="da-back" routerLink="/envios/cotizar">Volver a cotizar</a>
          </article>
        </div>
      } @else {
        <div class="da-summary-card">
          <h2>Primero necesitás cotizar</h2>
          <p>Elegí una opción compatible para revisar su precio y confirmar la solicitud.</p>
          <a class="da-action" routerLink="/envios/cotizar">Ir al cotizador</a>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .da-solicitud {
        max-width: 1080px;
        margin: auto;
      }
      .da-solicitud h1 {
        font-size: clamp(26px, 3vw, 36px);
        color: #102a4c;
        letter-spacing: -0.7px;
        margin: 8px 0;
      }
      .muted {
        color: #64748b;
        line-height: 1.6;
      }
      .da-summary-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin-top: 25px;
      }
      .da-summary-card,
      .da-confirmado {
        background: #fff;
        padding: 28px;
        border-radius: 18px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 10px 24px #102a4c0b;
      }
      .da-summary-card h2 {
        font-size: 18px;
        color: #102a4c;
        margin: 0 0 18px;
      }
      .da-summary-card h2:not(:first-child) {
        margin-top: 28px;
      }
      .da-summary-card p {
        color: #475569;
        line-height: 1.7;
        font-size: 14px;
      }
      .da-price {
        font-size: 35px;
        color: #15396c;
        display: block;
        margin: 14px 0;
      }
      .da-action {
        display: block;
        text-align: center;
        background: #2563eb;
        color: #fff;
        border: 0;
        border-radius: 10px;
        padding: 14px 20px;
        font-size: 14px;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
        margin-top: 18px;
      }
      .da-action:disabled {
        opacity: 0.6;
        cursor: wait;
      }
      .da-back {
        display: block;
        text-align: center;
        margin-top: 16px;
        color: #1d4ed8;
        font-weight: 700;
        font-size: 13px;
      }
      .da-error {
        color: #9a3412 !important;
        background: #fff7ed;
        border: 1px solid #fdba74;
        padding: 12px;
        border-radius: 8px;
      }
      .da-confirmado {
        border-color: #86efac;
        background: #f0fdf4;
      }
      .da-confirmado h2 {
        color: #166534;
      }
      @media (max-width: 750px) {
        .da-summary-grid {
          grid-template-columns: 1fr;
        }
        .da-summary-card {
          padding: 20px;
        }
      }
    `,
  ],
})
export class SolicitudEnvioComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly servicio = inject(EnvioService);
  private readonly borradores = inject(SolicitudBorradorService);
  borrador = this.borradores.obtener();
  enviando = false;
  validandoSesion = false;
  error = '';
  creado: Envio | null = null;

  ngOnInit(): void {
    this.comprobarCliente();
  }

  private comprobarCliente(): void {
    if (!this.borrador) return;
    this.validandoSesion = true;
    this.http
      .get<{ usuarioId: number }>(`${environment.apiUrl}/api/v1/auth/me`)
      .pipe(
        finalize(() => {
          this.validandoSesion = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (sesion) => {
          if (sesion.usuarioId !== this.borrador?.paquete.clienteId) {
            this.borradores.limpiar();
            this.borrador = null;
            this.error = 'La cotización correspondía a otra cuenta. Volvé a cotizar.';
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.error = 'No se pudo validar tu sesión. Volvé a iniciar sesión.';
          this.cdr.markForCheck();
        },
      });
  }

  confirmar(): void {
    if (!this.borrador || this.enviando || this.validandoSesion) return;
    this.error = '';
    this.enviando = true;
    this.servicio
      .solicitar({
        claveSolicitud: this.borrador.claveSolicitud,
        paquete: this.borrador.paquete,
        tarifaId: this.borrador.opcion.tarifaId,
        precioAceptado: this.borrador.opcion.precio,
      })
      .pipe(
        finalize(() => {
          this.enviando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (envio) => {
          this.creado = envio;
          this.borradores.limpiar();
          this.borrador = null;
          this.cdr.markForCheck();
        },
        error: (e: HttpErrorResponse) => {
          this.error =
            e.status === 409
              ? 'El precio o la opción ya no están vigentes. Volvé a cotizar para aceptar el precio actualizado.'
              : e.status === 401 || e.status === 403
                ? 'Tu sesión venció o no tenés permisos. Iniciá sesión nuevamente.'
                : e.status === 0 || e.status >= 500
                  ? 'No se pudo confirmar la respuesta del servidor. La solicitud podría haberse registrado. Reintentá con el mismo botón; no se duplicará.'
                  : 'No se pudo solicitar el envío. ' + textoDeError(e);
          this.cdr.markForCheck();
        },
      });
  }
}
