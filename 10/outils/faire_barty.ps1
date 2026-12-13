# FAIRE_BARTY.PS1 : la planche de Barty, tiree de celle de Cakey.
# Barty lui ressemble comme deux gouttes d'eau, sans le gateau ni le chapeau. On remet
# la planche de Cakey a sa vraie resolution (200 x 200 pixels dessines),
# on retire le gateau, puis on agrandit. refaire_peluches.ps1 fait la suite.
param([string]$Racine = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = "Stop"
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Collections.Generic;
public static class Barty {
  const int N = 200, C = 50;
  static Color[,] p = new Color[N, N];
  static bool[,] vide = new bool[N, N];
  static readonly Color O = Color.FromArgb(218,142,74), D = Color.FromArgb(176,98,56);
  static bool Noir(Color c) { return c.R < 60 && c.G < 50; }
  static bool Blanc(Color c) { return c.B > 150; }
  public static void Faire(string src, string jpg, string apercu) {
    using (var b = new Bitmap(src)) { double k = b.Width / (double)N;
      for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) p[x, y] = b.GetPixel((int)((x + .5) * k), (int)((y + .5) * k)); }
    // le fond : tout le clair relie au bord
    var q = new Queue<Point>();
    for (int i = 0; i < N; i++) { q.Enqueue(new Point(i, 0)); q.Enqueue(new Point(i, N - 1)); q.Enqueue(new Point(0, i)); q.Enqueue(new Point(N - 1, i)); }
    while (q.Count > 0) { var a = q.Dequeue(); if (a.X < 0 || a.Y < 0 || a.X >= N || a.Y >= N || vide[a.X, a.Y]) continue;
      var c = p[a.X, a.Y]; if (c.R < 236 || c.G < 236 || c.B < 236) continue; vide[a.X, a.Y] = true;
      q.Enqueue(new Point(a.X + 1, a.Y)); q.Enqueue(new Point(a.X - 1, a.Y)); q.Enqueue(new Point(a.X, a.Y + 1)); q.Enqueue(new Point(a.X, a.Y - 1)); }
    Face(0, 0); Face(0, 1); Face(1, 1); Face(2, 1);
    Enlever(1, 0); Enlever(2, 0); for (int i = 0; i < 4; i++) { Enlever(i, 3); if (i < 3) Enlever(i, 2); }
    // le chapeau : on referme le crane a sa place (mesure case par case)
    // les deux profils egares en bout de marche : refaire_peluches.ps1 les remplace
    for (int y = C; y < 3 * C; y++) for (int x = 3 * C; x < N; x++) vide[x, y] = true;
    TeteDroite(0, 0, 28); TeteDroite(1, 0, 29); TeteDroite(0, 1, 28); TeteDroite(1, 1, 29); TeteDroite(2, 1, 29);
    for (int i = 0; i < 3; i++) TeteDroite(i, 2, 29);
    for (int i = 0; i < 2; i++) { Vider(i, 3, 7, 21); Ligne(i, 3, 8, 21, 28, Color.Black); Vide(i, 3, 8, 29); Ligne(i, 3, 9, 22, 28, O); Ligne(i, 3, 9, 29, 29, Color.Black); Ligne(i, 3, 10, 22, 28, O); }
    Vider(2, 3, 7, 23); Ligne(2, 3, 8, 24, 28, Color.Black); Vide(2, 3, 8, 29); Ligne(2, 3, 9, 24, 28, O); Ligne(2, 3, 9, 29, 29, Color.Black); Ligne(2, 3, 10, 24, 28, O);
    Vider(3, 3, 7, 24); Ligne(3, 3, 8, 25, 28, Color.Black); Ligne(3, 3, 9, 25, 28, O); Ligne(3, 3, 9, 29, 29, Color.Black); Ligne(3, 3, 10, 25, 29, O);
    Vider(2, 0, 8, 25); Ligne(2, 0, 9, 26, 29, Color.Black); Ligne(2, 0, 10, 26, 29, O); Ligne(2, 0, 10, 30, 30, Color.Black); Ligne(2, 0, 11, 26, 30, O); Ligne(2, 0, 11, 31, 31, Color.Black); Ligne(2, 0, 12, 26, 28, O);
    Ecrire(jpg, 10, true); Ecrire(apercu, 10, false);
  }
  static void Vide(int cx, int cy, int y, int x) { vide[cx * C + x, cy * C + y] = true; }
  static void Ligne(int cx, int cy, int y, int a, int b, Color c) { for (int x = a; x <= b; x++) { p[cx * C + x, cy * C + y] = c; vide[cx * C + x, cy * C + y] = false; } }
  // tout ce qui est au-dessus de la ligne y, puis la ligne y elle-meme a partir de x
  static void Vider(int cx, int cy, int y, int x0) { for (int x = 0; x < C; x++) for (int j = 0; j <= y; j++) if (j < y || x >= x0) Vide(cx, cy, j, x); }
  static void TeteDroite(int cx, int cy, int d) {
    int e = 5; while (vide[cx * C + 16, cy * C + e]) e++;            // le haut des oreilles
    for (int j = 0; j < e; j++) for (int x = 0; x < C; x++) Vide(cx, cy, j, x);
    for (int x = 19; x <= 30; x++) Vide(cx, cy, e, x);
    Ligne(cx, cy, e + 1, 20, d, Color.Black);
    for (int j = 2; j <= 4; j++) Ligne(cx, cy, e + j, 20, d, O);
  }
  static void Face(int cx, int cy) {
    int X = cx * C, Y = cy * C, g = -1, d = -1;
    for (int x = 10; x < 40; x++) if (Blanc(p[X + x, Y + 32]) && !vide[X + x, Y + 32]) { if (g < 0) g = x - 1; d = x + 1; }
    int bas = 41; for (int y = 35; y < 43; y++) { bool tout = true; for (int x = g + 3; x <= d - 3; x++) if (!Noir(p[X + x, Y + y])) tout = false; if (tout) { bas = y; break; } }
    int m = (g + d) / 2;
    for (int y = 25; y <= bas; y++) for (int x = g; x <= d; x++) {
      bool bord = x == g || x == d;
      if (y == 25) { if (x > g + 1 && x < d - 1) p[X + x, Y + y] = D; continue; }
      if (bord && y >= 31 && y <= 36) { p[X + x, Y + y] = Color.Black; continue; }
      if (bord && y < 31) continue;
      p[X + x, Y + y] = (y == bas && Math.Abs(x - m) < 4) || (y > 36 && bord) ? D : O;
    }
    // un ventre un peu plus clair
    for (int y = 29; y <= bas - 2; y++) for (int x = g + 2; x <= d - 2; x++) {
      double u = (x - m) / 3.4, v = (y - (29 + bas - 2) / 2.0) / ((bas - 30) / 2.0); if (u * u + v * v <= 1) p[X + x, Y + y] = Color.FromArgb(236, 170, 102); }
  }
  static bool Corps(int a, int b) { return !vide[a, b] && !Noir(p[a, b]); }
  static void Enlever(int cx, int cy) {
    int X = cx * C, Y = cy * C; var q = new Queue<Point>(); var vu = new bool[C, C];
    for (int y = 23; y < 40; y++) for (int x = 0; x < C; x++) if (!vide[X + x, Y + y] && Blanc(p[X + x, Y + y])) q.Enqueue(new Point(x, y));
    while (q.Count > 0) { var a = q.Dequeue(); if (a.X < 0 || a.Y < 18 || a.X >= C || a.Y >= C || vu[a.X, a.Y]) continue;
      if (vide[X + a.X, Y + a.Y] || Noir(p[X + a.X, Y + a.Y])) continue; vu[a.X, a.Y] = true;
      q.Enqueue(new Point(a.X + 1, a.Y)); q.Enqueue(new Point(a.X - 1, a.Y)); q.Enqueue(new Point(a.X, a.Y + 1)); q.Enqueue(new Point(a.X, a.Y - 1)); }
    for (int y = 0; y < C; y++) for (int x = 0; x < C; x++) if (vu[x, y]) vide[X + x, Y + y] = true;
    // les contours qui n'entourent plus rien (la flamme detachee avec)
    var jeter = new List<Point>();
    for (int y = 18; y < 40; y++) for (int x = 0; x < C; x++) { if (vide[X + x, Y + y]) continue;
      int corps = 0, noirs = 0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { if (i == 0 && j == 0) continue; int a = X + x + i, b = Y + y + j;
        if (a < 0 || b < 0 || a >= N || b >= N || vide[a, b]) continue; if (Noir(p[a, b])) noirs++; else corps++; }
      if (Noir(p[X + x, Y + y]) && corps == 0) jeter.Add(new Point(X + x, Y + y)); }
    foreach (var a in jeter) vide[a.X, a.Y] = true;
    // ce qui ne tient plus au corps (la flamme de la bougie)
    var lie = new bool[C, C]; q.Clear(); for (int x = 15; x < 35; x++) if (!vide[X + x, Y + 30]) q.Enqueue(new Point(x, 30));
    while (q.Count > 0) { var a = q.Dequeue(); if (a.X < 0 || a.Y < 0 || a.X >= C || a.Y >= C || lie[a.X, a.Y] || vide[X + a.X, Y + a.Y]) continue; lie[a.X, a.Y] = true;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) q.Enqueue(new Point(a.X + i, a.Y + j)); }
    for (int y = 0; y < C; y++) for (int x = 0; x < C; x++) if (!lie[x, y]) vide[X + x, Y + y] = true;
    // et on referme le contour la ou le gateau touchait le corps
    var bord = new List<Point>();
    for (int y = 23; y < 40; y++) for (int x = 1; x < C - 1; x++) { int a = X + x, b = Y + y; if (!vide[a, b]) continue;
      if (Corps(a + 1, b) || Corps(a - 1, b) || Corps(a, b + 1) || Corps(a, b - 1)) bord.Add(new Point(a, b)); }
    foreach (var a in bord) { vide[a.X, a.Y] = false; p[a.X, a.Y] = Color.Black; }
  }
  static void Ecrire(string f, int k, bool blanc) {
    using (var b = new Bitmap(N * k, N * k, PixelFormat.Format32bppArgb)) { using (var g = Graphics.FromImage(b)) { g.Clear(blanc ? Color.White : Color.Transparent);
      for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) if (!vide[x, y]) using (var s = new SolidBrush(p[x, y])) g.FillRectangle(s, x * k, y * k, k, k); }
      b.Save(f, ImageFormat.Png); }
  }
}
'@
$d = Join-Path $Racine "assets\peluches"
[Barty]::Faire((Join-Path $d "cackey_planche_2d.jpg"), (Join-Path $d "barty_planche_2d.png"), (Join-Path $d "barty_planche_2d-apercu.png"))
"barty_planche_2d.png"
