export const STORAGE_KEY = 'nwsFinancialSkills.v2';
export const LEGACY_STORAGE_KEY = 'collegeMoneyLab.v1';

export const DEFAULTS = {
  profile:{name:'Alex',cadence:'weekly',amount:50,balance:50,savings:20,scaffold:'Guide',emergencyTarget:50,shortGoalName:'Game',shortGoal:80,mediumGoalName:'Semester buffer',mediumGoal:250,longGoalName:'After-college move',longGoal:800,incomeConsistency:'fixed',scenarioMode:'baseline',scenarioSeed:'NWS-001'},
  preferences:{theme:'light',density:'low',calculations:'full',unexpected:'previewed',wording:'standard'},
  subscriptions:[{id:'stream',name:'Streaming',monthly:10,uses:8,active:true,value:'high',renewal:'Monthly'}],
  planned:[{id:'transport',name:'Transportation',amount:10,type:'need'}],
  customScenarioActive:null,
  ledger:[],completed:{},attempts:0,weekStarted:false,report:null,spendQuiz:{},notes:'',revealedHints:{},currentRunStart:null,currentScenarioEvents:[],transferMode:false,
  learning:{hintsUsed:0,decisions:[],lastPracticed:{},delayedChecks:[],recoveryFollowups:[],scenarioHistory:[]},
  content:{version:'2026.09',benefitsReviewed:'2026-09-16'},version:4
};

export function cloneState(value){ return JSON.parse(JSON.stringify(value)); }

// Nested-type guards: a persisted field whose JSON type does not match its
// schema default (e.g. learning.decisions={} or profile:'abc') is recovered
// from DEFAULTS instead of being spread/iterated; valid siblings are kept.
function isPlainObject(v){ return !!v&&typeof v==='object'&&!Array.isArray(v); }
function objectOr(v,fallback){ return isPlainObject(v)?v:fallback; }
function arrayOr(v,fallback){ return Array.isArray(v)?v:fallback; }
function typedFields(source,defaults){
  const out={};
  for(const [key,def] of Object.entries(defaults)){
    if(!Object.prototype.hasOwnProperty.call(source,key)) continue;
    if(Array.isArray(def)) out[key]=[...arrayOr(source[key],cloneState(def))];
    else if(isPlainObject(def)) out[key]=objectOr(source[key],cloneState(def));
  }
  return out;
}

export function normalizeState(value){
  const x=objectOr(value,{});
  const learning=objectOr(x.learning,{});
  return {...cloneState(DEFAULTS),...x,
    ...typedFields(x,DEFAULTS),
    profile:{...DEFAULTS.profile,...objectOr(x.profile,{})},
    preferences:{...DEFAULTS.preferences,...objectOr(x.preferences,{})},
    customScenarioActive:x.customScenarioActive||null,
    learning:{
      ...cloneState(DEFAULTS.learning),
      ...learning,
      lastPracticed:{...objectOr(learning.lastPracticed,{})},
      decisions:[...arrayOr(learning.decisions,[])],
      delayedChecks:[...arrayOr(learning.delayedChecks,[])],
      recoveryFollowups:[...arrayOr(learning.recoveryFollowups,[])],
      scenarioHistory:[...arrayOr(learning.scenarioHistory,[])]
    },
    content:{...DEFAULTS.content,...objectOr(x.content,{})},
    version:4
  };
}

