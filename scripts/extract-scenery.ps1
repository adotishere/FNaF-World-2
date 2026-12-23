$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
public static class SceneryAtlas {
    public static void Extract(string input, string output) {
        var ids = new string[][] {
            new [] {"bush_hills","bush_woods","bush_lake","rock_snow","rock_dark"},
            new [] {"rock_mine","rock_halloween","rock_christmas","chest","chest_open"},
            new [] {"arcade","fountain","glitch_tree","clocktower","pumpkin"},
            new [] {"xmas_tree","portal_core","portal_secret","terminal","terminal_done"}
        };
        using(var atlas = new Bitmap(input)) {
            for(int row=0;row<4;row++) for(int col=0;col<5;col++) {
                int left=(int)Math.Round(col*atlas.Width/5.0),right=(int)Math.Round((col+1)*atlas.Width/5.0);
                int[] ys={0,266,545,830,atlas.Height};
                if(col==3)ys[2]=532;
                int top=ys[row],bottom=ys[row+1];
                int minX=right,minY=bottom,maxX=left,maxY=top;
                for(int y=top;y<bottom;y++)for(int x=left;x<right;x++) {
                    var color=atlas.GetPixel(x,y);
                    if(color.A>=24){minX=Math.Min(minX,x);maxX=Math.Max(maxX,x);minY=Math.Min(minY,y);maxY=Math.Max(maxY,y);}
                }
                if(minX>=maxX||minY>=maxY)throw new Exception("Empty cell "+ids[row][col]);
                // Tight transparent crop with a small safe border; drop faint RGB noise left by the atlas.
                int w=maxX-minX+1,h=maxY-minY+1,pad=3;
                using(var sprite=new Bitmap(w+pad*2,h+pad*2,PixelFormat.Format32bppArgb)) {
                    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
                        var color=atlas.GetPixel(minX+x,minY+y);
                        if(color.A>=12)sprite.SetPixel(x+pad,y+pad,color);
                    }
                    string file=Path.Combine(output,ids[row][col]+".png");
                    sprite.Save(file,ImageFormat.Png);
                    Console.WriteLine("{0}: {1}x{2}",ids[row][col],sprite.Width,sprite.Height);
                }
            }
        }
    }
}
"@
$out=Join-Path (Get-Location) 'assets/scenery'
New-Item -ItemType Directory -Force $out | Out-Null
[SceneryAtlas]::Extract((Resolve-Path 'assets/environment-atlas.png').Path,$out)
