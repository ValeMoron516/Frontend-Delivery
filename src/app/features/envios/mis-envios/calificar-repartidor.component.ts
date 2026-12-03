import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RepartidoresService } from '../../../core/services/repartidores.service';
import { CalificacionRecibida } from '../../../core/models/repartidor.model';

@Component({
  selector: 'app-calificar-repartidor', standalone: true, imports: [CommonModule, FormsModule],
  styles: [`
    .cr-box{border-top:1px solid #e9eff8;margin-top:18px;padding-top:16px}
    .cr-box h3{font-size:14px;color:#143259;margin:0 0 4px}
    .cr-box p{font-size:12px;color:#667892;margin:0 0 10px}
    .cr-stars{display:flex;gap:4px;margin-bottom:10px}
    .cr-star{font-size:28px;line-height:1;background:none;border:0;cursor:pointer;color:#c9d6ea;padding:2px}
    .cr-star.on{color:#ffc83d}
    .cr-star:disabled{cursor:default}
    .cr-box textarea{width:100%;box-sizing:border-box;resize:vertical;border:1px solid #bed0ee;border-radius:10px;padding:10px;font:inherit;font-size:13px;margin-bottom:10px}
    .cr-btn{font:inherit;font-size:13px;font-weight:700;color:#fff;background:#2563eb;border:0;border-radius:10px;padding:10px 16px;cursor:pointer}
    .cr-btn:disabled{opacity:.55;cursor:not-allowed}
    .cr-err{color:#a13f20;font-size:13px;margin-top:8px}
    .cr-done{font-size:13px;color:#4c6381}
    .cr-done .cr-stars{margin-bottom:4px}
    .cr-estado{display:inline-block;font-size:11px;font-weight:750;padding:4px 10px;border-radius:30px;margin-top:8px;background:#fff6db;color:#94620e}
    .cr-estado.aprobada{background:#e6f8ee;color:#177342}
    .cr-estado.rechazada{background:#fdecec;color:#a02a2a}
  `],
  template: `
  <div class="cr-box" *ngIf="!cargando">
    <ng-container *ngIf="existente; else formulario">
      <div class="cr-done">
        <h3>Tu calificación al repartidor</h3>
        <div class="cr-stars" [attr.aria-label]="existente.estrellas + ' de 5 estrellas'">
          <span class="cr-star" [class.on]="i <= existente.estrellas" *ngFor="let i of [1,2,3,4,5]">★</span>
        </div>
        <span *ngIf="existente.comentarioAnonimo">“{{ existente.comentarioAnonimo }}”</span>
        <div>
          <span class="cr-estado" [class.aprobada]="existente.estadoModeracion === 'APROBADA'" [class.rechazada]="existente.estadoModeracion === 'RECHAZADA'">{{ textoEstado(existente) }}</span>
        </div>
      </div>
    </ng-container>
    <ng-template #formulario>
      <h3>Calificá al repartidor</h3>
      <p>Tu opinión es anónima: el repartidor ve las estrellas y el comentario, no tu nombre. Si escribís un comentario, un administrador lo revisa antes de publicarlo.</p>
      <div class="cr-stars" role="radiogroup" aria-label="Estrellas">
        <button type="button" class="cr-star" *ngFor="let i of [1,2,3,4,5]" [class.on]="i <= estrellas"
          [disabled]="enviando" (click)="estrellas = i" [attr.aria-label]="i + (i === 1 ? ' estrella' : ' estrellas')">★</button>
      </div>
      <textarea [(ngModel)]="comentario" maxlength="300" rows="2" placeholder="Comentario (opcional)" [disabled]="enviando"></textarea>
      <button type="button" class="cr-btn" [disabled]="!estrellas || enviando" (click)="enviar()">{{ enviando ? 'Enviando…' : 'Enviar calificación' }}</button>
      <p class="cr-err" *ngIf="error" role="alert">{{ error }}</p>
    </ng-template>
  </div>`
})
export class CalificarRepartidorComponent implements OnInit {
  @Input({ required: true }) envioId!: number;
  @Input({ required: true }) repartidorId!: number;
  private readonly api = inject(RepartidoresService);
  private readonly cd = inject(ChangeDetectorRef);
  existente: CalificacionRecibida | null = null;
  cargando = true;
  enviando = false;
  estrellas = 0;
  comentario = '';
  error = '';

  ngOnInit(): void {
    this.api.calificacionDeEnvio(this.envioId).subscribe({
      next: c => { this.existente = c; this.cargando = false; this.cd.markForCheck(); },
      error: () => { this.existente = null; this.cargando = false; this.cd.markForCheck(); }
    });
  }

  textoEstado(c: CalificacionRecibida): string {
    if (c.estadoModeracion === 'PENDIENTE') return 'En revisión: todavía no se muestra al repartidor';
    if (c.estadoModeracion === 'RECHAZADA') return 'No aprobada por la administración';
    return 'Aprobada y publicada';
  }

  enviar(): void {
    if (!this.estrellas || this.enviando) return;
    this.enviando = true; this.error = ''; this.cd.markForCheck();
    this.api.calificar(this.repartidorId, this.envioId, this.estrellas, this.comentario.trim()).subscribe({
      next: c => { this.existente = c; this.enviando = false; this.cd.markForCheck(); },
      error: (e: unknown) => {
        const estado = e instanceof HttpErrorResponse ? e.status : 0;
        this.error = estado === 409 ? 'Este envío ya fue calificado o todavía no figura como entregado.'
          : estado === 403 ? 'Solo quien pidió el envío puede calificarlo.'
          : estado === 0 ? 'No hay conexión con el servidor.'
          : 'No pudimos enviar tu calificación. Probá de nuevo.';
        this.enviando = false; this.cd.markForCheck();
      }
    });
  }
}