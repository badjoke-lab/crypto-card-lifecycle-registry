# Card-program candidate review — 2026-12-24

## Review scope and publication boundary

This batch carries forward evidence captured on 2026-12-24 JST. It reviews five potentially in-scope card products, not their operators' entire businesses. The evidence below distinguishes first-party statements, distributed operator announcements, app-listing metadata and an observed domain response. The material is not proof of operational card issuance, regulatory approval, fund recovery, insolvency or a safety assessment. No account registration, purchase or card transaction is performed.

Following `docs/RECORD_GROWTH_POLICY.md` and `data-staging/research/README.md`, the five candidates remain in research staging. No canonical program/provider/relation/event/evidence ID is assigned until the evidence supports promotion. A card announcement alone is not a completed launch or a confirmed provider relationship.

Duplicate review at base `6ef958da1518f01e9df68ffbe5078e3c974277cb`: no canonical match for BASIS, WeFi, ENIPAY/WIZPAY, MSX X Card or MyPal. ENIPAY and WIZPAY are one app-identity lead, not two programs. Existing MEXC card `ccr_program_000040` and the open MEXC/Bitget Wallet update [PR #54](https://github.com/badjoke-lab/crypto-card-lifecycle-registry/pull/54) are not duplicated or altered by this batch.

## Candidate set

### BASIS (card waitlist)

- **Identity:** BASIS Digital Infrastructure Ltd. is the entity named in the LEI issuer record; its domain `basis.pro` is identified there. The LEI record's ACTIVE/ISSUED state does not establish that any financial or card service is operational.
- **Dated card evidence:** the operator's 2026-11-27 announcement stated that first-round applications/waitlist intake for a future card was planned through 2026-12-31 23:59 UTC, with issuance subject to a card issuing partner's approval. This evidences the announced plan, not cards already issued.
- **Observed later domain state:** the 2026-12-24 public-domain check returned a Namecheap parking/auction page with HTTP 200, with landing-page DNS. The registry RDAP registration record was still present, with a recorded expiry date of 2029-09-09 and last change on 2026-12-21. This is a domain observation, not evidence of card shutdown, operator bankruptcy, withdrawal failure, or completion of the announced application intake.
- **Unresolved:** actual card issuance, current waitlist acceptance, issuing partner, network and cardholder terms. Do not promote a launch/shutdown event or mark the program active/discontinued.

Sources:
- [BASIS operator announcement distributed by Chainwire, 2026-11-27](https://chainwire.org/2026/11/27/basis-opens-first-round-applications-for-card-offering-cashback-in-the-asset-spent/) — planned first-round card application window; issuance conditional.
- [BASIS LEI record](https://api.gleif.org/api/v1/lei-records/254900IX2F2KCWNSSS64) and [Bloomberg LEI issuer record](https://lei.bloomberg.com/leis/view/254900IX2F2KCWNSSS64) — entity identifier and domain linkage, not operating status.
- [Previously captured domain response](https://basis.pro/), [DNS answer](https://dns.google/resolve?name=basis.pro&type=NS), [registry RDAP domain record](https://rdap.identitydigital.services/rdap/domain/basis.pro) — domain parking and registration, time-bounded observation.

### WeFi card

- **Identity lead:** the WeFi platform material at `wefi.co` describes virtual, plastic and metal cards; corresponding published terms mention a virtual card. This is distinct from unrelated `wefi.xyz` references.
- **Unresolved:** first operational issuance date, actual cardholder use, confirmed issuer and network arrangements, scope of availability and current operating status. Do not infer a card-program status from the wider WeFi service. The regulatory-warning lead was not directly verified in the prior research and is not promoted.
- **Promotion prerequisite:** directly documented card program identity and cardholder terms naming the issuing entity or a narrow, independently supported operating/launch fact.

Sources:
- [WeFi platform product page](https://www.wefi.co/platform) — operator description of card formats.
- [WeFi terms and conditions, card section](https://documents.wefi.co/terms_and_conditions_wefi.pdf#page=18) — operator contractual material referring to virtual cards.

### ENIPAY / WIZPAY card

- **App-identity observation:** the previous ENIPAY Android app was listed as WIZPAY under the same Android package `com.enipay.mobileapp.prod`, with developer Eni New Networks Canada Limited and update date 2026-12-16. This supports an app listing/name change, not an independently confirmed legal operator transfer or card-program migration.
- **Card scope lead:** ENIPAY's documentation describes cards and USDT/USDC funding. It does not establish an operational card issuer or actual issuance.
- **Separate entity:** `net.enipay.app` is a different app package and must not be conflated. BitTrade's 2026-08-14 notice denies a relationship with ENIPAY; do not create a BitTrade provider relation merely because ENIPAY is mentioned.
- **Unresolved:** card issuance, provider/issuer/network, cardholder legal terms, actual balances or withdrawals, and whether any app renaming changed the card program rather than the listing alone.

Sources:
- [Google Play listing, package com.enipay.mobileapp.prod](https://play.google.com/store/apps/details?hl=en_US&id=com.enipay.mobileapp.prod) — app title, developer and listing update.
- [ENIPAY card overview](https://www.enipay.net/docs/en/app/cards-payments/card-overview) — operator card description.
- [ENIPAY funding overview](https://www.enipay.net/docs/en/app/funding/overview) — operator USDT/USDC funding description.
- [BitTrade notice, 2026-08-14](https://support.bittrade.co.jp/hc/ja/articles/61141774090521-2026-8-14-%E6%B3%A8%E6%84%8F%E5%96%9A%E8%B5%B7-ENIPAY-%E3%81%A8%E5%BD%93%E7%A4%BE%E3%81%A8%E3%81%AE%E9%96%A2%E4%BF%82%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6) — denial of relationship, not a statement about card operational status.

### MSX X Card

- **Dated card evidence:** an MSX announcement distributed on 2026-06-11 describes its X-Card, linking digital assets and global consumer payments and claiming Visa integration. This is an operator announcement, not independent Visa issuer confirmation or evidence of a successful transaction.
- **Cross-registry boundary:** the associated MSX exchange has an existing Historical Exchange Index record with its earlier card announcement. This staging review is limited to the card product; no exchange status or separate duplicate exchange record is inferred.
- **Unresolved:** issuer, exact operational first issuance and cardholder use, launch geography/limits, authoritative card terms and evidenced Visa relationship. Until the operator announcement can be narrowed against card-program documentation, do not record a provider relation or assert an effective launch date.

Source:
- [MSX operator announcement distributed by GlobeNewswire, 2026-06-11](https://www.globenewswire.com/news-release/2026/06/11/3310301/0/en/MSX-Launches-X-Card-Bridging-Digital-Assets-and-Global-Consumer-Payments.html) — X-Card identity and announced card/network integration.

### MyPal card

- **Identity lead:** MyPal product material and operator announcements describe virtual/physical card formats and Visa use; the prior captured App Store listing identifies MyPal Pro, developer Innovate Labs Tech Inc., and update date 2026-10-19.
- **Unresolved:** identity of regulated issuer and card program contractual operator, exact operating launch date, actual issuance/transactions and geographic availability. The app developer identity and marketing statement alone do not establish issuer or provider roles.
- **Promotion prerequisite:** official cardholder terms or an independently supported operational card record linking the identified product to its evidenced issuer/network relationship.

Sources:
- [MyPal product site](https://www.mypal.pro/) — product identity/marketing, not independently verified issuance.
- [Ayanna Research media cooperation announcement, 2026-08-10](https://ayanna-research.com/research/news/mediaCooperation/mypal-bridging-digital-assets-and-everyday-payments) — partner description of payment product.
- [Operator announcement distributed by @Press, 2026-09-17](https://www.atpress.ne.jp/news/630689) — product description; operator claim.
- [App Store MyPal Pro listing](https://apps.apple.com/jp/app/mypal-pro/id6757220583) — app listing and developer account identity.

## Batch decision

- Candidates preserved: **5** (BASIS, WeFi, ENIPAY/WIZPAY, MSX X Card, MyPal).
- Accepted for canonical promotion: **0**; all five remain unresolved until the promotion gate is met. No candidate has been rejected as definitively out of scope.
- Existing MEXC card: maintained; PR #54 is an independent canonical-change lane.
- Before/after canonical inventory unchanged: **69 programs, 54 providers, 161 relations, 79 events, 155 evidence records**.
- No program/provider status, relationship or launch/closure/withdrawal event has been inferred from a company's general activities, card advertising, an app name, or a parked domain.
- Canonical validator: PASS on the exact unchanged base dataset; five candidate notes are non-canonical and not served as canonical data.