// --- Cross-tab write guard (cycle 134) -------------------------------------
// Every tab keeps its own in-memory copy and used to write the whole state
// back, so a stale tab silently erased progress committed by another tab.
// Each persisted write now carries a revision. A write is only committed when
// the stored revision is the one this state was loaded/committed at, or every
// newer revision was written by this same tab (other modules on this page).
// Otherwise it is rejected (never merged) and listeners can show a reload
// notice. Intentional resets pass {authoritative:true} and always win.
const PERSIST_META = '_persist';
export const STATE_LOCK_NAME = 'nwsFinancialSkills.v2.write';
const TAB_ID = (()=>{ try{ return globalThis.crypto?.randomUUID?.()||''; }catch{ return ''; } })() || `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const baselines = new WeakMap();
const ownRevisions = new Set();
const staleListeners = new Set();
let tabRevision = 0;
let warnedNonAtomic = false;

function storedMeta(storage){
  try{
    const parsed=JSON.parse(storage.getItem(STORAGE_KEY)||'null');
    const meta=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed[PERSIST_META]:null;
    return {rev:Number.isInteger(meta?.rev)&&meta.rev>0?meta.rev:0,writer:typeof meta?.writer==='string'?meta.writer:null};
  }catch{ return {rev:0,writer:null}; }
}

function trackBaseline(state,rev){ baselines.set(state,rev); tabRevision=rev; return state; }

function baselineIsCurrent(base,stored){
  if(stored.rev===base) return true;
  if(stored.rev<base||stored.writer!==TAB_ID) return false;
  for(let rev=base+1;rev<=stored.rev;rev++) if(!ownRevisions.has(rev)) return false;
  return true;
}

export function onStaleWrite(listener){ staleListeners.add(listener); return ()=>staleListeners.delete(listener); }

export function commitState(state,storage=globalThis.localStorage,{authoritative=false}={}){
  if(!storage) return {ok:true,rev:null};
  const stored=storedMeta(storage);
  const base=baselines.has(state)?baselines.get(state):tabRevision;
  if(!authoritative&&!baselineIsCurrent(base,stored)){
    const info={ok:false,reason:'stale',baseRev:base,storedRev:stored.rev};
    for(const listener of staleListeners){ try{ listener(info); }catch{} }
    return info;
  }
  const rev=Math.max(stored.rev,base)+1;
  try{ storage.setItem(STORAGE_KEY,JSON.stringify({...state,[PERSIST_META]:{rev,writer:TAB_ID}})); }
  catch{ return {ok:false,reason:'storage-unavailable'}; /* storage full/blocked: keep in-memory state, stay alive */ }
  ownRevisions.add(rev);
  trackBaseline(state,rev);
  return {ok:true,rev,writer:TAB_ID};
}

// Another tab wrote progress (or storage was cleared): this tab is now stale.
export function watchCrossTabState(target=globalThis,onChange=()=>{}){
  if(!target?.addEventListener) return ()=>{};
  const handler=event=>{
    if(event.key!==STORAGE_KEY&&event.key!==null) return;
    if(event.storageArea&&globalThis.localStorage&&event.storageArea!==globalThis.localStorage) return;
    onChange({reason:'foreign-write',key:event.key});
  };
  target.addEventListener('storage',handler);
  return ()=>target.removeEventListener('storage',handler);
}

export function stateWriteMode(nav=globalThis.navigator){
  return typeof nav?.locks?.request==='function'?'web-locks':'non-atomic-fallback';
}

// The revision check and write above run in one synchronous task (same-tab
// readers rely on synchronous persistence). Two tabs can still interleave
// inside that tiny window; verifyCommit re-checks under a Web Lock that our
// revision was not lost to a concurrent writer. Without Web Locks the check
// still runs, but cross-tab writes are explicitly reported as non-atomic.
export function verifyCommit(result,storage=globalThis.localStorage,nav=globalThis.navigator){
  if(!result?.ok||!result.rev||!storage) return Promise.resolve(true);
  const survived=()=>{ const stored=storedMeta(storage); return stored.rev>result.rev||(stored.rev===result.rev&&stored.writer===TAB_ID); };
  if(stateWriteMode(nav)==='web-locks') return Promise.resolve(nav.locks.request(STATE_LOCK_NAME,survived)).catch(()=>true);
  if(!warnedNonAtomic){ warnedNonAtomic=true; console.warn('NWS: Web Locks unavailable; cross-tab progress writes are not atomic (revision check only).'); }
  return Promise.resolve(survived());
}

export function loadState(storage=globalThis.localStorage){
  if(!storage) return cloneState(DEFAULTS);
  const rev=storedMeta(storage).rev;
  let parsed=null;
  try{ parsed=JSON.parse(storage.getItem(STORAGE_KEY)||storage.getItem(LEGACY_STORAGE_KEY)||'null'); }catch{}
  // Schema-version guard: only plain objects with a matching schema version are
  // trusted. Anything else (corrupt JSON, a foreign value under the same key,
  // or a schema we don't recognize) falls back to defaults rather than letting
  // normalizeState spread garbage into the live state.
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)) return trackBaseline(cloneState(DEFAULTS),rev);
  const {[PERSIST_META]:_meta,...data}=parsed;
  if(typeof data.version==='number'&&data.version!==DEFAULTS.version) return trackBaseline(normalizeState({...data,version:DEFAULTS.version}),rev);
  return trackBaseline(normalizeState(data),rev);
}

export function saveState(state,storage=globalThis.localStorage,options={}){
  commitState(state,storage,options);
  return state;
}
