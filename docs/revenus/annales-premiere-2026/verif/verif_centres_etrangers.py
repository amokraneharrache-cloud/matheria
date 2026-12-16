"""Vérification exacte du corrigé SprintMaths — sujet 26-MATSPEGEG11 (centres étrangers du groupe 1, spécialité).

Usage : python verif_centres_etrangers.py   (sympy requis)
"""
import sys
from fractions import Fraction as F

import sympy as sp

fails = []


def check(label, ok, detail=""):
    print(("OK     " if ok else "ÉCART  ") + label + (f"  [{detail}]" if detail else ""))
    if not ok:
        fails.append(label)


x, y, n = sp.symbols("x y n", real=True)

# ---- QCM
check("Q1 P(Ā∩B) = 0,6 x 0,7 = 0,42 (b)", F(6, 10) * F(7, 10) == F(42, 100))
check("Q1 branches : 0,4+0,6 = 1 ; 0,2+0,8 = 1 ; 0,7+0,3 = 1 ; 0,4x0,2+0,6x0,7 = 0,5 (P(B))", F(4, 10) + F(6, 10) == 1 and F(2, 10) + F(8, 10) == 1 and F(7, 10) + F(3, 10) == 1 and F(4, 10) * F(2, 10) + F(6, 10) * F(7, 10) == F(1, 2))
check("Q1 autres choix faux : 1,3 > 1 impossible ; 0,7 = P_Ā(B) ; 0,18 = 0,6 x 0,3 = P(Ā∩B̄)", F(13, 10) > 1 and F(6, 10) * F(3, 10) == F(18, 100))
N = F(150) / F(3, 5)
check("Q2 N = 150 / (3/5) = 250 (c)", N == 250, str(N))
check("Q2 contrôle 3/5 de 250 = 150", F(3, 5) * 250 == 150)
for c in (90, 200, 300):
    check(f"Q2 choix {c} faux", F(3, 5) * c != 150)
A, B = F(1, 3), F(5, 6)
check("Q3 A/B + 1 = 7/5 (a)", A / B + 1 == F(7, 5), str(A / B + 1))
check("Q3 A/B = 2/5", A / B == F(2, 5))
check("Q3 les choix 3/5, 23/18 et 7/3 sont différents de 7/5", F(3, 5) != F(7, 5) and F(23, 18) != F(7, 5) and F(7, 3) != F(7, 5))
# Q4 : points lus sur les quatre quadrillages du PDF, p. 3.
figures = {
    "a": ((0, 3), (1, 4)),
    "b": ((0, 1), (1, 4)),
    "c": ((0, 1), (3, 2)),
    "d": ((0, 1), (1, 3)),
}
matching = [
    letter for letter, points in figures.items()
    if all(ordinate == F(abscissa, 3) + 1 for abscissa, ordinate in points)
]
check("Q4 : seule la figure c passe par (0 ; 1) et (3 ; 2), pente 1/3", matching == ["c"])
check("Q5 (x^3-1)^2 = x^6 - 2x^3 + 1 (b)", sp.expand((x**3 - 1) ** 2 - (x**6 - 2 * x**3 + 1)) == 0)
for lab, e in [("a x^6-1", x**6 - 1), ("c x^5-2x^3+1", x**5 - 2 * x**3 + 1), ("d x^6+2x^3-1", x**6 + 2 * x**3 - 1)]:
    check(f"Q5 choix {lab} faux", sp.expand((x**3 - 1) ** 2 - e) != 0)
coef = (1 + F(20, 100)) * (1 - F(50, 100))
check("Q6 1,2 x 0,5 = 0,6 donc baisse de 40 % (c)", coef == F(6, 10) and 1 - coef == F(4, 10))
check("Q6 piège : −30 % serait 1,2 − 0,5 = 0,7 → faux ; 20 − 50 = −30", F(12, 10) - F(5, 10) == F(7, 10) and 20 - 50 == -30)
# Q7 : tableau
total = 25
x_math_old = 8
nonmath_old, nonmath_young = 7, 4
math_young = total - x_math_old - nonmath_old - nonmath_young
check("Q7 case manquante = 25 - 8 - 7 - 4 = 6", math_young == 6)
check("Q7 P_(>16 ans)(spé) = 6 / (6+4) = 3/5 (d)", F(math_young, math_young + nonmath_young) == F(3, 5))
check("Q7 piège : 6/25 = P(spé ∩ >16) ; 3/7 = 6/14 non", F(6, 25) != F(3, 5) and F(math_young, 14) == F(3, 7))
# Q8
sol = sp.solve(sp.Eq(x, 5 / (2 + y)), y)
check("Q8 y = 5/x - 2 (d)", sp.simplify(sol[0] - (5 / x - 2)) == 0, str(sol))
for lab, e in [("a 10/(2x-5)", 10 / (2 * x - 5)), ("b 5/(2+x)", 5 / (2 + x)), ("c 5-2x", 5 - 2 * x)]:
    check(f"Q8 choix {lab} faux", sp.simplify(sol[0] - e) != 0)
