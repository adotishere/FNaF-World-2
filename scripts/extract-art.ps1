$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.Drawing.Drawing2D; using System.IO;
public static class GameArtAtlas {
  public static void Extract(string input, string output, string[] ids, bool sprites) {
    using(var atlas = new Bitmap(input)) {
      for(int i=0;i<ids.Length;i++){
        int col=i%4,row=i/4,x0=(int)Math.Round(col*atlas.Width/4.0),x1=(int)Math.Round((col+1)*atlas.Width/4.0);
        int y0=(int)Math.Round(row*atlas.Height/4.0),y1=(int)Math.Round((row+1)*atlas.Height/4.0);
        if(sprites){
          bool sheetB=Path.GetFileNameWithoutExtension(input)=="enemies-b";
          int[] bounds=sheetB?new[]{0,300,599,888,1247}:new[]{0,292,595,890,1247};
          if(!sheetB && col==3)bounds[3]=888;
          y0=(int)Math.Round(bounds[row]*atlas.Height/1247.0);
          y1=(int)Math.Round(bounds[row+1]*atlas.Height/1247.0);
          int cutoff=sheetB?100:25;
          int l=x1,r=x0,t=y1,b=y0;
          for(int y=y0;y<y1;y++)for(int x=x0;x<x1;x++){if(atlas.GetPixel(x,y).A>=cutoff){l=Math.Min(l,x);r=Math.Max(r,x);t=Math.Min(t,y);b=Math.Max(b,y);}}
          if(l>=r||t>=b)throw new Exception("Missing sprite "+ids[i]);
          var sw=r-l+1;var sh=b-t+1;
          using(var cropped=new Bitmap(sw,sh,PixelFormat.Format32bppArgb)){
            for(int y=0;y<sh;y++)for(int x=0;x<sw;x++){var p=atlas.GetPixel(l+x,t+y);if(p.A>=cutoff){if(sheetB)p=Color.FromArgb(Math.Min(255,(p.A-85)*255/170),p.R,p.G,p.B);cropped.SetPixel(x,y,p);}}
            using(var dest=new Bitmap(256,256,PixelFormat.Format32bppArgb)){
              using(var g=Graphics.FromImage(dest)){
                g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.PixelOffsetMode=PixelOffsetMode.HighQuality;
                float scale=Math.Min(246f/sw,246f/sh);int w=(int)Math.Round(sw*scale),h=(int)Math.Round(sh*scale);
                g.DrawImage(cropped,new Rectangle((256-w)/2,(256-h)/2,w,h));
              }
              dest.Save(Path.Combine(output,ids[i]+".png"),ImageFormat.Png);
            }
          }
        }else{
          // A small inset keeps adjacent panel artwork out of each rectangular tile.
          int pad=3;
          using(var dest=new Bitmap(x1-x0-2*pad,y1-y0-2*pad,PixelFormat.Format24bppRgb)){
            using(var g=Graphics.FromImage(dest)){g.DrawImage(atlas,new Rectangle(0,0,dest.Width,dest.Height),new Rectangle(x0+pad,y0+pad,dest.Width,dest.Height),GraphicsUnit.Pixel);}
            dest.Save(Path.Combine(output,ids[i]+".jpg"),ImageFormat.Jpeg);
          }
        }
      }
      Console.WriteLine("{0}: {1} assets from {2}x{3}",output,ids.Length,atlas.Width,atlas.Height);
    }
  }
}
"@
New-Item -ItemType Directory -Force assets/art-atlases | Out-Null
$jobs=@(
 @{name='enemies-a';folder='enemies';sprite=$true;ids=@('gear_rat','mechrab','chopper_bot','snow_cone','quarry_crab','lily_frog','ballboy','gold_endo','tomb_ghost','sub_bug','mine_endo','pixel_wisp','red_shade','boss_hopper','boss_timber','boss_frost')},
 @{name='enemies-b';folder='enemies';sprite=$true;ids=@('boss_mad_endo','boss_pork','boss_buba','boss_dread','boss_malware','boss_nullbear','boss_redbear','boss_cog','boss_warden','boss_yeti','boss_pearl','boss_auto','boss_geist','boss_jackoking','boss_krampus')},
 @{name='world-ground';folder='world-ground';sprite=$false;ids=@('hills','woods','subtunnel','dusting','lake','redlake','funhouse','circus','yard','mine','flipside','geist','halloween','christmas','path','water')},
 @{name='skin-materials';folder='skin-materials';sprite=$false;ids=@('sepia_retro','mint_fresh','bubblegum','midnight','golden_chrome','cyber_cyan','shadow_void','toxic_slime','neon_synth','inferno_lava','frost_prism','rainbow_glitch','omega_gold','hyperflip_cosmic','diamond_holo')},
 @{name='battle-backgrounds';folder='battle-backgrounds';sprite=$false;ids=@('hills','woods','subtunnel','dusting','lake','redlake','funhouse','circus','yard','mine','flipside','geist','halloween','christmas')}
)
foreach($j in $jobs){
 $encoded=Join-Path (Get-Location) ('assets/'+$j.name+'.b64')
 $atlas=Join-Path (Get-Location) ('assets/art-atlases/'+$j.name+'.png')
 if(Test-Path $encoded){[IO.File]::WriteAllBytes($atlas,[Convert]::FromBase64String([IO.File]::ReadAllText($encoded)));Remove-Item -LiteralPath $encoded}
 if(Test-Path $atlas){$dest=Join-Path (Get-Location) ('assets/'+$j.folder);New-Item -ItemType Directory -Force $dest | Out-Null;[GameArtAtlas]::Extract($atlas,$dest,[string[]]$j.ids,$j.sprite)}
}
