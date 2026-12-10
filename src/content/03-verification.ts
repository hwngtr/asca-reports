import { Block, type Article } from './types'

export const verificationArticle: Article = {
  slug: '03-verification-opening-revocation',
  title: 'Verification, opening and revocation: checking a proof you cannot see into',
  subtitle: 'One pairing equality binds K to γ; four rebuilt commitments bind the proof; one division opens K.',
  abstract:
    'Verify runs inside the business contract with only public parameters. It refuses a reused credential, checks that Pu sits on the contract allow-list, tests the pairing equality e(R1, Y) = e(R2, P2), and rebuilds the four Fiat-Shamir commitments from the proof responses. Supervise then divides T3 by T1^v·T2^u to recover K and look the user up in the TEE, and revocation takes effect by deleting Pu from the allow-list. This report expands each cancellation in public, drives the proof in a live prover-verifier simulator, and marks where the printed algorithms leave gaps: the proof statement, the unused revocation list, and a credential that binds no message.',
  readMinutes: 11,
  sections: [
    {
      id: 'verify-gates',
      title: 'Verify as four gates: replay, allow-list, pairing, proof',
      blocks: [
        Block.Paragraph({
          text: 'The contract receives $CALL$ and works through gates in order (paper Section 3.3). Gate 1 refuses a $CALL$ already recorded as used. Gate 2 checks $P_u \\in SCList_i$ for the invoked contract; failure terminates the call immediately. Gate 3 is the pairing equality $e(R_1, Y) = e(R_2, P_2)$. Gate 4 rebuilds the proof commitments and compares their hash. The simulator figures below expand gates 3 and 4; gates 1 and 2 are list operations, and Report 04 asks whether they are strong enough.',
        }),
      ],
    },
    {
      id: 'pairing',
      title: 'Why the pairing equality holds, and what it proves',
      blocks: [
        Block.Paragraph({
          text: 'Write every element as a power of $P_1$ and let exponents do the work. From Report 02, $R_1$ has exponent $\\alpha \\cdot msk/(k+\\gamma)$ and $R_2$ has exponent $\\alpha\\gamma \\cdot msk/(k+\\gamma)$.',
        }),
        Block.Math({
          tex: 'e(R_1, Y) = e(P_1, P_2)^{\\gamma \\cdot \\alpha \\cdot msk / (k+\\gamma)} = e(R_2, P_2)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The equality is a statement about shared structure, not about an identity claim. It certifies that $R_1$ and $R_2$ were built from the same base $P_u$, with the same hidden denominator $(k+\\gamma)$, and that the $\\gamma$ in $Y$ is the $\\gamma$ that survived in $R_2$. A user who invented $R_1$ and $R_2$ without a genuine token would have to guess that shared exponent. Note what the check does not do: it never touches $T_3$, $T_1$ or $T_2$. Binding those elements to the same $\\alpha$ and $\\beta$ is the proof’s job.',
        }),
      ],
    },
    {
      id: 'nizk',
      title: 'The NIZK: four commitments, one challenge, three responses',
      blocks: [
        Block.Paragraph({
          text: 'The prover claims knowledge of $\\alpha$, $\\beta$ and $\\mu = k/\\alpha$ such that the credential elements have the advertised forms. To avoid a notation collision in the paper, where $T_1, T_2, T_3$ name both credential elements and proof commitments, these reports call the commitments $A_1$ to $A_4$ (paper $T_1^\\prime$ to $T_4^\\prime$) and the verifier’s reconstructions $B_1$ to $B_4$ (paper $T_1^{\\prime\\prime}$ to $T_4^{\\prime\\prime}$).',
        }),
        Block.Math({
          tex: 'A_1 = U^{r_\\alpha},\\; A_2 = V^{r_\\beta},\\; A_3 = R_1^{r_\\alpha} W^{r_\\alpha+r_\\beta},\\; A_4 = R_1^{r_\\mu} R_2^{r_\\alpha}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The third commitment is the clever one. A naive proof of $T_3 = K \\cdot W^{1/α+β}$ would need $K$ itself inside the commitment, but $K$ is exactly what must stay hidden. Instead the prover uses $R_1 = K^\\alpha$: raising $R_1$ to $r_\\alpha$ contributes the $K$ part in the right proportion once the response $s_\\alpha = r_\\alpha + c/\\alpha$ is used, because $R_1^{1/\\alpha} = K$. The challenge binds everything at once (paper Eq. 3.18), $c = \\mathcal{H}_1(P_u, R_1, R_2, T_1, T_2, T_3, A_1, A_2, A_3, A_4)$, and the responses are $s_\\alpha = r_\\alpha + c/\\alpha$, $s_\\beta = r_\\beta + c\\beta$, $s_\\mu = r_\\mu + c\\mu$ (Eqs. 3.19-3.21). The proof is $\\pi = (c, s_\\alpha, s_\\beta, s_\\mu)$.',
        }),
        Block.Figure({
          figureId: 'canvas-nizk',
          caption: 'The prover-verifier computation with fixed toy keys (vary α, β and the three prover randomisers). Commitments expand first, then the toy challenge and responses, then the four reconstructions the contract computes from π alone. All four must match before the hash comparison of Eq. (3.26) can pass.',
          description: 'NIZK simulator: commitments A1-A4, challenge c, responses s alpha s beta s mu, reconstructions B1-B4 equal to the commitments mod 11.',
        }),
        Block.Paragraph({
          text: 'Each reconstruction cancels for the same reasons as Report 01’s toy proof. $B_1 = U^{s_\\alpha} T_1^{-c}$: the exponent is $u(r_\\alpha + c/\\alpha) - c \\cdot u/\\alpha = u r_\\alpha$, which is $A_1$. $B_3$ is the instructive one, since it must reproduce a commitment built from the hidden $K$: $R_1^{s_\\alpha}$ contributes $R_1^{r_\\alpha} K^c$, the $W$ terms contribute $W^{r_\\alpha+r_\\beta} W^{c/\\alpha + c\\beta}$, and dividing by $T_3^c = K^c W^{c/\\alpha+c\\beta}$ leaves exactly $A_3$. $B_4$ uses $R_2^{1/\\alpha} = K^{-k} P_u$, so $R_2^{c/\\alpha}$ contributes $K^{-ck} P_u^c$ and cancels $R_1^{c\\mu} = K^{ck}$ against the $P_u^{-c}$ factor. Nothing in these cancellations uses $msk$ or $\\gamma$ directly, which is why the proof and the pairing check divide the labour between them.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: Eq. (3.13) does not state this proof',
          text: 'The printed statement lists witnesses $\\{\\alpha, \\beta, \\mu\\}$ but then writes relations containing $K$ and $k$, neither of which is a listed witness, and never uses $\\mu$. The proof that Eqs. (3.14)-(3.26) actually implement proves knowledge of $a = 1/\\alpha$, $\\beta$ and $\\mu$ for the relations $T_1 = U^a$, $T_2 = V^\\beta$, $T_3 = R_1^a W^{a+\\beta}$ and $P_u = R_1^\\mu R_2^a$. The last two are where $R_1^a = K$ and $R_2^a R_1^\\mu = P_u$ do the hiding. The algebra is sound; the statement line is not.',
        }),
      ],
    },
    {
      id: 'opening',
      title: 'Supervise: one division recovers K, one lookup names the user',
      blocks: [
        Block.Paragraph({
          text: 'Opening needs both opening secrets $u$ and $v$ from $gsk$ (paper Eq. 3.27).',
        }),
        Block.Math({
          tex: 'K\\prime = \\frac{T_3}{T_1^{\\,v} \\cdot T_2^{\\,u}}',
          display: true,
        }),
        Block.Paragraph({
          text: 'Exponent arithmetic shows why the mask falls away: $T_1^{\\,v}$ has exponent $uv/\\alpha$ and $T_2^{\\,u}$ has exponent $uv\\beta$, so the denominator is $W^{1/\\alpha+\\beta}$, exactly the factor multiplied into $K$ to form $T_3$. What remains is $K$ itself. The exchange then looks $K$ up in $AuList$, retrieving the stored $authToken$ and the original application $info$. Auditability is therefore a table lookup after one division, performed by the same party that issued the token and holds both $u$ and $v$.',
        }),
        Block.Figure({
          figureId: 'canvas-pairing-opening',
          caption: 'Pairing equality, opening and revocation in one exponent ledger (same toy parameters as Report 02). The opening row recovers the K exponent from the credential alone plus (u, v); the last stage shows revocation acting on SCListi, which is the list Verify actually reads.',
          description: 'Pairing exponents e(R1,Y) and e(R2,P2) equal, opening division recovering K, and revocation moving Pu out of the allow-list into the public revocation list.',
        }),
      ],
    },
    {
      id: 'revocation',
      title: 'Revoke: deletion from SCListi does the work; ReList is a record',
      blocks: [
        Block.Paragraph({
          text: 'AuthRevoke stores the revoked $authToken_1 = (k_1, K_1)$ in the public $ReList$ and removes $P_{u1}$ from $SCList_i$ (paper Section 3.3). The effective mechanism is the removal: gate 2 of Verify fails on the next invocation because $P_u \\notin SCList_i$. The printed Verify algorithm never reads $ReList$, so the public list is evidence of revocation rather than a second gate. Two cautions follow. Publishing $(k_1, K_1)$ puts a formerly private token on-chain; it is useless for new invocations only because the allow-list entry is gone. And because $P_u$ is the same pseudonym across invocations, revocation is total for that user code: there is no per-token or per-contract partial revocation in the printed algorithm beyond choosing separate contracts’ lists.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'What the credential does not bind',
          text: 'Neither $CALL$ nor the Fiat-Shamir hash contains a contract identifier, a message, a timestamp or a nonce. Gate 1 refuses an exact replay of a logged $CALL$, and gate 2 ties $P_u$ to the contract being invoked, but a fresh randomisation by the same user produces a fresh, valid credential for any contract whose list contains $P_u$. Binding invocation intent into $\\pi$ is the first repair Report 04 recommends.',
        }),
      ],
    },
  ],
}
