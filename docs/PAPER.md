# Pre-Symbolic Primality, *Mêtron*, and *Poïesis Complexity*: A Triadic Algebraic-Geometric Foundation for Verified Predication

**Repository:** `bthornemail/aeiou-y-cube`  
**Date:** December 2026  
**Verification Status:** Machine-checked in Coq (`0` `Admitted` across all repository modules); executable verification suite in C11, POSIX Shell, and ECMAScript (`make check`).

---

## Abstract

Standard formal systems—from finitary first-order arithmetic to infinitary languages ($\mathcal{L}_{\omega_1 \omega}$)—presuppose an *a priori* alphabet of syntactic literals and Boolean truth values prior to establishing the structural invariants that govern them. In constructive and proof-carrying settings, however, prime indivisibility cannot be secured by a bare numeral literal: a decimal or hexadecimal token is an *a posteriori* syntactic representation whose primality holds only when an exhaustive indivisibility obligation is discharged against all prior divisors.

Grounded in Aristotle's *Organon* (*Categories* and *Posterior Analytics*) and *Metaphysics* X.1—where the first measure (*prōton métron*) is defined as the indivisible unit (*to adiaireton*) prior in nature (*tē physei proteron*) to sensory or syntactic perception—this paper presents the formal specification of **`aeiou-y-cube`**, in which computation is modeled not as untyped read/write state mutation, but as a triadic act of measurement comprising the *Measurer* (*tò metroûn*), the *Measured* (*tò metroúmenon*), and the *Measuring-In* (*tò métron*). We formalize and machine-verify:

1. **A 0-Sphere ($S^0 = \{c - r, c + r\}$) Idempotent Projection:** A discrete antipodal polarity (`0x80` affine $\leftrightarrow$ `0x81` projective) whose chiral projection $P : \mathbb{Z}_{41}^2 \to \mathbb{Z}_{41}^2$ collapses both poles onto a shared canonical representative ($P(P(x, y)) = P(x, y)$) across all $1,681$ residue pairs (`coq/parity_organ_proof.v`).
2. **A 16-Bit Affine Quotient Kernel over $\mathbb{F}_2[x]$:** Concrete affine maps (`0x001D` and `0x1D1D`) proven in Coq to exhibit period-8 orbit closure across $\mathbb{F}_2^{16}$, anchored on the $41 \times 41 = 1,681$ frequency key ring and the three-stage prime-power carrier $168,100,000,000 = 2^8 \cdot 5^8 \cdot 41^2$ ($\varphi = 65,600,000,000$).
3. **Golden Ratio $\mathbb{Q}(\sqrt{5})$ & Pisano $\pi(41) \to \pi(1681)$ Lifting:** An exact rational-field proof of $\phi^2 = \phi + 1$ and Cassini's determinant identity $F_{n+1}^2 - F_n F_{n+2} = (-1)^n$, paired with a constructive proof that $\pi(41) = 40$, $F_{40} \bmod 41^2 = 1599 = 39 \cdot 41 \neq 0$, and $\pi(1681) = 1640 = \varphi(1681)$ (`coq/PisanoWallSunSun.v`, `coq/WallSunSunIncidenceBridge.v`).
4. **Snubbed $270^\circ$ Three-Axis Rotation & Punch-Card Schläfli Resolution:** A $4! \to 3! \times 2! = 12$ permutation reduction induced by holding one quadrant silent as an external nonce, yielding a 4-round carry closure ($4 \times 270^\circ = 1,080^\circ \equiv 0^\circ \pmod{360^\circ}$, `coq/TrumpReduction.v`) and an $N \times N \times N$ punch-card Betti/Schläfli compiler (`{4,3} -> {4,3,3}`, `src/punchcard_schlafli.mjs`) governed by lazy (`Y`) and greedy (`U`/`Z`) fixed-point combinators (`src/yz_combinator_bridge.mjs`).
5. ***Poïesis Complexity Analysis (PCA)*:** A non-scalar relational discipline (*Mêtron*) over a $9 \times 9 \times 9 = 729$ supposition space characterizing creative and linguistic configurations (*syndromes*) across ordered morphological spans ($\text{prefix} < \text{infix} < \text{lexeme} < \text{circumfix} < \text{suffix}$) aligned with `AEIO{Y|U}` over `CUBE` (`ui/aeiou_ycube.html`).

---

## 1. Introduction: Constructive Primality vs. *A Posteriori* Literals

