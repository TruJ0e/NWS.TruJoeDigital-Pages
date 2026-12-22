// Cache lineage: nws-static-v2.7-20260919 -> nws-static-v3.8-20260927 -> nws-static-v3.18-20261004 -> nws-static-v3.19-20261004 (perf: resized PNGs, font preload) -> nws-static-v3.21-20261004 (accessibility: contrast fixes, dark-theme course cards, input labels, dialog table scope) -> nws-static-v3.24-20261004 (trust/GEO: og/twitter meta, Organization JSON-LD, home "What is NWS" about card + last-updated line, llms.txt refresh; cache-first SW bump so changed asset bytes ship) -> nws-static-v3.25-20261004 (conversion: outcome hero headline, progress-aware CTAs, module completion milestone, reviews keep-going nudge; cache-first SW bump so changed asset bytes ship) -> nws-static-v3.26-20261004 (engineering hardening: storage write/read guards, pacing input null-safety, state schema-version guard, dead CSS removal; cache-first SW bump so changed asset bytes ship) -> nws-static-v3.27-20261004 (adult-life no-repeat: per-learner served sets, persisted shuffled practice sequences, transfer/retention unfreeze, exact-dupe guard; cache-first SW bump so changed asset bytes ship). -> nws-static-v3.29-20261004 (scaffolding: 8-verb variation banks, 50/lesson, build/explain renderers, served-set draws; cache-first SW bump so changed asset bytes ship) -> nws-static-v3.30-20261004-f59c1fdd47ab (content-hash suffix enforcement; same cache coverage and fetch behavior) -> nws-static-v3.30-20261004-ca5aac092bd4 (cycle 134: cross-tab stale-write guard in state.js/main-v11.js) -> nws-static-v3.30-20261004-c4b5c0c640bf (cycle 110: course-ui storage write guards with in-memory fallback) -> nws-static-v3.30-20261004-02d7be7204cd (cycle 126: persisted-state schema compatibility) -> nws-static-v3.30-20261004-45afb04565c9 (cycle 118: stop TTS on every lesson-player exit path) -> nws-static-v3.30-20261004-81a9c78a0358 (cycle 158: retire legacy app/main.js coordinator) -> nws-static-v3.30-20261004-83b860d717bd (cycle 142: transaction reconciliation).
const CACHE_NAME = 'nws-static-v3.30-20261004-83b860d717bd';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './course.css',
  './accessibility-v13.css',
  './manifest.webmanifest',
  './icon.svg',
  './fonts/inter-latin.woff2',
  './fonts/fraunces-latin.woff2',
  './app/my-numbers.js',
  './app/router.js',
  './app/main-v11.js',
  './app/main-v11-fixes.js',
  './app/course-ui.js',
  './app/variants.js',
  './app/ad-rotation.js',
  './app/simple-ui.js',
  './app/simple-tools.js',
  './app/simple-settings.js',
  './content/lessons.js',
  './content/adult-life-lesson-extra.js',
  './app/pwa.js',
  './app/pacing-value.js',
  './app/pacing-value-ui.js',
  './app/adult-life-ui.js',
  './app/adult-served.js',
  './app/adult-life-simulation.js',
  './app/adult-life-recovery.js',
  './app/adult-life-simulation-ui.js',
  './app/tts.js',
  './app/recovery-followup.js',
  './app/recovery-followup-ui.js',
  './app/benefits-ui.js',
  './app/evaluation-ui.js',
  './app/evaluation-export.js',
  './app/evaluation-provenance.js',
  './app/scenario-builder.js',
  './app/scenario-library.js',
  './app/advisor-dashboard.js',
  './app/advisor-dashboard-ui.js',
  './app/accessibility-runtime.js',
  './app/state.js',
  './app/money.js',
  './app/transactions.js',
  './app/scenarios.js',
  './app/scaffolding.js',
  './app/mastery.js',
  './app/accessibility.js',
  './app/retrieval.js',
  './app/paycheck.js',
  './app/reporting.js',
  './content/curriculum.js',
  './content/research-basis.js',
  './content/sources.js',
  './content/adult-life.js',
  './content/adult-life-assessment.js',
  './content/adult-life-variants.js',
  './content/adult-life-variants-1.js',
  './content/adult-life-variants-2.js',
  './content/adult-life-variants-3.js',
  './content/adult-life-variants-4.js',
  './content/adult-life-variants-5.js',
  './content/adult-life-variants-gen.js',
  './content/adult-life-variants-gen2.js',
  './content/adult-life-variants-gen3.js',
  './content/adult-life-variants-gen4.js',
  './content/rwms-modules.js',
  './content/rwms-variants.js',
  './content/rwms-assessment.js',
  './app/lesson-banks.js',
  './content/banks/index.js',
  './content/banks/foundations.js',
  './content/banks/pacing.js',
  './content/banks/value.js',
  './content/banks/adult-money.js',
  './content/banks/living-costs.js',
  './content/banks/support.js',
  './content/simple-lessons.js',
  './content/recovery-followup.js',
  './content/benefits.js',
  './content/evaluation.js',
  './content/scenario-schema.js',
  './simple.html',
  './simple.css'
];
// Runtime cache set == CORE_ASSETS exactly. The legacy ./app/main.js coordinator
// was retired (cycle 158); it must never re-enter this set or CORE_ASSETS
// (enforced by tools/check-legacy-coordinator-retired.mjs).
const CACHEABLE_ASSETS = new Set(CORE_ASSETS);

