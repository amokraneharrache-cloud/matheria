#!/usr/bin/env python3
"""
Vérification en calcul exact (fractions + SymPy si disponible) du sujet de bac blanc
Terminale spécialité mathématiques (/bac-blanc-maths-terminale-sujet-corrige).

Sortie attendue : 0 erreur (code de retour 0).
"""

from __future__ import annotations

import math
from fractions import Fraction

try:
    import sympy as sp
    HAS_SYMPY = True
except ImportError:
    sp = None
    HAS_SYMPY = False


def verify_ex1() -> list[str]:
    lines: list[str] = ["=== Exercice 1 : Probabilités (4 points) ==="]

    p_S = Fraction(7, 10)
    p_Sbar = 1 - p_S
    assert p_S == Fraction(70, 100) and p_Sbar == Fraction(30, 100)

    p_M_given_S = Fraction(5, 100)
    p_Mbar_given_S = 1 - p_M_given_S
    p_M_given_Sbar = Fraction(15, 100)
    p_Mbar_given_Sbar = 1 - p_M_given_Sbar

    p_S_inter_M = p_S * p_M_given_S
    p_Sbar_inter_M = p_Sbar * p_M_given_Sbar
    p_S_inter_Mbar = p_S * p_Mbar_given_S
    p_Sbar_inter_Mbar = p_Sbar * p_Mbar_given_Sbar

    assert p_S_inter_M == Fraction(7, 200)
    assert p_Sbar_inter_M == Fraction(9, 200)
    assert p_S_inter_M + p_S_inter_Mbar + p_Sbar_inter_M + p_Sbar_inter_Mbar == 1

    p_M = p_S_inter_M + p_Sbar_inter_M
    assert p_M == Fraction(2, 25)  # 0.08
    assert float(p_M) == 0.08

    p_Sbar_given_M = p_Sbar_inter_M / p_M
    assert p_Sbar_given_M == Fraction(9, 16)
    assert float(p_Sbar_given_M) == 0.5625

    lines.append(f"P(S ∩ M) = {p_S_inter_M} = {float(p_S_inter_M):.3f}")
    lines.append(f"P(S̄ ∩ M) = {p_Sbar_inter_M} = {float(p_Sbar_inter_M):.3f}")
    lines.append(f"P(M) = {p_M} = {float(p_M):.2f}")
    lines.append(f"P_M(S̄) = {p_Sbar_given_M} = {float(p_Sbar_given_M):.4f}")

    # Partie B : X ~ B(20, 0.08)
    n_lot = 20
    p = Fraction(2, 25)
    q = 1 - p  # 23/25 = 0.92

    E_X = n_lot * p
    V_X = n_lot * p * q
    assert E_X == Fraction(8, 5)  # 1.6
    assert V_X == Fraction(184, 125)  # 1.472

    def binom_prob(k: int) -> Fraction:
        return Fraction(math.comb(n_lot, k)) * (p ** k) * (q ** (n_lot - k))

    p_X0 = binom_prob(0)
    p_X1 = binom_prob(1)
    p_X2 = binom_prob(2)
    p_X_ge_2 = 1 - p_X0 - p_X1

    # Vérification par somme directe
    p_X_ge_2_direct = sum(binom_prob(k) for k in range(2, n_lot + 1))
    assert p_X_ge_2 == p_X_ge_2_direct

    p_X2_r4 = round(float(p_X2), 4)
    p_X_ge_2_r4 = round(float(p_X_ge_2), 4)
    assert p_X2_r4 == 0.2711, f"p_X2_r4={p_X2_r4}"
    assert p_X_ge_2_r4 == 0.4831, f"p_X_ge_2_r4={p_X_ge_2_r4}"

    # Vérification arrondi non ambigu (loin de .xxxx5)
    assert abs(float(p_X2) * 1e4 - round(float(p_X2) * 1e4)) < 0.45
    assert abs(float(p_X_ge_2) * 1e4 - round(float(p_X_ge_2) * 1e4)) < 0.45

    lines.append(f"E(X) = {E_X} = {float(E_X):.1f} ; V(X) = {V_X} = {float(V_X):.3f}")
    lines.append(f"P(X = 0) ≈ {float(p_X0):.6f} ; P(X = 1) ≈ {float(p_X1):.6f}")
    lines.append(f"P(X = 2) ≈ {float(p_X2):.8f} -> arrondi 10^-4 : {p_X2_r4:.4f}")
    lines.append(f"P(X >= 2) ≈ {float(p_X_ge_2):.8f} -> arrondi 10^-4 : {p_X_ge_2_r4:.4f}")

    # Q6 : 1 - 0.92^k >= 0.95  <=>  0.92^k <= 0.05
    real_bound = math.log(0.05) / math.log(0.92)
    k_min = math.ceil(real_bound)
    assert k_min == 36
    # Vérification exacte en fractions
    assert q ** 35 > Fraction(1, 20)
    assert q ** 36 <= Fraction(1, 20)
    p_ge1_35 = float(1 - q ** 35)
    p_ge1_36 = float(1 - q ** 36)
    assert p_ge1_35 < 0.95 <= p_ge1_36

    lines.append(
        f"Seuil Q6 : borne réelle ln(0,05)/ln(0,92) ≈ {real_bound:.6f} -> k_min = {k_min} "
        f"(1 - 0,92^35 ≈ {p_ge1_35:.6f} < 0,95 ; 1 - 0,92^36 ≈ {p_ge1_36:.6f} >= 0,95)"
    )

    # Barème Ex 1
    pts_ex1 = [Fraction(1, 2), Fraction(3, 4), Fraction(1, 2), Fraction(3, 4), Fraction(1, 2), Fraction(1, 2), Fraction(1, 2)]
    assert sum(pts_ex1) == 4
    lines.append("Barème Ex 1 vérifié : 0,5 + 0,75 + 0,5 + 0,75 + 0,5 + 0,5 + 0,5 = 4 points.")
    return lines


