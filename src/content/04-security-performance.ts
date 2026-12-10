import { Block, type Article } from './types'

export const securityArticle: Article = {
  slug: '04-security-and-performance',
  title: 'Security claims and measured costs: what ASCA proves, and what the numbers show',
  subtitle: 'Anonymity toward outsiders, auditability by the exchange; 12.1 ms to generate, 122 TPS to verify on Fabric.',
  abstract:
    'The paper claims full anonymity, unforgeability, auditability, audit reliability, revocability and revocation reliability, then reports generation in 12.1 ms and verification in 17.3 ms over 5,000 runs on BLS12-381, with a Hyperledger Fabric deployment sustaining 896-905 TPS for list operations and 122 TPS for credential verification. This report separates the claims that follow from the algebra (which the simulators in Reports 02-03 verify exhaustively in the toy group) from the claims that need qualification: Pu is a linkable pseudonym, the exchange is trusted completely, the 71% improvement figure does not follow from the printed bars, and several citations do not match the bibliography. It closes with the repairs that would make the scheme deployable as written.',
  readMinutes: 10,
  sections: [
    {
      id: 'claims',
      title: 'The six security claims, one by one',
      blocks: [
        Block.List({
          ordered: true,
          items: [
            'Full anonymity: the credential hides $K$ and $k$ behind fresh $\\alpha, \\beta$ and a zero-knowledge proof, so an outside observer learns no identity. Qualified below: $P_u$ is linkable across calls by the same user.',
            'Unforgeability: producing a fresh $K = P_u^{1/(k+\\gamma)}$ for an unapproved $P_u$ or a new $k$ is the $q$-SDH problem inherited from BBS, and the Fiat-Shamir proof binds the credential to that token. This is the strongest claim in the paper.',
            'Auditability: Supervise divides out the $W$ mask and recovers $K$ (Eq. 3.27), then looks $K$ up in $AuList$ inside the TEE. Holds, given the exchange’s cooperation and intact tables.',
            'Audit reliability: because an opened credential cannot be forged by the user, the user cannot frame another member. Follows from unforgeability plus opening, as the paper argues. It does not follow against the exchange itself, which can issue tokens to anyone.',
            'Revocability: removing $P_u$ from $SCList_i$ stops the next verification at gate 2. Holds mechanically, and immediately.',
            'Revocation reliability: the paper argues an attacker must control over 50% of network computing power to alter the ledger. That argument belongs to proof-of-work chains. The experiments run permissioned Hyperledger Fabric, where ledger integrity rests on endorsement and ordering policies, not hashpower races. The claim as printed does not transfer to the deployed setting.',
          ],
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Reading critically: anonymity is scoped, not full',
          text: 'Three parties see three different things. The contract and chain observers see $P_u$ in the clear, repeatedly: identity is hidden, but all calls by one user code link together. The exchange sees everything it issued, can recover $P_u$ from $K^{k+\\gamma}$, and can open any log entry. Only the $info$ record links $P_u$ to a legal identity, and only the TEE holds that link. “Anonymous to everyone except the regulator, unlinkable to nobody” is the accurate summary; even the unlinkability half fails while $P_u$ rides inside $CALL$.',
        }),
      ],
    },
    {
      id: 'trust',
      title: 'Who must be trusted: the exchange is issuer, opener and judge',
      blocks: [
        Block.Paragraph({
          text: 'The architecture concentrates power deliberately. The exchange runs Setup and GkpGen, reviews $info$, chooses every $k$, stores $gsk$ and $AuList$ in the TEE, opens credentials, and revokes. The TEE protects those secrets from the exchange’s own host only if its attestation and key custody are sound, which the paper asserts rather than specifies. This is a defensible design for a regulated regional market, where the exchange is a known legal entity. It is not a trustless design, and the security analysis should be read with that scope: ASCA protects users from counterparties and the public, not from the exchange.',
        }),
        Block.Paragraph({
          text: 'The same concentration answers the unforgeability scope question. A malicious exchange insider with TEE access can mint a token for any $P_u$, including a victim’s, and the resulting credential opens cleanly to the victim’s record. Audit reliability therefore fails against the operator even though it holds against users. Any deployment would need the TEE’s attestation, dual-control opening, and an append-only opening log; none is specified in the paper.',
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
            'Section 2.1 swaps witness and base in prose: the secret is $x$, the base $a$ is public (Report 01).',
            'Section 3.3 places $P_2$ in $\\mathbb{G}_1$; the equations require $P_2 \\in \\mathbb{G}_2$, and the group order is named both $N$ and $p$ (Report 01).',
            'Eq. (3.13) lists witnesses $\\{\\alpha,\\beta,\\mu\\}$ over relations containing the unlisted $K$ and $k$; the implemented statement uses $a = 1/\\alpha$ in place of $\\alpha$ (Report 03).',
            'Proof commitments share the names $T_1, T_2, T_3$ with credential elements, distinguished only by primes (Report 03 renames them $A$ and $B$).',
            'Verify never consults $ReList$; effective revocation is deletion from $SCList_i$, while $ReList$ publishes the revoked token (Report 03).',
            'Fig. 2 labels the proposed scheme “SAIS-SC” where the text calls it ASCA, a leftover name from an earlier draft of the scheme.',
            'In-text citations [1], [5], [6] and [8] do not match the bibliography as printed: the regional-market support claim cites a BLS12-381 blog post, the zero-knowledge lineage [5, 6] points to general blockchain and Ripple surveys, and $q$-SDH [8] points to a contract-security survey. The BBS and group-signature references in Sections 2.2 are described correctly in prose regardless of the numbering.',
          ],
        }),
      ],
    },
    {
      id: 'performance',
      title: 'Performance: fast generation, honest verification cost',
      blocks: [
        Block.Paragraph({
          text: 'Off-chain, the paper implements ASCA and a plain BBS-based variant (BBS-ASCA) with the Java MIRACL library on BLS12-381, averaging 5,000 runs per process (Section 4.2). ASCA generation takes about 12.1 ms and verification about 17.3 ms; supervision takes about 0.8 ms for every scheme, as opening is two exponentiations and a lookup. Against the bars read from Fig. 2, that is roughly 52% lower generation time than BBS-ASCA (about 25 ms) and 36% lower verification time (about 27 ms). The conclusion’s “approximately 71% efficiency improvement” does not follow from any pairing of the printed numbers, so treat it as unsubstantiated until the underlying table is published.',
        }),
        Block.Figure({
          figureId: 'canvas-perf',
          caption: 'Paper Fig. 2 redrawn with direct labels. ASCA’s 12.1 ms generation and 17.3 ms verification are stated in the text; the remaining bars are read from the printed chart and marked approximate in Report 04’s text. Step through the three processes.',
          description: 'Bar chart of generation, verification and regulation times in milliseconds for ASCA, BBS-ASCA, reference 11 and reference 12.',
        }),
        Block.Paragraph({
          text: 'The paper explains the speed-up by fewer bilinear pairings. That explanation fits verification, where ASCA evaluates one pairing equality (two pairings) plus exponentiation reconstructions, but it cannot explain a generation-time gap: neither AnoInvoke nor BBS signing evaluates a pairing at all, since both are sequences of exponentiations in $\\mathbb{G}_1$. The generation gap must come from fewer exponentiations or implementation choices, which the paper does not itemise. Operation counts, not wall times on an unspecified machine, are what a replication needs.',
        }),
      ],
    },
    {
      id: 'fabric',
      title: 'On-chain: list writes fly, verification throttles',
      blocks: [
        Block.Paragraph({
          text: 'The deployment test runs Hyperledger Fabric 2.5.4 with a business chain and a regulatory chain on two identical CentOS servers, the TEE on Hygon hardware, 500 rounds per contract, all successful (Section 4.3). Registration and revocation, plain allow-list writes, run at 20.1 ms / 896 TPS and 20.2 ms / 905 TPS. Credential verification runs 22.3 ms but only 122 TPS: the pairing and reconstruction work inside endorsement serialises throughput in a way wall time alone hides.',
        }),
        Block.Figure({
          figureId: 'canvas-fabric',
          caption: 'Paper Fig. 3 redrawn from its printed labels. The same 22 ms that looks harmless beside registration corresponds to a sevenfold throughput loss, which is the number a market operator would feel.',
          description: 'Fabric test results: registration 20.1 ms 896 TPS, revocation 20.2 ms 905 TPS, verification 22.3 ms 122 TPS.',
        }),
        Block.Paragraph({
          text: 'The authors’ defence is scoping: only non-high-frequency contracts moving property or privacy data need credential verification, so 122 TPS suffices for regional equity business. That is plausible for the stated setting, but the experiment reports no baseline Fabric chain without ASCA, no latency percentiles, and no concurrency or endorsement configuration, so the 122 TPS figure cannot be decomposed into cryptographic cost versus Fabric overhead. A replication should publish all three.',
        }),
      ],
    },
    {
      id: 'verdict',
      title: 'Verdict: sound algebra, scoped claims, five repairs',
      blocks: [
        Block.Paragraph({
          text: 'What stands up is the core algebra. Key generation, token formation, credential randomisation, the pairing equality, all four proof reconstructions and the opening division verify symbolically in Reports 02-03 and exhaustively in the toy group behind the simulators. The construction is a genuine, economical adaptation of BBS member keys to contract access control, and the measured costs are in a deployable range for the intended low-frequency contracts.',
        }),
        Block.List({
          ordered: false,
          items: [
            'Bind intent into the proof: include the contract id, a call nonce or expiry, and a message hash in $\\mathcal{H}_1$, so credentials cannot be replayed across contexts by re-randomisation.',
            'Decide the $P_u$ question explicitly: either accept a linkable pseudonym and say so, or hide $P_u$ behind a per-contract code with a zero-knowledge membership proof against $SCList_i$.',
            'Make revocation a verification input, not only a deletion: check $ReList$ (or a short-lived accumulator) inside Verify, and stop publishing revoked tokens in the clear.',
            'State the trust model as a feature: TEE attestation, dual-control opening, and an opening log, so audit reliability has a defined adversary.',
            'Publish operation counts and raw timings (with hardware and variance) behind the 71% claim, and correct the citation numbering and Fig. 2 label.',
          ],
        }),
        Block.Paragraph({
          text: 'With those repairs, ASCA’s shape — exchange-issued $q$-SDH tokens, randomised credentials, one pairing check, one Fiat-Shamir proof, opening by division — is a clean fit for regulated markets that need both privacy and a accountable opener. The paper’s contribution is that shape and its measurements; its weakness is describing scoped anonymity and operator trust in unscoped language. Reading it with the exponent ledger open, as these reports do, keeps both facts in view at once.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Source and further reading',
          text: 'Zhu, Yang & Ma, “An Anonymous Smart Contract Access Control Scheme Based on Group Signatures”, BWTAC 2025, CCIS 2715, pp. 431-442, doi:10.1007/978-981-95-4142-3_37. Background as cited in the paper: Chaum & van Heyst (1991) on group signatures; Boneh, Boyen & Shacham (2004) on BBS short group signatures and q-SDH; Goldwasser, Micali & Rackoff on zero knowledge; Fiat & Shamir (1986) on making proofs non-interactive. Equation numbers throughout these reports refer to the paper.',
        }),
      ],
    },
  ],
}