### 1.1 The Epistemic Gap Between Numeral Literals and Indivisibility
In conventional programming languages and classical model theory, integers and Booleans are introduced as primitive, self-authenticating literals (`41`, `true`, `false`). Within proof-carrying code and verified systems, however, a numeral literal is an *a posteriori* artifact—a syntactic token produced *after* encoding—whereas primality is a universal $\Pi_1^0$ structural constraint ($\forall d \in \mathbb{N},\; 1 < d < p \implies d \nmid p$) that must be actively verified against every candidate divisor. Even infinitary logics (such as $\mathcal{L}_{\omega_1 \omega}$), which permit infinite conjunctions over countable signatures, begin from an assumed alphabet of symbols and attempt to reach structural invariants via syntactic limits.

Aristotle's *Organon* (*Posterior Analytics* I.2, 71b33–72a5) establishes an explicit distinction between two orders of priority:
* **Prior in nature / definition (*tē physei proteron*):** The *a priori* structural condition presupposed for an entity to be constituted or measured.
* **Prior to us / in perception (*pros hēmas proteron*):** The *a posteriori* representation encountered first by sensory or syntactic inspection (e.g., a numeral token, an octal/hexadecimal string, or a rendered 3D mesh).

In *Metaphysics* X.1 (1052b–1053b), Aristotle defines the *a priori* standard of quantity as the **first indivisible measure (*prōton métron*)**—that which cannot be partitioned by any prior unit (*to adiaireton*). In our formalization, primality functions as this pre-symbolic proof obligation: a candidate state is admitted only when it survives the indivisibility sieve and invariant step law.

### 1.2 The Triadic Frame of Measurement
Rather than modeling computation as destructive read/write mutation over untyped memory, we formalize execution as a three-place measurement relation:

$$\mathcal{M} = \langle \mu_{\text{agent}}, \; \mu_{\text{sub}}, \; \mu_{\text{std}} \rangle$$

1. **The Measurer ($\mu_{\text{agent}}$, *tò metroûn*):** The observer, supposition boundary, or `Proxy`/`Reflect` interrogator (`src/gate.mjs`) that poses a constraint without mutating the underlying state.
2. **The Measured ($\mu_{\text{sub}}$, *tò metroúmenon*):** The underlying candidate substrate (*hypokeimenon*), such as a 16-bit word in $\mathbb{F}_2^{16}$, a residue pair in $\mathbb{Z}_{41}^2$, or an unvocalized consonantal root (*lexeme* / *dhātu*).
3. **The Measuring-In ($\mu_{\text{std}}$, *tò métron*):** The invariant measuring stick—specifically, the prime sieve, the period-8 affine delta law, and the $S^0$ norm—that determines whether the predicate holds.

---

## 2. Axiomatic Core: The 0-Sphere ($S^0$) and Idempotent Projection

### 2.1 Discrete Antipodal Polarity on $S^0$
Before introducing a continuous metric or a triangulated mesh, discrete opposition is defined on the **0-sphere**:

$$S^0 = \{c - r, \; c + r\}$$

where $c$ denotes the invariant center (*a priori* measure) and $r$ denotes the relational radius (carry or involutory permutation).
* **Left Pole ($c - r$):** The pre-manifest, unvocalized, or affine state (encoded as control octet `0x80`, pre-vocalic glide `Y`, lazy normal-order `Y` combinator, or the subject–predicate gap).
* **Right Pole ($c + r$):** The manifest, vocalized, or projective state (encoded as octet `0x81`, vocalic nucleus `U`, greedy call-by-value `Z` combinator, or the resolved predicate).
* **Radius ($r$):** Three involutory bit-index permutations—pair swap (`swap16`: $j \mapsto j \oplus 1$), nibble swap (`swap32`: $j \mapsto j \oplus 3$), and octet swap (`swap64`: $j \mapsto j \oplus 7$)—that transport state across the boundary between $c - r$ and $c + r$.

### 2.2 Universal Idempotence on $\mathbb{Z}_{41} \times \mathbb{Z}_{41}$
**Definition 2.1 (Chiral Projection).** Let $\mathbb{Z}_{41} = \mathbb{Z}/41\mathbb{Z}$. Define the canonical chiral projection $P : \mathbb{Z}_{41}^2 \to \mathbb{Z}_{41}^2$ by:

$$P(x, y) = \begin{cases} (y, x) & \text{if } x < y, \\ (x, y) & \text{if } x \ge y. \end{cases}$$

