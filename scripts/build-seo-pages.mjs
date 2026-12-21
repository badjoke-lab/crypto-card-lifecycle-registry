import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const SITE_URL = 'https://cclr.badjoke-lab.com';
const SITE_NAME = 'Crypto Card Lifecycle Registry';
const GA4_ID = 'G-GC3PS5DW5M';
const RECORDS_URL = `${SITE_URL}/records/`;

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const humanize = (value = '') => String(value)
  .replaceAll('_', ' ')
  .replace(/\b\w/g, (char) => char.toUpperCase());

const readJson = async (file) => JSON.parse(await fs.readFile(path.join(ROOT, file), 'utf8'));
const ensureDir = async (dir) => fs.mkdir(dir, { recursive: true });

const programs = await readJson('data/programs.json');
const providers = await readJson('data/providers.json');
const events = await readJson('data/events.json');
const evidence = await readJson('data/evidence.json');
const relations = await readJson('data/relations.json');

const entityById = new Map();
for (const item of programs) entityById.set(item.id, { kind: 'program', ...item });
for (const item of providers) entityById.set(item.id, { kind: 'provider', ...item });

const eventsByEntity = new Map();
for (const event of events) {
  if (!eventsByEntity.has(event.entity_id)) eventsByEntity.set(event.entity_id, []);
  eventsByEntity.get(event.entity_id).push(event);
}
for (const list of eventsByEntity.values()) {
  list.sort((a, b) => String(a.event_date).localeCompare(String(b.event_date)));
}

const evidenceByEntity = new Map();
for (const record of evidence) {
  for (const subjectId of record.subject_ids ?? []) {
    if (!evidenceByEntity.has(subjectId)) evidenceByEntity.set(subjectId, []);
    evidenceByEntity.get(subjectId).push(record);
  }
}
for (const list of evidenceByEntity.values()) {
  list.sort((a, b) => String(a.published_at ?? a.accessed_at ?? '')
    .localeCompare(String(b.published_at ?? b.accessed_at ?? '')));
}

const relationsByEntity = new Map();
for (const relation of relations) {
  for (const entityId of [relation.from_id, relation.to_id]) {
    if (!relationsByEntity.has(entityId)) relationsByEntity.set(entityId, []);
    relationsByEntity.get(entityId).push(relation);
  }
}

// The four documentation pages had no path in from any generated page: record
// pages and the directory linked only to each other and the homepage, so
// methodology had three inbound links site-wide and support had one. Readers
// who land on a record are exactly the ones who need to know how it was
// verified and how to challenge it.
const docNav = (context) => `    <nav aria-label="About this registry">
      <p>${context}</p>
      <p><a href="${SITE_URL}/methodology.html">Methodology</a> · <a href="${SITE_URL}/corrections.html">Corrections</a> · <a href="${SITE_URL}/contact.html">Contact</a> · <a href="${SITE_URL}/support.html">Support CCLR</a></p>
    </nav>`;

const recordUrl = (entity) => `${SITE_URL}/${entity.kind}/${encodeURIComponent(entity.slug)}/`;

function recordLastModified(entity) {
  const dates = [entity.last_verified_at];
  for (const event of eventsByEntity.get(entity.id) ?? []) dates.push(event.event_date);
  for (const record of evidenceByEntity.get(entity.id) ?? []) dates.push(record.accessed_at);
  const valid = dates.filter((date) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date));
  return valid.length ? valid.sort().at(-1) : null;
}

function factsSection(entity) {
  const entityEvents = eventsByEntity.get(entity.id) ?? [];
  const entityEvidence = evidenceByEntity.get(entity.id) ?? [];
  const rows = [];
  if (entity.status) rows.push(['Status', humanize(entity.status)]);
  if (entity.kind === 'provider' && Array.isArray(entity.provider_types) && entity.provider_types.length) {
    rows.push(['Provider role', entity.provider_types.map(humanize).join(', ')]);
  }
  if (entity.confidence) rows.push(['Record confidence', humanize(entity.confidence)]);
  if (entity.last_verified_at) rows.push(['Last verified', entity.last_verified_at]);
  rows.push(['Lifecycle events recorded', String(entityEvents.length)]);
  rows.push(['Evidence records', String(entityEvidence.length)]);
  const items = rows
    .map(([label, value]) => `      <li><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</li>`)
    .join('\n');
  return `    <section aria-labelledby="record-facts">
      <h2 id="record-facts">Record facts</h2>
      <ul>
${items}
      </ul>
    </section>`;
}