def verify_ex2() -> list[str]:
    lines: list[str] = ["\n=== Exercice 2 : Fonctions (5 points) ==="]

    def f_num(x: float) -> float:
        return math.exp(2 * x) - 6 * math.exp(x) + 4 * x + 4

    def f1_num(x: float) -> float:
        return 2 * (math.exp(x) - 1) * (math.exp(x) - 2)

    def f2_num(x: float) -> float:
        return 2 * math.exp(x) * (2 * math.exp(x) - 3)

    # Valeurs exactes clés
    assert f_num(0.0) == -1.0
    assert abs(f_num(math.log(2)) - (4 * math.log(2) - 4)) < 1e-14
    assert abs(f_num(math.log(1.5)) - (4 * math.log(1.5) - 11 / 4)) < 1e-14
    assert abs(f_num(math.log(3)) - (4 * math.log(3) - 5)) < 1e-14
    assert abs(f1_num(math.log(3)) - 4.0) < 1e-14

    # Encadrement de alpha (unique racine de f(x) = 0 sur R, dans ]1 ; 2[)
    f_1 = f_num(1.0)
    f_2 = f_num(2.0)
    assert f_1 < 0 < f_2

    # Dichotomie haute précision
    lo, hi = 1.0, 2.0
    for _ in range(100):
        mid = (lo + hi) / 2
        if f_num(mid) < 0:
            lo = mid
        else:
            hi = mid
    alpha = (lo + hi) / 2

    # Encadrement d'amplitude 10^-2
    a_lo = math.floor(alpha * 100) / 100
    a_hi = round(a_lo + 0.01, 2)
    assert f_num(a_lo) < 0 < f_num(a_hi)
    # Vérifier qu'on est loin des bords
    assert a_lo == 1.21 and a_hi == 1.22, f"a_lo={a_lo}, a_hi={a_hi}, alpha={alpha}"
    assert 1.212 < alpha < 1.218
    assert alpha < 1.25  # cohérent avec f(x) >= 4x - 5 pour x >= ln(3/2)

    lines.append(f"f(0) = -1 ; f(ln 2) = 4 ln(2) - 4 ≈ {f_num(math.log(2)):.6f}")
    lines.append(f"f(1) ≈ {f_1:.6f} < 0 ; f(2) ≈ {f_2:.6f} > 0")
    lines.append(
        f"alpha ≈ {alpha:.8f} ; f({a_lo:.2f}) ≈ {f_num(a_lo):.6f} < 0 ; "
        f"f({a_hi:.2f}) ≈ {f_num(a_hi):.6f} > 0 -> {a_lo:.2f} < alpha < {a_hi:.2f}"
    )
    lines.append(
        f"Point d'inflexion I(ln(3/2) ; 4 ln(3/2) - 11/4) ≈ "
        f"({math.log(1.5):.4f} ; {4 * math.log(1.5) - 11/4:.4f})"
    )
    lines.append(f"Tangente en ln(3) ≈ {math.log(3):.4f} : y = 4x - 5 (f(ln 3) = 4 ln(3) - 5 ≈ {f_num(math.log(3)):.4f}, f'(ln 3) = 4)")

    if HAS_SYMPY:
        x = sp.Symbol("x", real=True)
        f = sp.exp(2 * x) - 6 * sp.exp(x) + 4 * x + 4
        f1 = sp.diff(f, x)
        f2 = sp.diff(f1, x)

        assert sp.simplify(f1 - 2 * (sp.exp(x) - 1) * (sp.exp(x) - 2)) == 0
        assert sp.simplify(f2 - 2 * sp.exp(x) * (2 * sp.exp(x) - 3)) == 0

        # Limites symboliques
        assert sp.limit(f, x, -sp.oo) == -sp.oo
        assert sp.limit(f, x, sp.oo) == sp.oo

        # Racines de f' et f''
        roots_f1 = sorted(sp.solve(sp.Eq(f1, 0), x))
        assert roots_f1 == [0, sp.log(2)]
        roots_f2 = sp.solve(sp.Eq(f2, 0), x)
        assert roots_f2 == [sp.log(sp.Rational(3, 2))]

        # Valeurs exactes
        assert sp.simplify(f.subs(x, 0) - (-1)) == 0
        assert sp.simplify(f.subs(x, sp.log(2)) - (4 * sp.log(2) - 4)) == 0
        assert sp.simplify(f.subs(x, sp.log(sp.Rational(3, 2))) - (4 * sp.log(sp.Rational(3, 2)) - sp.Rational(11, 4))) == 0

        # Tangente en ln(3)
        x0 = sp.log(3)
        T = sp.simplify(f1.subs(x, x0) * (x - x0) + f.subs(x, x0))
        assert sp.simplify(T - (4 * x - 5)) == 0
        assert sp.simplify(f - T - (sp.exp(x) - 3) ** 2) == 0

        lines.append("SymPy : limites (±∞), dérivées f', f'', racines {0, ln 2} et {ln(3/2)}, tangente T : y = 4x - 5 et identité f(x) - (4x - 5) = (e^x - 3)^2 vérifiés exactement.")

    pts_ex2 = [Fraction(3, 4), Fraction(3, 4), Fraction(1, 1), Fraction(1, 1), Fraction(3, 4), Fraction(3, 4)]
    assert sum(pts_ex2) == 5
    lines.append("Barème Ex 2 vérifié : 0,75 + 0,75 + 1 + 1 + 0,75 + 0,75 = 5 points.")
    return lines