**Theorem 2.1 (Universal Mod-41 Idempotence — `coq/parity_organ_proof.v`).** *Across all $41 \times 41 = 1,681$ residue pairs $(x, y) \in \mathbb{Z}_{41}^2$, $P$ is strictly idempotent:*

$$\forall (x, y) \in \mathbb{Z}_{41}^2, \quad P(P(x, y)) = P(x, y) \quad \text{and} \quad P(P(P(x, y))) = P(x, y).$$

---

## 3. Algebraic & Arithmetic Invariants

### 3.1 Exact Period-8 Affine Delta Laws (`0x001D` and `0x1D1D`)
Let $W_{16} = \mathbb{F}_2^{16}$ denote the $65,536$-element vector space of 16-bit words. Define the linear rotation operator $L : W_{16} \to W_{16}$ by:

$$L(x) = \operatorname{rotl}_{16}(x, 1) \oplus \operatorname{rotl}_{16}(x, 3) \oplus \operatorname{rotr}_{16}(x, 2)$$

and the affine maps $K_{16}(x) = L(x) \oplus \text{0x001D}$ and $K_{16}^{\text{mir}}(x) = L(x) \oplus \text{0x1D1D}$.

**Theorem 3.1 (Exact Period-8 Orbit Closure — `coq/parity_organ_proof.v` & `src/gate.mjs`).**
1. *For all $x \in W_{16}$, $K_{16}^8(x) = x$, and no $x \in W_{16}$ is a fixed point of $K_{16}^k$ for any $1 \le k \le 7$.*
2. *For the symmetric doubled constant $\text{0x1D1D} = (\text{0x001D} \ll 8) \lor \text{0x001D}$, $K_{16}^{\text{mir}, 8}(x) = x$ for all $65,536$ words, with $61,440$ words exhibiting exact period 8 and $4,096$ words exhibiting period 4.*

### 3.2 Derivation of `0x1D` and the Three-Stage Carrier $2^8 \cdot 5^8 \cdot 41^2$
The constant $\text{0x1D} = 29$ is uniquely determined by the prime modulus $41$ and the sexagesimal base $60$:

$$(2^8 + 5^8 + 41^2 - 60) \bmod 41^2 = (256 + 390,625 + 1,681 - 60) \bmod 1,681 = 829 = 20 \cdot 41 + 9,$$

whose quotient $q = 20$ and remainder $r = 9$ satisfy $q + r = 29 = \text{0x1D}$.

Scaling the $41^2 = 1,681$ hinge by the 8-decade sub-carrier $10^8$ produces the pure square $410,000^2 = 168,100,000,000$, which factors into three orthogonal prime-power stages with an exact Euler totient (`coq/parity_organ_proof.v`, Section 10):

$$168,100,000,000 = 2^8 \cdot 5^8 \cdot 41^2, \qquad \varphi(168,100,000,000) = 2^7 \cdot (4 \cdot 5^7) \cdot (40 \cdot 41) = 65,600,000,000.$$

Use code with caution.

Stage	Prime Power	Totient Factor	Harmonic Role	Structural Interpretation
I	$2^8 = 256$	$2^7 = 128$	$\sin(\theta)$ (Quadrature)	Full 8-bit byte space; binary strobe polarity ${0, 1}$.
II	$5^8 = 390,625$	$4 \cdot 5^7 = 312,500$	$\cos(\theta)$ (In-Phase)	Decimal $10^8$ sub-carrier; 0000..9999 register window.
III	$41^2 = 1,681$	$40 \cdot 41 = 1,640$	$\tan(\theta) = \sin/\cos$	$\mathbb{Z}{41} \times \mathbb{Z}{41}$ Frequency Key Ring ($16 \cdot 41 = 656$).

Create docs/PAPER.md, Link It in README.md, and PushExport to Sheets

3.3 Golden Ratio Field $\mathbb{Q}(\sqrt{5})$ & Pisano Period Lifting at $41^2 = 1681$