check("Q8 contrôle numérique : y = 3 → x = 1 → 5/1 - 2 = 3", F(5) / (2 + 3) == 1 and F(5) / 1 - 2 == 3)

# ---- Exercice 1
u0 = F(1)
u1 = u0 + F(40, 100)
u2 = u1 + F(40, 100)
check("Ex1 A.1a u1 = 1,4", u1 == F(14, 10))
check("Ex1 A.1b u2 = 1,8 m", u2 == F(18, 10))
check("Ex1 A.2 arithmétique de raison 0,4 : u_{n+1} - u_n = 0,4 (n = 0..30)", all((u0 + F(4, 10) * (k + 1)) - (u0 + F(4, 10) * k) == F(4, 10) for k in range(31)))
check("Ex1 A.3 u_n = 1 + 0,4 n", u0 + F(4, 10) * 5 == F(3))
nn = (9 - 1) / sp.Rational(4, 10)
check("Ex1 A.4 u_n = 9 ⇔ n = 20", nn == 20 and u0 + F(4, 10) * 20 == 9, str(nn))
check("Ex1 A.4 u_19 = 8,6 < 9 et u_20 = 9 (le seuil est atteint pile à n = 20)", u0 + F(4, 10) * 19 == F(86, 10))
v = [2 * 2**k for k in range(0, 12)]
check("Ex1 B.1 v0=2, v1=4, v2=8 ; v_{n+1}/v_n = 2 : géométrique de raison 2, v_n = 2 x 2^n", v[:3] == [2, 4, 8] and all(v[k + 1] == 2 * v[k] for k in range(11)))
check("Ex1 B.2a total à 3 ans = 2+4+8+16 = 30", sum(v[:4]) == 30 and v[3] == 16)
# programme Python
vv, tot = 2, 2
for _ in range(10):
    vv = 2 * vv
    tot = tot + vv
check("Ex1 B.2b le programme affiche 4 094 (exécuté)", tot == 4094, str(tot))
check("Ex1 B.2b 4094 = 2+4+...+2^11 = 2^12 - 2 = v0 + ... + v10", sum(v[:11]) == 4094 and 2**12 - 2 == 4094)
q_ = sp.symbols("q")
check("Ex1 B.2b formule somme géométrique 2(1 - 2^11)/(1 - 2) = 4094", sp.Rational(2) * (1 - 2**11) / (1 - 2) == 4094)

# ---- Exercice 2
Ap, Bp, Cp = sp.Matrix([-1, 5]), sp.Matrix([3, 5]), sp.Matrix([4, 0])
AB, AC = Bp - Ap, Cp - Ap
check("Ex2 1a AB (4 ; 0) et AC (5 ; -5)", list(AB) == [4, 0] and list(AC) == [5, -5])
check("Ex2 1b AB·AC = 4x5 + 0x(-5) = 20", AB.dot(AC) == 20)
check("Ex2 2a AC = √(25+25) = √50 = 5√2", sp.sqrt(AC.dot(AC)) == 5 * sp.sqrt(2) and sp.sqrt(50) == 5 * sp.sqrt(2))
check("Ex2 2a admis AB = 4", sp.sqrt(AB.dot(AB)) == 4)
check("Ex2 2b AB·AC = 4 x 5√2 x cos(BAC) = 20√2 cos(BAC)", sp.simplify(4 * 5 * sp.sqrt(2) - 20 * sp.sqrt(2)) == 0)
cosv = sp.simplify(sp.Integer(20) / (20 * sp.sqrt(2)))
check("Ex2 2c cos(BAC) = 20/(20√2) = 1/√2 = √2/2", sp.simplify(cosv - sp.sqrt(2) / 2) == 0)
check("Ex2 2c aide au calcul : 5/√50 = √2/2 et 1/√2 = √2/2", sp.simplify(5 / sp.sqrt(50) - sp.sqrt(2) / 2) == 0 and sp.simplify(1 / sp.sqrt(2) - sp.sqrt(2) / 2) == 0)
angle = sp.acos(cosv)
check("Ex2 2c BAC = π/4 rad (angle géométrique dans [0 ; π])", sp.simplify(angle - sp.pi / 4) == 0, str(angle))
check("Ex2 contrôle : angle = 45° (AB horizontal, AC de pente -1)", sp.atan2(-5, 5) == -sp.pi / 4)

