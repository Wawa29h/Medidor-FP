# Lee el ESP32 por el puerto serie y guarda cada linea con su hora en ..\datos\serie.log
# Lo usa el dashboard (servir.js lee ese archivo). Para cortarlo: cerrar la ventana o matar el proceso.
# powershell -ExecutionPolicy Bypass -File leer_serie.ps1 [-Puerto COM3]
param([string]$Puerto = 'COM3', [int]$Baud = 115200)
$dir = Join-Path (Split-Path $PSScriptRoot -Parent) 'datos'
New-Item -ItemType Directory -Force $dir | Out-Null
$log = Join-Path $dir 'serie.log'
$sw = New-Object System.IO.StreamWriter($log, $true, [Text.Encoding]::UTF8); $sw.AutoFlush = $true
while ($true) {
  $p = New-Object System.IO.Ports.SerialPort $Puerto, $Baud
  $p.ReadTimeout = 2000; $p.NewLine = "`n"; $p.DtrEnable = $false; $p.RtsEnable = $false
  try {
    $p.Open()
    $sw.WriteLine("$(Get-Date -Format o);#conectado $Puerto")
    while ($true) {
      try { $l = $p.ReadLine().Trim() } catch [System.TimeoutException] { continue }
      $l = $l -replace '[^\x20-\x7E]', ''
      if ($l) { $sw.WriteLine("$(Get-Date -Format o);$l") }
    }
  } catch {
    $sw.WriteLine("$(Get-Date -Format o);#error $($_.Exception.Message)")
    try { $p.Close() } catch {}
    Start-Sleep -Seconds 2   # el puerto se libero (carga de programa, USB desconectado): reintenta
  }
}
