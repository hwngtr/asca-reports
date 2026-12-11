import { Block, type Article } from './types'

export const securityArticle: Article = {
  slug: '04-security-and-performance',
  title: 'Security claims and measured costs: what ASCA proves, and what the numbers show',
  subtitle: 'Anonymity toward outsiders, auditability by the exchange. 12.1 ms to generate, 122 TPS to verify on Fabric.',
  abstract:
    'The paper makes six claims about anonymity, unforgeability, auditability, and revocation. It reports 12.1 ms generation and 17.3 ms verification over 5,000 BLS12-381 runs. Its Fabric test reports 896–905 TPS for list operations and 122 TPS for verification. This report evaluates the claims, measurements, and marked errata.',
  readMinutes: 6,
  sections: [
    {
      id: 'claims',
      title: 'The six security claims, one by one',
      blocks: [
        Block.List({
          ordered: true,
          items: [
            'Anonymity: the credential hides $K$ and $k$, but public $P_u$ values link calls by one user.',
            'Unforgeability: forging $K=P_u^{1/(k+\\gamma)}$ for an unapproved $P_u$ or new $k$ relies on $q$-SDH. The proof binds the credential to the token.',
            'Auditability: Supervise removes the $W$ mask, recovers $K$ (Eq. 3.27), and looks it up in the TEE’s $AuList$. This requires the exchange’s cooperation and intact tables.',
            'Audit reliability: unforgeability and opening prevent users from framing each other. They do not prevent the exchange from issuing a token in another user’s name.',
            'Revocability: removing $P_u$ from $SCList_i$ makes the next call fail at gate 2.',
            'Revocation reliability: the paper’s 51% attack argument applies to proof-of-work chains. Its experiment uses permissioned Fabric, which relies on endorsement and ordering policies. The paper does not establish this claim for its test network.',
          ],
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: the anonymity claim has limits',
          text: 'Contracts and chain observers see $P_u$, so they can link calls by one user. The exchange can recover $P_u=K^{k+\\gamma}$ and open each log entry. The TEE stores the link between $P_u$ and the user’s identity. ASCA hides identity from the public, but it does not provide unlinkability.',
        }),
      ],
    },
    {
      id: 'trust',
      title: 'Who must be trusted: the exchange is issuer, opener and judge',
      blocks: [
        Block.Paragraph({
          text: 'The exchange runs Setup and GkpGen, approves $info$, chooses $k$, stores keys and $AuList$ in the TEE, opens credentials, and revokes users. The paper does not specify TEE attestation or key custody. ASCA protects users from counterparties and the public, not from the exchange.',
        }),
        Block.Paragraph({
          text: 'An exchange insider with TEE access can mint a token for any $P_u$. The exchange can then open it to that user’s record. The paper specifies no attestation, dual-control opening, or append-only opening log.',
        }),
      ],
    },
    {
      id: 'errata',
      title: 'Errata a careful reader should carry',
      blocks: [
        Block.List({
          ordered: true,
          items: [
            'Section 2.1 swaps the witness and base in its prose. The equations make $x$ secret and $a$ public (Report 01).',
            'Section 3.3 places $P_2$ in $\\mathbb{G}_1$, but the equations require $P_2 \\in \\mathbb{G}_2$. The paper uses $N$ and $p$ for the group order (Report 01).',
            'Eq. (3.13) lists witnesses $\\alpha,\\beta,\\mu$, but its relations use unlisted $K$ and $k$. The proof uses $a=1/\\alpha$ instead of $\\alpha$ (Report 03).',
            'The paper reuses $T_1,T_2,T_3$ for proof commitments and credential elements. Report 03 calls the commitments $A$ and $B$.',
            'Verify does not read $ReList$. It revokes access by removing $P_u$ from $SCList_i$ (Report 03).',
            'Fig. 2 labels the scheme “SAIS-SC,” but the text calls it ASCA.',
            'Citation [1] supports a regional-market claim with a BLS12-381 blog post. Citations [5] and [6] support zero-knowledge claims with blockchain and Ripple surveys. Citation [8] supports $q$-SDH with a contract-security survey. The BBS and group-signature descriptions in Section 2.2 match their sources.',
          ],
        }),
      ],
    },
    {
      id: 'performance',
      title: 'Performance: generation and verification costs',
      blocks: [
        Block.Paragraph({
          text: 'The off-chain Java test used MIRACL, BLS12-381, and 5,000 runs per process (Section 4.2). ASCA took 12.1 ms to generate a credential, 17.3 ms to verify it, and 0.8 ms to supervise it. Fig. 2 shows about 25 ms generation and 27 ms verification for BBS-ASCA. These bars imply reductions of about 52% and 36%, not the paper’s claimed 71%. The paper provides no raw table.',
        }),
        Block.Figure({
          figureId: 'canvas-perf',
          caption: 'Fig. 2 redrawn. The paper states ASCA’s times. Other values are approximate readings from the chart.',
          description: 'Bar chart of generation, verification and regulation times in milliseconds for ASCA, BBS-ASCA, reference 11 and reference 12.',
        }),
        Block.Paragraph({
          text: 'The paper attributes the speed-up to fewer pairings. That can explain verification, which uses a pairing equality and exponentiations. Neither AnoInvoke nor BBS signing uses pairings, so this does not explain the generation-time gap. The paper gives no operation counts.',
        }),
      ],
    },
    {
      id: 'fabric',
      title: 'On-chain performance: verification has lower throughput',
      blocks: [
        Block.Paragraph({
          text: 'The Fabric 2.5.4 test used two CentOS servers, Hygon hardware for the TEE, and 500 successful runs per contract (Section 4.3). Registration took 20.1 ms at 896 TPS. Revocation took 20.2 ms at 905 TPS. Verification took 22.3 ms at 122 TPS.',
        }),
        Block.Figure({
          figureId: 'canvas-fabric',
          caption: 'Fig. 3 redrawn from the paper’s labels. Verification reaches 122 TPS, compared with 896 TPS for registration.',
          description: 'Fabric test results: registration 20.1 ms 896 TPS, revocation 20.2 ms 905 TPS, verification 22.3 ms 122 TPS.',
        }),
        Block.Paragraph({
          text: 'The authors argue that 122 TPS is enough because asset and privacy contracts run infrequently. The test gives no baseline, latency percentiles, or concurrency and endorsement settings. It cannot separate cryptographic cost from Fabric overhead.',
        }),
      ],
    },
    {
      id: 'verdict',
      title: 'Verdict: sound algebra, scoped claims, five changes',
      blocks: [
        Block.Paragraph({
          text: 'The algebra is consistent. Reports 02 and 03 derive key generation, token issuance, credential randomisation, the pairing equality, all four proof reconstructions, and opening. The toy-group simulators verify these identities. The paper’s measurements concern low-frequency contracts.',
        }),
        Block.List({
          ordered: false,
          items: [
            'Bind each proof to the contract, a nonce or expiry, and a message hash in $\\mathcal{H}_1$.',
            'Either document that $P_u$ links calls, or hide it with a per-contract code and a membership proof against $SCList_i$.',
            'Include $ReList$ or an accumulator in Verify. Do not publish revoked tokens in cleartext.',
            'Specify TEE attestation, dual-control opening, and an opening log.',
            'Publish operation counts and raw timings, including hardware and variance. Update the 71% claim, citation numbers, and Fig. 2 label.',
          ],
        }),
        Block.Paragraph({
          text: 'ASCA combines exchange-issued $q$-SDH tokens, randomised credentials, a pairing equality, a Fiat-Shamir proof, and opening by division. Its privacy claims should name the exchange as a trusted opener.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Source and further reading',
          text: 'Zhu, Yang, and Ma, “An Anonymous Smart Contract Access Control Scheme Based on Group Signatures,” BWTAC 2025, CCIS 2715, pp. 431–442, doi:10.1007/978-981-95-4142-3_37. Equation numbers refer to this paper. Further reading: Chaum and van Heyst (1991) on group signatures. Boneh, Boyen, and Shacham (2004) on BBS and q-SDH. Goldwasser, Micali, and Rackoff on zero knowledge. Fiat and Shamir (1986) on non-interactive proofs.',
        }),
      ],
    },
  ],
}