function eventsSection(entity) {
  const entityEvents = eventsByEntity.get(entity.id) ?? [];
  if (!entityEvents.length) {
    return `    <section aria-labelledby="lifecycle-events">
      <h2 id="lifecycle-events">Lifecycle events</h2>
      <p>No lifecycle events are recorded for ${escapeHtml(entity.canonical_name)} yet. The status above reflects the latest reviewed evidence for this record.</p>
    </section>`;
  }
  const items = entityEvents.map((event) => {
    const scope = Array.isArray(event.jurisdiction_scope) && event.jurisdiction_scope.length
      ? ` Scope: ${event.jurisdiction_scope.join(', ')}.`
      : '';
    return `      <li>
        <p><strong>${escapeHtml(event.event_date)} — ${escapeHtml(event.title)}</strong> (${escapeHtml(humanize(event.event_type))}, impact: ${escapeHtml(event.impact_level)})</p>
        <p>${escapeHtml(event.description)}${escapeHtml(scope)}</p>
      </li>`;
  }).join('\n');
  return `    <section aria-labelledby="lifecycle-events">
      <h2 id="lifecycle-events">Lifecycle events (${entityEvents.length})</h2>
      <ol>
${items}
      </ol>
    </section>`;
}

function relationsSection(entity) {
  const entityRelations = relationsByEntity.get(entity.id) ?? [];
  if (!entityRelations.length) return '';
  const items = entityRelations.map((relation) => {
    const outgoing = relation.from_id === entity.id;
    const other = entityById.get(outgoing ? relation.to_id : relation.from_id);
    if (!other?.slug || !other?.canonical_name) return '';
    const period = relation.start_date || relation.end_date
      ? ` (${relation.start_date ?? 'unknown start'} – ${relation.end_date ?? 'present or unknown'})`
      : '';
    const scope = Array.isArray(relation.jurisdiction_scope) && relation.jurisdiction_scope.length
      ? ` Scope: ${relation.jurisdiction_scope.join(', ')}.`
      : '';
    const note = relation.scope_note ? ` ${relation.scope_note}` : '';
    const direction = outgoing
      ? `${humanize(relation.relation_type)}: <a href="${recordUrl(other)}">${escapeHtml(other.canonical_name)}</a>`
      : `<a href="${recordUrl(other)}">${escapeHtml(other.canonical_name)}</a> — ${escapeHtml(humanize(relation.relation_type))} this record`;
    return `      <li>${direction}${escapeHtml(period)}.${escapeHtml(scope)}${escapeHtml(note)}</li>`;
  }).filter(Boolean).join('\n');
  if (!items) return '';
  return `    <section aria-labelledby="relationships">
      <h2 id="relationships">Relationships</h2>
      <ul>
${items}
      </ul>
    </section>`;
}

function evidenceSection(entity) {
  const entityEvidence = evidenceByEntity.get(entity.id) ?? [];
  if (!entityEvidence.length) return '';
  const items = entityEvidence.map((record) => {
    const published = record.published_at ? `Published ${record.published_at}. ` : '';
    return `      <li>
        <p><a href="${escapeHtml(record.url)}" rel="external nofollow">${escapeHtml(record.title)}</a> — ${escapeHtml(record.publisher)} (${escapeHtml(humanize(record.source_type))}, reliability: ${escapeHtml(record.reliability)})</p>
        <p>${escapeHtml(published)}Accessed ${escapeHtml(record.accessed_at)}. Claim scope: ${escapeHtml(record.claim_scope)}.</p>
      </li>`;
  }).join('\n');
  return `    <section aria-labelledby="evidence">
      <h2 id="evidence">Evidence (${entityEvidence.length})</h2>
      <ul>
${items}
      </ul>
    </section>`;
}

// Record metadata comes from the record itself. The previous title was only
// the name plus the site name, so a discontinued card and a live one looked
// identical in a search result, and the description was the summary with a
// status clause appended and then hard-sliced at 320 characters. That slice
// landed mid-word on 35 pages and removed the status clause entirely on 10
// of them, including Gnosis Pay Card, 1inch Card and Cryptopay, which are
// exactly the records a reader searches for to find out whether a card still
// exists. Most summaries also never mention the record's own name, so the
// name has to be put in front of them rather than assumed.
function shutdownYear(entity) {
  const effective = (eventsByEntity.get(entity.id) ?? [])
    .filter((event) => event.event_type === 'shutdown_effective' && /^\d{4}/.test(String(event.event_date)));
  // Only a recorded effective shutdown earns a year. A discontinued record
  // without one (Coinbase Shift, Shift Payments, UAB PAYRNET) keeps its
  // status and no date, because the registry has not established one.
  return effective.length ? String(effective.at(-1).event_date).slice(0, 4) : null;
}