Theorem 3.2 (Golden Ratio, Cassini Determinant & Pisano Lifting — coq/WallSunSunIncidenceBridge.v).
1. Over exact rational pairs $\mathbb{Q}(\sqrt{5})$, $\phi = \frac{1+\sqrt{5}}{2}$ and $\psi = \frac{1-\sqrt{5}}{2}$ satisfy $\phi^2 = \phi + 1$, $\psi^2 = \psi + 1$, $\phi + \psi = 1$, and $\phi \cdot \psi = -1$.
2. Over $\mathbb{Z}$, the Fibonacci recurrence satisfies Cassini's determinant identity $F_{n+1}^2 - F_n F_{n+2} = (-1)^n$ for all $n \in \mathbb{N}$.
3. Modulo $p = 41$, the Pisano period is $\pi(41) = 40 = \varphi(41)$. Modulo $41^2 = 1681$, $F_{40} \bmod 1681 = 1599 = 39 \cdot 41 \equiv -2 \cdot 41 \neq 0$ (ruling out $41$ as a Wall–Sun–Sun prime and pinning the exact carry residue), so the period lifts cleanly to $\pi(1681) = 41 \cdot 40 = 1640 = \varphi(1681)$.

3.4 Chiral Binary Quadratic Form, Quotient Alphabet ($W = 36$), & Magnitude Rollover

• Chiral Quadratic Form: Over $\mathbb{Z}$, $Q(x, y) = 23x^2 + 4567xy + 89y^2$ satisfies the diagonal locus $Q(x, x) = 4679x^2$ ($4679$ prime) and antisymmetry $Q(x, y) - Q(y, x) = -66(x^2 - y^2)$.
• Quotient Alphabet ($W = 36$): The period-8 repeating block of $1/73$, $B = (0, 1, 3, 6, 9, 8, 6, 3)$, sums to $W = 36$, inducing the lossless base-36 carrier alphabet (/[0-9A-Z]/) in src/modem_36.mjs.
• Simultaneous Magnitude Rollover (src/punchcard_schlafli.mjs): Shifting decimal magnitudes across the left wing ($10^4 - 1 \to 10^4$), center hinge ($41^2 - 1 \to 41^2$), and right wing ($10^8 - 1 \to 00000000 \pmod{10^8}$) transforms 9999168099999999 into the 17-digit sentinel 10000168100000000 across five simultaneous magnitude tiers ($n-2, n-1, n, n+1, n+2$).

4. Geometric Realization: Snubbed $270^\circ$ Truncation & Punch-Card Schläfli Resolution


4.1 Trump Reduction ($4! \to 3! \times 2! = 12$) and $270^\circ$ Carry Closure

Consider the symmetric group $S_4$ ($4! = 24$ permutations) acting on four quadrants (U_u = 00, U_k = 01, K_u = 10, K_k = 11). Holding one element apart as an excluded nonce partitions the state space into $3! \times 2! = 6 \times 2 = 12$, where $3! = 6$ permutes the three active axes ($\text{Left} < \text{Center} < \text{Right}$, assigned to $\cos$, hypotenuse, and $\sin$) and $2! = 2$ tracks the antipodal $S^0$ polarity.
Theorem 4.1 (Four-Round $270^\circ$ Carry Closure & Octal Precedence — coq/TrumpReduction.v). Stepping a 3-axis active frame by $270^\circ$ ($\frac{3}{4}$ of $360^\circ$) while holding the 4th quadrant silent visits all four quadrants ${0^\circ, 270^\circ, 180^\circ, 90^\circ}$ and achieves exact carry closure in 4 rounds:
$$4 \times 270^\circ = 1,080^\circ = 3 \times 360^\circ \equiv 0^\circ \pmod{360^\circ}.$$
Furthermore, the operator precedence grammar (<=>?) => (89:;) => ({|}~) binds decimal 8, 9 (56, 57) alongside :; (58, 59) below the 6-bit ceiling 63 (?) and 7-bit ceiling 127 (DEL), restricting numeric literals to pure octal (0..7).

4.2 $N \times N \times N$ Punch-Card Decks & POSIX Involutions (rev / tac)

Modeling each $N \times N$ face slice of an $N \times N \times N$ cube as a punch-card deck of $N$ holes over printable ASCII (0x21..0x7E, avoiding 0x00 and 0xFF, scripts/tap_cross_ir.sh) maps Betti numbers $(b_0 = 1, b_1 = 6N, b_2 = 1)$ onto the cube's Schläfli symbol {4,3} and its 4D hyper-node composition {4,3,3} (src/punchcard_schlafli.mjs). Standard POSIX stream filters act as exact geometric involutions around the invariant o_o center (src/yz_combinator_bridge.mjs):
• Horizontal Mirror (rev): Swaps Left/Right faces (['?Oo', 'o_o', '_o"'] $\leftrightarrow$ ['oO?', 'o_o', '"o_']), corresponding to lazy call-by-name Y reduction (0x80).
• Vertical Flip (tac): Inverts Top/Bottom faces (['?Oo', 'o_o', '_o"'] $\leftrightarrow$ ['_o"', 'o_o', '?Oo']), corresponding to greedy call-by-value Z/U reduction (0x81).

