Add-Type -AssemblyName System.Drawing
$w, $h = 48, 52
$bmp = New-Object Drawing.Bitmap $w, $h
$bmp.MakeTransparent([Drawing.Color]::Black)
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$path = New-Object Drawing.Drawing2D.GraphicsPath
$path.AddEllipse(6, 4, 36, 44)
$brush = New-Object Drawing.Drawing2D.LinearGradientBrush(
  (New-Object Drawing.Rectangle 6, 4, 36, 44),
  [Drawing.Color]::FromArgb(255, 254, 249, 226),
  [Drawing.Color]::FromArgb(255, 176, 116, 42),
  [single]52.0
)
$g.FillPath($brush, $path)
$hilite = New-Object Drawing.SolidBrush([Drawing.Color]::FromArgb(160, 255, 252, 230))
$g.FillEllipse($hilite, 14, 12, 16, 18)
$out = Join-Path $PSScriptRoot "..\src\assets\kernel.png"
$bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
Write-Output "Wrote $out"
