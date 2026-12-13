# DETOURER_NOEL.PS1 : les images de la luge (chapitre 3), dessinees sur
# fond magenta. Le magenta devient transparent, bords compris, et on
# reduit par 3 : c'est a peu pres leur taille a l'ecran.
param([string]$Racine = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = "Stop"
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging;
public static class Magenta {
  // zone = la partie gardee ; sol > 0 : on efface le trait de sol dessine sous la rangee du haut
  public static string Faire(string src, string dst, int zx, int zy, int zl, int zh, int k, int solHaut, int solBas) {
    using (var b = new Bitmap(src)) { if (zl == 0) { zl = b.Width; zh = b.Height; }
      var f = b.GetPixel(4, 4); double fm = Math.Min(f.R, f.B) - f.G; int L = zl / k, H = zh / k;
      using (var o = new Bitmap(L, H, PixelFormat.Format32bppArgb)) {
        for (int y = 0; y < H; y++) for (int x = 0; x < L; x++) { double A = 0, R = 0, G = 0, B = 0;
          for (int j = 0; j < k; j++) for (int i = 0; i < k; i++) { int sy = zy + y * k + j; if (solHaut > 0 && sy >= solHaut && sy < solBas) continue;
            var c = b.GetPixel(zx + x * k + i, sy); double m = (Math.Min(c.R, c.B) - c.G) / fm;
            double a = 1 - Math.Max(0, Math.Min(1, (m - 0.12) / 0.7)); if (a <= 0.02) continue;
            double t = Math.Max(0, Math.Min(1, m)); // on retire la part de magenta
            double r = c.R, g = c.G, v = c.B; if (m > 0.12) { r = (c.R - t * f.R) / Math.Max(0.15, 1 - t); g = (c.G - t * f.G) / Math.Max(0.15, 1 - t); v = (c.B - t * f.B) / Math.Max(0.15, 1 - t); }
            A += a; R += a * Math.Max(0, Math.Min(255, r)); G += a * Math.Max(0, Math.Min(255, g)); B += a * Math.Max(0, Math.Min(255, v)); }
          if (A > 0) { double al = A / (k * k); al = al < 0.25 ? 0 : al; if (al > 0) o.SetPixel(x, y, Color.FromArgb((int)(al * 255), (int)(R / A), (int)(G / A), (int)(B / A))); } }
        o.Save(dst, ImageFormat.Png); return L + "x" + H; } } }
}
'@
$d = Join-Path $Racine "assets\noel"
"sapin_couche : " + [Magenta]::Faire((Join-Path $d "sapin_couche_source.jpg"), (Join-Path $d "sapin_couche.png"), 200, 345, 1608, 453, 3, 0, 0)
"obstacles : " + [Magenta]::Faire((Join-Path $d "obstacles_source.jpg"), (Join-Path $d "obstacles.png"), 0, 0, 2000, 1000, 2, 407, 440)