def verify_ex3() -> list[str]:
    lines: list[str] = ["\n=== Exercice 3 : Suites numériques et Python (4 points) ==="]

    def h_frac(x: Fraction) -> Fraction:
        return (8 * x + 6) / (x + 7)

    u = [Fraction(8, 1)]
    for _ in range(12):
        u.append(h_frac(u[-1]))

    assert u[1] == Fraction(14, 3)
    assert u[2] == Fraction(26, 7)
    assert u[3] == Fraction(10, 3)

    # Vérification formule explicite u_n = 3 + 5 / (2^(n+1) - 1) et v_n = 1 / 2^(n+1)
    for n in range(13):
        explicit = Fraction(3, 1) + Fraction(5, 2 ** (n + 1) - 1)
        assert u[n] == explicit, f"n={n}: {u[n]} != {explicit}"
        v_n = (u[n] - 3) / (u[n] + 2)
        assert v_n == Fraction(1, 2 ** (n + 1))
        if n >= 1:
            assert Fraction(3, 1) <= u[n] < u[n - 1]

    # Vérification de la fonction Python du sujet (en flottants ET en fractions)
    def rang_seuil(eps: float) -> int:
        n = 0
        val = 8.0
        while val - 3 > eps:
            val = (8 * val + 6) / (val + 7)
            n = n + 1
        return n

    def rang_seuil_exact(eps: Fraction) -> int:
        n = 0
        val = Fraction(8, 1)
        while val - 3 > eps:
            val = (8 * val + 6) / (val + 7)
            n = n + 1
        return n

    assert rang_seuil(0.01) == 8
    assert rang_seuil_exact(Fraction(1, 100)) == 8
    assert u[7] - 3 == Fraction(5, 255) == Fraction(1, 51)
    assert u[7] - 3 > Fraction(1, 100)
    assert u[8] - 3 == Fraction(5, 511)
    assert u[8] - 3 <= Fraction(1, 100)

    real_n = math.log(501) / math.log(2) - 1
    assert 7.96 < real_n < 7.97

    lines.append(f"u_0 = {u[0]}, u_1 = {u[1]}, u_2 = {u[2]}, u_3 = {u[3]}")
    lines.append("Formule explicite u_n = 3 + 5/(2^(n+1) - 1) et v_n = (1/2)^(n+1) vérifiées exactement pour n = 0..12.")
    lines.append(
        f"rang_seuil(0.01) = {rang_seuil(0.01)} ; borne réelle log2(501) - 1 ≈ {real_n:.6f} ; "
        f"u_7 - 3 = 1/51 ≈ {float(u[7] - 3):.6f} > 0,01 ; u_8 - 3 = 5/511 ≈ {float(u[8] - 3):.6f} <= 0,01"
    )

    if HAS_SYMPY:
        x, u_sym = sp.symbols("x u_sym", real=True)
        h = (8 * x + 6) / (x + 7)
        h1 = sp.simplify(sp.diff(h, x))
        assert sp.simplify(h1 - 50 / (x + 7) ** 2) == 0
        assert h.subs(x, 3) == 3

        v_next = sp.simplify(((8 * u_sym + 6) / (u_sym + 7) - 3) / ((8 * u_sym + 6) / (u_sym + 7) + 2))
        v_cur = (u_sym - 3) / (u_sym + 2)
        assert sp.simplify(v_next - sp.Rational(1, 2) * v_cur) == 0

        n_sym = sp.Symbol("n", integer=True, nonnegative=True)
        u_expr = 3 + 5 / (2 ** (n_sym + 1) - 1)
        assert sp.limit(u_expr, n_sym, sp.oo) == 3
        lines.append("SymPy : h'(x) = 50/(x+7)^2 > 0, h(3) = 3, v_{n+1} = (1/2)v_n, lim u_n = 3 vérifiés exactement.")

    pts_ex3 = [Fraction(1, 2), Fraction(1, 1), Fraction(1, 2), Fraction(3, 4), Fraction(1, 2), Fraction(1, 4), Fraction(1, 2)]
    assert sum(pts_ex3) == 4
    lines.append("Barème Ex 3 vérifié : 0,5 + 1 + 0,5 + 0,75 + 0,5 + 0,25 + 0,5 = 4 points.")
    return lines