// Two deliberately separate identities:
//  - pathKeyFromRequest / assetCacheKey: pathname only. Runtime asset identity is
//    digest-set based (CACHEABLE_ASSETS membership), so a query string must never
//    change membership or fragment an asset's cache entry (/styles.css?v=1 and
//    ?v=2 both resolve to ./styles.css).
//  - navigationCacheKey: pathname + query. /simple.html?mode=A and ?mode=B are
//    different documents and must keep different offline entries.
function pathKeyFromRequest(request){
  const url = new URL(request.url);
  if(url.pathname === '/' || url.pathname === '') return './';
  return `.${url.pathname}`;
}

function assetCacheKey(request){
  return pathKeyFromRequest(request);
}

function navigationCacheKey(request){
  return pathKeyFromRequest(request) + new URL(request.url).search;
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        await Promise.all(CORE_ASSETS.map(async url => {
          try {
            const res = await fetch(url, { cache: 'reload' });
            if (res.ok) await cache.put(url, res);
          } catch {}
        }));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('nws-static-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

const INDEX_KEYS = ['./', './index.html'];

// Index-route rule: a navigation is an index navigation when its pathname is / or
// /index.html, regardless of query. Only index navigations read or refresh the
// dedicated fallback keys ./ and ./index.html. A query-bearing index navigation
// (e.g. /?utm=x) deliberately counts: it returns the same shell, so it refreshes
// the fallback and may use it offline when its own query key was never cached.
// Non-index navigations (any query) never touch the fallback keys.
function isIndexRoute(request){
  return INDEX_KEYS.includes(pathKeyFromRequest(request));
}

// Cache persistence is best-effort. Opening the cache, writing to it (e.g.
// QuotaExceededError) or reading from it may fail; none of those failures may
// turn a successful network response into an offline fallback or an error.
async function openCache(){
  try{
    return await caches.open(CACHE_NAME);
  }catch(error){
    console.warn('NWS service worker: cache unavailable, serving network only', error);
    return null;
  }
}

async function matchCached(cache, key){
  if(!cache) return undefined;
  try{
    return await cache.match(key);
  }catch{
    return undefined;
  }
}

async function persistToCache(cache, keys, response){
  // Each key is attempted independently; a rejected or throwing write is logged
  // and ignored. response.clone() is taken per write so the original response
  // stays unread and deliverable to the page.
  const results = await Promise.allSettled(keys.map(async key => cache.put(key, response.clone())));
  results.forEach((result, index) => {
    if(result.status === 'rejected') console.warn(`NWS service worker: cache write failed for ${keys[index]}`, result.reason);
  });
}

async function networkFirstNavigation(request){
  const cacheKey = navigationCacheKey(request);
  const indexRoute = isIndexRoute(request);
  const cache = await openCache();
  let response;
  try{
    response = await fetch(request, { cache: 'reload' });
  }catch{
    // Network failure only: fall back to the cache.
    const cached = await matchCached(cache, cacheKey);
    if(cached) return cached;
    if(indexRoute){
      const index = (await matchCached(cache, './index.html')) || (await matchCached(cache, './'));
      if(index) return index;
    }
    return Response.error();
  }
  if(response.ok && cache){
    // Each navigation is cached under its own URL. Only index navigations
    // refresh the index fallback entries, so e.g. /simple.html can never
    // overwrite ./index.html.
    const keys = indexRoute ? [...new Set([cacheKey, ...INDEX_KEYS])] : [cacheKey];
    await persistToCache(cache, keys, response);
  }
  return response;
}

async function cacheFirstAsset(request){
  const cacheKey = assetCacheKey(request);
  if(!CACHEABLE_ASSETS.has(cacheKey)) return fetch(request, { cache: 'reload' });
  // Same best-effort cache policy as navigations: an open or lookup failure is a
  // cache miss (network fetch), and a write failure is logged and ignored so the
  // successful network response is still delivered.
  const cache = await openCache();
  const cached = await matchCached(cache, cacheKey);
  if(cached) return cached;
  const response = await fetch(request, { cache: 'reload' });
  if(response.ok && cache){
    await persistToCache(cache, [cacheKey], response);
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method !== 'GET') return;
  const url = new URL(request.url);
  if(url.origin !== self.location.origin) return;
  if(request.mode === 'navigate'){
    event.respondWith(networkFirstNavigation(request));
    return;
  }
  event.respondWith(cacheFirstAsset(request));
});