# ---- Exercice 3
f = (4 * x**2 + 7 * x + 9) / x
fp = sp.diff(f, x)
check("Ex3 1a f(1) = 20 (A ∈ Cf) et formule : (4+7+9)/1 = 20", f.subs(x, 1) == 20)
check("Ex3 1b f'(1) = (10 - 20)/(3 - 1) = -5", F(10 - 20, 3 - 1) == -5)
check("Ex3 1c y = -5(x-1) + 20 = -5x + 25 ; B(3;10) ∈ T", sp.expand(-5 * (x - 1) + 20 - (-5 * x + 25)) == 0 and -5 * 3 + 25 == 10)
check("Ex3 1c cohérence : f'(1) calculée avec la formule vaut -5", fp.subs(x, 1) == -5)
check("Ex3 2a f'(x) = (2x-3)(2x+3)/x^2 (dérivation formelle)", sp.simplify(fp - (2 * x - 3) * (2 * x + 3) / x**2) == 0)
check("Ex3 2a quotient u'v - uv' : ((8x+7)x - (4x²+7x+9))/x² = (4x²-9)/x²", sp.simplify(((8 * x + 7) * x - (4 * x**2 + 7 * x + 9)) / x**2 - (4 * x**2 - 9) / x**2) == 0)
check("Ex3 2a (2x-3)(2x+3) = 4x² - 9", sp.expand((2 * x - 3) * (2 * x + 3)) == 4 * x**2 - 9)
check("Ex3 2b f'(x) ≥ 0 ⇔ x ≥ 3/2 sur ]0;+∞[", sp.solveset(fp >= 0, x, domain=sp.Interval.open(0, sp.oo)) == sp.Interval(sp.Rational(3, 2), sp.oo))
check("Ex3 2b f'(x) < 0 ⇔ x < 3/2 sur ]0;+∞[", sp.solveset(fp < 0, x, domain=sp.Interval.open(0, sp.oo)) == sp.Interval.open(0, sp.Rational(3, 2)))
check("Ex3 2b f'(3/2) = 0", fp.subs(x, sp.Rational(3, 2)) == 0)
check("Ex3 2c minimum f(3/2) = 19", f.subs(x, sp.Rational(3, 2)) == 19)
check("Ex3 2c valeurs : f(1) = 20 > f(3/2) = 19 < f(3) = 22", f.subs(x, 1) == 20 and f.subs(x, 3) == 22)
sols = sp.solve(sp.Eq(fp, 3), x)
check("Ex3 3 f'(x) = 3 ⇔ x = 3 (ou x = -3 exclu)", sorted(sols) == [-3, 3], str(sols))
check("Ex3 3 4x²-9 = 3x² ⇔ x² = 9", sp.solve(sp.Eq(4 * x**2 - 9, 3 * x**2), x) in ([-3, 3], [3, -3]))
check("Ex3 3 tangente en 3 : y = 3x + 13 ≠ y = 3x + 5 (parallèles et distinctes)", sp.expand(fp.subs(x, 3) * (x - 3) + f.subs(x, 3) - (3 * x + 13)) == 0 and 13 != 5)
check("Ex3 3 f(3) = 22 ; 3·3+5 = 14 ≠ 22 (le point de contact n'est pas sur la droite donnée)", f.subs(x, 3) == 22 and 3 * 3 + 5 == 14)

print()
if fails:
    print(f"{len(fails)} ÉCART(S) :")
    for l in fails:
        print(" -", l)
    sys.exit(1)
print("0 écart : tous les contrôles sont passés.")
