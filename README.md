# Medidor y corrector de factor de potencia (ESP32)

PCB de una cara (100 x 100 mm, para planchar) con ESP32 de 38 pines, ZMPT101B (voltaje), ACS712-30A (corriente), LCD I2C, 4 LEDs, pulsador y conector para modulo de 4 reles. El 120 V entra a la placa por borneras KF7.62 con fusible de 1 A.

## Carpetas
- `MedidorFP.sch` / `MedidorFP.brd`: esquema y placa (formato EAGLE, abre en Fusion Electronics).
- `MedidorFP_PARA_IMPRIMIR.pdf`, `MedidorFP_PLANCHADO.pdf`: hojas 1:1 para planchar, lista de materiales, cableado de 120 V y pruebas.
- `MedidorFP_3D.html`: vista 3D, simulador y prueba de cortos.
- `dashboard.html`: tablero en vivo (FP, V, I, P, Q, LEDs) que lee el ESP32 por el puerto serie.
- `codigo/medidor_fp/`: programa del ESP32 (calibrado contra wattimetro el 26/nov/2026).
- `herramientas/`: scripts de Node que generan, rutean y verifican la placa; `servir.js` + `leer_serie.ps1` para el dashboard.
- `datos/`, `lecturas.md`: lecturas tomadas.
- `version_*`: versiones anteriores de la placa.

## Dashboard
```
powershell -ExecutionPolicy Bypass -File herramientas/leer_serie.ps1   # deja leyendo COM3
node herramientas/servir.js                                            # http://localhost:8137/
```

## Notas importantes
- ACS712 y ZMPT101B: la huella de la placa esta invertida respecto a estos modulos; se conectan con cables dupont (VCC arriba, GND abajo).
- Cuidado con el puente JP4 (5 V) junto al GPIO4 del ESP32: no dejar estano entre ellos.

## Calibracion (26/nov/2026)
Contra wattimetro (114.4 V, 0.368 A, FP 0.99): VCAL 0.4914, ICAL 0.0183 (ACS712-30A) y FASE -12 muestras.
El ZMPT101B desfasa su salida ~38 grados; sin la correccion de FASE el FP salia ~0.77.
Los ajustes se cambian desde el panel derecho del dashboard o por el Monitor Serie (`fase N`, `vcal X`, `ical X`, `barrido`, `info`) y quedan guardados en el ESP32.
