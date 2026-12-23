$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
Add-Type -AssemblyName System.Drawing
foreach($job in @(@{name='gear-new';dir='gear-icons'},@{name='vfx-new';dir='attack-effects'})){
  $a=[Drawing.Bitmap]::new((Join-Path (Get-Location) ('assets/art-atlases/'+$job.name+'.png')))
  $dest=Join-Path (Get-Location) ('assets/'+$job.dir);New-Item -ItemType Directory -Force $dest|Out-Null
  for($i=0;$i -lt 16;$i++){$col=$i%4;$row=[math]::Floor($i/4);$x=[int][math]::Round($col*$a.Width/4);$y=[int][math]::Round($row*$a.Height/4);$w=[int][math]::Round(($col+1)*$a.Width/4)-$x;$h=[int][math]::Round(($row+1)*$a.Height/4)-$y;$rect=[Drawing.Rectangle]::new($x+3,$y+3,$w-6,$h-6);$b=$a.Clone($rect,[Drawing.Imaging.PixelFormat]::Format24bppRgb);$b.Save((Join-Path $dest "$i.jpg"),[Drawing.Imaging.ImageFormat]::Jpeg);$b.Dispose()};$a.Dispose()
}
$a=[Drawing.Bitmap]::new((Join-Path (Get-Location) 'assets/art-atlases/hero-new.png'))
for($i=0;$i -lt 2;$i++){
 $w=[int]($a.Width/2);$x0=$i*$w;$b=[Drawing.Bitmap]::new($w,$a.Height,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $minX=$w;$minY=$a.Height;$maxX=0;$maxY=0
 for($y=0;$y -lt $a.Height;$y++){for($x=8;$x -lt ($w-12);$x++){$p=$a.GetPixel($x0+$x,$y);$v=[math]::Max($p.R,[math]::Max($p.G,$p.B));if($v -gt 22){$alpha=[int][math]::Min(255,($v-22)*255/38);$b.SetPixel($x,$y,[Drawing.Color]::FromArgb($alpha,$p.R,$p.G,$p.B));$minX=[math]::Min($minX,$x);$minY=[math]::Min($minY,$y);$maxX=[math]::Max($maxX,$x);$maxY=[math]::Max($maxY,$y)}}}
 $sw=$maxX-$minX+1;$sh=$maxY-$minY+1;$scale=[math]::Min(244/$sw,244/$sh);$dw=[int]($sw*$scale);$dh=[int]($sh*$scale);$out=[Drawing.Bitmap]::new(256,256,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$g=[Drawing.Graphics]::FromImage($out);$g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic;$g.DrawImage($b,[Drawing.Rectangle]::new([int]((256-$dw)/2),[int]((256-$dh)/2),$dw,$dh),[Drawing.Rectangle]::new($minX,$minY,$sw,$sh),[Drawing.GraphicsUnit]::Pixel);$g.Dispose();$path=if($i -eq 0){'assets/sprites/god.png'}else{'assets/enemies/boss_chronarch.png'};$out.Save((Join-Path (Get-Location) $path),[Drawing.Imaging.ImageFormat]::Png);$out.Dispose();$b.Dispose()
};$a.Dispose();Write-Host 'New gear, FX and character artwork extracted.'
