import { Block, type Article } from './types'

export const constructionArticle: Article = {
  slug: '02-asca-construction',
  title: 'ASCA construction: from user code to invocation credential',
  subtitle: 'Authorisation issues a token from the user code. Fresh α and β hide it inside each CALL.',
  abstract:
    'ASCA uses a business chain for public parameters, allow-lists, and logs. A trusted execution environment (TEE) stores private keys and authorisation data. The exchange issues each user a token $(k,K)$. The user randomises it into a fresh credential for each call. A toy-group simulator computes the credential from seven sliders.',
  readMinutes: 7,
  sections: [
    {
      id: 'architecture',
      title: 'Architecture: a public chain, a private enclave, three tables',
      blocks: [
        Block.Paragraph({
          text: 'The business chain stores public parameters, contracts, and invocation logs (Section 3.1). The off-chain TEE stores private data and system keys.',
        }),
        Block.Paragraph({
          text: 'ASCA uses three tables (Section 3.3). Private $AuList$ maps each $authToken$ to applicant information $info$. Public $ReList$ records revoked tokens. Each contract $SC_i$ has a public $SCList_i$ of permitted user codes $P_u$.',
        }),
        Block.Figure({
          figureId: 'canvas-architecture',
          caption: 'ASCA architecture from Fig. 1. The exchange writes public state to the chain and keeps secrets in the TEE. The numbered flows map to Section 3.2.',
          description: 'Flow diagram: user applies to exchange, exchange stores token in TEE and writes codes to the business chain, user invokes contract, contract verifies, exchange regulates and revokes.',
        }),
        Block.List({
          ordered: true,
          items: [
            '$psp \\leftarrow Setup(1^\\lambda)$: public parameters and empty tables.',
            '$(gpk, gsk) \\leftarrow GkpGen(psp)$: system keys, as in Report 01.',
            '$(P_u, info) \\leftarrow PermissionReq(psp, msk)$: the user’s anonymous request.',
            '$authToken \\leftarrow Authorize(psp, gpk, gsk, P_u)$: the exchange issues $(k, K)$.',
            '$CALL \\leftarrow AnoInvoke(psp, gpk, authToken)$: the randomised invocation credential.',
            '$true/false \\leftarrow Verify(psp, gpk, CALL)$: the contract verifies permission.',
            '$authToken \\leftarrow Supervise(gsk, CALL)$: the exchange opens a logged credential.',
            '$ReList \\leftarrow AuthRevoke(authToken_1)$: revocation of an issued token.',
          ],
        }),
      ],
    },
    {
      id: 'request',
      title: 'PermissionReq: the user’s public code',
      blocks: [
        Block.Paragraph({
          text: 'The user chooses private key $msk \\in \\mathbb{Z}_q$ and publishes $P_u$ (Eq. 3.5).',
        }),
        Block.Math({
          tex: 'P_u = P_1^{msk}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The user sends $info$ with $P_u$. It contains identity information, the target contract, and invocation requirements. The exchange reviews $info$ off-chain and stores it in $AuList$. The cryptography does not use this information. It proves that the token holder for $P_u$ knows $msk$ (Report 03).',
        }),
      ],
    },
    {
      id: 'authorize',
      title: 'Authorize: K = Pu^{1/(k+γ)} is a BBS member key',
      blocks: [
        Block.Paragraph({
          text: 'If the review passes, the exchange chooses a fresh $k \\in \\mathbb{Z}_q$ and computes (paper Eq. 3.6):',
        }),
        Block.Math({
          tex: 'K = P_u^{\\frac{1}{k + \\gamma}}, \\qquad authToken = (k, K)',
          display: true,
        }),
        Block.Paragraph({
          text: 'Since $P_u=P_1^{msk}$, the token is $K=P_1^{msk/(k+\\gamma)}$. This has the $q$-SDH form used by BBS. Forging a token for an unapproved $P_u$ or a new $k$ relies on the same hard problem. The denominator also lets the verifier test whether $Y=P_2^\\gamma$ uses the same $\\gamma$.',
        }),
        Block.Paragraph({
          text: 'The TEE stores $(authToken,info)$ in $AuList$. The exchange sends the token to the user and adds $P_u$ to $SCList_1$. During supervision, it can recover $P_u=K^{k+\\gamma}$. ASCA does not hide a user’s identity from the exchange.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'One token, one (k, γ) denominator',
          text: 'Each authorisation uses a fresh $k$. The proof in Report 03 binds $K$ to both $P_u$ and $\\gamma$.',
        }),
      ],
    },
    {
      id: 'credential',
      title: 'AnoInvoke: randomise the token into T1, T2, T3, R1, R2',
      blocks: [
        Block.Paragraph({
          text: 'Each invocation, the user picks fresh $\\alpha, \\beta \\in \\mathbb{Z}_q$ and randomises the token (paper Eqs. 3.7-3.9).',
        }),
        Block.Math({
          tex: 'T_1 = U^{\\frac{1}{\\alpha}}, \\qquad T_2 = V^{\\beta}, \\qquad T_3 = K \\cdot W^{\\frac{1}{\\alpha} + \\beta}',
          display: true,
        }),
        Block.Paragraph({
          text: '$T_3$ hides $K$ with the mask $W^{1/\\alpha+\\beta}$. An observer lacks $u$ and $v$ and cannot remove it. The exchange uses both secrets to open the credential (Report 03). The proof links $T_1$ and $T_2$ to this mask.',
        }),
        Block.Paragraph({
          text: 'The user also computes two pairing elements (Eqs. 3.10-3.12).',
        }),
        Block.Math({
          tex: 'R_1 = K^{\\alpha}, \\qquad R_2 = R_1^{-k} \\cdot P_u^{\\alpha}, \\qquad \\mu = \\frac{k}{\\alpha}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The exponent of $R_1$ is $\\alpha msk/(k+\\gamma)$. In $R_2$, the $k$ terms cancel, leaving $\\alpha\\gamma msk/(k+\\gamma)=\\gamma\\,\\exp(R_1)$. This gives $e(R_1,Y)=e(R_2,P_2)$ (Report 03). The proof uses $\\mu=k/\\alpha$ to answer challenges without revealing $k$.',
        }),
        Block.Figure({
          figureId: 'canvas-asca-simulator',
          caption: 'Toy-group credential with $q=11$ and $g=2 \\bmod 23$. Each row shows the exponent and group value. Change a secret to recompute the credential. The simulator also shows the undefined case $k+\\gamma \\equiv 0 \\pmod{11}$.',
          description: 'Toy ASCA simulator: U, V, W, Y exponents, user code Pu, token K, randomised T1 T2 T3, R1 R2 and mu, all recomputed from sliders mod 11.',
        }),
        Block.Paragraph({
          text: 'The contract receives $CALL=(P_u,R_1,R_2,T_1,T_2,T_3,\\pi)$. It tests the cleartext $P_u$ against its allow-list. The identity and $K$ stay hidden, but observers can link calls that use the same $P_u$.',
        }),
      ],
    },
  ],
}
