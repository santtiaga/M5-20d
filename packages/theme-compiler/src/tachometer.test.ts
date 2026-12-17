import { describe, expect, it } from 'vitest';
import { createComponent, createEmptyTheme, type Theme } from '@idv7lol/theme-schema';
import { compileTheme, lintShader, SHADERS, validateTheme } from './index.js';

function theme(components: Theme['components']): Theme {
  return { ...createEmptyTheme({ id: 'tachometer-spec', name: 'Tachometer spec' }), components };
}

describe('nonlinear tachometer compilation', () => {
  it('compiles to standard arc-band, arc-ticks and needle pieces with pre-mapped zones and CPU scale', () => {
    const gauge = createComponent('gauge.arc', {
      id: 'tacho',
      x: 500,
      y: 100,
      width: 480,
      height: 480,
      binding: { signal: 'engine.rpm', min: 0, max: 5000 },
      props: {
        scale: { value1: 2000, value2: 4500, position1: 0.32, position2: 0.92 },
        ticks: { major: 5, minor: 1, redlineColor: '$danger' },
        labels: { show: true, divisor: 1000 },
        redline: { show: true, from: 4500, color: '$danger' },
        needle: { show: true },
        fill: {
          zones: [
            { from: 0, to: 2000, color: '$success' },
            { from: 2000, to: 4000, color: '$accent' },
            { from: 4000, to: 4500, color: '$warning' },
            { from: 4500, to: 5000, color: '$danger' },
          ],
        },
      },
    });
    const report = validateTheme(theme([gauge]));
    expect(report.errors).toEqual([]);
    const result = compileTheme(theme([gauge]));
    expect(result.report.errors).toEqual([]);
    if (!result.compiled) throw new Error('theme did not compile');

    const band = result.compiled.pieces.find((p) => p.key === 'tacho:band');
    const ticks = result.compiled.pieces.find((p) => p.key === 'tacho:ticks');
    const needle = result.compiled.pieces.find((p) => p.key === 'tacho:needle');

    expect(band?.shader).toBe('arc-band');
    expect(ticks?.shader).toBe('arc-ticks');
    expect(needle?.shader).toBe('needle');
    expect(result.compiled.pieces.find((p) => p.key === 'tacho:tachometer')).toBeUndefined();
    expect(result.compiled.pieces.find((p) => p.key === 'tacho:track')).toBeUndefined();

    // Zones and redline are pre-mapped into angular fractions at compile time.
    expect(band?.statics.u_red?.[0]).toBeCloseTo(0.92, 6);
    expect(band?.statics.u_zone).toEqual([
      0, 0.32, 1, 0, 0.32, 0.8, 1, 0, 0.8, 0.92, 1, 0, 0.92, 1, 1, 0,
    ]);
    expect(ticks?.statics.u_scale).toEqual([0.4, 0.9, 0.32, 0.92]);
    expect(band?.dynamics).toContainEqual(
      expect.objectContaining({
        kind: 'norm',
        uniform: 'u_value',
        scale: [0.4, 0.9, 0.32, 0.92],
      }),
    );
    expect(needle?.dynamics).toContainEqual(
      expect.objectContaining({
        kind: 'angle',
        uniform: 'u_angle',
        scale: [0.4, 0.9, 0.32, 0.92],
      }),
    );
  });

  it('keeps every built-in shader within GLSL ES 1.00 and uniform limits without an uber-shader', () => {
    expect('tachometer' in SHADERS).toBe(false);
    for (const [kind, src] of Object.entries(SHADERS)) {
      expect(lintShader(src), kind).toEqual([]);
    }
  });
});
