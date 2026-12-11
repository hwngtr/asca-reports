import { Block, type Article } from './types'

export const verificationArticle: Article = {
  slug: '03-verification-opening-revocation',
  title: 'Verify, open, and revoke a credential',
  subtitle: 'The pairing tests the token relation. The proof binds the credential. Opening recovers K and identifies the user.',
  abstract:
    'The contract verifies replay, allow-list membership, a pairing equality, and a Fiat-Shamir proof. Supervise opens the credential with $u$ and $v$. Revocation removes $P_u$ from the contract’s allow-list. This report derives each gate and notes gaps in the printed algorithms.',
  readMinutes: 6,
  sections: [
    {
      id: 'verify-gates',
      title: 'Verify as four gates: replay, allow-list, pairing, proof',
      blocks: [
        Block.Paragraph({
          text: 'Verify applies four gates (Section 3.3). It rejects a reused $CALL$, enforces $P_u \\in SCList_i$, tests $e(R_1,Y)=e(R_2,P_2)$, then rebuilds the proof commitments. The figures derive gates 3 and 4. Report 04 discusses the allow-list requirements.',
        }),
      ],
    },
    {
      id: 'pairing',
      title: 'Why the pairing equality holds, and what it proves',
      blocks: [
        Block.Paragraph({
          text: 'From Report 02, the exponents of $R_1$ and $R_2$ are $\\alpha msk/(k+\\gamma)$ and $\\alpha\\gamma msk/(k+\\gamma)$.',
        }),
        Block.Math({
          tex: 'e(R_1, Y) = e(P_1, P_2)^{\\gamma \\cdot \\alpha \\cdot msk / (k+\\gamma)} = e(R_2, P_2)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The equality tests whether $R_1$ and $R_2$ share $P_u$ and denominator $(k+\\gamma)$. It also tests whether $Y$ contains the same $\\gamma$ used in $R_2$. The pairing does not bind $T_1$, $T_2$, or $T_3$. The proof binds those values to $R_1$.',
        }),
      ],
    },
    {
      id: 'nizk',
      title: 'The NIZK: four commitments, one challenge, three responses',
      blocks: [
        Block.Paragraph({
          text: 'The prover shows knowledge of $\\alpha$, $\\beta$, and $\\mu=k/\\alpha$. The paper reuses $T_1,T_2,T_3$ for credential elements and proof commitments. Here, $A_1$–$A_4$ name the commitments and $B_1$–$B_4$ name the verifier’s reconstructions.',
        }),
        Block.Math({
          tex: 'A_1 = U^{r_\\alpha},\\; A_2 = V^{r_\\beta},\\; A_3 = R_1^{r_\\alpha} W^{r_\\alpha+r_\\beta},\\; A_4 = R_1^{r_\\mu} R_2^{r_\\alpha}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The third commitment hides $K$ by using $R_1=K^\\alpha$. The response $s_\\alpha=r_\\alpha+c/\\alpha$ lets the verifier reconstruct the commitment without seeing $K$. The challenge hashes the credential and all four commitments (Eq. 3.18). The prover sends $\\pi=(c,s_\\alpha,s_\\beta,s_\\mu)$, with responses defined in Eqs. 3.19-3.21.',
        }),
        Block.Figure({
          figureId: 'canvas-nizk',
          caption: 'NIZK proof with fixed toy keys. Change $\\alpha$, $\\beta$, and the prover’s random values. The contract rebuilds all four commitments from $\\pi$ and tests Eq. (3.26).',
          description: 'NIZK simulator: commitments A1-A4, challenge c, responses s alpha s beta s mu, reconstructions B1-B4 equal to the commitments mod 11.',
        }),
        Block.Paragraph({
          text: 'For $B_1$, $U^{s_\\alpha}T_1^{-c}$ has exponent $u(r_\\alpha+c/\\alpha)-cu/\\alpha=ur_\\alpha$, which is $A_1$. For $B_3$, $R_1^{c/\\alpha}$ contributes $K^c$, and the $W$ terms contribute the mask. Dividing by $T_3^c$ cancels both, leaving $A_3$. For $B_4$, $R_2^{1/\\alpha}=K^{-k}P_u$ and $R_1^\\mu=K^k$ cancel the $K$ terms. The $P_u^c$ term cancels against $P_u^{-c}$, leaving $A_4$. The pairing equality links the proof to $\\gamma$.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: Eq. (3.13) does not state this proof',
          text: 'Eq. (3.13) lists $\\alpha$, $\\beta$, and $\\mu$ as witnesses, but its relations use unlisted $K$ and $k$ and do not use $\\mu$. Eqs. (3.14)–(3.26) instead prove knowledge of $a=1/\\alpha$, $\\beta$, and $\\mu$. The algebra matches those equations, not the printed statement.',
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
          text: 'The denominator has exponent $uv/\\alpha+uv\\beta$, which matches the mask in $T_3$. The division recovers $K$. The exchange looks up $K$ in $AuList$ to retrieve the token and application information.',
        }),
        Block.Figure({
          figureId: 'canvas-pairing-opening',
          caption: 'Pairing equality, opening, and revocation with Report 02’s toy parameters. Opening uses $u$ and $v$. Verify reads $SCList_i$ for revocation.',
          description: 'Pairing exponents e(R1,Y) and e(R2,P2) equal, opening division recovering K, and revocation moving Pu out of the allow-list into the public revocation list.',
        }),
      ],
    },
    {
      id: 'revocation',
      title: 'Revocation removes Pu from SCListi and records the token in ReList',
      blocks: [
        Block.Paragraph({
          text: 'AuthRevoke publishes $authToken_1=(k_1,K_1)$ in $ReList$ and removes $P_{u1}$ from $SCList_i$ (Section 3.3). Verify rejects the next call at gate 2. The printed Verify algorithm never reads $ReList$, so that list records revocation but does not enforce it. Publishing the token exposes it on-chain. Removing $P_u$ revokes that user code for the contract.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'What the credential does not bind',
          text: 'Neither $CALL$ nor its Fiat-Shamir hash binds a contract, message, timestamp, or nonce. Gate 1 blocks exact replay. Gate 2 enforces $P_u$ membership in the current contract’s list. A freshly randomised credential can still be used with any contract that permits $P_u$. Report 04 recommends binding the call intent into $\\pi$.',
        }),
      ],
    },
  ],
}