function recordKindLabel(entity) {
  if (entity.kind === 'program') return 'crypto card program';
  const types = Array.isArray(entity.provider_types) ? entity.provider_types : [];
  // A provider with several evidenced roles, or only "other", is not summed
  // up by picking one of them.
  if (types.length === 1 && types[0] !== 'other') {
    return `crypto card ${types[0].replaceAll('_', ' ')}`;
  }
  return 'card infrastructure provider';
}

function recordTitle(entity) {
  const year = shutdownYear(entity);
  const status = entity.status && entity.status !== 'unknown'
    ? `: ${entity.status}${year ? ` in ${year}` : ''}`
    : '';
  return `${entity.canonical_name}${status} — ${recordKindLabel(entity)} record | CCLR`;
}

function recordDescription(entity, summary) {
  const entityEvents = eventsByEntity.get(entity.id) ?? [];
  const entityEvidence = evidenceByEntity.get(entity.id) ?? [];
  const year = shutdownYear(entity);
  const statusPart = entity.status
    ? `${entity.status === 'unknown' ? 'status unknown' : entity.status}${year ? ` in ${year}` : ''}`
    : null;
  const prefix = `${entity.canonical_name} (${[statusPart, recordKindLabel(entity)].filter(Boolean).join(', ')}): `;
  const counts = [
    entityEvents.length
      ? `${entityEvents.length} lifecycle event${entityEvents.length === 1 ? '' : 's'}`
      : null,
    `${entityEvidence.length} evidence record${entityEvidence.length === 1 ? '' : 's'}`,
  ].filter(Boolean);
  const suffix = ` Record: ${counts.join(' and ')}.`;

  // The counts are reserved first and the summary takes what is left, trimmed
  // at a sentence end when one falls late enough and otherwise at a word.
  const budget = 320 - prefix.length - suffix.length;
  let text = String(summary).replace(/\s+/g, ' ').trim();
  if (text.length > budget) {
    const cut = text.slice(0, budget);
    const sentenceEnds = [...cut.matchAll(/[.!?](?=\s)/g)];
    const last = sentenceEnds.at(-1);
    text = last && last.index + 1 >= budget * 0.8
      ? cut.slice(0, last.index + 1)
      : `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[ ,;:]+$/, '')}…`;
  }
  return `${prefix}${text}${suffix}`;
}

const socialMeta = (title, description, url, type = 'website') => `  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">`;

function page(entity) {
  const { kind, slug, canonical_name: name, summary, status, official_url: officialUrl } = entity;
  const canonical = recordUrl(entity);
  const interactive = `${SITE_URL}/#/${kind}/${encodeURIComponent(slug)}`;
  const entityEvents = eventsByEntity.get(entity.id) ?? [];
  const entityEvidence = evidenceByEntity.get(entity.id) ?? [];
  const baseDescription = summary || `${name} record in the Crypto Card Lifecycle Registry.`;
  const description = recordDescription(entity, baseDescription);
  const title = recordTitle(entity);
  const typeLabel = kind === 'program' ? 'Crypto card program' : 'Infrastructure provider';
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: canonical,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}/`
    },
    ...(recordLastModified(entity) ? { dateModified: recordLastModified(entity) } : {}),
    about: {
      '@type': 'Thing',
      name,
      description: baseDescription
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'CCLR', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'All records', item: RECORDS_URL },
        { '@type': 'ListItem', position: 3, name, item: canonical }
      ]
    }
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="ga4-measurement-id" content="${GA4_ID}">
  <link rel="canonical" href="${canonical}">
${socialMeta(title, description, canonical, 'article')}
  <script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>
  <link rel="stylesheet" href="${SITE_URL}/styles.css">
  <link rel="stylesheet" href="${SITE_URL}/info.css">
</head>
<body>
  <main class="info-page">
    <p class="eyebrow">${escapeHtml(typeLabel.toUpperCase())}</p>
    <h1>${escapeHtml(name)}</h1>
    <p>${escapeHtml(baseDescription)}</p>
    ${status ? `<p><strong>Status:</strong> ${escapeHtml(status)}</p>` : ''}
${factsSection(entity)}
${eventsSection(entity)}
${relationsSection(entity)}
${evidenceSection(entity)}
    <p><a href="${interactive}">Open this record in the interactive registry →</a></p>
    ${officialUrl ? `<p><a href="${escapeHtml(officialUrl)}" rel="external nofollow">Official source ↗</a></p>` : ''}
    <p><a href="${RECORDS_URL}">Browse all CCLR records</a></p>
    <p><a href="${SITE_URL}/">Back to CCLR</a></p>
${docNav('How CCLR verifies a record like this one, and what to do if a claim here is wrong or incomplete:')}
  </main>
  <script src="${SITE_URL}/analytics.js" defer></script>
</body>
</html>`;
}

