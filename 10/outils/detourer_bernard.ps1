# Detoure la planche de Bernard : tout le blanc relie au bord devient
# transparent, avec les petits jours sous les bras (le contour noir ferme protege les yeux et le museau).
#   powershell -ExecutionPolicy Bypass -File detourer_bernard.ps1
$d = Join-Path (Split-Path $PSScriptRoot -Parent) "assets\peluches"
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Collections.Generic; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Detoure { public static string Go(string src, string dst) {
  using (var s = new Bitmap(src)) using (var b = s.Clone(new Rectangle(0,0,s.Width,s.Height), PixelFormat.Format32bppArgb)) {
    int L=b.Width,H=b.Height; var k=b.LockBits(new Rectangle(0,0,L,H),ImageLockMode.ReadWrite,PixelFormat.Format32bppArgb);
    var p=new byte[L*H*4]; Marshal.Copy(k.Scan0,p,0,p.Length); var vu=new bool[L*H];
    Func<int,bool> blanc=i=>Math.Min(p[i*4],Math.Min(p[i*4+1],p[i*4+2]))>=215;
    Func<int,List<int>> remplir=dep=>{ var l=new List<int>(); var q=new Stack<int>(); q.Push(dep); vu[dep]=true;
      while(q.Count>0){int i=q.Pop(); l.Add(i); int x=i%L,y=i/L; int[] v={x>0?i-1:-1,x<L-1?i+1:-1,y>0?i-L:-1,y<H-1?i+L:-1};
        foreach(int j in v) if(j>=0&&!vu[j]&&blanc(j)){vu[j]=true;q.Push(j);} } return l; };
    string r="";
    for(int i=0;i<L*H;i++) if(!vu[i]&&blanc(i)){ var l=remplir(i); bool bord=false; foreach(int j in l){int x=j%L,y=j/L; if(x==0||y==0||x==L-1||y==H-1){bord=true;break;}}
      if(bord||l.Count>100) foreach(int j in l) p[j*4+3]=0; else if(l.Count>60) r+="["+(i%L)+","+(i/L)+" : "+l.Count+"] "; }
    Marshal.Copy(p,0,k.Scan0,p.Length); b.UnlockBits(k); b.Save(dst,ImageFormat.Png); return L+"x"+H+" ; blancs enfermes : "+r; } } }
'@
[Detoure]::Go("$d\bernard_planche_2d.jpg", "$d\bernard_planche_2d-apercu.png")
