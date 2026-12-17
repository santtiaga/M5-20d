# BMW G30 / G31 F90 M Cluster

Native idv7lol theme source for BMW G31 LCI 520d B47D20B 48V MHEV Stage 1 (245 hp / 528 Nm).

## Tachometer

- Range: 0–5000 rpm (`g30-b47-mhev` profile).
- Nonlinear 270° sweep (`startAngle: 135`, `sweepAngle: 270`):
  - `0–2000 rpm` → 32% of sweep (86.4°)
  - `2000–4500 rpm` → 60% of sweep (162.0°)
  - `4500–5000 rpm` → 8% of sweep (21.6°)
- Zones: green `0–2000`, accent `2000–4000`, yellow `4000–4500`, red `4500–5000`, plus an outer redline arc and redline ticks starting at `4500 rpm`.
- Architecture: uses the standard car-tested `arc-band`, `arc-ticks` (with `u_scale`), and `needle` shaders — **no combined uber-shader**. Zone boundaries and redline are pre-mapped into angular fractions at compile time, while live RPM is mapped through `mapScale()` on the CPU in `apps/idv7lol/engine.js` so the arc fill and needle stay locked together without stressing the KOMBI render loop.

## Vehicle signals

Uses vehicle profile `g30-b47-mhev` and the idv7lol signal catalog: engine RPM, road speed, torque, power (derived from torque × RPM), boost, oil/coolant temperature, transmission gear/mode, transmission oil temperature, fuel level, outside temperature, turn indicators, and clock. Rated 245 hp / 528 Nm are metadata only, not forced live readings.

## 48 V MHEV limitation

The `g30-b47-mhev` profile is modeled as a turbocharged diesel ICE (`HYBRID_SIGNALS` for PHEV/BEV traction batteries remain excluded). No 48 V BATT48 / PCU48 SOC, voltage, current, or power is simulated until verified read-only probes from a real vehicle confirm the diagnostic addresses and DIDs.

## Renderer budget & stability

- Compiles to **31 renderer layers** (well under the 48-layer recommended budget and 64-layer hard limit).
- All components stay cleanly clear of factory reserved zones (`cowl`, `gear-bracket`, `edrive-box`, `glass-corner-*`) and end above the `y = 646` bottom-strip cutoff.
- Requires `cluster-render >= 0.9.0` (shader compilation pacing, `CLOCK_MONOTONIC` DCSM heartbeat, and per-client loss-loop guard/quarantine).

## Install on the car

This theme is bundled directly in `apps/idv7lol` (`g30-f90-b47-mhev`) and set as the default theme. You can also export a `.idv7pkg` from idv7lol Studio (**Build & Deploy → Compile theme → Save for the car (USB)**) and copy it to `idv7lol/themes/` on a USB stick.