def verify_ex4() -> list[str]:
    lines: list[str] = ["\n=== Exercice 4 : Géométrie dans l'espace (5 points) ==="]

    A = (2, 1, 3)
    B = (4, 2, 3)
    C = (3, -1, -2)
    S = (5, -3, 4)
    n_vec = (1, -2, 1)

    def sub(P, Q):
        return tuple(P[i] - Q[i] for i in range(3))

    def dot(u, v):
        return sum(u[i] * v[i] for i in range(3))

    def norm2(u):
        return dot(u, u)

    AB = sub(B, A)
    AC = sub(C, A)
    assert AB == (2, 1, 0)
    assert AC == (1, -2, -5)
    assert dot(AB, AC) == 0
    assert norm2(AB) == 5
    assert norm2(AC) == 30
    # Non-colinéarité : produit vectoriel non nul
    cross = (
        AB[1] * AC[2] - AB[2] * AC[1],
        AB[2] * AC[0] - AB[0] * AC[2],
        AB[0] * AC[1] - AB[1] * AC[0],
    )
    assert cross == (-5, 10, -5) and cross != (0, 0, 0)

    # Aire ABC = (1/2) * sqrt(5) * sqrt(30) = (5/2) * sqrt(6)
    area_sq = Fraction(norm2(AB) * norm2(AC), 4)
    assert area_sq == Fraction(150, 4) == Fraction(75, 2)  # (5*sqrt(6)/2)^2 = 150/4 = 75/2

    # Plan (ABC) : x - 2y + z - 3 = 0
    assert dot(n_vec, AB) == 0
    assert dot(n_vec, AC) == 0
    for P in (A, B, C):
        assert P[0] - 2 * P[1] + P[2] - 3 == 0
    assert S[0] - 2 * S[1] + S[2] - 3 == 12 != 0

    # Droite Delta : S + t * n_vec -> intersection H
    t_H = Fraction(-(S[0] - 2 * S[1] + S[2] - 3), norm2(n_vec))
    assert t_H == -2
    H = tuple(S[i] + t_H * n_vec[i] for i in range(3))
    assert H == (3, 1, 2)
    assert H[0] - 2 * H[1] + H[2] - 3 == 0
    SH = sub(H, S)
    assert SH == (-2, 4, -2)
    assert norm2(SH) == 24  # (2*sqrt(6))^2 = 24
    assert dot(SH, AB) == 0 and dot(SH, AC) == 0

    # Volume = (1/3) * A_ABC * SH => Volume^2 = (1/9) * (75/2) * 24 = 100 => Volume = 10
    vol_sq = Fraction(1, 9) * area_sq * norm2(SH)
    assert vol_sq == 100

    # Droite d : x = -1 + 2s, y = 4 - s, z = 2 + s
    E = (-1, 4, 2)
    u_vec = (2, -1, 1)
    assert dot(u_vec, n_vec) == 5 != 0
    s_K = Fraction(-(E[0] - 2 * E[1] + E[2] - 3), dot(u_vec, n_vec))
    assert s_K == 2
    K = tuple(E[i] + s_K * u_vec[i] for i in range(3))
    assert K == (3, 2, 4)
    assert K[0] - 2 * K[1] + K[2] - 3 == 0

    # Non-coplanarité de d et (AB) :
    # u_vec et AB non colinéaires, et K = d ∩ (ABC) n'est pas sur (AB) (z_K = 4 != 3 = z_A = z_B)
    assert K[2] == 4 and A[2] == 3 and B[2] == 3
    # Vérification directe que det(u_vec, AB, AE) != 0
    AE = sub(E, A)
    det_skew = (
        u_vec[0] * (AB[1] * AE[2] - AB[2] * AE[1])
        - u_vec[1] * (AB[0] * AE[2] - AB[2] * AE[0])
        + u_vec[2] * (AB[0] * AE[1] - AB[1] * AE[0])
    )
    assert det_skew != 0

    # Q6 : SA . SB et angle ASB
    SA = sub(A, S)
    SB = sub(B, S)
    assert SA == (-3, 4, -1)
    assert SB == (-1, 5, -1)
    assert norm2(SA) == 26
    assert norm2(SB) == 27
    prod = dot(SA, SB)
    assert prod == 24
    cos_angle = prod / math.sqrt(norm2(SA) * norm2(SB))
    # 24 / (sqrt(26) * 3*sqrt(3)) = 8 / sqrt(78)
    assert abs(cos_angle - 8 / math.sqrt(78)) < 1e-15
    angle_deg = math.degrees(math.acos(cos_angle))
    angle_r1 = round(angle_deg, 1)
    assert angle_r1 == 25.1, f"angle_deg={angle_deg}"
    # Loin d'un demi-dixième
    assert abs(angle_deg * 10 - round(angle_deg * 10)) < 0.45

    lines.append(f"AB = {AB} (AB = √5), AC = {AC} (AC = √30), AB·AC = 0, Aire ABC = 5√6 / 2")
    lines.append(f"Plan (ABC) : x - 2y + z - 3 = 0 ; S(5 ; -3 ; 4) ∉ (ABC) (membre gauche = 12)")
    lines.append(f"Projeté orthogonal H = {tuple(int(c) for c in H)} (t = -2) ; SH = 2√6 ; Volume ABCS = 10")
    lines.append(f"Intersection K = d ∩ (ABC) = {tuple(int(c) for c in K)} (s = 2) ; det(u, AB, AE) = {det_skew} != 0 -> d et (AB) non coplanaires")
    lines.append(f"SA = {SA} (√26), SB = {SB} (3√3), SA·SB = {prod}, cos(ASB) = 8/√78 ≈ {cos_angle:.6f}, angle ≈ {angle_deg:.4f}° -> {angle_r1:.1f}°")

    if HAS_SYMPY:
        A_v, B_v, C_v, S_v = map(sp.Matrix, (A, B, C, S))
        AB_v, AC_v = B_v - A_v, C_v - A_v
        n_v = sp.Matrix(n_vec)
        assert AB_v.dot(AC_v) == 0
        area_exact = sp.Rational(1, 2) * AB_v.norm() * AC_v.norm()
        assert sp.simplify(area_exact - sp.Rational(5, 2) * sp.sqrt(6)) == 0
        H_v = sp.Matrix(H)
        vol_exact = sp.Rational(1, 3) * area_exact * (H_v - S_v).norm()
        assert sp.simplify(vol_exact - 10) == 0
        cos_exact = sp.simplify((A_v - S_v).dot(B_v - S_v) / ((A_v - S_v).norm() * (B_v - S_v).norm()))
        assert sp.simplify(cos_exact - 8 / sp.sqrt(78)) == 0
        lines.append("SymPy : orthogonalité, aire 5√6/2, volume 10, cos(ASB) = 8/√78 vérifiés exactement.")

    pts_ex4 = [Fraction(1, 1), Fraction(1, 1), Fraction(1, 1), Fraction(3, 4), Fraction(3, 4), Fraction(1, 2)]
    assert sum(pts_ex4) == 5
    lines.append("Barème Ex 4 vérifié : 1 + 1 + 1 + 0,75 + 0,75 + 0,5 = 5 points.")
    return lines


def main() -> None:
    report = [
        f"Vérification mathématique exacte — Bac blanc Terminale spécialité",
        f"Moteur : fractions (stdlib) + {'SymPy ' + sp.__version__ if HAS_SYMPY else 'sans SymPy'}",
        "",
    ]
    report.extend(verify_ex1())
    report.extend(verify_ex2())
    report.extend(verify_ex3())
    report.extend(verify_ex4())
    total = 4 + 5 + 4 + 5 + 2
    assert total == 20
    report.append(f"\n=== Total général : 4 + 5 + 4 + 5 + 2 (langue) = {total} points — 0 erreur ===")
    print("\n".join(report))


if __name__ == "__main__":
    main()
