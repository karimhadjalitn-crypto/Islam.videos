// Strichmaennchen (Karim, 2026-12-15): weiss, leicht gluehend, gesichtslos (nur Kreis als Kopf), dicke Striche, schwarzer Grund.
// Seitenansicht, Blick nach rechts (Qibla rechts). Boden bei y = 0, Strichmitte von Bodenkontakten bei y = -9.
// Posen sind als Gelenkpunkte angegeben (leicht zu pruefen). Uebergaenge interpolieren Winkel und Laengen der Glieder
// entlang einer Kette, die an den Zehen des nahen Fusses haengt: der Fuss bleibt beim Hinabgehen und Aufstehen stehen.
// Masse (px bei Massstab 1): Kopf r 32, Hals+Kopf 48, Rumpf 140, Oberarm 92, Unterarm 88, Oberschenkel 118, Unterschenkel 112, Fuss 30.
// Arme sind in der Seitenansicht teils verkuerzt (zeigen zur Seite/nach vorn).

export type P2 = [number, number];
export const HEAD_R = 32;

export type Pose = {
  T0: P2; N0: P2; K0: P2; H: P2; // naher Fuss: Zehen, Knoechel, Knie, Huefte
  K1: P2; N1: P2; T1: P2; // fernes Bein
  S: P2; C: P2; // Schulter, Kopfmitte
  E0: P2; A0: P2; E1: P2; A1: P2; // Ellbogen/Hand nah, fern
};

const legsStand = { T0: [24, -9], N0: [-6, -9], K0: [-6, -121], H: [-6, -239], K1: [2, -121], N1: [2, -9], T1: [32, -9], S: [-6, -379], C: [-6, -427] } as const;

export const POSES: Record<string, Pose> = {
  // Stehen, Arme haengen (I'tidal nach dem Ruku')
  stand: { ...legsStand, E0: [4, -288], A0: [14, -201], E1: [8, -288], A1: [18, -201] } as Pose,
  // Takbir: Haende neben den Ohren erhoben, Ellbogen vorn-unten
  takbir: { ...legsStand, E0: [40, -322], A0: [36, -410], E1: [44, -320], A1: [40, -407] } as Pose,
  // Qiyam: Haende vor dem Koerper verschraenkt (Mitte des Rumpfes; Lage nach Rechtsschule verschieden)
  qiyam: { ...legsStand, E0: [0, -286], A0: [26, -312], E1: [4, -286], A1: [28, -310] } as Pose,
  // Ruku': Ruecken waagerecht, Kopf in Linie, Beine gerade, Haende auf den Knien
  ruku: { T0: [24, -9], N0: [-6, -9], K0: [-14, -121], H: [-22, -238], K1: [-6, -121], N1: [2, -9], T1: [32, -9], S: [118, -238], C: [166, -238], E0: [56, -182], A0: [-2, -128], E1: [60, -180], A1: [2, -126] },
  // Hinabgehen, erste Phase: Knie beugen sich nach vorn, Huefte geht zurueck und hinab, Fersen heben sich leicht
  descend: { T0: [24, -9], N0: [0, -20], K0: [100, -65], H: [10, -140], K1: [106, -65], N1: [6, -20], T1: [30, -9], S: [58, -272], C: [78, -315], E0: [90, -200], A0: [130, -130], E1: [94, -198], A1: [134, -128] },
  // Hinabgehen: Knie zuerst am Boden (Mehrheitsansicht), Haende auf dem Weg zum Boden
  kneel: { T0: [24, -9], N0: [18, -38], K0: [128, -10], H: [114, -127], K1: [134, -10], N1: [24, -38], T1: [30, -9], S: [213, -226], C: [247, -260], E0: [240, -150], A0: [262, -70], E1: [244, -148], A1: [266, -68] },
  // Sujud: Stirn (Kopf) am Boden, Handflaechen neben dem Kopf am Boden, Knie und Zehen am Boden, Unterarme NICHT auf dem Boden
  sujud: { T0: [24, -9], N0: [18, -38], K0: [128, -10], H: [114, -127], K1: [134, -10], N1: [24, -38], T1: [30, -9], S: [244, -75], C: [265, -32], E0: [230, -62], A0: [252, -9], E1: [236, -60], A1: [258, -9] },
  // Julus (Iftirash): auf dem linken (fernen) Fuss sitzend, rechter (naher) Fuss aufgestellt, Haende auf den Oberschenkeln
  julus: { T0: [36, -9], N0: [40, -38], K0: [150, -10], H: [46, -66], K1: [156, -10], N1: [46, -16], T1: [16, -12], S: [52, -205], C: [52, -253], E0: [82, -124], A0: [118, -44], E1: [86, -122], A1: [124, -42] },
};

// ---- Interpolation ueber Glieder-Winkel ----
type Seg = { a: number; l: number };
const seg = (p: P2, q: P2): Seg => ({ a: Math.atan2(q[1] - p[1], q[0] - p[0]), l: Math.hypot(q[0] - p[0], q[1] - p[1]) });
const go = (p: P2, s: Seg): P2 => [p[0] + s.l * Math.cos(s.a), p[1] + s.l * Math.sin(s.a)];
const lerpA = (a: number, b: number, k: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return a + d * k;
};
const lerpS = (x: Seg, y: Seg, k: number): Seg => ({ a: lerpA(x.a, y.a, k), l: x.l + (y.l - x.l) * k });
const lerpP = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

const chains = (p: Pose) => ({
  nTN: seg(p.T0, p.N0), nNK: seg(p.N0, p.K0), nKH: seg(p.K0, p.H),
  HK1: seg(p.H, p.K1), K1N1: seg(p.K1, p.N1), N1T1: seg(p.N1, p.T1),
  HS: seg(p.H, p.S), SC: seg(p.S, p.C),
  SE0: seg(p.S, p.E0), E0A0: seg(p.E0, p.A0), SE1: seg(p.S, p.E1), E1A1: seg(p.E1, p.A1),
});

export function blend(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const ca = chains(a), cb = chains(b);
  const c = Object.fromEntries(Object.keys(ca).map((key) => [key, lerpS(ca[key as keyof typeof ca], cb[key as keyof typeof cb], k)])) as ReturnType<typeof chains>;
  const T0 = lerpP(a.T0, b.T0, k);
  const N0 = go(T0, c.nTN), K0 = go(N0, c.nNK), H = go(K0, c.nKH);
  const K1 = go(H, c.HK1), N1 = go(K1, c.K1N1), T1 = go(N1, c.N1T1);
  const S = go(H, c.HS), C = go(S, c.SC);
  const E0 = go(S, c.SE0), A0 = go(E0, c.E0A0), E1 = go(S, c.SE1), A1 = go(E1, c.E1A1);
  return { T0, N0, K0, H, K1, N1, T1, S, C, E0, A0, E1, A1 };
}

// Zeitleiste einer Figur: Schluessel (t in s, Pose); der Uebergang zur Pose dauert `dur` und endet bei t.
export type Key = { t: number; pose: string; dur?: number };
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
export function poseAt(keys: Key[], t: number): Pose {
  // Ein Uebergang beginnt fruehestens, wenn die vorige Pose erreicht ist (keine Spruenge bei knappen Abstaenden).
  let cur = POSES[keys[0].pose];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const start = Math.max(k.t - (k.dur ?? 0.6), keys[i - 1].t);
    if (t <= start) break;
    if (t >= k.t) { cur = POSES[k.pose]; continue; }
    return blend(cur, POSES[k.pose], smooth((t - start) / Math.max(0.001, k.t - start)));
  }
  return cur;
}
