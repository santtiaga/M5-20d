# G30 F90 renderer development

The installable cluster theme is maintained in `themes/g30-f90/theme.json` and compiled into `apps/idv7lol` with `npx tsx tools/build/build-mgu-themes.ts`.

Vehicle target: BMW G31 LCI 520d MHEV, B47D20B, Stage 1, 245 hp / 528 Nm, 8HP51, RWD.

## Nonlinear tachometer architecture

An earlier iteration combined the nonlinear arc fill, zones, glow, and needle into a single `TACHOMETER_FS` fragment uber-shader. On the BMW iDrive 7 KOMBI (RAMSES 19), heavy combined shaders trigger the KOMBI render-loop watchdog and cause repeated instrument cluster restarts (see `docs/architecture/RENDERER.md`).

The rewritten compiler keeps one small, car-tested shader per piece:

- `arc-band`: receives pre-mapped angular zone boundaries (`u_zone`) and redline (`u_red`) computed at compile time, and receives the CPU-mapped `u_value` from `apps/idv7lol/engine.js` (`mapScale`).
- `arc-ticks`: draws the 0–5000 rpm nonlinear major/minor ticks and numerals (`0`–`5`) using `u_scale` (falling back to linear whenever `u_scale.z <= 0.0`).
- `needle`: receives the CPU-mapped `u_angle` from `apps/idv7lol/engine.js`, keeping the arc fill tip and needle synchronized at 60 Hz with zero extra GPU shader cost.

## 48 V MHEV signals

The current vehicle signal catalog exposes engine RPM, speed, torque, power, boost, oil/coolant temperature, gearbox oil temperature, gear, gearbox mode (`D`/`S`/`M`), and drive mode. It does not currently expose BATT48 / PCU48 data; that requires a dedicated read-only UDS/SOME-IP probe on the vehicle and must not be simulated as live data.
