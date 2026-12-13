#!/usr/bin/env python3
"""
Raddrizza la foto vera di una pizza per la giostra del sito.

Da una foto scattata anche di sbieco al tavolo fa una pizza tonda vista dall'alto:
il cornicione vero tutto intorno, a cerchio, i ripieni coi colori pieni,
un'ombra morbida sotto e il fondo trasparente. Esce una WebP 800x800 per foto/pizze/.

Uso:
  python3 strumenti/raddrizza-pizza/raddrizza.py SCHEDA.json FOTO [USCITA.webp]
Serve una volta sola:
  pip install numpy scipy opencv-python-headless

La SCHEDA dice dove sta la pizza nella foto (punti segnati a mano) e qualche
regolazione: vedi diavoletta.json e il README qui accanto.
"""
import json, os, sys
import numpy as np, cv2
from scipy.optimize import least_squares

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(os.path.dirname(QUI))   # la cartella del sito


def rot(phi, psi):
    # righe: gli assi della fotocamera nel mondo (phi: quanto guarda in giù, psi: quanto è storta)
    z = np.array([0, np.cos(phi), -np.sin(phi)]); x = np.array([1., 0, 0]); y = np.cross(z, x)
    c, s = np.cos(psi), np.sin(psi)
    return np.stack([c*x + s*y, -s*x + c*y, z])


def trova_camera(punti, f, cx, cy):
    """Da dove è stata scattata la foto: la fotocamera che fa del bordo dei ripieni
    un cerchio di raggio 1 sul tavolo. Ritorna i parametri e lo scarto medio."""
    pts = np.array(punti, float)

    def piano(p, uv):
        Xc, Yc, Zc, phi, psi = p; R = rot(phi, psi); C = np.array([Xc, Yc, Zc])
        d = np.stack([(uv[:, 0]-cx)/f, (uv[:, 1]-cy)/f, np.ones(len(uv))], 1) @ R
        t = -C[2]/d[:, 2]; return C[None, :2] + t[:, None]*d[:, :2]

    def res(p):
        q = piano(p, pts); return np.hypot(q[:, 0], q[:, 1]) - 1

    best = None
    for phi0 in np.radians([20, 25, 30, 35, 40]):
        for dist in [2.5, 3.5, 5]:
            p0 = [0, -dist*np.cos(phi0), dist*np.sin(phi0), phi0, 0]
            try:
                r = least_squares(res, p0)
                if best is None or r.cost < best.cost: best = r
            except Exception:
                pass
    return [float(v) for v in best.x], float(np.sqrt(np.mean(best.fun**2)))


