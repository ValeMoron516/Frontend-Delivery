import { Pipe, PipeTransform } from '@angular/core';

/** Un criterio visual para todos los montos; no modifica los valores enviados al servidor. */
const formato = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatearMontoArs(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) return 'ARS —';
  return `ARS ${formato.format(valor)}`;
}

@Pipe({ name: 'montoArs', standalone: true, pure: true })
export class MontoArsPipe implements PipeTransform {
  transform(valor: number | null | undefined, minDecimales = 2, maxDecimales = 2): string {
    if (minDecimales === 2 && maxDecimales === 2) return formatearMontoArs(valor);
    if (valor === null || valor === undefined || !Number.isFinite(valor)) return 'ARS —';
    return `ARS ${new Intl.NumberFormat('es-AR', { minimumFractionDigits: minDecimales, maximumFractionDigits: maxDecimales }).format(valor)}`;
  }
}
