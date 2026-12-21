# Spare-Parts Breadboard Guide (`5T -> 6T -> 8T -> 10T` = `29T` / `0x1D`)

Low-voltage (`5 V` USB DC) bring-up notes for grounding the `aeiou-y-cube` logic ladder without SPICE simulation.

## 1. Taming DC & AC Drift First
- **Power rail (`5 V` regulated DC):** Add one `10 uF` electrolytic capacitor across `+5 V` and `GND` (stripe to `GND`) and one `100 nF` ceramic capacitor right next to the `555` timer pins.
- **No floating inputs (prevents DC drift):** Tie every switched input to `GND` through a `10 kOhm` pull-down resistor when open.
- **ESP32 12-bit ADC bridge (`3.3 V` max):** Divide any `5 V` logic signal with `10 kOhm` (series) and `18 kOhm` (to `GND`) before reading it on an ESP32 ADC pin (`~3.21 V` max).
- **Speaker AC coupling:** Put a `10 uF` capacitor and `220 Ohm` resistor in series with any small speaker so DC cannot sit across the voice coil.

## 2. Four-Stage Anchor Ladder (`5 + 6 + 8 + 10 = 29 = 0x1D`)
- **`5T` (entry anchor):** Stand-alone 5-NPN (`2N2222` / `2N3904`) XOR sink stage (`2 kOhm` input resistors).
- **`6T` (relay):** Buffered 6-NPN XOR stage that sources current cleanly into downstream stages.
- **`8T` (relay):** Four 2-transistor NAND gates wired as XOR.
- **`10T` (closing co-anchor):** Five 2-transistor NOR gates wired as XOR, closing `5T (6T | 8T)* 10T`.