5. Poïesis Complexity Analysis (PCA) and AEIO{Y|U} / CUBE


5.1 Mêtron: Relational Measure Without Scalar Reduction

Classical complexity measures (token length, Shannon entropy, Kolmogorov complexity) compress an artifact into a single scalar value. Poïesis Complexity Analysis (PCA)—from Ancient Greek poiēsis ($\pi\text{o}\acute{\iota}\eta\sigma\iota\varsigma$, "bringing into being") and mêtron ($\mu\acute{\varepsilon}\tau\rho\text{o}\nu$, "proportion / rule of measure")—characterizes an expression by the relational invariants (syndromes) preserved or transformed across its production.
Rather than treating truth as a static Boolean tag, PCA situates an encounter within a supposition space structured by nine a priori interrogatives arranged on a $3 \times 3$ lattice:
$$\mathcal{Q}_9 = \begin{pmatrix} \text{How Often} & \text{How Many} & \text{Which} \ \text{Who} & \text{What} & \text{When} \ \text{Where} & \text{Why} & \text{How} \end{pmatrix}$$
Crossing these 9 interrogative directives with 9 governance roles and 9 creative/medium directions yields a $9 \times 9 \times 9 = 729 = 3^6$ state cube ($720^\circ$ double-zodiac sweep plus 9 central verb-centered pivots), normalized against the 17-digit sentinel 10000168100000000.

5.2 The AEIO{Y|U} / CUBE Morphological Nonogram

Within this frame, verb-centered lexical morphology is ordered across five spatial slots:
$$\text{prefix} ;<; \text{infix} ;<; \text{lexeme} ;<; \text{circumfix} ;<; \text{suffix}$$
aligned with a 1-step chiral offset beneath the five-position vowel frame $\text{A E I O {Y\vert{}U}}$ over the four-character root C U B E (ui/aeiou_ycube.html). A left-right-left-right (LRLR) boundary parser resolves the outer affixes first, locks the circumfix shell, and memoizes the bare consonantal root (lexeme / dhātu) as a deterministic $K_{16}$ nonce—unifying Semitic/Masoretic internal pointing and Germanic umlaut/circumfix (ge-…-t) morphology under a single finite-state nonogram.

6. Repository Verification Matrix (make check)

Every formal claim in this paper is verified automatically by running make check at the repository root:

Module Path	Formal & Computational Scope	Verification Target
coq/parity_organ_proof.v	0x80/0x81 bounds, 0x1D & 0x1D1D period 8, $1681$ mod-41 idempotence, $2^8 \cdot 5^8 \cdot 41^2 = 168,100,000,000$, $\varphi = 65,600,000,000$, $W=36$.	make coq (0 Admitted)
coq/PisanoWallSunSun.v & coq/WallSunSunIncidenceBridge.v	$\mathbb{Q}(\sqrt{5})$ golden field, Cassini's identity, $\pi(41) = 40$, $F_{40} \bmod 1681 = 1599 = 39 \cdot 41$, and $\pi(1681) = 1640 = \varphi(1681)$.	make coq (0 Admitted)
coq/TrumpReduction.v	$4! = 24 \to 3! \times 2! = 12$, octal precedence boundaries (63, 127), and $4 \times 270^\circ = 1,080^\circ \equiv 0^\circ \pmod{360^\circ}$.	make coq (0 Admitted)
src/yz_combinator_bridge.mjs & src/punchcard_schlafli.mjs	Lazy Y vs. greedy Z/U combinators, rev/tac involutions, 9999168099999999 $\to$ 10000168100000000 rollover, and {4,3} -> {4,3,3} Schläfli resolution.	make test-js
src/gate.mjs, src/trump_atomic_gate.mjs, src/modem_36.mjs, src/prove.c	Tagged-template Proxy/Reflect WebVTT/WSN verification (13/13), Atomics.compareExchange gate, base-36 LRLR modem, and C11 numerical obligations.	make test-c test-js
scripts/tap_cross_ir.sh & ui/aeiou_ycube.html	$n(n+1\dots 2n-1)$ ASCII tap-code cross (tac/rev parity), 3D Dali-Cross kite, 44.1 kHz LRLR stereo vocalizer, and circuit_cone.html PiP bus.	make test-scripts test-ui
