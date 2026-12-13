import { describe, expect, it } from 'vitest';
import { formatearMontoArs, MontoArsPipe } from './monto-ars.pipe';

describe('formato global de montos ARS', () => {
  it('incluye espacio y separadores locales', () => {
    expect(formatearMontoArs(1608)).toBe('ARS 1.608,00');
    expect(formatearMontoArs(1815.5)).toBe('ARS 1.815,50');
    expect(new MontoArsPipe().transform(0)).toBe('ARS 0,00');
    expect(new MontoArsPipe().transform(0.001, 3, 6)).toBe('ARS 0,001');
  });
  it('nunca presenta valores nulos como dinero', () => {
    expect(formatearMontoArs(null)).toBe('ARS —');
  });
});