def componi(img, cam, f, cx, cy, O, sch):
    Xc, Yc, Zc, phi, psi = cam
    R = rot(phi, psi); C = np.array([Xc, Yc, Zc])

    def proj(X, Y):
        P = np.stack([X, Y, np.zeros_like(X)], -1) - C; Pc = P @ R.T
        return cx + f*Pc[..., 0]/Pc[..., 2], cy + f*Pc[..., 1]/Pc[..., 2]

    O = np.array(O, float)
    cimg = np.array([float(v) for v in proj(np.array(0.), np.array(0.))])

    def fuori(I):
        # dal centro della pizza, attraverso il bordo dei ripieni, fino al bordo esterno segnato
        d = I - cimg; best = None
        for k in range(len(O)):
            a, b = O[k], O[(k+1) % len(O)]; e = b - a; M = np.array([[d[0], -e[0]], [d[1], -e[1]]])
            if abs(np.linalg.det(M)) < 1e-9: continue
            t, u = np.linalg.solve(M, a - cimg)
            if t > 1 and 0 <= u <= 1 and (best is None or t < best): best = t
        if best is None: sys.exit("Il bordo della pizza non gira tutto intorno ai ripieni: ricontrolla bordo_pizza.")
        return cimg + best*d

    rng = np.random.default_rng(5)
    # ── la striscia del cornicione (righe: dal ripieno al bordo esterno; colonne: angolo) ──
    # angoli: 0° a destra, 90° in basso (il lato vicino a chi scatta), 180° a sinistra, 270° in alto
    NA, NS = 3600, 220
    th = np.arange(NA)/NA*2*np.pi; deg = np.degrees(th)
    Iu, Iv = proj(np.cos(th), -np.sin(th)); I = np.stack([Iu, Iv], 1); Op = np.array([fuori(p) for p in I])
    ss = np.linspace(0, 1, NS)
    pu = (I[None, :, 0] + ss[:, None]*(Op[None, :, 0] - I[None, :, 0])).astype(np.float32)
    pv = (I[None, :, 1] + ss[:, None]*(Op[None, :, 1] - I[None, :, 1])).astype(np.float32)
    T = cv2.remap(img, pu, pv, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    arco = sch.get("arco_rifatto")
    if arco:
        # l'arco sfocato (di solito il lato lontano) rifatto con un pezzo di cornicione nitido, bruciature attenuate
        s0 = .03
        src = ((deg - arco["sposta"]) % 360)/360*NA
        rows = (s0 + np.arange(NS)/(NS-1)*(1-s0))*(NS-1)
        Tm = cv2.remap(T, src[None, :].repeat(NS, 0).astype(np.float32), rows[:, None].repeat(NA, 1).astype(np.float32),
                       cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        lum = Tm.mean(2, keepdims=True); scuro = np.clip((90 - lum)/65, 0, 1)
        Tm = Tm*(1 - .5*scuro) + np.array([72, 128, 188], np.float32)*(.5*scuro)
        noise = cv2.GaussianBlur(rng.normal(0, 1, (NS, NA)).astype(np.float32), (0, 0), 11)*7
        dist = np.abs(((deg - arco["centro"] + 180) % 360) - 180)
        g = np.clip((dist[None, :] + noise - arco["mezza_ampiezza"])/12, 0, 1)[..., None]
        Tf = T*g + Tm*(1 - g)
    else:
        Tf = T
    # ── composizione 1000x1000 ──
    S = 1000; c0 = S/2; RT = 368.; RO = 488.
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float64); dx = xx - c0; dy = yy - c0; r = np.hypot(dx, dy) + 1e-6
    a = np.arctan2(dy, dx) % (2*np.pi)
    ro = RO*(1 + .006*np.sin(3*a + .7) + .004*np.sin(5*a + 2.1) + .003*np.sin(9*a + .3))
    # bordo ripieni/cornicione irregolare, come su una pizza vera
    rt = RT*(1 + .012*np.sin(4*a + 1.3) + .008*np.sin(7*a + .2) + .006*np.sin(13*a + 2.9))
    # ripieni: dal piano del tavolo; "davanti", "dietro" e "lati" dicono fin dove arrivano verso il cornicione
    rp = sch.get("ripieni", {})
    su = np.clip(-dy/r, 0, 1)**1.5
    ux = dx/r; uy = dy/r
    k = np.where(uy > 0, rp.get("davanti", .95), rp.get("dietro", .82))*uy**2 + rp.get("lati", .885)*ux**2
    rho = (r/rt)*k
    X = ux*rho; Y = -uy*rho + rp.get("sposta_y", 0.)
    mu, mv = proj(X, Y)
    centro = cv2.remap(img, mu.astype(np.float32), mv.astype(np.float32), cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    # anello dalla striscia
    s = np.clip((r - rt)/(ro - rt), 0, 1)
    anello = cv2.remap(Tf, (a/(2*np.pi)*NA).astype(np.float32), (s*(NS-1)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    # volume del cornicione: cresta chiara, bordi in ombra, luce da in alto a sinistra
    prof = (.80 + .30*np.sin(np.pi*np.clip(s*1.05, 0, 1))**.7)*(1 - .45*np.clip((s - .86)/.14, 0, 1)**1.6)
    luce = 1 + .07*np.cos(a - np.radians(225))
    anello = anello*(prof*luce)[..., None]
    # ripieni: colori pieni (vivacità) e un filo di contrasto
    lab = cv2.cvtColor(np.clip(centro, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
    lab[..., 1] = 128 + (lab[..., 1] - 128)*1.18; lab[..., 2] = 128 + (lab[..., 2] - 128)*1.14
    cl = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8)); L = lab[..., 0].astype(np.uint8)
    lab[..., 0] = lab[..., 0]*.6 + cl.apply(L).astype(np.float32)*.4
    centro = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    bl = cv2.GaussianBlur(centro, (0, 0), 1.6); centro = np.clip(centro + (centro - bl)*(.5 + .4*su[..., None]), 0, 255)
    bv = cv2.GaussianBlur(centro, (0, 0), sigmaX=.6, sigmaY=3.2); centro = np.clip(centro + (centro - bv)*(1.1*su[..., None]**1.2), 0, 255)
    # ombra morbida del cornicione sui ripieni
    centro = centro*(1 - .3*np.exp(-np.clip(rt - r, 0, None)/11))[..., None]
    w = np.clip((r - rt + 4)/8, 0, 1)[..., None]
    pizza = centro*(1 - w) + anello*w
    # alfa: bordo pulito; ombra sotto, come le pizze disegnate
    alfa = np.clip(ro - r + .5, 0, 1)
    om = cv2.GaussianBlur(np.roll(alfa, 14, 0).astype(np.float32), (0, 0), 22)*.55
    A = alfa + om*(1 - alfa)
    rgb = np.where(alfa[..., None] > 0, pizza*alfa[..., None]/np.maximum(A[..., None], 1e-6), 0)
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(A*255, 0, 255)]).astype(np.uint8)
    bg = np.full((S, S, 3), (32, 24, 18), np.float32); prova = bg*(1 - A[..., None]) + rgb*A[..., None]
    return out, np.clip(prova, 0, 255).astype(np.uint8)


def main():
    if len(sys.argv) not in (3, 4): print(__doc__); sys.exit(1)
    sch = json.load(open(sys.argv[1], encoding="utf-8")); foto = sys.argv[2]
    img = cv2.imread(foto)
    if img is None: sys.exit(f"Non riesco ad aprire la foto: {foto}")
    img = img.astype(np.float32); h, w = img.shape[:2]
    cam = sch.get("camera", {})
    f = float(cam.get("f", .73*w)); cx = float(cam.get("cx", w/2)); cy = float(cam.get("cy", h/2))
    par, scarto = trova_camera(sch["bordo_ripieni"], f, cx, cy)
    print(f"fotocamera: inclinata di {np.degrees(par[3]):.1f}°, storta di {np.degrees(par[4]):.2f}°, scarto {scarto:.3f}"
          + ("  ← alto: ricontrolla i punti di bordo_ripieni" if scarto > .08 else ""))
    out, prova = componi(img, par, f, cx, cy, sch["bordo_pizza"], sch)
    uscita = sys.argv[3] if len(sys.argv) == 4 else os.path.join(RADICE, sch.get("uscita", f"foto/pizze/{sch['nome']}.webp"))
    cv2.imwrite(uscita, cv2.resize(out, (800, 800), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 86])
    p = os.path.splitext(foto)[0] + "-tonda-prova.png"; cv2.imwrite(p, prova)
    print("pizza:", uscita); print("prova su fondo scuro:", p)


if __name__ == "__main__":
    main()