function directoryItem(entity) {
  const entityEvents = eventsByEntity.get(entity.id) ?? [];
  const meta = [
    entity.status,
    entityEvents.length ? `${entityEvents.length} event${entityEvents.length === 1 ? '' : 's'}` : null,
    entity.last_verified_at ? `verified ${entity.last_verified_at}` : null
  ].filter(Boolean).join(' · ');
  return `<li><a href="${recordUrl(entity)}">${escapeHtml(entity.canonical_name)}</a>${meta ? ` <small>— ${escapeHtml(meta)}</small>` : ''}</li>`;
}

function directoryPage() {
  const programLinks = programs
    .filter((item) => item?.slug && item?.canonical_name)
    .sort((a, b) => a.canonical_name.localeCompare(b.canonical_name))
    .map((item) => directoryItem({ kind: 'program', ...item }))
    .join('\n');
  const providerLinks = providers
    .filter((item) => item?.slug && item?.canonical_name)
    .sort((a, b) => a.canonical_name.localeCompare(b.canonical_name))
    .map((item) => directoryItem({ kind: 'provider', ...item }))
    .join('\n');
  const directoryTitle = `All crypto card and provider records (${programs.length} programs, ${providers.length} providers) | CCLR`;
  const directoryDescription = `Every public CCLR record: ${programs.length} crypto card programs and ${providers.length} infrastructure providers, with ${events.length} lifecycle events and ${evidence.length} evidence records. Discontinued and limited cards stay listed alongside active ones, each with its status history, relationships and sources.`;
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: directoryTitle,
    description: directoryDescription,
    url: RECORDS_URL,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` }
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(directoryTitle)}</title>
  <meta name="description" content="${escapeHtml(directoryDescription)}">
  <link rel="canonical" href="${RECORDS_URL}">
  <meta name="robots" content="index,follow">
${socialMeta(directoryTitle, directoryDescription, RECORDS_URL)}
  <script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>
  <link rel="stylesheet" href="${SITE_URL}/styles.css">
  <link rel="stylesheet" href="${SITE_URL}/info.css">
</head>
<body>
  <main class="info-page">
    <p class="eyebrow">PUBLIC RECORD DIRECTORY</p>
    <h1>All CCLR records</h1>
    <p>This static directory provides a crawlable path to every public card-program and infrastructure-provider record. Each record page lists its current status, lifecycle events, relationships, and the evidence behind them. Use the interactive registry for relationship exploration.</p>
    <p>The registry currently covers ${programs.length} card programs and ${providers.length} infrastructure providers, with ${events.length} recorded lifecycle events and ${evidence.length} evidence records.</p>
    <p><a href="${SITE_URL}/">Open the CCLR overview</a></p>
    <section aria-labelledby="programs-heading">
      <h2 id="programs-heading">Card programs (${programs.length})</h2>
      <ul>${programLinks}</ul>
    </section>
    <section aria-labelledby="providers-heading">
      <h2 id="providers-heading">Infrastructure providers (${providers.length})</h2>
      <ul>${providerLinks}</ul>
    </section>
${docNav('What belongs in this directory, how lifecycle claims are verified, and how to report a record that is wrong or missing:')}
  </main>
  <script src="${SITE_URL}/analytics.js" defer></script>
</body>
</html>`;
}

const sitemapEntries = [];
let latestRecordDate = null;

for (const item of programs) {
  if (!item?.slug || !item?.canonical_name) continue;
  const entity = { kind: 'program', ...item };
  const dir = path.join(ROOT, 'program', item.slug);
  await ensureDir(dir);
  await fs.writeFile(path.join(dir, 'index.html'), page(entity));
  const lastmod = recordLastModified(entity);
  if (lastmod && (!latestRecordDate || lastmod > latestRecordDate)) latestRecordDate = lastmod;
  sitemapEntries.push({ url: recordUrl(entity), lastmod });
}

