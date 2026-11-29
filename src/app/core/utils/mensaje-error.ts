import { HttpErrorResponse } from '@angular/common/http';

const MENSAJES_POR_CODIGO: Record<number, string> = {
  0: 'No se pudo conectar con el servidor. Revisá que el backend esté encendido.',
  400: 'Los datos enviados no son válidos.',
  401: 'Tu sesión venció. Ingresá de nuevo para continuar.',
  403: 'No tenés permiso para realizar esta acción.',
  404: 'No se encontró lo que pediste.',
  409: 'La operación no se puede realizar en el estado actual.',
  500: 'El servidor tuvo un problema. Probá de nuevo en unos minutos.',
  502: 'No se pudo conectar con el servidor. Revisá que el backend esté encendido.',
  503: 'El servidor no está disponible en este momento.',
  504: 'El servidor tardó demasiado en responder. Probá de nuevo.'
};

/**
 * Convierte un error HTTP en un texto legible para mostrar en pantalla.
 * Prioridad: 1) mensaje propio para ese código, 2) mensaje que mande el backend
 * en el cuerpo del error, 3) mensaje genérico según el código.
 */
export function textoDeError(err: unknown, propios: Record<number, string> = {}): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado.';
  }

  const propio = propios[err.status];
  if (propio) {
    return propio;
  }

  const cuerpo = err.error;
  const delServidor =
    typeof cuerpo === 'object' && cuerpo !== null ? (cuerpo.message ?? cuerpo.mensaje) : null;
  if (typeof delServidor === 'string' && delServidor.trim() && err.status < 500) {
    return delServidor;
  }

  return MENSAJES_POR_CODIGO[err.status] ?? 'Ocurrió un error inesperado. Probá de nuevo.';
}