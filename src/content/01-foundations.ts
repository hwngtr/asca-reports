import { Block, type Article } from './types'

export const foundationsArticle: Article = {
  slug: '01-foundations-bilinear-fiat-shamir',
  title: 'Foundations: bilinear groups and Fiat-Shamir proofs',
  subtitle: 'The two tools ASCA borrows: pairings that multiply exponents, and a challenge made from a hash.',
  abstract:
    'Zhu, Yang and Ma propose ASCA, an anonymous access-control scheme for smart contracts in China’s regional equity markets. A user proves membership of an authorised group without naming herself, while the exchange keeps the power to open any invocation and revoke access. This report builds the two machines under that claim: bilinear groups, where an exponent in G1 meets an exponent in G2 and multiplies in GT, and the Fiat-Shamir transform, which turns an interactive proof of knowledge into a single non-interactive message. Every later equation is exponent arithmetic in these two systems.',
  readMinutes: 9,
  sections: [
    {
      id: 'problem',
      title: 'The problem: prove permission without revealing identity',
      blocks: [
        Block.Paragraph({
          text: 'Regional equity markets are an exploratory layer of China’s multi-level capital market. Their governance and technical architectures differ by region, so the ecosystem is decentralised and heterogeneous, yet sensitive operations such as asset transfers still need strict control of who may invoke a contract (paper Section 1.1).',
        }),
        Block.Paragraph({
          text: 'The obvious mechanisms leak exactly what they check. A digital signature identifies its signer. Hyperledger Fabric channels authenticate participants before entry. Ethereum contracts typically gate calls by address or by an owner role. R3 Corda gates by node certificates. In an open, transparent ledger, any of these identifiers can be harvested and analysed (paper Section 1.2).',
        }),
        Block.Paragraph({
          text: 'Complete anonymity is not the answer either, because a regulator must be able to audit asset-moving calls. The paper’s resolution is the group signature, first proposed by Chaum and van Heyst in 1991: any group member can sign for the group, nobody can tell which member signed, and a designated opener can open a signature on demand (paper Section 2.2). In ASCA the group manager is the regional equity exchange.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Anonymity here has an addressee',
          text: 'ASCA anonymity is anonymity toward the contract and toward outside observers. The exchange issues every key, stores the opening table, and can open every credential. Report 04 returns to the gap between that scoped claim and the paper’s phrase “full anonymity”.',
        }),
      ],
    },
    {
      id: 'bilinear-groups',
      title: 'Bilinear groups: exponents that multiply across groups',
      blocks: [
        Block.Paragraph({
          text: 'Setup takes a security parameter $1^\\lambda$ and selects three cyclic groups $\\mathbb{G}_1$, $\\mathbb{G}_2$, $\\mathbb{G}_T$ of prime order, with a bilinear map $e: \\mathbb{G}_1 \\times \\mathbb{G}_2 \\to \\mathbb{G}_T$ (paper Section 3.3). Prime order matters: every non-identity element generates the whole group, and exponents form the field $\\mathbb{Z}_q$, so every non-zero exponent has an inverse. ASCA uses those inverses constantly, in $1/\\alpha$ and $1/(k+\\gamma)$.',
        }),
        Block.Math({
          tex: 'e(P_1^a,\\; P_2^b) = e(P_1, P_2)^{ab}, \\qquad e(P_1, P_2) \\neq 1',
          display: true,
        }),
        Block.Paragraph({
          text: 'Bilinearity is the whole trick. Raising the first input to $a$ and the second to $b$ raises the output to $ab$. A verifier who sees two group elements can therefore test a multiplicative relation between their hidden exponents, without learning either exponent. That single move powers the pairing check in Report 03. The multiplier table below is the toy version: cell $(a, b)$ holds $ab \\bmod 11$.',
        }),
        Block.FormulaPlot({
          tex: 'e(P_1^a, P_2^b) = e(P_1, P_2)^{ab}',
          figureId: 'canvas-bilinear-grid',
          caption: 'Bilinearity as a multiplier table, toy order 11. Across is the $\\mathbb{G}_1$ exponent $a$, down is the $\\mathbb{G}_2$ exponent $b$, and the shading is $ab \\bmod 11$: the exponent the pairing lands on.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: where P2 lives, and what q is called',
          text: 'Section 3.3 says $P_1, P_2 \\in \\mathbb{G}_1$, but then sets $Y = P_2^\\gamma \\in \\mathbb{G}_2$ and pairs against $P_2$ in the second argument of $e$. The equations only type-check with $P_2 \\in \\mathbb{G}_2$, which is the reading used throughout these reports. Separately, the setup names the group order $N$ and then writes exponents in $\\mathbb{Z}_p$ without defining $p$. Read $\\mathbb{Z}_p$ as exponents modulo the prime group order (written $q$ in the simulators here, $q = 11$).',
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
          text: 'The equality $U^v = V^u$ is not a coincidence to admire but a mechanism to use: the exchange, knowing both $u$ and $v$, can manufacture the $W$ part of a mask from either side. Report 03 opens credentials by subtracting exactly this term. A third secret $\\gamma$ gives $Y = P_2^\\gamma \\in \\mathbb{G}_2$ (Eq. 3.4), and the keys split by visibility:',
        }),
        Block.Math({
          tex: 'gpk = (U, V, W, Y), \\qquad gsk = (u, v, \\gamma)',
          display: true,
        }),
        Block.Figure({
          figureId: 'canvas-bilinear-keys',
          caption: 'Key generation on the order-11 exponent wheel. $U$ and $V$ are the two public images, $W$ is their shared cross-point at exponent $uv$, and $Y$ lives in $\\mathbb{G}_2$. Drag $u$, $v$ and $\\gamma$: $W$ moves to $uv$ every time.',
          description: 'Exponent wheel mod 11 showing U at exponent u, V at v, W at u times v, and Y in G2 at exponent gamma.',
        }),
        Block.Paragraph({
          text: 'Placement is part of the security story. The public key $gpk$ goes on the business chain, where any contract can read it. The private key $gsk$ is stored in the trusted execution environment (TEE), the off-chain component introduced for exactly this custody (paper Section 3.1). Everything later that needs $u$ or $v$ is an exercise of that custody.',
        }),
      ],
    },
    {
      id: 'zero-knowledge',
      title: 'Zero knowledge, then Fiat-Shamir: interactive proof, non-interactive proof',
      blocks: [
        Block.Paragraph({
          text: 'A zero-knowledge proof, from Goldwasser, Micali and Rackoff in the early 1980s, lets a prover convince a verifier that a statement is true while revealing nothing beyond its validity (paper Section 2.1). The interactive form is a conversation. The prover commits to a value, the verifier issues a random challenge, and the prover answers in a way that only a witness holder could. Repeat that with enough independent challenges and a cheater’s luck decays exponentially.',
        }),
        Block.Paragraph({
          text: 'The Fiat-Shamir transform replaces the verifier’s coin with a hash of the transcript so far. The prover can then generate the whole conversation alone and send it as one message, which is what a smart contract needs: there is no verifier phoning back. The paper demonstrates the transform on the discrete-logarithm statement $y = a^x$ in $\\mathbb{Z}_p$: prove knowledge of the exponent $x$ without revealing it.',
        }),
        Block.Math({
          tex: 'R = a^r, \\qquad c = H(y, R), \\qquad s_r = r + c \\cdot x',
          display: true,
        }),
        Block.Paragraph({
          text: 'The verifier needs no secret. From the response it rebuilds the commitment, $R\\prime = a^{s_r} / y^c$, and accepts if $H(y, R\\prime) = c$. Completeness is one line of exponent algebra: $a^{s_r} = a^{r + cx} = R \\cdot (a^x)^c = R \\cdot y^c$, so dividing by $y^c$ returns $R$. Soundness is the reason the challenge must be unpredictable before the commitment: a prover who knew $c$ in advance could fake a response for any $y$. Hashing the commitment into the challenge is what blocks that.',
        }),
        Block.Figure({
          figureId: 'canvas-fiat-shamir',
          caption: 'Fiat-Shamir on the toy group mod 23 with base $a = 5$. Drag the witness $x$ and the randomiser $r$: the verifier row rebuilds $R$ exactly, and $x$ itself is never sent. The toy hash $H_{toy}$ is a disclosed weighted sum, not a cryptographic hash.',
          description: 'Fiat-Shamir proof steps in mod 23: y equals 5 to the x, R equals 5 to the r, challenge c, response sr, rebuilt commitment equals R.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: Section 2.1 swaps the witness and the base',
          text: 'The prose around Eq. (2.1) says the prover knows a value $a$ such that $y = a^x$, twice. The equations say the opposite and are unambiguous: $a$ is the public base, $x$ is the secret exponent, and $s_r = r + c\\cdot x$ only verifies against $y = a^x$. These reports follow the equations. The same care is needed in Report 03, where Eq. (3.13) lists witnesses and relations that do not quite match.',
        }),
      ],
    },
    {
      id: 'group-signatures',
      title: 'Group signatures and BBS: membership with an opener',
      blocks: [
        Block.Paragraph({
          text: 'Boneh, Boyen and Shacham’s BBS short group signature (2004) compresses group signatures to a constant size comparable with an RSA signature, and its security rests on the $q$-SDH assumption in bilinear groups: given enough samples $P_1^{1/(x+i)}$, producing a fresh one for a new $i$ is hard (paper Section 2.2). ASCA borrows the shape of that hardness, not the whole signature scheme. Its member key $K = P_u^{1/(k+\\gamma)}$ has exactly the $q$-SDH form, with the user code $P_u$ as the base.',
        }),
        Block.List({
          ordered: true,
          items: [
            'Setup: the group manager creates the group public and private keys.',
            'Join: the manager issues a member private key to each new member.',
            'Sign: a member signs a message with its member key, still anonymous.',
            'Verify: anyone checks the signature against the group public key.',
            'Open: the manager opens a valid signature to identify the signer.',
            'Revoke: the manager removes a member’s signing privilege.',
          ],
        }),
        Block.Paragraph({
          text: 'Report 02 builds ASCA’s version of Join and Sign, the authorisation token and the randomised credential. Report 03 builds Verify as a pairing check plus a Fiat-Shamir proof, then Open and Revoke. One structural difference to carry forward: ASCA never signs an arbitrary message. The credential binds a user code to fresh randomness, and the contract separately checks that the user code is on the per-contract allow-list. Report 04 examines what that does and does not bind.',
        }),
      ],
    },
  ],
}
