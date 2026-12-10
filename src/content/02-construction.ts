import { Block, type Article } from './types'

export const constructionArticle: Article = {
  slug: '02-asca-construction',
  title: 'ASCA construction: from user code to invocation credential',
  subtitle: 'Authorisation issues a token from the user code; fresh α and β then hide that token inside the credential CALL.',
  abstract:
    'ASCA splits the world in two: a business chain that publishes parameters, allow-lists and invocation logs, and an off-chain trusted execution environment that holds the system private key and the authorisation table. The user first requests permission with a self-generated code Pu, the exchange reviews the request and issues a token (k, K), and each invocation randomises that token into a fresh credential CALL. This report derives every element in exponent form and drives them in a live toy simulator that recomputes the full credential from seven sliders.',
  readMinutes: 12,
  sections: [
    {
      id: 'architecture',
      title: 'Architecture: a public chain, a private enclave, three tables',
      blocks: [
        Block.Paragraph({
          text: 'The dual-chain architecture of the regional equity market separates publication from custody (paper Section 3.1). The local business chain is the trustworthy public ledger: it deploys business contracts, stores system public parameters, and records invocation logs for later attestation. The off-chain system stores private data and system private keys, and ASCA specifies that component as a trusted execution environment, a physically isolated runtime.',
        }),
        Block.Paragraph({
          text: 'Three tables organise the scheme (paper Section 3.3). $AuList$ is private, inside the TEE: it maps each issued $authToken$ to the applicant information $info$. $ReList$ is public on the chain and records revoked tokens. $SCList_i$ is public per contract $SC_i$: it records the user codes $P_u$ allowed to invoke that contract. Step through the flows:',
        }),
        Block.Figure({
          figureId: 'canvas-architecture',
          caption: 'ASCA architecture after the paper’s Fig. 1. The exchange is the only actor touching both worlds: it writes public state to the chain and keeps secrets in the TEE. Flows 1.1-5 are the eight algorithms of Section 3.2, staged here in order.',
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
            '$true/false \\leftarrow Verify(psp, gpk, CALL)$: the contract checks permission.',
            '$authToken \\leftarrow Supervise(gsk, CALL)$: the exchange opens a logged credential.',
            '$ReList \\leftarrow AuthRevoke(authToken_1)$: revocation of an issued token.',
          ],
        }),
      ],
    },
    {
      id: 'request',
      title: 'PermissionReq: a user code the user generates herself',
      blocks: [
        Block.Paragraph({
          text: 'The user chooses a main private key $msk \\in \\mathbb{Z}_q$ and publishes only its generator image (paper Eq. 3.5).',
        }),
        Block.Math({
          tex: 'P_u = P_1^{msk}',
          display: true,
        }),
        Block.Paragraph({
          text: 'Alongside $P_u$ the user sends an application summary $info$, built from identity information, the target contract $SC_1$ and the invocation requirements. The exchange reviews $info$ off-chain. Nothing in the cryptography checks $info$; that review is an administrative gate, and its record matters later, because $AuList$ will bind the issued token back to this $info$ for supervision. The cryptography only needs to guarantee that whoever holds the token issued for $P_u$ also knows $msk$. Report 03 shows where that guarantee is enforced.',
        }),
      ],
    },
    {
      id: 'authorize',
      title: 'Authorize: K = Pu^{1/(k+γ)} is a BBS member key in disguise',
      blocks: [
        Block.Paragraph({
          text: 'If the review passes, the exchange chooses a fresh $k \\in \\mathbb{Z}_q$ and computes (paper Eq. 3.6):',
        }),
        Block.Math({
          tex: 'K = P_u^{\\frac{1}{k + \\gamma}}, \\qquad authToken = (k, K)',
          display: true,
        }),
        Block.Paragraph({
          text: 'Read it in exponents and the BBS ancestry is visible. Writing $P_u = P_1^{msk}$ gives $K = P_1^{msk / (k+\\gamma)}$: a $q$-SDH sample $P_1^{1/(k+\\gamma)}$ scaled by the user’s own secret. Forging a token for a new $k$, or for a $P_u$ the exchange never approved, is the hard problem the paper inherits from BBS. The exponent $(k + \\gamma)$ also plants a relationship the verifier can test later: raise things appropriately and $\\gamma$ reappears exactly where $Y = P_2^\\gamma$ can check it.',
        }),
        Block.Paragraph({
          text: 'Distribution is the sensitive step. $authToken$ and $info$ are stored in $AuList$ inside the TEE, $authToken$ is sent to the user, and $P_u$ is added to the public $SCList_1$. The paper notes that $P_u$ need not be stored in the TEE because the exchange can recover it from the token during supervision: holding $(k, \\gamma)$, it computes $K^{k+\\gamma} = P_u$. That recovery is also a quiet admission that the exchange can recompute everything about a user from its own tables. Anonymity was never directed at the exchange.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'One token, one (k, γ) denominator',
          text: 'Each authorisation picks a fresh $k$, so each token has its own denominator. Two tokens for the same user are different $K$ values under different $k$ secrets, which is why the proof in Report 03 must bind $K$ to $P_u$ and to $\\gamma$ simultaneously instead of trusting either alone.',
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
          text: 'The design intent is visible in exponent form. $T_3$ carries $K$ multiplied by a mask $W^{1/α+β}$ built from the public $W$. Without $u$ or $v$ an observer cannot strip that mask, so $T_3$ does not betray $K$; with both $u$ and $v$ the exchange can strip it exactly, which is the opening of Report 03. $T_1$ and $T_2$ are the two halves of the same mask, exposed so the verifier can later check that mask against the responses $s_\\alpha$ and $s_\\beta$.',
        }),
        Block.Paragraph({
          text: 'Two more elements make the eventual pairing check possible (paper Eqs. 3.10-3.12).',
        }),
        Block.Math({
          tex: 'R_1 = K^{\\alpha}, \\qquad R_2 = R_1^{-k} \\cdot P_u^{\\alpha}, \\qquad \\mu = \\frac{k}{\\alpha}',
          display: true,
        }),
        Block.Paragraph({
          text: 'In exponents, $R_1$ has exponent $\\alpha \\cdot msk/(k+\\gamma)$, and $R_2$ collapses beautifully: $\\alpha \\cdot msk - k\\alpha \\cdot msk/(k+\\gamma) = \\alpha\\gamma \\cdot msk/(k+\\gamma)$. The $k$ terms cancel and only $\\gamma$ survives. That cancellation is the entire pairing check of Report 03 in embryo, because $e(R_1, Y)$ multiplies the $R_1$ exponent by $\\gamma$ while $e(R_2, P_2)$ reads the $R_2$ exponent directly. The auxiliary $\\mu = k/\\alpha$ exists for the proof: it lets the prover answer challenges about the hidden $k$ without revealing it.',
        }),
        Block.Figure({
          figureId: 'canvas-asca-simulator',
          caption: 'The full credential in the toy group ($q = 11$, $g = 2 \\bmod 23$). Every row shows the exponent mod 11 and the group value. Drag any of the seven secrets: keys, token, mask and both R values recompute at once, and the pairing exponents at the bottom stay equal. Try to force $k + \\gamma \\equiv 0 \\pmod{11}$ to see the one undefined case.',
          description: 'Toy ASCA simulator: U, V, W, Y exponents, user code Pu, token K, randomised T1 T2 T3, R1 R2 and mu, all recomputed from sliders mod 11.',
        }),
        Block.Paragraph({
          text: 'The credential sent to the contract is $CALL = (P_u, R_1, R_2, T_1, T_2, T_3, \\pi)$, where $\\pi$ is the zero-knowledge proof built next in Report 03. One element deserves attention before moving on: $P_u$ travels in the clear and is checked against the public allow-list. $K$ is hidden, the identity behind $info$ is hidden, but $P_u$ is a stable per-user pseudonym, so repeated invocations by the same user are linkable by anyone watching the chain. The simulator ends on exactly that row.',
        }),
      ],
    },
  ],
}
