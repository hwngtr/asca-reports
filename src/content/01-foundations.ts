import { Block, type Article } from './types'

export const foundationsArticle: Article = {
  slug: '01-foundations-bilinear-fiat-shamir',
  title: 'Foundations: bilinear groups and Fiat-Shamir proofs',
  subtitle: 'The two tools ASCA borrows: pairings that multiply exponents, and a challenge made from a hash.',
  abstract:
    'Zhu, Yang and Ma propose ASCA, an anonymous access-control scheme for regional equity-market contracts. A user proves group membership without revealing their identity. The exchange can open credentials and revoke access. This report explains the two tools ASCA uses: bilinear pairings and Fiat-Shamir proofs.',
  readMinutes: 6,
  sections: [
    {
      id: 'problem',
      title: 'The problem: prove permission without revealing identity',
      blocks: [
        Block.Paragraph({
          text: 'China’s regional equity markets differ in governance and technology. Each market still needs to control who can invoke contracts for sensitive operations such as asset transfers (Section 1.1).',
        }),
        Block.Paragraph({
          text: 'Common access controls reveal identity. Digital signatures identify the signer. Fabric channels authenticate participants. Ethereum contracts use addresses or owner roles, and Corda uses node certificates. Public ledgers expose these identifiers (Section 1.2).',
        }),
        Block.Paragraph({
          text: 'Regulators still need to audit asset-moving calls. Group signatures let any member sign for a group without naming the signer. A designated opener can later identify the signer (Chaum and van Heyst, 1991, Section 2.2). In ASCA, the exchange manages the group.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Anonymity here has an addressee',
          text: 'ASCA hides identity from contracts and outside observers, not from the exchange. The exchange issues keys and can open credentials. Report 04 examines the paper’s broader claim of “full anonymity.”',
        }),
      ],
    },
    {
      id: 'bilinear-groups',
      title: 'Bilinear groups: exponents that multiply across groups',
      blocks: [
        Block.Paragraph({
          text: 'Setup selects three cyclic groups of prime order $q$ (Section 3.3). The pairing map is $e: \\mathbb{G}_1 \\times \\mathbb{G}_2 \\to \\mathbb{G}_T$. Prime order makes every nonidentity element a generator. Every nonzero exponent in $\\mathbb{Z}_q$ has an inverse. ASCA needs this for $1/\\alpha$ and $1/(k+\\gamma)$.',
        }),
        Block.Math({
          tex: 'e(P_1^a,\\; P_2^b) = e(P_1, P_2)^{ab}, \\qquad e(P_1, P_2) \\neq 1',
          display: true,
        }),
        Block.Paragraph({
          text: 'The pairing multiplies the input exponents: $e(P_1^a, P_2^b)$ has exponent $ab$. A verifier can test relations between hidden exponents without learning them. Report 03 uses this property. The table shows $ab \\bmod 11$.',
        }),
        Block.FormulaPlot({
          tex: 'e(P_1^a, P_2^b) = e(P_1, P_2)^{ab}',
          figureId: 'canvas-bilinear-grid',
          caption: 'Toy bilinearity table for order 11. Columns show $a$ in $\\mathbb{G}_1$, rows show $b$ in $\\mathbb{G}_2$, and each cell shows $ab \\bmod 11$.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: P2’s group and the group-order symbols',
          text: 'Section 3.3 places both $P_1$ and $P_2$ in $\\mathbb{G}_1$, but later uses $P_2$ in $\\mathbb{G}_2$. The equations require $P_2 \\in \\mathbb{G}_2$. The setup also names the group order $N$, then uses undefined $p$ in $\\mathbb{Z}_p$. The paper does not define $p$. These reports use $q$ for the group order. The toy group uses $q=11$.',
        }),
      ],
    },
    {
      id: 'keys',
      title: 'Key generation: U, V, W and the shared exponent uv',
      blocks: [
        Block.Paragraph({
          text: 'GkpGen chooses $u, v \\in \\mathbb{Z}_q$ and publishes two generator images and their cross-product (paper Eqs. 3.1-3.3).',
        }),
        Block.Math({
          tex: 'U = P_1^u, \\qquad V = P_1^v, \\qquad W = U^v = V^u = P_1^{uv}',
          display: true,
        }),
        Block.Paragraph({
          text: 'Since $U^v=V^u=W$, the exchange can compute the mask term used in credential opening (Report 03). The exchange also publishes $Y=P_2^\\gamma$ (Eq. 3.4). The public and private keys are:',
        }),
        Block.Math({
          tex: 'gpk = (U, V, W, Y), \\qquad gsk = (u, v, \\gamma)',
          display: true,
        }),
        Block.Figure({
          figureId: 'canvas-bilinear-keys',
          caption: 'Key generation in the order-11 toy group. Drag $u$, $v$, or $\\gamma$ to update $U$, $V$, $W$, and $Y$.',
          description: 'Exponent wheel mod 11 showing U at exponent u, V at v, W at u times v, and Y in G2 at exponent gamma.',
        }),
        Block.Paragraph({
          text: 'The business chain stores public key $gpk$. The TEE stores private key $gsk$ and protects $u$, $v$, and $\\gamma$ (Section 3.1).',
        }),
      ],
    },
    {
      id: 'zero-knowledge',
      title: 'Zero knowledge, then Fiat-Shamir: interactive proof, non-interactive proof',
      blocks: [
        Block.Paragraph({
          text: 'A zero-knowledge proof shows that a statement is true without revealing its witness (Goldwasser, Micali, and Rackoff, Section 2.1). In an interactive proof, the prover commits, answers a random challenge, and repeats. Enough independent challenges make a false prover’s success probability fall exponentially.',
        }),
        Block.Paragraph({
          text: 'Fiat-Shamir replaces the verifier’s random challenge with a hash of the transcript. The prover sends one message. A contract evaluates the proof without a live exchange. The paper uses $y=a^x$ in $\\mathbb{Z}_p$: prove knowledge of $x$ without revealing it.',
        }),
        Block.Math({
          tex: 'R = a^r, \\qquad c = H(y, R), \\qquad s_r = r + c \\cdot x',
          display: true,
        }),
        Block.Paragraph({
          text: 'The verifier rebuilds $R\\prime=a^{s_r}/y^c$ and accepts if $H(y,R\\prime)=c$. Completeness follows from $a^{r+cx}=R\\cdot y^c$. Soundness requires the challenge to follow the commitment. Otherwise, a prover could choose $c$ first and fake a response.',
        }),
        Block.Figure({
          figureId: 'canvas-fiat-shamir',
          caption: 'Fiat-Shamir in the toy group mod 23 with base $a=5$. Change $x$ and $r$ to see the verifier rebuild $R$. The toy hash is a weighted sum, not a cryptographic hash.',
          description: 'Fiat-Shamir proof steps in mod 23: y equals 5 to the x, R equals 5 to the r, challenge c, response sr, rebuilt commitment equals R.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: Section 2.1 swaps the witness and the base',
          text: 'The prose around Eq. (2.1) calls $a$ the secret. The equations make $a$ the public base and $x$ the secret exponent: $y=a^x$ and $s_r=r+c\\cdot x$. Report 03 marks a separate mismatch in Eq. (3.13).',
        }),
      ],
    },
    {
      id: 'group-signatures',
      title: 'Group signatures and BBS: membership with an opener',
      blocks: [
        Block.Paragraph({
          text: 'The BBS group signature (Boneh, Boyen, and Shacham, 2004) has constant size and relies on $q$-SDH. Given samples $P_1^{1/(x+i)}$, producing one for a new $i$ is hard (Section 2.2). ASCA uses this form for $K=P_u^{1/(k+\\gamma)}$.',
        }),
        Block.List({
          ordered: true,
          items: [
            'Setup: the group manager creates the group public and private keys.',
            'Join: the manager issues a member private key to each new member.',
            'Sign: a member signs a message with its member key, still anonymous.',
            'Verify: test the signature against the group public key.',
            'Open: the manager opens a valid signature to identify the signer.',
            'Revoke: the manager removes a member’s signing privilege.',
          ],
        }),
        Block.Paragraph({
          text: 'Report 02 derives the token and credential. Report 03 explains Verify, Open, and Revoke. ASCA does not sign a message. The contract tests whether the user code is on its allow-list. Report 04 examines what the credential leaves unbound.',
        }),
      ],
    },
  ],
}
