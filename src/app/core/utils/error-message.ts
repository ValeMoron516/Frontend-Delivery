import { HttpErrorResponse } from '@angular/common/http';

/**
 * Convierte un error HTTP en un mensaje para mostrar.
 * `porEstado` permite dar un texto propio a cada código (por ejemplo 409).
 */
export function mensajeDeError(
  err: unknown,
  porEstado: Partial<Record<number, string>> = {}
): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado. Intentá de nuevo.';
  }
  if (err.status === 0) {
    return 'No hay conexión con el servidor. Revisá tu internet e intentá de nuevo.';
  }
  const propio = porEstado[err.status];
  if (propio) return propio;
  if (err.status === 401) return 'Tu sesión venció. Iniciá sesión de nuevo.';
  if (err.status === 403) return 'No tenés permiso para hacer esto.';
  const mensajeServidor = err.error?.message;
  if (err.status < 500 && typeof mensajeServidor === 'string' && mensajeServidor) {
    return mensajeServidor;
  }
  return 'El servidor no pudo completar la operación. Intentá de nuevo en unos minutos.';
}
