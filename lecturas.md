# Lecturas del medidor de FP

Las tomé del puerto serie del ESP32 (COM3, 115200), con el programa que el ESP32 ya tenía cargado.

## 26 nov 2026, en la PCB (ESP32 de 38 pines, ACS712-30A, módulos conectados por cables dupont)

### Sin 120 V (ZMPT101B y ACS712 conectados)
15 s, 17 lecturas, 0 reinicios.

| | Valor |
|---|---|
| V | 4.8 V (4.2 – 5.2); es ruido, no hay red |
| I | 0.000 A |
| FP | 0.000 |

### Con 120 V y el motor girando
15 s, 17 lecturas, 0 reinicios.

| | Promedio | Mín | Máx |
|---|---|---|---|
| V | 106.9 V | 106.7 | 107.1 |
| I | 0.134 A | 0.133 | 0.136 |
| P | 10.3 W | | |
| S | 14.3 VA | 14.2 | 14.5 |
| Q | 9.9 VAR | 9.8 | 10.1 |
| **FP** | **0.72** | 0.71 | 0.73 |
| φ | 44.0° | 43.5 | 44.6 |

Para llegar a FP ≥ 0.95 faltan ~6.5 VAR: un capacitor de ~2 µF 250 VAC en paralelo con el motor (después del ACS712) daría ~0.99.

### Segunda toma, motor girando (20 s, 23 lecturas, 0 reinicios; crudo en lecturas_serie_crudo.txt)

| | Promedio | Mín | Máx |
|---|---|---|---|
| V | 106.0 V | 105.8 | 106.1 |
| I | 0.132 A | 0.131 | 0.133 |
| P | 10.3 W | 10.2 | 10.4 |
| S | 14.0 VA | 13.9 | 14.1 |
| Q | 9.55 VAR | 9.4 | 9.7 |
| **FP** | **0.731** | 0.727 | 0.737 |
| φ | 43.0° | 42.5 | 43.4 |

### Comparación con el wattímetro (mismo momento, motor girando)
Confirmado por el usuario: la corriente del wattímetro es **0.379 A** (antes se dictó 7.39 y 0.739 por error).

| | Wattímetro | Placa | Factor para corregir |
|---|---|---|---|
| V | 116 V | 106.0 V | ×1.094 en VCAL (ej. 0.45 → 0.492) |
| I | 0.379 A | 0.132 A | ×2.87 en ICAL |

El FP no cambia con VCAL ni ICAL (se cancelan): P ≈ 10.3 × 1.094 × 2.87 ≈ 32 W y S ≈ 116 × 0.379 ≈ 44 VA, así que el FP sigue en ≈ 0.73. Falta ver los W o el PF del wattímetro para confirmarlo.
Con los valores corregidos, Q ≈ 30 VAR. Capacitor de 250 VAC en paralelo con el motor (después del ACS712): 4 µF → FP ≈ 0.96; **5 µF → ≈ 0.99**; 6 µF → ≈ 1.00, justo al borde de capacitivo. (El "2 µF" de antes estaba calculado con la corriente mal medida.)
La corriente cuadra mejor con la prueba cruda si el divisor R1/R2 baja menos de lo debido (~0.95 en vez de 2/3), igual que lo sugiere el centro de 2817: revisar R1 (10k, café-negro-naranja) y medir GPIO35 con multímetro.

### Tercera toma, motor girando, todavía SIN la calibración nueva (20 s, 23 lecturas, 0 reinicios; crudo en lecturas_serie_crudo_2.txt)

| | Promedio | Mín | Máx | Con la corrección (V ×1.094, I ×2.87) |
|---|---|---|---|---|
| V | 104.0 V | 103.8 | 104.3 | ~113.8 V |
| I | 0.128 A | 0.128 | 0.129 | ~0.368 A |
| P | 10.1 W | 10.0 | 10.2 | ~31.7 W |
| S | 13.4 VA | 13.2 | 13.4 | ~41.9 VA |
| Q | 8.7 VAR | 8.6 | 8.8 | ~27 VAR |
| **FP** | **0.758** | 0.753 | 0.760 | 0.758 (no cambia) |
| φ | 40.7° | 40.5 | 41.2 | |

Además del renglón completo, el programa imprime "phi=40.3" suelto miles de veces (2976 líneas en 20 s): hay un print de más en el código.

### FP de referencia (26 nov 2026)
El wattímetro y un sistema de medición profesional dan **FP 0.95 – 1.00** con el mismo motor, estable.
La placa da 0.72 – 0.77, o sea que **la placa mide el FP mal**: le sobra un desfase de ~25–30° entre voltaje y corriente.
Lo más probable es el desfase propio del módulo ZMPT101B (transformador + filtro del amplificador), que no se corrigió.
Consecuencias:
- La P de la placa sale baja (P = S·cos φ): con la referencia, P ≈ 114.4 × 0.368 × 0.97 ≈ 41 W, no 32 W.
- **El motor no necesita capacitor.** Lo de 2 µF / 5 µF de arriba está mal: agregarlo lo pasaría a capacitivo.
- Falta: calibrar la fase en el código (retrasar o adelantar la señal de voltaje unas decenas de muestras hasta que, con el motor, la placa marque lo mismo que el wattímetro).

### Prueba cruda (foto del Monitor Serie, mismo día)
- ZMPT101B: centro ≈ 1890, pico a pico ≈ 695–739. OK.
- ACS712: centro ≈ 2817 (esperado ~1900–2000), pico a pico ≈ 129–136. **Centro alto: revisar R1 (10k) y que R2 haga contacto con GND.** R2 leída rojo-negro-naranja-rojo = 20k.

## Antes (del documento "PCB del medidor y corrector de factor de potencia (ESP32)", 20 nov 2026)
- ACS712-30A: 133 cuentas de pico a pico con el motor, contra 48 sin él.
- Voltaje de la red medido con multímetro: 110.9 V, con VCAL ≈ 0.45.
- No había FP, corriente ni potencia anotados.