for (const item of providers) {
  if (!item?.slug || !item?.canonical_name) continue;
  const entity = { kind: 'provider', ...item };
  const dir = path.join(ROOT, 'provider', item.slug);
  await ensureDir(dir);
  await fs.writeFile(path.join(dir, 'index.html'), page(entity));
  const lastmod = recordLastModified(entity);
  if (lastmod && (!latestRecordDate || lastmod > latestRecordDate)) latestRecordDate = lastmod;
  sitemapEntries.push({ url: recordUrl(entity), lastmod });
}

const recordsDir = path.join(ROOT, 'records');
await ensureDir(recordsDir);
await fs.writeFile(path.join(recordsDir, 'index.html'), directoryPage());

const homePath = path.join(ROOT, 'index.html');
let homeHtml = await fs.readFile(homePath, 'utf8');
const crawlLinkMarker = 'data-crawl-directory="records"';
if (!homeHtml.includes(crawlLinkMarker)) {
  const featured = [...entityById.values()]
    .filter((entity) => entity?.slug && entity?.canonical_name)
    .sort((a, b) => {
      const byEvents = (eventsByEntity.get(b.id)?.length ?? 0) - (eventsByEntity.get(a.id)?.length ?? 0);
      return byEvents !== 0 ? byEvents : a.canonical_name.localeCompare(b.canonical_name);
    })
    .slice(0, 12)
    .map((entity) => `<li><a href="${recordUrl(entity)}">${escapeHtml(entity.canonical_name)}</a>${entity.status ? ` <small>— ${escapeHtml(entity.status)}</small>` : ''}</li>`)
    .join('\n');
  const aside = `  <aside ${crawlLinkMarker} aria-label="Public record directory">
    <h2>Browse the registry records</h2>
    <p>CCLR tracks ${programs.length} crypto card programs and ${providers.length} infrastructure providers, with ${events.length} lifecycle events and ${evidence.length} evidence records. Every record page lists its status history, relationships, and sources.</p>
    <p><a href="${RECORDS_URL}">Browse all card-program and provider records</a> · <a href="${SITE_URL}/methodology.html">How records are verified</a></p>
    <p>Records with the most recorded lifecycle events:</p>
    <ul>
${featured}
    </ul>
  </aside>
  </main>`;
  homeHtml = homeHtml.replace('</main>', aside);
  await fs.writeFile(homePath, homeHtml);
}

// The homepage described itself in one generic sentence and never said how
// much of the registry is cards that no longer exist, which is the reason to
// open it rather than a card-comparison site. The counts are written by the
// build on every run instead of being typed into index.html, where they would
// go stale on the next record. Re-running the build is safe: each tag is
// matched by its name or property, not by the text it currently holds.
{
  const discontinued = programs.filter((item) => item.status === 'discontinued').length;
  const limited = programs.filter((item) => item.status === 'limited').length;
  const homeDescription = `Historical registry of ${programs.length} crypto card programs and the ${providers.length} infrastructure providers beneath them — issuers, processors, program managers and networks —, including ${discontinued} discontinued and ${limited} limited cards. ${events.length} lifecycle events and ${evidence.length} evidence records show what each card depended on and what happened to it.`;
  let html = await fs.readFile(homePath, 'utf8');
  for (const [attribute, key] of [['name', 'description'], ['property', 'og:description'], ['name', 'twitter:description']]) {
    const pattern = new RegExp(`(<meta ${attribute}="${key}" content=")[^"]*(">)`);
    if (!pattern.test(html)) throw new Error(`index.html is missing the ${key} meta tag`);
    html = html.replace(pattern, `$1${escapeHtml(homeDescription)}$2`);
  }
  await fs.writeFile(homePath, html);
}

const staticEntries = [
  { url: `${SITE_URL}/`, lastmod: latestRecordDate },
  { url: RECORDS_URL, lastmod: latestRecordDate },
  { url: `${SITE_URL}/methodology.html`, lastmod: null },
  { url: `${SITE_URL}/corrections.html`, lastmod: null },
  { url: `${SITE_URL}/contact.html`, lastmod: null },
  { url: `${SITE_URL}/support.html`, lastmod: null }
];
const allEntries = [...staticEntries, ...sitemapEntries];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allEntries.map((entry) => `  <url><loc>${escapeHtml(entry.url)}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
await fs.writeFile(path.join(ROOT, 'sitemap.xml'), sitemap);
await fs.writeFile(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`SEO build complete: ${programs.length} program pages, ${providers.length} provider pages, ${allEntries.length} sitemap URLs, crawlable record directory enabled.`);
