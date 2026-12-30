const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-COIWCt2w.js","assets/api-DH_Wgq_r.js","assets/index-5Jh8V0Ok.css","assets/index-Txz8PFNY.js"])))=>i.map(i=>d[i]);
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts).catch(() => {});
	}
})();
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/error.js
/**
* Thrown by a tracked read whose value is currently pending (an async memo /
* `createSignal(asyncFn)` / projection / store derivation that hasn't settled
* yet). Surfacing through the reactive graph is what suspends the consumer
* scope — the nearest enclosing `<Loading>` boundary catches the throw and
* renders its fallback until the source resolves.
*
* App code rarely catches this directly; `<Loading>` is the canonical
* handler. The error type is exposed for advanced cases — e.g. interop layers
* that bridge Solid's pending-throw protocol to a different async strategy,
* or tests that want to assert on the suspension shape.
*
* @example
* ```ts
* // Advanced: distinguish "not ready yet" from a real error in custom
* // boundary plumbing. App code should rely on `<Loading>` / `<Errored>`.
* try {
*   const value = readReactiveSource();
* } catch (err) {
*   if (err instanceof NotReadyError) throw err; // re-throw to suspend
*   reportError(err);
* }
* ```
*/
var NotReadyError = class extends Error {
	constructor(r) {
		const o = Error;
		const t = o.stackTraceLimit;
		if (t) o.stackTraceLimit = 0;
		super();
		if (t) o.stackTraceLimit = t;
		this.source = r;
	}
};
var StatusError = class extends Error {
	constructor(r, o) {
		try {
			var t = String(o instanceof Error ? o.message : o);
		} catch {}
		super(t, { cause: o });
		this.source = r;
	}
};
/** Return the user's error from an internal status wrapper. */ function unwrapStatusError(r) {
	return r instanceof StatusError ? r.cause : r;
}
var NoOwnerError = class extends Error {
	constructor() {
		super("");
	}
};
var ContextNotFoundError = class extends Error {
	constructor() {
		super("");
	}
};
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/constants.js
var REACTIVE_MANUAL_WRITE = 1024;
/** L2, rule 3 — the node's LAST pass was a render effect's read of the
* future as committed (`frameRead`): the frame shows the committed world
* beside a future it also derives from, and re-derives at the landing.
* Survives its own pass's wipe; the next pass's wipe clears it (a pass that
* re-derived the frame — in the future, or without the held read — owes the
* landing nothing). The landing consumes it (the transaction's `_reruns`). */ var REACTIVE_FRAME_READ = 2048;
/**
* A dependency write landed while this subscriber was mid-recompute — a
* nested pull committed beneath one of its reads (#3037). The heap refuses
* RECOMPUTING nodes, so recompute's tail consumes this latch and reschedules:
* values the pass read before the nested commit are stale. Only set for
* links validated this pass (gen-current): a write to an untouched link is
* either re-read later in the pass (fresh) or trimmed with it (not a dep).
*/ var REACTIVE_MISSED_WAKE = 4096;
/** A `refresh()` asked this node to re-ask its question (F-9, D-23):
* consumed by the next pass, which — going pending — classifies its flight
* quiet (`_x._reask`). */ var REACTIVE_REASK = 8192;
/** The pass was served a node's ambient staging — written this flush, not
* held. If the flush parks, the pass is the frame's with it (the same sync
* frame as the async): a verdict read cannot break it out. Per pass. */ var REACTIVE_STAGED_READ = 16384;
/** The pass entered a verdict window (`isPending`/`latest`). Per pass: a
* pass that did not keeps CONFIG_VERDICT no longer — the frame-reader
* posture lasts exactly as long as the probing does. */ var REACTIVE_PROBED = 32768;
/** Lanes — the node (a lane's member) was dirtied by the lane's own
* re-staging (a re-guess, lane work re-derived): its next pass is the
* lane's from the start (`recompute`), not a stale reader's re-run by an
* unrelated write (#3460). Consumed by the pass. */ var REACTIVE_LANE_DIRTY = 65536;
/** Lanes — the pass read a lane's value as lane work (`enterLane`): a
* tracked derivation's read of displayed optimism, a verdict read routed
* into the holder's verdict lane. A pass in a lane's seat that read none of
* its world has left the lane (`recompute`'s tail). Per pass. */ var REACTIVE_LANE_READ = 1 << 17;
/** Lanes — a render effect in the frame's seat was served the screen
* for a lane's node (`laneRead`: a stale reader of a lane that has not
* shown). Its pass computing exactly what it last applied has nothing to
* run — an effect has no comparator, and the guess's notification is not a
* change it can see. Per pass. */ var REACTIVE_SCREEN_READ = 1 << 18;
/** A verdict reader whose probe was answered before the flush had a
* transaction (verdict.ts `watchVerdict`): the seam re-runs it even if a
* later read of the same pass routed it into a verdict lane — that was not
* the probe's answer (lanes.ts). Per pass. */ var REACTIVE_PROBE_UNANSWERED = 1 << 19;
/** The pass opened a verdict window of its own (`isPending`/`latest`) — not
* only read a verdict memo (F-6, core.ts `read`). An async memo whose pass
* did not is D-25's hold work while its flight is up (verdict.ts
* `holdWork`). Per pass. */ var REACTIVE_WINDOW = 1 << 21;
/** #4544: a render effect born into a hold read a settled verdict reader's
* value this pass (core.ts `read`). Per pass: `recompute`'s tail keeps it as
* CONFIG_AHEAD. */ var REACTIVE_AHEAD = 1 << 20;
/** An observation-lifecycle node found unobserved by a settle (#2934) while
* a pass of it was already queued — a source's landing re-enqueued the
* `_blocked` reader it walks (`settlePendingSource`). The release waits for
* that pass: a memo nobody read has still produced what the flushes it
* missed gave it (D-22, #4474), so the queued pass runs, then `recompute`'s
* tail releases the node. Survives the head wipe; the tail consumes it. */ var REACTIVE_RELEASE_AFTER = 1 << 22;
/** A computed its own owner reads (a memo reading the memo it created): the
* owner sits below it (heights put owners first), so a wake of it wakes the
* owner too — the owner's pass re-creates it and is what its readers see. */ var REACTIVE_OWNER_READS = 1 << 23;
/** A member of the uncommitted frame a held pass built (ruling A): set at
* the park seam on every computed under a staged node (`holdFrame`). Never
* shown, it has no screen: its reads are its transaction's, whichever flush
* runs it (`bornInto`, #4010). Cleared by its commit. */ var CONFIG_HELD_FRAME = 1 << 20;
/** F-1 (#3305): a commit published this flight's inputs
* beneath it — the node was pending, nothing staged, when it committed — so
* its committed value is torn against the visible frame. A render effect
* revealing it cannot be a stale reader: it observes the flight (pends,
* holds) instead of showing the pre-flight value. Outlives the flight that
* earned it for as long as the node stays pending, and no longer: the
* commit that lands a value clears it. */ var CONFIG_INPUTS_PUBLISHED = 1024;
/** D-41: the staged value in `_pendingValue` is an error — an
* answer of the held frame, published at its landing like a value. */ var CONFIG_STAGED_ERROR = 1 << 21;
/** The node's pass read a verdict (`isPending`/`latest`): a dependency going
* pending is a question for its next pass — the verdict changed — so the
* propagation re-derives it instead of marking it pending (as a kept-tail
* link does, D-10). Set at the window, never cleared: a reader that stopped
* asking re-derives once and goes pending through its own read. The same
* bit as REACTIVE_PROBED: a pass's probe (or a read of a verdict memo,
* core.ts `read`) carries into the config at its end without a shift. */ var CONFIG_VERDICT = 32768;
/** A dependency's status is a question for this node's pass, not a fact
* about its current one: the propagation re-derives it instead of marking
* it, for errors as for pending (as CONFIG_VERDICT). A boundary's output
* (show the content, or the fallback) and its `on` node (boundaries.ts); a
* promise over an expression (`resolve`/`until`, signals.ts: the pass reads
* the error and rejects, or re-asks a pending source). */ var CONFIG_REDERIVE = 16384;
/** F-10: the node was written inside a recompute that ran OUTSIDE a flush
* (a creation-time compute — boundary machinery, a mapArray's first run). Such
* a write is promoted at that recompute's end: readers in the same block see
* it. Cleared when the next flush begins; set only on that rare path. */ var CONFIG_PROMOTED = 1 << 22;
/** The frame (rule 3, D-3): a render effect (set at creation, as
* `EFFECT_RENDER << 23` — keep the two in step), and a boundary's tree and
* output (boundaries.ts) — structure between the content and the render
* effect that shows it, not a user derivation of the content. Outside a
* hold's own flush it reads that hold's values as committed and is
* re-derived at its landing, and a re-pass of it publishes mainline: it
* joins nothing, so two mounts under one boundary made in separate flushes
* keep their holds apart (D-4, S-5 rows 1′–3′, #4283). */ var CONFIG_FRAME = 1 << 23;
/** A render effect created by a pass that probed (`isPending`/`latest`) —
* the mount a display-ahead `Show` opens (S-46, D-25). Stamped at its first
* pass; its first read of a hold's staging or flight is born held, not a
* D-3 leaf of the screen, and the verdict lane that opened it reveals with
* the landing (lanes.ts `mountPending`). */ var CONFIG_MOUNT_AHEAD = 1 << 24;
/** The node's last answering pass registered a flight: an async memo. Kept
* by the verdict engine alone (verdict.ts `holdWork`), which reads it. */ var CONFIG_ASYNC = 1 << 29;
var NOT_PENDING = {};
var NO_SNAPSHOT = {};
var SUPPORTS_PROXY = typeof Proxy === "function";
var defaultContext = {};
/**
* Brand symbol used by `Refreshable<T>` values (projection stores, async
* memos) to expose their underlying computation to `refresh()`. Not part of
* the user-facing API.
*
* @internal
*/ var $REFRESH = Symbol("refresh");
var NewSet = Set;
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/owner.js
function markDisposal(e) {
	let n = e.pe;
	while (n) {
		n.R |= 32;
		markDisposal(n);
		n = n.Ge;
	}
}
function dispose(e) {
	e.l &= -33;
	unobserved(e);
}
var cleanupError;
/** Runs a cleanup or `unobserved` hook; a throw is collected, not raised. @internal */ function runCleanup(e) {
	try {
		e();
	} catch (e) {
		cleanupError ||= [e];
		schedule();
	}
}
/** Rethrows the error `runCleanup` collected, once; `drop` discards it. @internal */ function rethrowCleanupError(e) {
	const n = cleanupError;
	cleanupError = void 0;
	if (n && !e) throw n[0];
}
function unlink(e) {
	const n = e.Me;
	const r = e.Ge;
	if (n !== null) n.Ge = r;
	else e._parent.pe = r;
	if (r !== null) r.Me = n;
	e.Me = null;
}
function disposeChildren(e, n = false, r) {
	const t = e.R;
	if (t & 64) return;
	if (n) {
		if (!r && e.T !== null && (e.T.me !== null || e.T.Le !== null)) disposeChildren(e, false, true);
		e.R = t | 64;
		if (e.X) {
			clearInFlight(e);
			if (e.m & 1 && e.T?.Re != null || t & 2048 || pendingNodes.length) schedule();
		}
	}
	let l = r ? e.T.me : e.pe;
	if (r) e.T.me = null;
	else e.pe = null;
	while (l) {
		l.l &= -33;
		deleteFromHeap(l, dirtyQueue);
		clearDeps(l);
		l.Me = l;
		disposeChildren(l, true);
		l = l.Ge;
	}
	if (!r) e.be = 0;
	if (n && !r && !(t & 32) && e._parent !== null && !(e._parent.R & 64)) unlink(e);
	runDisposal(e, r);
	if (n && e.ze) {
		const n = e.ze;
		e.ze = void 0;
		runCleanup(n);
	}
}
function linkChild(e, n) {
	const r = e.pe;
	n.Me = null;
	n.Ge = r;
	if (r !== null) r.Me = n;
	e.pe = n;
}
function runDisposal(e, n) {
	const r = n ? e.T.Le : e.ke;
	if (!r) return;
	if (n) e.T.Le = null;
	else e.ke = null;
	if (Array.isArray(r)) for (let e = r.length - 1; e >= 0; e--) runCleanup(r[e]);
	else runCleanup(r);
}
function childId(e, n) {
	while (e.l & 4 && e._parent) e = e._parent;
	if (e.id != null) return formatId(e.id, n ? e.be++ : e.be);
	throw new Error();
}
/**
* Allocates and returns the next stable child id for `owner`. Used by
* hydration plumbing and `createUniqueId`. Not part of the user-facing API.
*
* @internal
*/ function getNextChildId(e) {
	return childId(e, true);
}
/**
* The id a freshly-created node inherits: an explicit `options.id` wins;
* transparent nodes share their parent's id; otherwise the parent's next
* child id is consumed (or `undefined` outside an id-carrying tree).
*/ function inheritId(e, n, r) {
	return e?.id ?? (n ? r?.id : r?.id != null ? getNextChildId(r) : void 0);
}
function formatId(e, n) {
	const r = n.toString(36), t = r.length - 1;
	return e + (t ? String.fromCharCode(64 + t) : "") + r;
}
/**
* Returns the currently-tracking observer (the computation that subscribes to
* reactive reads at this point), or `null` if reads here would be untracked.
* Used by reactive primitives that need to know whether they're inside a
* tracking scope. App code rarely needs this — see `getOwner()` for the
* lifecycle owner instead.
*
* @example
* ```ts
* // Library predicate: only register a hot-path subscription when the
* // caller is inside a tracking scope (memo / effect compute / JSX).
* function trackIfTracked(source: () => unknown) {
*   if (getObserver()) source();
* }
* ```
*/ function getObserver() {
	return tracking ? context : null;
}
/**
* Returns the current reactive **owner** — the lifecycle node that the next
* `cleanup()` / `onCleanup()` / `createSignal()` etc. will be attached to.
*
* Returns `null` if called outside any owner. Capture the owner with
* `getOwner()` and re-enter it later with `runWithOwner(owner, fn)` to attach
* disposables created from a callback (event handler, async resolution, etc.)
* back to a component's lifecycle.
*
* @example
* ```ts
* function defer<T>(fn: () => T) {
*   const owner = getOwner();
*   queueMicrotask(() => runWithOwner(owner, fn));
* }
* ```
*/ function getOwner() {
	return context;
}
/**
* Low-level: registers `fn` as a disposal callback on the current owner.
* Most code should use `onCleanup()` from `solid-js`, which adds dev-mode
* checks. `cleanup()` is the unchecked primitive used by internals; `owner`
* (internal) targets a specific owner's disposal list instead of the ambient
* one.
*/ function cleanup(e, n = context) {
	if (!n) return e;
	if (!n.ke) n.ke = e;
	else if (Array.isArray(n.ke)) n.ke.push(e);
	else n.ke = [n.ke, e];
	return e;
}
/** Park a root its parent computed's running pass disposes (a `mapArray`
* row, a `repeat` index): that pass replaces it as a re-pass replaces its
* frame, so it parks the same way, a zombie until the pass commits (#5459).
* Torn down now, its cleanups ran while a held pass still showed it. */ function park(e) {
	const n = e.Ke, r = n?.R & 4 && !(e.R & 64) && ext(n);
	if (r) {
		unlink(e);
		e.R |= 32;
		e._parent = n;
		markDisposal(e);
		e.Ge = r.me;
		return r.me = e;
	}
}
function disposeRootSelf(e = true) {
	if (e && park(this)) return;
	disposeChildren(this, e);
	if (cleanupError && !globalQueue.Y) rethrowCleanupError();
}
/**
* Creates a fresh owner attached as a child of the current owner (or as a
* detached root if there is none). Used by framework internals to group
* cleanups; app code should use `createRoot()` (host a reactive scope outside
* a component) or `runWithOwner()` (re-enter a captured owner).
*
* @internal
*/ function createOwner(e) {
	const n = context;
	const r = e?.transparent ?? false;
	const t = {
		id: inheritId(e, r, n),
		l: r ? 4 : 0,
		R: 0,
		Qe: true,
		Ke: creatorPass(n),
		pe: null,
		Ge: null,
		Me: null,
		ke: null,
		A: n?.A || defaultContext,
		be: 0,
		T: null,
		_parent: n,
		dispose: disposeRootSelf
	};
	if (n) linkChild(n, t);
	return t;
}
/**
* Creates a reactive root — an owner scope with its own `dispose()`. A root
* created inside an existing owner is owned by it and is disposed when the
* parent is disposed; call `dispose()` to tear it down earlier. To create a
* root that outlives its creator, detach explicitly:
* `runWithOwner(null, () => createRoot(...))`. Pass `id` to seed hydration
* ids for the tree it owns.
*
* `dispose()` tears down every signal, memo, effect, and `onCleanup`
* registered inside the root.
*
* Use this to host long-lived reactive scopes outside of a component (custom
* controllers, app bootstrapping, tests). Inside a component, prefer
* letting Solid's component lifecycle own things.
*
* @example
* ```ts
* // At module level there is no owner, so this root lives until disposed.
* const dispose = createRoot(dispose => {
*   const [n, setN] = createSignal(0);
*   createEffect(() => n(), value => console.log(value));
*   setInterval(() => setN(x => x + 1), 1000);
*   return dispose;
* });
*
* // Later, to tear everything down:
* dispose();
*
* // Inside an owner (component, effect, another root), detach explicitly
* // if the root must outlive its creator:
* const detached = runWithOwner(null, () => createRoot(d => d));
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/advanced/owner-introspection/create-root
*/ function createRoot$1(e, n) {
	const r = createOwner(n);
	return runWithOwner(r, e, disposeRootSelf.bind(r, true));
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/scheduler.js
var laneReadHook = null;
var laneStageHook = null;
var laneOutcomeHook = null;
var laneWriteHook = null;
var applyGuessesHook = null;
var laneSeamsHook = null;
var laneCorrectionsHook = null;
var endLanesHook = null;
var lanesBlockedHook = null;
/** R5 (verdict.ts: the seam parks a frame flight of a reader that reads
* ahead): the landing's re-derive of the reader adopts the flight instead
* (`adoptParked`; true: adopted, nothing to queue). */ var laneAdoptHook = null;
/** core.ts `frameRead` served lane work or a verdict reader a held node's
* committed value (lanes.ts `laneServed`). */ var laneServedHook = null;
/** A guess was written (guesses.ts `optimisticWrite`): the arms only a guess
* reaches (CONFIG_GUESS) — a build without `createOptimistic` or
* `createOptimisticStore` never sets it, and its bundler folds them. */ var guessing = false;
var catchHook = null;
var freshHook = null;
var hiddenHook = null;
var boundarySeamHook = null;
var heldRunHook = null;
function installBoundaryHooks(e, o, n, t, l) {
	catchHook = e;
	freshHook = o;
	hiddenHook = n;
	boundarySeamHook = t;
	heldRunHook = l;
}
/** `@solidjs/web`'s head registry: told when a boundary swaps between its
* fallback and its content, and asks whether a registration's node is
* behind a fallback — content there is not on screen (F-3), nor are its
* head tags (#4873). Never set without the registry. */ var swapHook = null;
function setSwapHook(e) {
	swapHook = e;
}
function isHidden$1(e) {
	return !!hiddenHook?.(e);
}
/** Store (store/store.ts): `park` — the flush parked into `t`: the store
* materializes and holds the container node of every staging that had none
* (a staging needs the node as its home only when something can read the
* frame through it; a hold can); `commit` — fold the pending backings whose
* container nodes this flush committed (the owned-raw model's one mutation
* point). */ var storeParkHook = null;
var storeCommitHook = null;
/** `affects()` marks (affects.ts): the releases at a landing and at the seam
* (ambient marks). */ var releaseMarksHook = null;
var releaseAmbientMarksHook = null;
/** Verdicts (verdict.ts). */ var observeFlightHook = null;
/** D-25's hold work (verdict.ts `holdWork`): on `source` going pending,
* whether verdict reader `n` waits on it instead of re-deriving. */ var holdWorkHook = null;
/** D-41's staged-error mark (verdict.ts `stageMark`): the settle walk's
* reached node `n` carries staged error source `el`'s staging. */ var stageMarkHook = null;
/** #4417 (verdict.ts `keepReaders`); a landing's held re-derivation run (verdict.ts `attachWaits`). */ var keepReadersHook = null;
var attachHook = null;
/** #4544 (verdict.ts). Null without the verdict engine. */ var holdStagingHook = null;
/** D-8 (verdict engine), at the flush: the readers a tick netting to its
* starting value woke are let go (verdict.ts `revert`). */ var revertHook = null;
/** Verdict engine, a pass's head (D-22, D-41: the held error `latest` keeps
* showing) and, with `tail`, its end
* (A19 exc. 2: whether it asked the committed question again). */ var passHook = null;
/** External-source bridge (wired by enableExternalSource(); undefined while
* no config is active — including after _resetExternalSourceConfig()). */ var wireExternalSourceHook = void 0;
var externalUntrackHook = void 0;
/** Live transactions — opened, unmerged, not landed. Scanned at every seam
* while non-empty; nothing on the plain path. */ var transactions = [];
/** A transaction (listed here) or a lane (lanes.ts lists its own). */ function newTransaction(e, o = null) {
	const n = {
		ln: [],
		rn: [[], []],
		fn: [],
		eo: null,
		_parent: o,
		P: e,
		Pe: null,
		tt: 0,
		nt: false,
		nn: null,
		Ue: false,
		un: false,
		I: null
	};
	if (!e) transactions.push(n);
	return n;
}
/** The lane the running pass is work of; set at `recompute`'s head from the
* node, moved by a derivation's lane read, saved and restored around the
* pass. */ var passLane = null;
function setPassLane(e) {
	passLane = e;
}
/** Classify a zombie by its nearest non-zombie owner: 1 = lane, 2 = unheld mainline, 0 = held mainline. */ function zombieState(e) {
	let o = e._parent;
	while (o.R & 32) o = o._parent;
	return (o.l & 10240) === 2048 || o.i && o.T?.Re?.P ? 1 : o.l & 256 ? 0 : 2;
}
/** The transaction this flush parks into: set by the first join, merged
* with every further one. Consumed at the seam. A join outside a flush (a
* mount's pending observer, a write to a held node, an action opening)
* schedules the seam that consumes it: membership is the tick's — the same
* synchronous frame — and the next tick's writes are not this one's. */ var flushTransaction = null;
/** The transaction the passes running OUTSIDE a flush this tick derive from
* (a mainline mount, a mainline re-pass): the passes' own (A29, creation-
* time form — "the entry is the pass's alone"): their results are staged
* into it, and nothing else in the tick is — a write made after the mount
* is a mainline write, a render effect mounted beside it a stale reader.
* Inside a flush, or in a tick that already has its transaction (an
* action's body), the frame joins instead (`flushTransaction`) — except a
* first pass a loading boundary that has not shown content catches (`own`,
* A29's boundary exemption, #3540): it is the boundary's, not the tick's,
* and a flush that has joined nothing keeps it pass-scoped as outside one.
* Cleared by the flush the join schedules, and at the end of a flush that
* set it. */ var passTx = null;
function joinPassTx(e, o) {
	if (globalQueue.Y && !o || flushTransaction !== null) return joinFuture(e);
	if (passTx === null) passTx = resolveTx(e);
	else merge$1(resolveTx(e), passTx);
	schedule();
}
/** The transaction holding a node (CONFIG_HELD set), resolved through
* merges; the path is compressed. */ function txOf(e) {
	return e.T.Re = resolveTx(e.T.Re);
}
/** `t` resolved through merges while it is still parked or open; null once
* it has landed. */ function liveTx(e) {
	e = resolveTx(e);
	return transactions.indexOf(e) !== -1 ? e : null;
}
function resolveTx(e) {
	while (e.eo !== null) e = e.eo;
	return e;
}
function joinFuture(e) {
	if (laneStageHook && e?.P) return;
	const o = e && liveTx(e), n = flushTransaction;
	if (n === null) {
		if (e === null || o) flushTransaction = o || newTransaction(false);
	} else if (o) merge$1(o, n);
	if (!globalQueue.Y) schedule();
}
/** `t` merges into `f`: the work that touched both entangles them (A15).
* A lane never merges: it is a sub-frame, not a peer — its work is routed
* per pass (`passLane`). */
/** #4777: the merges made since a pass adopted the flush's hold (core.ts
* `adopter`), as [t, f._acted before]: a restart gives them back too. */ var adopted = [];
function merge$1(e, o) {
	e = resolveTx(e);
	o = resolveTx(o);
	if (e === o || e.P || o.P) return;
	if (observeFlightHook && adopter) adopted.push(e, o.nt);
	e.eo = o;
	o.tt += e.tt;
	o.nt ||= e.nt;
	o.ns ||= e.ns;
	append(o.ln, e.ln);
	append(o.rn[0], e.rn[0]);
	append(o.rn[1], e.rn[1]);
	append(o.fn, e.fn);
	if (e.I !== null) append(o.I ??= [], e.I);
	transactions.splice(transactions.indexOf(e), 1);
}
/** A15: a hold is a property of the async node — observed pending by a
* render reader. A transaction is blocked while a node it holds, in flight,
* has one: a pending render effect (the frame itself), or a pending held
* node a render effect reads. A stale reader served the committed value
* never went pending, but derives from the flight all the same (#3494) and
* is still linked to it; a memo between them is pending, and held, too — so
* one hop of `_subs` is the chain. Reads of the reader's LAST pass only (the
* link's generation is the pass's): a tail kept for A30 — the committed
* frame's dependency, awaiting the run that retires it — is not a read of
* the flight, and a reader that stopped reading releases it (O3, #3494).
* An errored pass (NotReady included) did not stop: it never got there, and
* its full list stands (A30) — the reads it did not reach still observe. A
* flight nobody renders holds nothing (A29). Only the nodes `t` still owns
* count: one a lane took over since is the lane's to wait on. A guess whose
* own truth is in flight blocks the lane's parent, not the lane — it stands
* in for the flight (A17: "visible until its own fetch settles"). */ function blocked(e) {
	return e.tt !== 0 || blockedBy(e.ln, e) || !!lanesBlockedHook?.(e);
}
/** The transaction being judged — the outermost `blocked` of a nest (a lane
* consulted on its behalf judges for it): a zombie whose removal it stages
* is moot for it alone (`onScreen`). Set around the lanes' hook
* (`installLaneHooks`), the only path that nests; null otherwise, where the
* transaction judged is `blockedBy`'s own `owner`. */ var judge = null;
/** `own`: the pending node's filter (`ownFlights` passes `ownSource`) — a
* parameter, not a flag, so a build without lanes or guesses (the only
* callers of `ownFlights`) does not retain `ownSource`. */ function blockedBy(e, o, n) {
	for (let t = 0; t < e.length; t++) {
		const l = e[t];
		if (!(l.m & 1) || l.R & 64 || l.l & 8192 || l.T.Re !== null && txOf(l) !== o || n && !n(l, o) || guessing && o.P && l.T.se && reasks(l)) continue;
		if (l.i === 1) {
			if (!(observeFlightHook && l.l & -0x80000000 && !o.P) && onScreen(l, judge ?? o)) return true;
			continue;
		}
		for (let e = l.o; e !== null; e = e.t) {
			const n = e.u;
			if ((n.i === 1 && n.m & 1 && !(observeFlightHook && n.l & -0x80000000 && !o.P) || n.R & 2048 || n.l & 16384 && n.m === 1) && (e.Ne === n.de || n.T?.U != null) && !(n.R & 64) && onScreen(n, judge ?? o)) return true;
		}
	}
	return false;
}
/** A frame reader whose say counts for `t`'s hold — `t` the transaction
* being judged: not a zombie whose removal `t` stages (A15 #3463: a re-ask
* in the unmount frame lands its pending on the zombie it unmounts — the
* compiled <Show> of #3372; a zombie blocks every other judgment while it
* is visible, a lane's reveal included: only the commit that disposes it
* makes its say moot), and not behind a fallback (A33: a boundary showing its fallback is the display of
* everything under it, so a reader there is not on screen and holds
* nothing — boundaries.ts). */ function onScreen(e, o) {
	return !hiddenHook?.(e) && !(e.R & 32 && removalStagedBy(e, o));
}
/** A15 (#3463): a reader whose removal is staged — a zombie, parked by a
* pass awaiting its commit — is still on screen and live for every hold,
* except the transaction staging its removal: for that one its say is moot
* (done, and the commit disposes it; not done, and it stays parked). The
* staging transaction is the one holding the pass that parked the frame:
* the nearest non-zombie ancestor. */ function removalStagedBy(e, o) {
	while (e?.R & 32) e = e._parent;
	return e?.l & 256 && e.T?.Re != null && txOf(e) === resolveTx(o);
}
/** Unchanged passes this flush whose stale dependency tail awaits the
* flush's verdict (A30, #3469): trimmed when the flush commits, kept when
* it parks — the committed frame still derives from the previous pass's
* dependencies, and a write to one of them must reach the node until a
* committing pass replaces it. */ var heldTrims = [];
function heldTrim(e) {
	heldTrims.push(e);
}
/** Zombies popped from the dirty heap this flush (`deferZombie`). The seam
* decides their fate: a park cancels them (the writes that dirtied them are
* held with it); a commit runs the survivors — the ones whose owner is still
* awaiting its commit — in height order, after the commits that would have
* disposed them (#3546). No second heap: the list is the deferral. */ var deferredZombies = [];
function deferZombie(e) {
	deleteFromHeap(e, dirtyQueue);
	e.R &= -4;
	deferredZombies.push(e);
}
/** Put a staged node in a transaction: flagged, stamped, on its landing
* list. */ function holdNode(e, o) {
	e.l |= 256;
	list(e, o);
}
/** Put a node on a transaction's list, once: a node's `_transaction` is the
* transaction whose `_nodes` it is on (every site that sets one does the
* other), so a re-pass, a re-landing or a re-staging adds nothing. */ function list(e, o) {
	const n = ext(e);
	if (n.Re === o) return;
	n.Re = o;
	o.ln.push(e);
}
/** Hold the (uncommitted) frame under a held pass: every computed in the
* live child chain, recursively. Plain owners are walked through, not held
* — nothing reads or re-passes them. Once per park, over the parked frames
* only; recomputes pay nothing for it. A lane's node in the frame (listed on
* a lane: a verdict reader broken out of this very hold — display-ahead — or
* a derivation of a guess, CONFIG_OVERRIDE; a lane pass's effect) is the
* lane's, as the seam's own loop has it: "lane work never makes its node
* transaction work" (A15, #3698). Re-listed here it would carry the lane's
* value on the transaction's list, where the landing nulls its transaction
* and `dissolveLane` no longer finds it — a lane node with no lane, which the
* next read of it trips over (`laneRead` → `txOf`). Its frame is the lane's
* too (ruling A: a lane pass's children are the lane's), revealed and
* retired at the lane's seam. */ function holdFrame(e, o) {
	for (let n = e.pe; n !== null; n = n.Ge) {
		if (n.T?.Re?.P) continue;
		if (n.X !== void 0) {
			if (!(n.l & 256)) holdNode(n, o);
			n.l |= CONFIG_HELD_FRAME;
		}
		holdFrame(n, o);
	}
}
/** The nodes under `owner` a transaction other than `t` holds (boundaries.ts:
* what an earlier hold staged under a re-armed boundary). */ function heldUnder(e, o, n) {
	for (let t = e.pe; t !== null; t = t.Ge) {
		if ((t.l & 2304) === 256 && txOf(t) !== o) n(t);
		heldUnder(t, o, n);
	}
}
/** `n` leaves the hold it was staged in: its next pass publishes mainline. */ function unhold(e) {
	e.T.Re = null;
	e.l &= -257;
}
var dirtyQueue = {
	et: new Array(2e3).fill(void 0),
	p: false,
	Fe: 0,
	Et: 0
};
var clock = 0;
var scheduled = false;
var halted = false;
var haltNotified = false;
var syncDepth = 0;
/** @internal Action bodies on the stack (action.ts): `flush()` is refused
* inside one — the body's writes are its transaction's and commit when it
* settles; a drain mid-step cannot reveal them, and dev says so. Read live
* by `@solidjs/web`'s server function transport: a call made while it is
* nonzero is the action's mutation (#4913). */ var actionDepth = 0;
/** Provenance (A18, #3331): the question being asked — an action's
* sequence while a slice of its body and the flush that carries it run, 0
* otherwise. A guess is stamped with it (lanes.ts; a mainline guess takes a
* fresh sequence: the newest intent), a flight with the question that
* started it (async.ts; mainline is always the current question). An
* answer from an older question than the guess it lands on is stale: held
* silently, it does not move the graph. */ var question = 0;
function schedule() {
	if (halted) {
		notifyHalted();
		return;
	}
	if (scheduled) return;
	scheduled = true;
	if (!syncDepth && !globalQueue.Y) queueMicrotask(flush);
}
/**
* Permanently halts the reactive system. Called when a user error escapes
* every boundary — app state is undefined at that point, so scheduling stops
* entirely rather than limping along with a half-applied update.
*/
/**
* The key a root owner carries its client error hook under (`render`'s
* `onError`) — registered, so a runtime writes it with no import of the hook
* module (core/error-hooks.ts) and no property mangling in the way. Defined
* HERE, not there: a runtime that only writes the key must not retain the
* hook machinery (pay-for-use).
*/ var ROOT_ERROR_HOOK = Symbol.for("solid-js/root-error-hook");
var HALTED = "[REACTIVITY_HALTED]";
function haltReactivity(e) {
	if (halted) return;
	halted = true;
	rethrowCleanupError(true);
	let o = HALTED;
	const n = e !== void 0 && globalThis.reportError;
	n || e === void 0 ? console.error(o) : console.error(o, e);
	n && n(e);
}
function notifyHalted() {
	if (haltNotified) return;
	haltNotified = true;
	console.error(HALTED);
}
var GlobalQueue = class GlobalQueue {
	rn = [[], []];
	Y = false;
	flush() {
		if (this.Y) return;
		this.Y = true;
		resyncUnflushedCompanions();
		passLane = null;
		passTx = null;
		try {
			sweepDormant();
			if (revertHook) revertHook();
			runHeap(dirtyQueue, GlobalQueue._e);
			this.settle();
			clock++;
			scheduled = dirtyQueue.Et >= dirtyQueue.Fe || pendingNodes.length !== 0;
			this.run(1);
			this.run(2);
		} finally {
			this.Y = false;
			passTx = null;
		}
	}
	/** L2 — the seam: end of the pure phase. Commit this flush's staged nodes,
	* or park them with the transaction the flush joined; then land every
	* transaction no frame is waiting on. The landing flush is an ordinary
	* flush: the settle walk (async.ts) re-ran the parked readers in its pure
	* phase, and here no flight the transaction holds has a frame deriving
	* from it (`blocked`). */ settle() {
		if (laneCorrectionsHook?.()) runHeap(dirtyQueue, GlobalQueue._e);
		const e = flushTransaction;
		flushTransaction = null;
		applyGuessesHook?.(e);
		const o = e !== null && !e.P ? resolveTx(e) : null;
		if (o !== null) {
			const e = pendingNodes.length;
			for (let n = 0; n < e; n++) {
				const e = pendingNodes[n];
				if (!(e.l & 2304) && (e.T === null || e.T.Re === null || !e.T.Re.P)) {
					if (e.ue === NOT_PENDING && e.m & 4 && e.i !== 1) continue;
					if (e.ue !== NOT_PENDING && !(e.m & 5) && e.T?.me == null && e.T?.Le == null && !e.T?.Te && isSame(e, e.le, e.ue)) {
						if (e.T) e.T.Ve = false;
						e.ue = NOT_PENDING;
						e.l &= -129;
						continue;
					}
					holdNode(e, o);
				} else if (guessing && e.l & 8192) merge$1(txOf(e)._parent, o);
				if (e.l & 128) holdFrame(e, o);
			}
			pendingNodes.length = 0;
			storeParkHook?.(o);
			const n = deferredZombies.splice(0);
			if (observeFlightHook) {
				n.sort((e, o) => e.he - o.he);
				for (const e of n) {
					const o = e.o;
					if ((e.R & 96) === 32 && e.l & 32768 && !(o && o.u === e._parent && !o.t) && !(laneStageHook && zombieState(e) === 1)) recompute(e);
				}
			}
		} else {
			commitPendingNodes();
			for (let e = 0; e < heldTrims.length; e++) {
				const o = heldTrims[e];
				if (o.T?.U == null && !o.Ae) trimStaleDeps(o);
			}
		}
		if (heldTrims.length) heldTrims.length = 0;
		const n = this.rn;
		let t = null;
		if (laneSeamsHook) {
			this.rn = t = [[], []];
			laneSeamsHook(o);
			if (stagedReaders.length) stagedReaders.length = 0;
		}
		this.rn = [[], []];
		for (let e = transactions.length - 1; e >= 0; e--) {
			const o = transactions[e];
			if (blocked(o)) continue;
			if (flushTransaction && resolveTx(flushTransaction) === o) flushTransaction = null;
			transactions.splice(e, 1);
			endLanesHook?.(o);
			land(o);
			e = transactions.length;
		}
		storeCommitHook?.();
		const l = o && liveTx(o);
		releaseAmbientMarksHook?.(l);
		const s = l !== null;
		for (let e = 0; e < 2; e++) {
			if (s) append(l.rn[e], n[e]);
			this.rn[e] = s || t?.[e].length || this.rn[e].length ? (t ? t[e] : []).concat(s ? [] : n[e], this.rn[e]) : n[e];
		}
		if (deferredZombies.length !== 0) {
			const e = deferredZombies.splice(0).sort((e, o) => e.he - o.he);
			for (let o = 0; o < e.length; o++) if (!(e[o].R & 64)) recompute(e[o]);
		}
		boundarySeamHook?.();
	}
	run(e) {
		const o = this.rn[e - 1];
		if (o.length) {
			this.rn[e - 1] = [];
			runQueue(o, e);
		}
	}
	enqueue(e, o, n = passLane) {
		if (e) (n?.P ? n : this).rn[e - 1].push(o);
		schedule();
	}
	/** Status reaching the root: pending is absorbed (the root mount defers —
	* dev records it for the ASYNC_OUTSIDE_LOADING_BOUNDARY FYI); an error is
	* unhandled (`false` → the caller halts).
	*
	* L2: this is where a transaction is registered. Pending that reaches an
	* observer (a render effect: the frame) is a frame that cannot show — the
	* flush parks, and the transaction waits on the flight while a frame
	* derives from it (`blocked`). Pending nobody observes holds nothing: a
	* memo in flight that no frame reads is not a frame waiting. (Base: the
	* queue's `_asyncReporters`, INV-3's one registration site.)
	*
	* A boundary between the observer and the root (boundaries.ts) is asked
	* first: a fallback catches what is not ready under it, and the root
	* never hears of it. */ notify(e, o, n, t) {
		if (catchHook?.(e, n & o, t)) return true;
		if (o & 1) {
			if (n & 1) {
				if (passLane === null) joinFuture(null);
			}
			return true;
		}
		return false;
	}
};
/** A15's stale readers: a frame whose LAST pass read a held node as
* committed re-derives on the landed world — next round, after the commits.
* One re-derived since (any later pass cleared the bit: in the transaction,
* or without the held read) owes nothing. A run this transaction stashed
* for it is void (#3322: an effect has one value slot, and the stale pass
* overwrote the value that run was for) — the re-derivation's run replaces
* it. Truthy when an effect re-derives (`land`). */ function reruns(e) {
	let o;
	for (let n = 0; n < e.fn.length; n++) {
		const t = e.fn[n];
		const l = t.T?.U?.source;
		if (t.R & 64 || t.m & 2 && (t.i || !(t.l & 8388608)) && l !== t && (l?.m ?? 2) & 2) continue;
		if (t.R & 2048 || observeFlightHook && t.l & 32768) {
			o = 1;
			if (!e.P) t.R &= ~REACTIVE_FRAME_READ;
			t.Ae = false;
			for (let e = t.pe; e !== null; e = e.Ge) if (e.i) e.Ae = false;
			laneAdoptHook?.(t);
			enqueueSub(t);
		}
	}
	e.fn.length = 0;
	return o;
}
/** The landing: the held frame becomes the frame. */ function land(e) {
	const o = reruns(e);
	if (releaseMarksHook && e.I !== null) releaseMarksHook(e.I);
	for (let o = 0; o < e.ln.length; o++) {
		const n = e.ln[o];
		if (n.T.Re === null || txOf(n) !== e) continue;
		n.T.Re = null;
		commitPendingNode(n);
	}
	if (o) globalQueue.rn[1].push(() => releaseQueues(e));
	else releaseQueues(e);
}
/** The held runs join this flush's effect phase after its own runs (the
* landing's re-passes, in height order): the frame's effects run as one
* pass would have queued them — a shell re-derived at the landing before a
* boundary swap held since the write (#3540's log order). */ function releaseQueues(e) {
	for (let o = 0; o < 2; o++) {
		append(globalQueue.rn[o], e.rn[o]);
		e.rn[o] = [];
	}
}
/** `a.push(...b)` without the argument-count limit. */ function append(e, o) {
	for (let n = 0; n < o.length; n++) e.push(o[n]);
}
/** Nodes staged this flush (`_pendingValue` set), committed at its end. */ var pendingNodes = [];
/** Held slots rewritten since the last flush, with the verdict engine (D-8: `revertHook`). */ var heldRewrites = [];
/** Passes that read a staging of this flush as the screen — lane work
* (core.ts `stagedRead`), a verdict reader before the frame's verdict
* (verdict.ts): if the frame parks they read a held write — re-derived next
* round (lanes.ts; a lane's runs wait that round). */ var stagedReaders = [];
/** A15's stale reader: `c` was served the committed value of a node `t`
* holds (a render effect, a verdict reader, lane work) and is re-derived
* after `t`'s landing (`_reruns`). Called per read of a held node, so `t`'s
* list holds one entry per such read, not one per pass: `reruns` re-runs the
* reader at its first entry and skips the rest by the cleared flag. (A dedupe
* here costs ~17-30 B minified in every client bundle, which the 10 KB
* compiled floor cannot take; the repeats are inert and short-lived — the
* list empties at the landing.) */ function staleReader(e, o) {
	o.fn.push(e);
	e.R |= REACTIVE_FRAME_READ;
}
function queuePendingNode(e) {
	pendingNodes.push(e);
	if (!globalQueue.Y) markUnflushedStaged();
}
/** §12d: bumped by every recompute and every new subscriber edge. A node's
* staged-rewrite skip is sound only while NOTHING recomputed or linked since
* its last notify — a mid-batch pull can clean a marked subscriber, and a
* skipped re-write would leave it stale. */ var notifyEpoch = 0;
function bumpNotifyEpoch() {
	notifyEpoch++;
}
function insertSubs(e) {
	e.we = notifyEpoch;
	const n = (e.l & 512) !== 0 && e.T?.De !== void 0;
	for (let o = e.o; o !== null; o = o.t) {
		const t = o.u;
		if (t.R & 4 && o.Ne === t.de && (o !== t._ || !e.X)) t.R |= REACTIVE_MISSED_WAKE;
		if (n && t.l & 8) {
			t.R |= 256;
			continue;
		}
		enqueueSub(t);
		if (t.R & 8388608) markNode(t._parent, 1);
	}
}
/** Every flight `c` waits on is a `refresh()` re-ask (`_reask`): its own,
* with no sources, or each source's, through a source that waits on
* another's flight (a projection over the re-asked memo, #4824). The
* propagated copies can form a cycle: two keyed projections whose derives
* each read a row lent from the other's store are each pending on the
* other's derive (D-1, D-9: a read of a pending leaf is pending on it), and
* both on the real flight (#4969). A source already walked adds no flight of
* its own; the flights at the ends of the walk decide. */ function reasks(e, o = new NewSet()) {
	return [...e.T.se ?? [e]].every((n) => n === e ? n.T.Ve : o.has(n) || (o.add(n), reasks(n, o)));
}
/** Lane work re-staged (lanes.ts; `recompute`): the node's subscribers are
* notified (`insertSubs`), and the lane's members among them re-derive as
* the lane's work (REACTIVE_LANE_DIRTY), their runs held with it — not as
* stale readers republishing the committed view (#3460). `l` is a lane, so
* it has a parent. A render effect on no lane is marked too: inert for its
* pass (`recompute` seats a lane only from its own `_x`), it is a live
* write if the effect becomes a zombie later this flush — an
* on-screen reader whose removal an adopted write stages follows the lane
* (the lane-membership ruling, 2026-10-05; `_update`).
*
* A render effect re-run by a verdict memo's change (`createMemo(() =>
* latest(x))`, CONFIG_VERDICT) is the verdict reader the same read inline
* makes it, for that pass (F-6; D-26 `[s(), L()]`, #4284): a frame reader
* of its other reads — a staging's screen, a flight's committed value. One
* an earlier propagation this flush seated in another lane leaves that
* seat: its pass starts from the frame's, as the inline effect's does, and
* `laneRead` re-derives it on the screen if that lane holds (`entered`). */ function laneDirty(e, o) {
	insertSubs(e);
	for (let n = e.o; n !== null; n = n.t) {
		const t = n.u;
		let l = t.T?.Re, s = t.i === 1;
		if ((t.m & 5) === 1 && !(t.l & 2048) && (reasks(t) || !t.i && l && !l.P && resolveTx(l) === resolveTx(o._parent))) list(t, l = o);
		if (s && e.l & 32768) t.l |= CONFIG_VERDICT, t.R &= ~REACTIVE_LANE_DIRTY;
		if (l?.P ? sameLane(l, o) || t.R & 32 : t.i) t.R |= REACTIVE_LANE_DIRTY;
	}
}
/** An effect owes a run: marked, and queued in its phase. */ function queueEffectRun(e) {
	e.Ae = true;
	globalQueue.enqueue(e.i, e);
}
/** One lane, or two of one link group (#3335): one reveal unit. */ function sameLane(e, o) {
	return e === o || e.nn !== null && e.nn === o.nn;
}
/** A staged value becomes the node's value: truthy when one was staged. */ function applyStaged(e) {
	return e.ue !== NOT_PENDING && (e.le = e.ue, e.ue = NOT_PENDING);
}
function superseded(e) {
	return !(e.m & 4) && !!e.T?.Ee && !e.T.Ve && (e.ue = NOT_PENDING, true);
}
function commitPendingNode(e) {
	if (!e.X) {
		e.l &= -385;
		applyStaged(e);
		return;
	}
	const o = (e.m & 1) !== 0 && (e.ue === NOT_PENDING || superseded(e));
	const n = e.l & CONFIG_STAGED_ERROR;
	if (!o && e.T) e.T.Te = null;
	e.l = o ? e.l & -1048833 | CONFIG_INPUTS_PUBLISHED : e.l & -3147137;
	if (n) {
		const o = e.ue;
		e.ue = NOT_PENDING;
		e.ie = clock + 1;
		notifyStatus(e, 2, o);
	} else if (applyStaged(e)) {
		e.m &= -5;
		if (e.T != null) e.T.je = NOT_PENDING;
		if (e.i && e.i !== 3) queueEffectRun(e);
	}
	e.Ie = false;
	if (!o && e.T) e.T.Ve = false;
	e.R &= ~REACTIVE_MANUAL_WRITE;
	if (e.T?.U == null) trimStaleDeps(e);
	if (!(e.m & 1)) e.m &= -5;
	if (!o && e.T && (e.T.me !== null || e.T.Le !== null)) runWithOwner(e, () => disposeChildren(e, false, true));
}
function commitPendingNodes() {
	for (let e = 0; e < pendingNodes.length; e++) {
		const o = pendingNodes[e];
		if (!(o.l & 2304)) commitPendingNode(o);
	}
	pendingNodes.length = 0;
}
var globalQueue = new GlobalQueue();
function flush(e) {
	if (actionDepth > 0) return e ? e() : void 0;
	if (e) {
		syncDepth++;
		try {
			return e();
		} finally {
			try {
				flush();
			} finally {
				syncDepth--;
			}
		}
	}
	if (globalQueue.Y) return;
	if (halted) return;
	while (scheduled) globalQueue.flush();
	rethrowCleanupError();
}
function runQueue(e, o) {
	for (const n of e) runItem(n, o);
}
function runItem(e, o) {
	typeof e === "function" ? e(o) : GlobalQueue.q(e, o);
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/heap.js
/**
* Schedule one subscriber to re-run on the next flush: inserted into the
* dirty heap with the `_min` cursor pulled down. Tracked effects ride the
* heap too — the heap visit is their (empty) compute phase, which hands the
* callback to the user queue once the pass has committed (see
* GlobalQueue._update, #3291).
*/ function enqueueSub(e) {
	if (dirtyQueue.Fe > e.he) dirtyQueue.Fe = e.he;
	insertIntoHeap(e, dirtyQueue);
}
function actualInsertIntoHeap(e, t) {
	const E = creatorPass(e._parent)?.he ?? -1;
	if (E >= e.he) e.he = E + 1;
	const n = e.he;
	const I = t.et[n];
	if (I === void 0) t.et[n] = e;
	else {
		const t = I.We;
		t.ve = e;
		e.We = t;
		I.We = e;
	}
	if (n > t.Et) t.Et = n;
}
function insertIntoHeap(e, t) {
	let E = e.R;
	if (E & 12) return;
	if (E & 1) e.R = E & -4 | 10;
	else {
		e.R = E | 8;
		if (t.p) markNode(e);
	}
	if (!(E & 16)) actualInsertIntoHeap(e, t);
}
function insertIntoHeapHeight(e, t) {
	let E = e.R;
	if (E & 28) return;
	e.R = E | 16;
	actualInsertIntoHeap(e, t);
}
function deleteFromHeap(e, t) {
	const E = e.R;
	if (!(E & 24)) return;
	e.R = E & -25;
	const n = e.he;
	if (e.We === e) t.et[n] = void 0;
	else {
		const E = e.ve;
		const I = t.et[n];
		const i = E ?? I;
		if (e === I) t.et[n] = E;
		else e.We.ve = E;
		i.We = e.We;
	}
	e.We = e;
	e.ve = void 0;
}
function markHeap(e) {
	if (e.p) return;
	e.p = true;
	for (let t = 0; t <= e.Et; t++) for (let E = e.et[t]; E !== void 0; E = E.ve) if (E.R & 8) markNode(E);
}
function markNode(e, t = 2) {
	const E = e.R;
	if ((E & 3) >= t) return;
	e.R = E & -4 | t;
	for (let t = e.o; t !== null; t = t.t) markNode(t.u, 1);
}
function runHeap(e, t) {
	e.p = false;
	for (e.Fe = 0; e.Fe <= e.Et; e.Fe++) {
		let E = e.et[e.Fe];
		while (E !== void 0) {
			if (E.R & 8) t(E);
			else adjustHeight(E, e);
			E = e.et[e.Fe];
		}
	}
	e.Et = 0;
}
function adjustHeight(e, t) {
	deleteFromHeap(e, t);
	let E = e.he;
	for (let t = e.C; t; t = t.G) {
		const n = t.S;
		if (n.X && t.Ne === e.de && n.he >= E) E = n.he + 1;
	}
	if (e.he !== E) {
		e.he = E;
		liftOwned(e, E);
		for (let E = e.o; E !== null; E = E.t) if (E.u !== e._parent) insertIntoHeapHeight(E.u, t);
	}
}
/**
* A raised node's owned computations (through roots) move above it (#4848).
* The heap places a node above its direct owner only, at insert, so an owner
* raised after its children's birth left a grandchild at or below it, to run
* before the owner whose run disposes it. Paid when a height changes, never
* per insert. A child waiting in the heap keeps its seat this pass (its next
* insert lifts it above its owner); what it owns moves either way.
*/ function liftOwned(e, t) {
	for (let E = e.pe; E; E = E.Ge) if (E.Qe) liftOwned(E, t);
	else if (E.he <= t) {
		const e = E.R & 24;
		deleteFromHeap(E, dirtyQueue);
		E.he = t + 1;
		if (e) (e & 8 ? insertIntoHeap : insertIntoHeapHeight)(E, dirtyQueue);
		liftOwned(E, t + 1);
	}
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/graph.js
/** The store's shared slot-node release handler (store/store.ts installs it
* once) — a live binding read directly by the sweep site: no wrapper frame,
* no null check (a CONFIG_SLOT_NODE node existing implies the store module
* loaded and registered it). */ var slotUnobservedHook;
function unlinkSubs(e) {
	const n = e.S;
	const l = e.G;
	const o = e.t;
	const s = e.en;
	if (o !== null) o.en = s;
	else n.Ze = s;
	if (s !== null) s.t = o;
	else {
		n.o = o;
		if (o === null) {
			if (n.l & 4096) slotUnobservedHook(n);
			else if (n.T?.Ye) runCleanup(n.T.Ye);
			n.X && n.l & 32 && !(n.R & 32) && !(n.m & 1) && (deferredReleases ? deferredReleases.push(n) : unobserved(n));
		}
	}
	return l;
}
function trimStaleDeps(e) {
	const n = e._;
	let l = n !== null ? n.G : e.C;
	if (l !== null) {
		do
			l = unlinkSubs(l);
		while (l !== null);
		if (n !== null) n.G = null;
		else e.C = null;
	}
}
function clearDeps(e) {
	if (e.C) {
		e._ = null;
		trimStaleDeps(e);
	}
}
/**
* Last-one-out releases held back while a pass tears down the frame of an
* earlier pass that never committed (#4142). The pass is about to rebuild
* the same children, which read the same lazy nodes again. Released on the
* spot, a lazy async memo whose only reader was the old frame's child memo
* was torn down, re-ran on the new child's read, went pending, and the cycle
* repeated forever. `recompute` collects them around that teardown and
* releases what is still unobserved when the pass ends.
*/ var deferredReleases = null;
var deferReleases = (e) => deferredReleases = e;
function unobserved(e) {
	deleteFromHeap(e, dirtyQueue);
	clearDeps(e);
	disposeChildren(e, true);
}
/**
* Deferred dormancy for never-observed auto-dispose computeds (#3078).
*
* An untracked top-level read of a subscriber-less observation-lifecycle memo
* used to call unobserved() inline at the end of read(). That kept the leak
* closed (the compute links the memo into its deps' sub lists — without a
* teardown point a never-observed memo is retained by its sources forever;
* upstream alien-signals has exactly this retention), but it made reads
* destructive: each read disposed the node, the next read revived it with a
* full recompute in whatever ambient transition/lane context happened to be
* current, so consecutive reads could return different answers with no write
* in between.
*
* Instead, reads queue the node here and the scheduler sweeps at the top of
* the next flush (before runHeap, so a same-tick dirtying is reclaimed
* instead of recomputed). Reads become idempotent within a tick (the node
* stays alive and serves its cache, uniform with observed memos) while
* reclamation still happens within one microtask — the enqueue site arms
* schedule(), so a flush is guaranteed even when no other work is queued.
*/ var dormantNodes = new NewSet();
function sweepDormant() {
	if (dormantNodes.size === 0) return;
	for (const e of dormantNodes) if (!e.o && e.l & 32 && !(e.m & 1) && !(e.R & 96)) unobserved(e);
	dormantNodes.clear();
}
/** Truthy when it reuses the link `sub`'s last pass made: a re-read. */ function link(e, n) {
	const l = n._;
	if (l !== null && l.S === e) return;
	let o = null;
	const s = n.R & 4;
	if (s) {
		o = l !== null ? l.G : n.C;
		if (o !== null && o.S === e) {
			o.Ne = n.de;
			return n._ = o;
		}
	}
	const r = e.Ze;
	if (r !== null && r.u === n && (!s || r.Ne === n.de)) return;
	const t = n._ = e.Ze = {
		S: e,
		u: n,
		G: o,
		en: r,
		t: null,
		Ne: n.de
	};
	if (l !== null) l.G = t;
	else n.C = t;
	if (r !== null) r.t = t;
	else e.o = t;
	bumpNotifyEpoch();
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/async.js
function addPendingSource(e, n) {
	if (e.T?.se?.has(n)) return false;
	(ext(e).se ??= new NewSet()).add(n);
	return true;
}
function removePendingSource(e, n) {
	const t = e.T?.se;
	if (!t?.delete(n)) return false;
	if (!t.size) e.T.se = void 0;
	return true;
}
function clearInFlight(e) {
	if (e.T !== null) e.T.Ee = null;
}
function clearPendingSources(e) {
	if (e.T !== null) e.T.se = void 0;
}
function retryReaches(e, n) {
	for (let t = e.C; t; t = t.G) {
		const e = t.S;
		if (!(e.R & 64) && (e === n ? e.m & 1 : e.T?.se?.has(n))) return true;
	}
	return false;
}
/** Park a loading-window node on an unready source: registered for the
* source's settle, with no visible pending and no propagation. */ function parkLoadingWindow(e, n) {
	ext(e).fe = true;
	if (n.source) addPendingSource(e, n.source);
	if (!(e.m & 2)) setPendingError(e, n.source, n);
}
function setPendingError(e, n, t) {
	if (!n) {
		if (e.T !== null) e.T.U = null;
		return;
	}
	const r = t instanceof NotReadyError && t.source === n ? t : e.T?.U;
	ext(e).U = r instanceof NotReadyError && r.source === n ? r : new NotReadyError(n);
}
function forEachDependent(e, n) {
	for (let t = e.o; t !== null; t = t.t) n(t.u, t);
}
/** Depth first. `fn` sees every arrival (`seen` on a diamond's second);
* returning false leaves the node unmarked so a later branch may walk it. */ function walkDependents(e, n) {
	const t = new NewSet();
	const visit = (e) => {
		const r = t.has(e);
		if (n(e, r) !== false && !r) {
			t.add(e);
			forEachDependent(e, visit);
		}
	};
	forEachDependent(e, visit);
}
function releaseIfSettledUnobserved(e) {
	if (e.X && e.l & 32 && !e.o && !(e.R & 32) && !(e.m & 1)) e.R & 8 ? e.R |= REACTIVE_RELEASE_AFTER : unobserved(e);
}
function releaseSettledDependents(e) {
	let n;
	walkDependents(e, (e, t) => {
		if (!t && !e.o && e.l & 32) (n ??= []).push(e);
	});
	if (n) for (const e of n) releaseIfSettledUnobserved(e);
}
/** An error a held node's pass found is an answer of that frame, staged like
* a value and published at the commit (D-41). Not for a lane pass, nor a
* node born held. Returns whether it was staged. */ function stageError(e, n, t) {
	if (!(e.l & 256 || t && e.R & 16384 && globalQueue.Y && !e.rr) || passLane) return false;
	clearPendingSources(e);
	if (e.T) e.T.fe = false;
	if (!((e.m &= 6) & 2)) setPendingError(e);
	e.ue = n instanceof StatusError ? n : new StatusError(e, n);
	e.l |= 128 | CONFIG_STAGED_ERROR;
	settlePendingSource(e);
	schedule();
	return true;
}
function settleErroredDependents(e, n) {
	let t = false;
	walkDependents(e, (e, r) => {
		if (!r && e.T?.U === n) {
			enqueueSub(e);
			t = true;
		}
	});
	if (t) schedule();
}
function settlePendingSource(e, n = e) {
	removePendingSource(e, n);
	let t = false;
	let r;
	walkDependents(e, (o, s) => {
		if (s || n !== e && retryReaches(o, n) || !removePendingSource(o, n)) return false;
		o.ie = clock;
		const i = o.T?.se?.values().next().value;
		const u = o.m & 2;
		if (i) {
			if (!u) setPendingError(o, i);
		} else {
			o.m &= -2;
			if (!u) setPendingError(o);
			if (o.l & 256 && !(n.m & 1)) joinFuture(txOf(o));
			if (o.T?.fe) {
				enqueueSub(o);
				t = true;
			} else if (storeParkHook) o.rr?.st();
			if (o.T !== null) o.T.fe = false;
			if (!o.o && o.l & 32) (r ??= []).push(o);
			stageMarkHook?.(o, e);
		}
	});
	if (r) for (const e of r) releaseIfSettledUnobserved(e);
	if (t) schedule();
}
function isThenable(e) {
	return e != null && typeof e === "object" && typeof e.then === "function";
}
function releaseFlightTeardown(e) {
	const n = e.T?.Se;
	if (n != null) {
		e.T.Se = null;
		n();
	}
}
function handleAsync(e, n, t, r) {
	let o = false;
	let s = false;
	if (typeof n === "object" && n !== null) untrack(() => {
		o = n[Symbol.asyncIterator];
		s = !o && isThenable(n);
	});
	if (!s && !o) {
		if (e.T !== null) {
			e.T.Ee = null;
			if (holdWorkHook) e.l &= ~CONFIG_ASYNC;
		}
		e.Ie = false;
		return n;
	}
	ext(e).Ee = n;
	if (holdWorkHook) e.l |= CONFIG_ASYNC;
	e.T.ce = question || 0x7fffffff;
	e.T.se = void 0;
	let i;
	const handleError = (t) => {
		if (e.T?.Ee !== n) return;
		let o = t instanceof NotReadyError;
		if (o && e.Ie) {
			clearInFlight(e);
			parkLoadingWindow(e, t);
			e.ie = clock;
			return;
		}
		if (o || !stageError(e, t)) {
			notifyStatus(e, o ? 1 : 2, t);
			if (!o) disposeChildren(e, false, true);
		}
		if (o) settlePendingSource(e);
		e.ie = clock;
		if (!o) releaseSettledDependents(e);
		r?.(t, o);
	};
	const asyncWrite = (r, o) => {
		if (e.T?.Ee !== n) return;
		if (e.R & 2 && !(holdWorkHook && e.m & 4)) return;
		const s = holdWorkHook && pendingNodes.some((e) => e.ue !== NOT_PENDING);
		const i = e.m & 4;
		landStatus(e);
		if (t) {
			if (!t(r, i, handleError)) return;
		} else setSignal(e, () => r);
		if (e.ue === NOT_PENDING) {
			e.Ie = false;
			trimStaleDeps(e);
		}
		settlePendingSource(e);
		schedule();
		if (o || !s) flush();
		o?.();
	};
	const settleAutodispose = () => {
		if (e.l & 32 && !e.o && !(e.m & 1)) {
			unobserved(e);
			return true;
		}
		return false;
	};
	const consumeIterator = (t, r) => {
		const o = t[Symbol.asyncIterator]();
		let s = false;
		let u = false;
		let f = !r;
		const close = () => {
			if (u) return;
			u = true;
			try {
				const e = o.return?.();
				if (isThenable(e)) e.then(void 0, () => {});
			} catch {}
		};
		cleanup(close, r);
		ext(e).Se = close;
		const iterateOrRelease = () => {
			try {
				if (!settleAutodispose()) iterate();
			} catch (e) {
				handleError(e);
			}
		};
		const iterate = () => {
			let t, r, l = false, a = false, S = true;
			const E = o.next();
			(isThenable(E) ? E : { then: (e) => void e(E) }).then((r) => {
				if (S && f) {
					t = r;
					l = true;
					if (r.done) u = true;
				} else if (e.T?.Ee !== n) return;
				else if (!r.done) {
					s = true;
					asyncWrite(r.value, iterateOrRelease);
				} else {
					u = true;
					if (s) {
						schedule();
						flush();
					} else asyncWrite(void 0);
					settleAutodispose();
				}
			}, (t) => {
				if (S && f) {
					r = t;
					a = true;
				} else if (e.T?.Ee === n) {
					u = true;
					handleError(t);
					settleAutodispose();
				}
			});
			S = false;
			if (a) {
				u = true;
				handleError(r);
				if (f) throw r;
				return true;
			}
			if (l && !t.done) {
				i = t.value;
				s = true;
				return iterate();
			}
			return l && t.done;
		};
		const l = iterate();
		f = false;
		return s || l;
	};
	let u = null;
	const flattenIfIterable = (e, n) => {
		let t = false;
		if (typeof e === "object" && e !== null) untrack(() => {
			t = e[Symbol.asyncIterator];
		});
		if (!t) return false;
		i = void 0;
		const r = consumeIterator(e, n);
		if (!n) u = r;
		return true;
	};
	if (s) {
		let t = false, r = false, o, s = true;
		n.then((r) => {
			if (s) {
				i = r;
				t = true;
			} else {
				try {
					if (e.T?.Ee === n && !(e.R & 64) && flattenIfIterable(r, e)) return;
					asyncWrite(r);
				} catch (e) {
					handleError(e);
				}
				settleAutodispose();
			}
		}, (e) => {
			if (s) {
				o = e;
				r = true;
			} else {
				handleError(e);
				settleAutodispose();
			}
		});
		s = false;
		if (r) {
			handleError(o);
			throw o;
		} else if (!t) u = false;
		else if (!flattenIfIterable(i)) e.Ie = false;
	}
	if (o) flattenIfIterable(n);
	if (u !== null) {
		if (!u) {
			if (e.Ie) return e.le;
			throw new NotReadyError(context);
		}
		e.Ie = false;
	}
	return i;
}
function clearStatus(e, n = false) {
	if (e.T?.se) clearPendingSources(e);
	if (e.T?.fe) e.T.fe = false;
	e.m = n ? 0 : e.m & 4;
	if (e.T?.U) setPendingError(e);
	const t = statusNotifierOf(e);
	if (t) t.call(e);
}
/** A landing answers the node's own question: it retires the self entry, not
* pending its sources propagated. With another source still pending the
* node stays pending on it (#3373, #3376). `_blocked` clears, so an input
* settling unchanged does not ask again; `_error` moves off self. */ function landStatus(e, n = false) {
	const t = e.T?.se;
	if (t && (t.delete(e), t.size)) {
		e.T.fe = false;
		if (n) e.m = 1;
		setPendingError(e, t.values().next().value);
	} else clearStatus(e, n);
}
function notifyStatus(e, n, t) {
	if (n === 2 && !(t instanceof StatusError) && !(t instanceof NotReadyError)) t = new StatusError(e, t);
	const r = n === 1 && t instanceof NotReadyError && t.source;
	if (r) {
		if (e.m & 2) e.T.Te = e.T.U;
		addPendingSource(e, r);
	} else clearPendingSources(e);
	e.m = n | (n === 2 ? e.m & 12 ? 8 : 0 : n === 1 && e.m & 8 ? 4 : e.m & 4);
	if (r) setPendingError(e, r, t);
	else ext(e).U = t;
	if (guessing && n === 1 && e.l & 8192) {
		if (passLane === null && !(e.R & 8192)) {
			joinFuture(txOf(e)._parent);
			forEachDependent(e, (e, n) => {
				if (n.Ce === e.de) enqueueSub(e), schedule();
			});
		}
		return;
	}
	const o = statusNotifierOf(e);
	if (o) {
		o.call(e);
		return;
	}
	propagateStatus(e, n, t);
}
/** The dependents' half of `notifyStatus`. Also used alone for a store
* family's leaves, which are not the derive's dependents. */ function propagateStatus(e, n, t) {
	const r = n === 1 && t instanceof NotReadyError && t.source;
	forEachDependent(e, (o, s) => {
		o.ie = clock;
		if (o.l & 16384 || holdWorkHook && (o.l & 32768 || r && o.l & 2097152) && !(r && holdWorkHook(o, e)) || n === 1 && s.Ne !== o.de) {
			if (n !== 1 && removePendingSource(o, e)) settlePendingSource(o, e);
			enqueueSub(o);
			schedule();
			return;
		}
		if (r && o.T?.se?.has(r)) {
			if (passLane === null && (o.l & 2304) === 256 && globalQueue.Y && !freshHook?.(o, r.ie === clock)) joinFuture(txOf(o));
			return;
		}
		if (r || n !== 1 && (o.T?.U !== t || o.T?.se)) {
			if (laneStageHook && passLane !== null) laneStageHook(o, passLane, true, e);
			else {
				queuePendingNode(o);
				if (n === 1 && (o.l & 2304) === 256 && !o.i) if (guessing && o.m & 1 && reasks(o)) unhold(o);
				else joinFuture(txOf(o));
			}
			notifyStatus(o, n, t);
			o.rr?.st(n, t);
		}
	});
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/core.js
GlobalQueue._e = (e) => {
	let t;
	if (e.i === 3) {
		deleteFromHeap(e, dirtyQueue);
		e.Ae = true;
		globalQueue.enqueue(2, e.Z);
	} else if (e.R & 32 && !(e.R & 65536)) deferZombie(e);
	else if (laneStageHook && e.R & 32 && (t = zombieState(e))) {
		if (t > 1) deferZombie(e);
		else {
			deleteFromHeap(e, dirtyQueue);
			e.R &= -65540;
		}
	} else if (!(laneAdoptHook && e.T?.He && laneAdoptHook(e, 1))) recompute(e);
};
var tracking = false;
var context = null;
var snapshotCaptureActive = false;
/** The lane at the root of the running chain of first passes, inherited by
* every first pass under it (#4166). */ var laneRoot;
var snapshotSources = null;
function ownerInSnapshotScope(e) {
	while (e) {
		if (e.Oe) return true;
		e = e._parent;
	}
	return false;
}
function recompute(e, t = false) {
	bumpNotifyEpoch();
	const n = e.i;
	let o;
	let E = NOT_PENDING;
	const s = passLane;
	const r = laneRoot;
	const l = laneStageHook && (laneRoot = t && (s || r));
	if (laneAdoptHook && !t && e.T) {
		const t = e.T.He;
		if (t ? t !== e.T.Ee && (e.T.He = void 0, 1) : e.l & 2048 && !(e.R & 65536)) laneAdoptHook(e, 2);
	}
	if (laneStageHook) {
		const n = t ? creatorPass(context) : null;
		const o = n?.R | 0;
		if (o & 32768 || n && (n.l & 16777216 && n.m & 4 || n.i === 1 && n._ && hasDep(n, (e) => e.l & 32768, n._))) e.l |= CONFIG_MOUNT_AHEAD;
		setPassLane((e.R & 65536 || (e.l & 10240) === 2048) && e.T?.Re?.P ? e.T.Re : s?._parent.Pe != s && o & 4 ? s : null);
	}
	const i = e.l & CONFIG_STAGED_ERROR;
	let a;
	if (!t) {
		deleteFromHeap(e, dirtyQueue);
		if (laneStageHook && !n && (e.m & 1 || (e.l & 0x60000100) === 536871168)) e.l &= ~CONFIG_VERDICT;
		if (e.T !== null) {
			e.T.Ee = null;
			releaseFlightTeardown(e);
		}
		if (e.l & 256) {
			const t = txOf(e);
			if (t.P || e.l & 524288);
			else if (!(e.l & 8421376) || observeFlightHook && !(e.l & 1 << 23) && bornInto(e, t)) joinPassTx(t, freshHook?.(e, e.m & 4));
			else if (t !== flushTransaction && !(e.m & 4 || e.l & 1048576)) {
				if ((E = e.ue) !== NOT_PENDING) insertSubs(e);
				e.ue = NOT_PENDING;
				e.l &= -257;
			}
		}
		if (n === 3 || e.l & 128) {
			const t = deferredReleases;
			deferReleases(o = []);
			disposeChildren(e);
			deferReleases(t);
		} else if (e.pe !== null || e.ke !== null) parkChildren(e);
		if (passHook) {
			a = e.C !== null;
			if (e.T !== null && (e.l & 2097152 || e.T.Ft !== void 0)) passHook(e);
		}
		if (e.l & 2097152) {
			e.ue = NOT_PENDING;
			e.l ^= CONFIG_STAGED_ERROR;
		}
	}
	const _ = e.m & 12;
	const I = e.m & 2 && e.T?.U;
	const u = (e.m & 1) !== 0 && e.T?.se;
	const f = e.T?.se?.has(e);
	let T = false;
	let S = (e.R & 8192) !== 0 && !(e.T !== null && !e.T.Ve && (e.m & 1 || e.ue !== NOT_PENDING && !e.T.Ht && !(e.R & 1024)));
	const A = context;
	context = e;
	e._ = null;
	e.de++;
	const c = e.R & REACTIVE_RELEASE_AFTER;
	const R = e.R & REACTIVE_REASK;
	e.R = 4 | e.R & (32 | REACTIVE_REASK);
	e.ie = clock;
	let C = e.ue !== NOT_PENDING ? e.ue : e.le;
	let O = e.he;
	let d = false;
	let D = false;
	let p = tracking;
	tracking = true;
	try {
		if (e.l & 64) {
			C = e.X(C);
			if (e.T !== null) e.T.Ee = null;
			e.Ie = false;
		} else {
			const t = e.T?.Ee;
			const n = e.X(C);
			const o = typeof n === "object" && n !== null;
			const E = e.T?.Ee !== t;
			C = E || !o ? n : handleAsync(e, n);
			if (!E && !o) {
				if (e.T !== null) {
					e.T.Ee = null;
					if (holdWorkHook) e.l &= ~CONFIG_ASYNC;
				}
				e.Ie = false;
			}
		}
		if ((e.m !== 0 || e.T !== null) && !(laneServedHook && e.m & 1 && laneServedHook(e, null, true))) clearStatus(e, t);
	} catch (t) {
		const n = t instanceof NotReadyError;
		if (holdWorkHook && (!n || e.Ie)) e.l &= ~CONFIG_ASYNC;
		if (n && e.Ie) parkLoadingWindow(e, t);
		else {
			if (n || !(T = stageError(e, t, true))) {
				if (n) ext(e).fe = true;
				notifyStatus(e, n ? 1 : 2, t);
				if (n && f && !e.T?.Ee) settlePendingSource(e);
			}
			if ((n || T) && u) {
				for (const t of u) if (t !== e && (t.R & 64 || !(e.T?.se?.has(t) && (t.m & 1 || retryReaches(e, t))))) settlePendingSource(e, t);
			}
		}
	} finally {
		tracking = p;
		if (laneStageHook) laneRoot = r;
		d = (e.R & REACTIVE_MISSED_WAKE) !== 0;
		D = !!(e.R & (l ? s || n || !(e.m & 1) ? 128 | REACTIVE_STAGED_READ : 0 : 128));
		if (observeFlightHook) e.l = e.l & 0x3fff7fff | e.R & REACTIVE_PROBED | (e.R & REACTIVE_WINDOW) << 9 | (e.R & REACTIVE_AHEAD) << 11;
		e.R = e.R & (96 | REACTIVE_FRAME_READ | REACTIVE_STAGED_READ | REACTIVE_LANE_READ | REACTIVE_SCREEN_READ | REACTIVE_PROBE_UNANSWERED) | (t ? e.R & 256 : 0);
		context = A;
		if (o) for (const e of o) releaseIfSettledUnobserved(e);
		if (a && !S && e.m & 1) S = !!passHook(e, 1);
		if (e.T !== null) e.T.Ve = S && ((e.m & 1) !== 0 || e.ue !== NOT_PENDING);
	}
	if (e.R & 64) {
		clearDeps(e);
		clearInFlight(e);
		if (laneStageHook) setPassLane(s);
		return;
	}
	let G = !laneStageHook ? null : passLane;
	const F = !!e.T?.U || T;
	if (laneStageHook && G !== null) {
		if (laneStageHook(e, G, t, F)) setPassLane(G);
		else G = null;
	}
	if (!F) {
		const o = e.ue === NOT_PENDING;
		const E = !o ? e.ue : e.le;
		const s = flushTransaction ?? passTx;
		const r = o && _ && !n || !!e.T?.Te || !!(I && s) || !!i || G !== null && e._parent?.l & 256 || !isSame(e, E, C);
		if (n && r && !(e.R & 262144 && !e.Ae && Object.is(e.ge, C)) && o) {
			e.Ae = !e.T?.U;
			if (!t) globalQueue.enqueue(n, e, G);
		}
		if (laneOutcomeHook && !t && G === null && e.l & 8192 && laneOutcomeHook(e, C, F, R));
		else if (F);
		else if (r) {
			if (G !== null) {
				if (n && e.ue === NOT_PENDING) e.le = C;
				else e.ue = C;
				if (t && !n) e.m |= 4;
			} else if (t ? !(s !== null && (D || creatorPass(A)?.R & 128)) : n && e.ue === NOT_PENDING) e.le = C;
			else {
				e.ue = C;
				if (S) ext(e).Ve = true;
				if (I) e.T.Te = I;
				if (t) {
					holdNode(e, s);
					e.m |= 4;
					freshHook?.(e, !l && flushTransaction);
				}
			}
			if (e.o !== null) G !== null ? laneDirty(e, G) : insertSubs(e);
		} else if (e.he != O) for (let t = e.o; t !== null; t = t.t) insertIntoHeapHeight(t.u, dirtyQueue);
		if (!r && !e.T?.U) {
			if (I) settleErroredDependents(e, I);
			if (u) {
				for (const t of u) if (t !== e) settlePendingSource(e, t);
			}
		}
		if (f && !(e.m & 5)) settlePendingSource(e);
	}
	if (t && G === null && D && e.m & 1) {
		const t = flushTransaction ?? passTx;
		t && !t.P && (n && freshHook?.(e) === 2 || holdNode(e, t));
	}
	if (!e.T?.U && (G !== null || e.ue === NOT_PENDING) && !(n && e.Ae)) {
		if (t || n === 3) trimStaleDeps(e);
		else heldTrim(e);
	}
	if (e.ue !== NOT_PENDING || e.T !== null && (e.T.me !== null || e.T.Le !== null) || (e.m & 5) !== 0 && (!t || (e.m & 1) !== 0)) {
		e.l |= 128;
		if (G === null) queuePendingNode(e);
	}
	if (laneStageHook) setPassLane(s);
	if (d) {
		enqueueSub(e);
		schedule();
	}
	if (keepReadersHook && E !== NOT_PENDING && Object.is(C, E)) keepReadersHook(e);
	if (c) releaseIfSettledUnobserved(e);
}
function updateIfNecessary(e) {
	if (e.R & 68) return;
	if (e.R & 1) for (let t = e.C; t; t = t.G) {
		const n = t.S;
		if (n.X) updateIfNecessary(n);
		if (e.R & 2) break;
	}
	if (e.R & 2 || e.m & 1 && e.T?.U && !(guessing && e.l & 8192) && e.ie < clock && !e.T?.Ee) recompute(e);
	e.R = e.R & (376 | REACTIVE_MANUAL_WRITE | REACTIVE_FRAME_READ | REACTIVE_STAGED_READ | REACTIVE_LANE_READ | REACTIVE_SCREEN_READ | REACTIVE_PROBE_UNANSWERED);
}
function computed(e, t) {
	const n = t?.transparent ?? false;
	const o = t !== null && typeof t === "object" && "loadingValue" in t;
	const E = {
		id: inheritId(t, n, context),
		l: (n ? 4 : 0) | (t?.ownedWrite ? 1 : 0) | (!context || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.ae ? 2 : 0) | (t?.xe ?? 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		ye: t?.equals ?? isEqual,
		ke: null,
		A: context?.A ?? defaultContext,
		be: 0,
		X: e,
		le: o ? t.loadingValue : void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: context,
		Ge: null,
		Me: null,
		pe: null,
		R: t?.lazy ? 512 : 0,
		m: o ? 0 : 4,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		Ie: o,
		T: null
	};
	if (t?.unobserved) ext(E).Ye = t.unobserved;
	setupComputedNode(E, t);
	return E;
}
/** Lazily allocate the cold extension. Hot paths read `el._x?._field` behind
* `_config` bits; never call `ext()` just to store a default. */ function ext(e) {
	return e.T ??= {
		Ee: null,
		Se: null,
		U: void 0,
		fe: void 0,
		se: void 0,
		Ye: void 0,
		De: void 0,
		me: null,
		Le: null,
		Re: null,
		Ve: false,
		je: NOT_PENDING,
		Be: -1,
		ce: 0,
		Ue: false,
		I: 0,
		Te: null
	};
}
/** A tracked read of a held node joins the flush to its hold (D-1), unless the
* reader is a render effect: the frame reads the committed value outside its
* hold's flush (D-25, `frameRead`). A node born held has no committed value,
* so every reader joins. Under a boundary that has not shown content, a first
* pass is the boundary's (F-4, #3540). */
/** The pass whose plain read made this flush adopt a hold: a window it then
* opens can give the hold back (#4777). */ var adopter = null;
function joinPass(e, t) {
	if (observeFlightHook && !flushTransaction) adopter = e, adopted.length = 0;
	e.R |= 128;
	if (t.m & 4 || e.i !== 1) joinPassTx(txOf(t), !e.i && e.m & 4 || freshHook?.(e));
}
/** A frame reader of a node another hold holds is served the committed value,
* publishes mainline and re-derives at that landing (D-25). Not one born
* into that hold (#4010), nor a flight whose inputs already show: that would
* tear (F-1, #3305). Lane work is a frame reader too: a lane sees the screen
* plus its own guesses (F-6). */ function frameRead(e, t) {
	const n = observeFlightHook && e.l & 32768;
	const o = laneStageHook && passLane !== null;
	if (laneStageHook && e.l & 16777216 && e.m & 4 && (!o || t.m & 1)) {
		joinPass(e, t);
		return false;
	}
	if (!(n && holdStagingHook(e, t)) && !((!o || e.m & 4 && t.m & 1) && !n && (!(e.l & 1 << 23) || t.l & 1024))) {
		const E = txOf(t);
		if (o && passLane.over && resolveTx(passLane.over) === E && !n) return false;
		if (!(!o && E === flushTransaction && !n || bornInto(e, E))) {
			staleReader(e, E);
			if (o || n) laneServedHook(e, t);
			return true;
		}
	}
	joinPass(e, t);
	return false;
}
/** Born into `t`: held and never committed, or a member of a frame its held
* pass built. It reads `t`'s values in any flush and keeps staging (#4010). */ function bornInto(e, t) {
	return (e.m & 4 || e.l & 1048576) && e.l & 256 && txOf(e) === t;
}
/** With `tail`, this pass's reads only. */ function hasDep(e, t, n) {
	for (let o = e.C; o !== null; o = o === n ? null : o.G) if (t(o.S)) return 1;
}
/** A staging a verdict pass reads for the first time is content it opens,
* not a value it keeps (D-25, S-46, #4806). */ var fresh;
function readsFresh(e, t) {
	return t.ue !== NOT_PENDING && e.l & 32768 && !hasDep(e, (e) => e === t);
}
/** The computed a creation under `owner` belongs to, or null. */ function creatorPass(e) {
	return e !== null && e.Qe ? e.Ke : e;
}
/** Park the previous pass's children and disposal list until this node's
* commit replaces them. */ function parkChildren(e) {
	markDisposal(e);
	const t = ext(e);
	t.Le = e.ke;
	t.me = e.pe;
	e.ke = null;
	e.pe = null;
	e.be = 0;
}
/** One literal with every effect field, so V8 sees the full shape at construction. */ function createEffectNode(e, t, n, o, E) {
	const s = E?.transparent ?? false;
	const r = {
		id: inheritId(E, s, context),
		l: o << 23 | (s ? 4 : 0) | (E?.ownedWrite ? 1 : 0) | (E?.sync ? 64 : 0) | (E?.xe ?? 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		ye: false,
		ke: null,
		A: context?.A ?? defaultContext,
		be: 0,
		X: e,
		le: void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: context,
		Ge: null,
		Me: null,
		pe: null,
		R: 512,
		m: 4,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		Ie: false,
		Ae: false,
		ge: void 0,
		qe: t,
		Je: n,
		ze: void 0,
		i: o,
		T: null
	};
	if (E?.unobserved) ext(r).Ye = E.unobserved;
	setupComputedNode(r, lazyOptions);
	return r;
}
/** The shared effect status notifier, installed by effect.ts. */ var effectStatusNotify = null;
function setEffectStatusNotify(e) {
	effectStatusNotify = e;
}
/** Effect nodes get the shared notifier; presence also marks a display consumer. */ function statusNotifierOf(e) {
	return e.i ? effectStatusNotify : null;
}
var lazyOptions = { lazy: true };
function setupComputedNode(e, t) {
	e.We = e;
	const n = creatorPass(context);
	if (context) linkChild(context, e);
	if (n) e.he = n.he + 1;
	wireExternalSourceHook?.(e);
	!t?.lazy && recompute(e, true);
	if (snapshotCaptureActive && !t?.lazy) {
		if (!(e.m & 1) && !(e.l & 2)) takeSnapshot(e, e.le);
	}
}
function signal(e, t) {
	const n = {
		ye: t?.equals ?? isEqual,
		l: (t?.ownedWrite ? 1 : 0) | (t?.ae ? 2 : 0),
		le: e,
		o: null,
		Ze: null,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		T: null
	};
	if (t?.unobserved) ext(n).Ye = t.unobserved;
	if (snapshotCaptureActive && !(n.l & 2)) takeSnapshot(n, e);
	return n;
}
function isEqual(e, t) {
	return e === t;
}
/** Dev: when set to a component name, a reactive read outside a nested
* tracking scope warns. Managed by `untrack(fn, strictReadLabel)`. */
/** The verdict windows' read, set while a window is open. */ var verdict = null;
/**
* Runs `fn` outside of any reactive tracking — reads inside `fn` will not
* subscribe the current scope. Returns whatever `fn` returns.
*
* Use `untrack` inside a memo or effect when you need to read a signal once
* without making the surrounding computation depend on its future changes.
*
* In a component body, `untrack` marks a read as a deliberate one-time
* snapshot and silences `STRICT_READ_UNTRACKED`. Use it only when the value
* must never update and is never downstream of async: an async-derived value
* can still be pending (the read throws) or mid-transition (the snapshot is
* the old committed value). When it should follow its source, move the read
* to where the value is used (JSX, a memo, an effect's compute, the event
* handler, or an accessor passed to the hook that needs it) instead.
*
* `untrack` stops dependency tracking, not async settlement. Reading an
* uninitialized async source still suspends the owning computation; it runs
* again when that source first resolves. Afterward, the untracked read is a
* snapshot and does not subscribe the computation to later changes.
*
* If the first read must return immediately, give the async source a
* `loadingValue` before reading it with `untrack`. `isPending` and `latest`
* inspect updates to an existing value; neither supplies a missing initial
* value.
*
* Pass a `strictReadLabel` string to enable a dev-mode warning: any reactive
* read inside `fn` that isn't inside a nested tracking scope will log a
* warning naming the label.
*
* @example
* ```ts
* createEffect(
*   () => trigger(),                 // tracks `trigger` only
*   () => {
*     const snapshot = untrack(() => state); // read once, untracked
*     log(snapshot);
*   }
* );
*
* const color = createMemo<string>(() => fetchColor(), { loadingValue: "gray" });
* const initialColor = untrack(color); // "gray" while the fetch is unresolved
* ```
*/ function untrack(e, t) {
	const n = tracking;
	tracking = false;
	try {
		if (externalUntrackHook) return externalUntrackHook(e);
		return e();
	} finally {
		tracking = n;
	}
}
/** The innermost running ref's owner, `0` outside `runRefCallback` (a
* shorter compare than `undefined`: bundle size). A ref born into a held
* node's hold may read its staging (#4767, F-7). */ var refOwner = 0;
/** Runs a compiled `ref()` callback untracked in the creating pass's context
* (#4761); in dev, creating a primitive there is PRIMITIVE_IN_EFFECT_CALLBACK.
*
* @internal */ function runRefCallback(e) {
	const t = refOwner;
	refOwner = context;
	try {
		untrack(e);
	} finally {
		refOwner = t;
	}
}
function prepareComputed(e, t) {
	if (e.R & 512) {
		e.R &= -513;
		recompute(e, true);
	} else if (e.R & 64) {
		if (e.l & 32) {
			const t = e._parent;
			if (t !== null) {
				if (t.R & 64) {
					e.l &= -33;
					return;
				}
				if (!(e.R & 32)) linkChild(t, e);
			}
			recompute(e, true);
		}
	}
}
/** Does reader `c` see a staged node's committed value? Read's fast block
* carries the same test inline. An untracked read and a frame-only reader
* (createTrackedEffect / onSettled, D-29) see the committed frame. */ function readerSeesCommitted(e, t) {
	return !t || e.ue === NOT_PENDING || t.l & 16;
}
/** Set when a node is staged outside a flush, cleared when a flush begins:
* one module boolean keeps the F-10 arm free inside a flush. */ var unflushedStaged = false;
function markUnflushedStaged() {
	unflushedStaged = true;
}
/** A write is visible from the flush that carries it (F-10): outside a flush
* a staged node serves its committed value. Promoted writes are exempt. */ function unflushedValue(e) {
	if (globalQueue.Y || e.ue === NOT_PENDING || e.l & 4194304) return NOT_PENDING;
	if (e.l & 256) return e.T.Be === clock ? e.T.je : NOT_PENDING;
	return e.le;
}
/** A held node rewritten outside a flush keeps the last flushed staging until
* the flush that carries the rewrite (F-10); the clock stamps the stash. */ function stashFlushed(e) {
	const t = e.T;
	if (t.Be !== clock) {
		if (revertHook) heldRewrites.push(e);
		t.je = e.ue;
		t.Be = clock;
		unflushedStaged = true;
	}
}
var promotedWrites = [];
/** A derivation served the committed value because of an unflushed write runs
* again in the flush that carries it: it linked after the write walked (F-10, #3337). */ function markLateLinker(e) {
	e.R |= REACTIVE_MISSED_WAKE;
	return true;
}
function resyncUnflushedCompanions() {
	unflushedStaged = false;
	if (promotedWrites.length !== 0) {
		for (const e of promotedWrites) e.l &= ~CONFIG_PROMOTED;
		promotedWrites.length = 0;
	}
}
function pullComputed(e, t) {
	if (e.he >= dirtyQueue.Fe || e.R & 1) {
		markNode(t);
		markHeap(dirtyQueue);
		updateIfNecessary(e);
	} else if (t.l & 65536) updateIfNecessary(e);
	const n = e.he;
	if (e._parent === t) e.R |= REACTIVE_OWNER_READS;
	else if (n >= t.he) liftOwned(t, t.he = n + 1);
}
/** A first answer staged this flush and re-asked in it (D-22, F-9): a memo
* with no value derives from that answer once, as a flush of the answer
* alone would have let it, then waits on the re-ask. One served pass a
* flush (`_served`), or a pass that throws anyway re-runs without end. Not a
* render effect, lane work, a verdict lane's pass (D-25) or a held node. */ function servesStaged(e, t, n) {
	return passLane === null && e.m & n.m & 4 && t.ue !== NOT_PENDING && !(t.l & 2097408) && !e.i && (e.R & 4096 || e.ue === NOT_PENDING && e.T?.$e !== clock && (!(e.m & 1) || e.T?.se?.delete(n.T.U.source)) && (ext(e).$e = clock, e.R |= 4096));
}
/** @internal Compiler output (`@solidjs/web`): truthy while the running pass is
* a stale reader of an open hold (D-9). A grouped stateful prop binding then
* skips an unchanged write, so a sibling's re-run does not put the committed
* value back over the field (#4872). */ function heldRead$1() {
	return context.R & REACTIVE_FRAME_READ;
}
function read(e) {
	let t = creatorPass(context);
	if (verdict !== null) return verdict(e, t);
	if (typeof e.X === "function") prepareComputed(e);
	if (!e.X && e.T?.De === void 0 && !snapshotCaptureActive && (!unflushedStaged || e.ue === NOT_PENDING) && !(e.l & 2048)) {
		if (t) {
			if (laneStageHook) fresh = tracking && readsFresh(t, e);
			if (tracking) link(e, t);
			if (e.l & 256 && !(t.l & 16)) {
				if (frameRead(t, e)) return e.le;
			}
		}
		if (!t || e.ue === NOT_PENDING || t.l & 16) return e.le;
		if (e.ue === e.le && Object.is(e.ue, e.le) || (observeFlightHook && t.l & 32768 || laneStageHook && passLane?.folded) && stagedScreen(t, e)) return e.le;
		stagedRead(t);
		return e.ue;
	}
	let n = false;
	let o;
	if (t) {
		if (laneStageHook) fresh = tracking && readsFresh(t, e);
		if (tracking) {
			o = link(e, t);
			if (e.X) {
				pullComputed(e, t);
				if (observeFlightHook && (t.m & 4 ? t.l & 256 || flushTransaction : t.l & 1048576)) {
					if (t.i === 1 && e.l & 32768 && !(e.m & 5)) t.R |= REACTIVE_AHEAD;
					if ((e.l & 0x60808000) === 32768 && !(t.l & 536870912)) {
						const n = resolveTx(t.l & 256 ? txOf(t) : flushTransaction), o = ext(e);
						if (o.Dt !== n) {
							o.Dt = n;
							recompute(e);
						}
					}
				}
				if (observeFlightHook && !t.i) t.R |= e.l & CONFIG_VERDICT & (e.m & 1 && (t.l & 128 || t.m & 4) ? t.l : -1);
			}
		}
		if (e.l & 256 && !(e.l & 2048) && !(t.l & 16)) {
			if (e.m & 4) joinPass(t, e);
			else n = frameRead(t, e);
		}
	}
	if (laneReadHook && e.l & 2048) {
		const n = laneReadHook(t, e);
		if (n !== NOT_PENDING) return n;
	}
	if (snapshotCaptureActive && t && t.l & 8) {
		const n = e.T?.De;
		if (n !== void 0 && !(e.m & 2)) {
			const o = n === NO_SNAPSHOT ? void 0 : n;
			if ((e.ue !== NOT_PENDING ? e.ue : e.le) !== o && (context !== refOwner || tracking)) t.R |= 256;
			return o;
		}
	}
	if (laneStageHook && e.m & 1 && !n && !(e.l & 2048) && !(e.m & 4)) {
		if (t !== null && t.l & 32768 && !(t.l & 16777216 && t.m & 4)) n = observeFlightHook(t, e);
		else if (passLane !== null && (!(t?.m & 4) || bornOfLaneRerun(t))) n = laneServedHook(t, e, true);
	}
	if (e.m & 1 && !n) {
		if (t) {
			if (!(t.l & 16 || refOwner !== 0 && !tracking) || e.m & 4) {
				if (observeFlightHook && servesStaged(t, e, e)) return e.ue;
				if (!tracking && e !== t) link(e, t);
				throw e.T?.U;
			}
		} else if (e.m & 4) throw e.T?.U;
	}
	if (e.X && e.m & 2) {
		if (o && e.ie < clock && !(e.R & 32)) {
			recompute(e);
			return read(e);
		}
		if (!n && e.l & 2097152) serve(e, t);
		throw e.T?.U;
	}
	if (n || !t) throwShown(e);
	const E = serve(e, n ? null : t);
	if (!t && typeof e.X === "function" && e.l & 32 && !(e.m & 1) && !e.o) {
		dormantNodes.add(e);
		schedule();
	}
	return E;
}
/** A first pass a guess lane's re-run creates stands where the memo it
* replaces stood, so lane work's read of a parent's flight is the screen's
* for it too (#4824). A boundary's structure (F-7, #3835) and a mount a
* display-ahead read opens (S-58, D-25) still see the flight. */ function bornOfLaneRerun(e) {
	const t = e._parent;
	return passLane._parent?.Pe !== passLane && t?.X && !(t.m & 4 | t.l & 8388608);
}
/** A reader served the screen reads a shown error until its replacement
* commits (D-41). */ function throwShown(e) {
	if (e.T?.Te) throw e.T.Te;
}
/** The value reader `c` (null: untracked) is served from `el`; read's fast
* block keeps its trivial ternary for speed. */ function serve(e, t) {
	if (e.ue !== NOT_PENDING && e.m & 4 && (!t || t.l & 16)) {
		if (refOwner !== 0) {
			const t = creatorPass(context);
			if (t && e.l & 256 && bornInto(t, txOf(e))) return e.ue;
		}
		throw new NotReadyError(null);
	}
	const n = t && unflushedStaged ? unflushedValue(e) : NOT_PENDING;
	if (n !== NOT_PENDING) {
		markLateLinker(t);
		return n;
	}
	if (readerSeesCommitted(e, t) || observeFlightHook && t.l & 32768 && !(e.m & 4) && stagedScreen(t, e) && !throwShown(e)) return e.le;
	stagedRead(t, e);
	if (e.l & 2097152) throw e.ue;
	return e.ue;
}
/** A pass read a staging of this flush: the seam decides (D-25). Lane work
* too: if the flush parks, the pass re-derives on the committed world and
* its lane waits that round, so the held write never shows through it. A
* folded lane only before the frame has a transaction (D-34). Not a node
* born staged: a re-run would read the same staging every round (#3969). */ function stagedRead(e, t) {
	if (!(t?.m & 4)) {
		if (laneServedHook && passLane !== null) laneServedHook(e, null);
		e.R |= REACTIVE_STAGED_READ;
		if (laneSeamsHook && (passLane !== null || e.i && e.l & 32768)) stagedReaders.push(e);
	}
}
/** A verdict reader's plain read of a staged node sees the screen once the
* frame has a transaction, and re-derives at its landing (D-25, #3322).
* Before that the seam answers. A node born into the future (F-7), a reader
* born into the transaction (#4010) or into the hold (D-25) has no screen. */ function stagedScreen(e, t) {
	if (flushTransaction === null || bornInto(e, flushTransaction) || (t?.l & 2304) === 256 || observeFlightHook && holdStagingHook(e, t)) return false;
	if (laneStageHook && t && fresh && passLane && e.R >> 24 != 1) passLane.Gt = 1;
	staleReader(e, flushTransaction);
	return true;
}
/** A write inside a recompute outside a flush is promoted at that pass's end. */ function notePromotedWrite(e) {
	if (globalQueue.Y || e.l & 4194304) return;
	e.l |= CONFIG_PROMOTED;
	promotedWrites.push(e);
}
/** The first write during snapshot capture to a plain user signal records the
* pre-write value. Async landings reveal, and projection leaves are their
* compute's, so neither qualifies. */ function captureWriteSnapshot(e, t) {
	if (e.l & 2 || e.X !== void 0 || e.T?.De !== void 0) return;
	takeSnapshot(e, t);
}
function takeSnapshot(e, t) {
	ext(e).De = t === void 0 ? NO_SNAPSHOT : t;
	e.l |= 512;
	snapshotSources.add(e);
}
/** Called before every signal or store write while set. The server-components
* client mounts still-deferred slots before a write applies, then clears it. */ var writeHook = null;
/** The one guarded comparator call. A comparator that read unresolved async
* reports a change (#4111); any other throw is `el`'s error, routed to its
* boundary and answered "same" (D-38, #2837).
* @internal */ function isSame(e, t, n) {
	if (e.ye === isEqual) return t === n;
	try {
		return e.ye && e.ye(t, n);
	} catch (t) {
		if (!(t instanceof NotReadyError)) return notifyStatus(e, 2, t), true;
	}
}
function setSignal(e, t) {
	if (writeHook !== null) writeHook(e);
	const n = e.ue === NOT_PENDING ? e.le : e.ue;
	if (typeof t === "function") t = t(n);
	if (laneWriteHook && e.l & 2048) return laneWriteHook(e, t);
	if (e.l & 256) joinFuture(txOf(e));
	const o = observeFlightHook ? e.ye !== isEqual : null;
	if (!(!!(e.m & 4) || !!e.T?.Te || (o === false ? n !== t : !isSame(e, n, t)))) return t;
	if (snapshotCaptureActive) captureWriteSnapshot(e, n);
	const s = e.ue !== NOT_PENDING;
	if (!s) queuePendingNode(e);
	else if (e.l & 256 && !globalQueue.Y) stashFlushed(e);
	e.ue = o && s && !(e.m & 4 || e.T?.Te) && isSame(e, e.le, t) ? e.le : t;
	if (context !== null) notePromotedWrite(e);
	if (e.X !== void 0) e.ie = clock;
	if (s && e.we === notifyEpoch) return t;
	insertSubs(e);
	schedule();
	return t;
}
/** User-facing setter for the memo form of `createSignal(fn)`. The write
* stages like any other, and a later source change re-derives with it as
* `prev` (D-8, CS-R31). REACTIVE_MANUAL_WRITE marks it a user proposal until
* a pass re-derives it or the commit lands it. */ function setMemo(e, t) {
	const n = e.l & 256 && !(e.R & 1024) && txOf(e) !== flushTransaction;
	if (n && typeof t === "function") {
		const n = t(e.le);
		t = () => n;
	}
	if (e.m & 2) {
		e.T.Te = e.T.U;
		notifyStatus(e, 0);
	}
	t = setSignal(e, t);
	e.l &= ~CONFIG_STAGED_ERROR;
	if (n) {
		e.R = e.R & -2 | 2;
		insertIntoHeap(e, dirtyQueue);
		schedule();
	} else if (e.ue !== NOT_PENDING) e.R |= REACTIVE_MANUAL_WRITE;
	return t;
}
function runWithOwner(e, t, n) {
	const o = context;
	const E = tracking;
	context = e;
	tracking = false;
	try {
		return n === void 0 ? t() : t(n);
	} finally {
		context = o;
		tracking = E;
	}
}
function staleValues(e, t = true) {
	return e();
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/context.js
/**
* Low-level owner-targeted context read. The user-facing read API is
* `useContext` (in `solid-js`), which wraps this primitive. Exposed here for
* cross-package wiring (e.g. hydration-aware context plumbing).
*
* @throws `NoOwnerError` in dev if there's no owner at the time of call; production
*   reads the default instead (see below).
* @throws `ContextNotFoundError` if a context value has not been set yet.
*
* @internal
*/ function getContext(e, t = getOwner()) {
	let r;
	if (t) r = t.A[e.id];
	if (r === void 0) r = e.defaultValue;
	if (r === void 0) throw new ContextNotFoundError();
	return r;
}
/**
* Low-level owner-targeted context write. The user-facing API is
* `createContext` (in `solid-js`); its provider component wraps this
* primitive. Exposed here for cross-package wiring.
*
* @throws `NoOwnerError` if there's no owner at the time of call.
*
* @internal
*/ function setContext(e, t, r = getOwner()) {
	if (!r) throw new NoOwnerError();
	r.A = {
		...r.A,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/core/effect.js
/**
* Effects are the leaf nodes of our reactive graph. When their sources change, they are
* automatically added to the queue of effects to re-execute, which will cause them to fetch their
* sources and recompute
*/ function effect$1(e, t, E, f) {
	const o = createEffectNode(e, t, E, !!f?.user ? 2 : 1, f);
	recompute(o, true);
	f?.defer ? applyStaged(o) : o.ue === NOT_PENDING && (o.T?.Re?.P || o.i === 2 || f?.schedule ? globalQueue.enqueue(o.i, o, o.T?.Re) : runEffect(o, 0));
}
function notifyEffectStatus() {
	const e = this.m;
	const t = this.T?.U;
	if (e & 2) {
		globalQueue.notify(this, 1, 0);
		if (this.i === 2) {
			if (this.m & 2) queueEffectRun(this);
			return;
		}
		escalate(this, unwrapStatusError(t));
	} else if (this.i === 2) {
		if (e & 1 && this.Ae && !t?.source?.T?.Ve) ext(this).fe = !(this.Ae = false);
	} else if (this.i === 1) globalQueue.notify(this, 3, e, t);
}
/** An effect's error no boundary takes halts the system (boundary-or-halt):
* halted with `cause` and rethrown; dev locates it at `subject` (default:
* the effect). */ function escalate(e, t, E) {
	if (!globalQueue.notify(e, 2, 2)) {
		haltReactivity(t);
		throw t;
	}
}
function runEffect(e, t) {
	if (!e.Ae || e.R & 64) return;
	if (t && heldRunHook?.(e)) return;
	if (t && attachHook?.(e)) return;
	if (e.m & 2 && e.i === 2) {
		const t = unwrapStatusError(e.T?.U);
		e.ge = e.le;
		e.Ae = false;
		try {
			e.Je ? e.Je(t, () => {
				const t = e.ze;
				e.ze = void 0;
				t?.();
			}) : console.error(t);
		} catch (t) {
			escalate(e, t);
		}
		return;
	}
	const E = e.T?.U == null;
	const f = e.ze;
	e.ze = void 0;
	try {
		f?.();
		const t = e.qe(e.le, e.ge);
		e.ze = typeof t === "function" ? t : void 0;
	} catch (t) {
		ext(e).U = new StatusError(e, t);
		e.m |= 2;
		escalate(e, t);
	} finally {
		e.ge = e.le;
		e.Ae = false;
		if (E) trimStaleDeps(e);
	}
}
GlobalQueue.q = runEffect;
/**
* Internal tracked effect - bypasses heap, goes directly to effect queue.
* Runs as a leaf owner: child primitives and onCleanup are forbidden (false throws).
* Uses stale reads.
*/ function trackedEffect(e, t) {
	let E = false, f;
	const run = () => {
		if (!u.Ae || u.R & 64) return;
		if (heldRunHook?.(u)) return;
		const e = notifyEpoch;
		E = false;
		u.Ae = false;
		recompute(u);
		for (let t = u.C; t !== null; t = t.G) {
			const o = t.S;
			if (o.ue !== NOT_PENDING && !(o.l & 2048) && (o.ue !== o.le || !Object.is(o.ue, o.le))) {
				if (o.l & 256) {
					if (!E) {
						E = true;
						txOf(o).rn[1].push(f ||= () => {
							if (E) {
								u.Ae = true;
								run();
							}
						});
					}
				} else if (o.we <= e || o.X) {
					enqueueSub(u);
					schedule();
					break;
				}
			}
		}
	};
	const u = computed(() => {
		const t = u.ze;
		u.ze = void 0;
		t?.();
		const E = staleValues(e);
		u.ze = typeof E === "function" ? E : void 0;
	}, {
		...t,
		lazy: true
	});
	u.ze = void 0;
	u.l = u.l & -33 | 16;
	u.Ae = true;
	u.i = 3;
	u.Z = run;
	enqueueSub(u);
	schedule();
}
setEffectStatusNotify(notifyEffectStatus);
var reported = /* @__PURE__ */ new WeakSet();
/** The nearest root's hook above `owner` (parked under `ROOT_ERROR_HOOK`), else the ambient one. */ function hookFor(e) {
	for (let n = e; n; n = n._parent) {
		const e = n[ROOT_ERROR_HOOK];
		if (e !== void 0) return e;
	}
}
/** Component labels up the owner chain, root first — `_name` where the runtime keeps it. */ function labels(e) {
	const n = [];
	for (let o = e; o; o = o._parent) {
		const e = o._name;
		if (typeof e === "string" && e.length) n.push(e);
	}
	return n.length ? n.reverse() : void 0;
}
/**
* Tells the client error hook about `error`, caught by the boundary whose
* owner is `owner`, thrown by `thrower` (the computation the engine's status
* wrapper named; unknown for a value that never crossed one) — once per
* error object. A throwing hook is reported on the console and otherwise
* ignored — a monitor must never take the app down.
* @internal
*/ function reportClientError(e, n, o) {
	if (e !== null && (typeof e === "object" || typeof e === "function")) {
		if (reported.has(e)) return;
		reported.add(e);
	}
	const t = hookFor(n);
	if (t === void 0) return;
	const i = {};
	const f = labels(n);
	const c = labels(o) ?? f;
	if (c !== void 0) i.ownerPath = c;
	if (f !== void 0) i.boundaryPath = f;
	try {
		t(e, i);
	} catch (e) {
		console.error(e);
	}
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/store/types.js
/** Brand keys the proxy answers directly (never user data). */
var $TARGET = Symbol(0), $PROXY = Symbol(0), $RECORD = Symbol(0);
/** The store engine's target brand. */ var $STORE = Symbol(0);
/** A store record's keys as its `ownKeys` trap answers them (store/store.ts),
* for utils.ts's merge and omit views to call without the Proxy's invariant
* checks. Installed by the store engine, so a view over plain objects
* carries none of it. */ var storeKeys = null;
function ownEnumerableKeys(e) {
	return Reflect.ownKeys(e).filter((r) => Object.prototype.propertyIsEnumerable.call(e, r));
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/signals.js
/**
* Low-level reactive-cleanup primitive. Registers a callback that runs when
* the surrounding owner is disposed.
*
* **In 2.0 user code this is rare.** The two cases where you might reach for
* it have better-shaped tools:
*
* - **Component lifecycle (mount/unmount, listeners, intervals):** use
*   {@link onSettled} and **return** a cleanup function. Setup and teardown
*   stay paired in one block. This replaces the 1.x `onMount` + `onCleanup`
*   pairing.
* - **Cleanup tied to an effect run:** `onCleanup` does not belong in
*   `createEffect`'s apply phase. If a compute phase genuinely needs per-run
*   teardown, that's usually a sign the work should be a memo/projection
*   instead, or moved to `onSettled` if it's lifecycle-shaped.
*
* Where `onCleanup` is the right tool is **library / custom-primitive
* internals** — coordinating disposal inside a `createRoot` body, or wiring
* cleanup to a captured owner via `runWithOwner` from a custom factory.
* Application code rarely needs to write any of those shapes directly.
*
* Must be called inside an owner. Calling outside an owner is a no-op (with a
* dev-mode warning).
*
* Cannot be used inside `createTrackedEffect` or `onSettled` — return a
* cleanup function from the callback body instead.
*
* Cleanups run in unwind order: an owner's children are disposed before its
* own cleanups, and within one owner later registrations run before earlier
* ones. In production a component body shares its enclosing owner, so
* register cleanup before creating children when the order between them
* matters.
*
* @example
* ```ts
* // Library shape: thread a resource's disposal into a *captured* owner
* // from a factory that has no settle-phase setup of its own. `onSettled`
* // would queue a callback we don't need; `onCleanup` is the leaner
* // primitive when the only job is "register disposal on this owner".
* function bindToOwner<T extends { dispose(): void }>(owner: Owner, resource: T): T {
*   runWithOwner(owner, () => onCleanup(() => resource.dispose()));
*   return resource;
* }
* ```
*/ function onCleanup(e) {
	return cleanup(e);
}
function accessor(e) {
	const t = read.bind(null, e);
	t[$REFRESH] = e;
	return t;
}
function createSignal$1(e, t) {
	if (typeof e === "function") {
		const r = computed(e, t);
		r.l &= -33;
		return [accessor(r), setMemo.bind(null, r)];
	}
	const r = signal(e, t);
	return [accessor(r), setSignal.bind(null, r)];
}
function createMemo$1(e, t) {
	return accessor(computed(e, t));
}
/**
* Creates a reactive effect with **separate compute and effect phases**.
*
* - `compute(prev)` runs reactively — *put all reactive reads here*. The
*   returned value is passed to `effect` and is also the new "previous" value
*   for the next run.
* - `effect(next, prev?)` runs imperatively (untracked) after the queue
*   flushes. *Put DOM writes / fetch / logging / subscriptions here.* It may
*   return a cleanup function which runs before the next effect or on
*   disposal.
*
* Reactive reads inside `effect` will *not* re-trigger this effect — that's
* intentional. If you need a single-phase tracked effect, use
* `createTrackedEffect` (with the tradeoffs noted there).
*
* Pass an `EffectBundle` (`{ effect, error }`) instead of a plain function to
* intercept **compute-phase** errors — errors thrown by `compute` or arriving
* from upstream reactive sources (including async rejections), which your own
* code has no frame to `try/catch`. The `error` handler is the error arm of
* the effect phase: it runs on the same schedule and in the same imperative,
* writable scope as `effect` (setting error state via signals is fine), and
* only for *settled* errors — a transient error that recovers before the
* effect phase runs `effect` with the recovered value instead, and a held
* transition defers it exactly as it defers `effect`. Without an `error`
* handler a compute-phase error is logged and the effect simply skips that
* run — a non-render effect's reactivity failing does not crash the app.
* Rethrowing from `error` escalates it to the nearest error boundary
* (halting the system if none exists).
*
* The **effect phase is different**: it is your own imperative code, so handle
* failures with `try/catch` where they occur. An uncaught effect-phase throw
* is treated as an unhandled application error — caught by the nearest
* `createErrorBoundary`/`<Errored>`, and permanently halting the reactive
* system if there is none. It is *not* routed to the bundle's `error` handler.
*
* ```typescript
* createEffect<T>(compute, effectFn | { effect, error }, options?: EffectOptions);
* ```
* @param compute a function that receives its previous value and returns a new value used to react on a computation
* @param effectFn a function that receives the new value and is used to perform side effects (return a cleanup function), or an `EffectBundle` with `effect` and `error` handlers
* @param options `EffectOptions` -- name, defer, schedule, transparent
*
* @example
* ```ts
* const [count, setCount] = createSignal(0);
*
* createEffect(
*   () => count(),                  // compute: tracks `count`
*   value => console.log(value)     // effect: side effect
* );
*
* setCount(1); // logs 1 after the next flush
* ```
*
* @example
* ```ts
* createEffect(
*   () => userId(),
*   id => {
*     const ctrl = new AbortController();
*     fetch(`/users/${id}`, { signal: ctrl.signal });
*     return () => ctrl.abort(); // cleanup before next run / disposal
*   }
* );
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/reactivity/create-effect
*/ function createEffect$1(e, t, r) {
	effect$1(e, t.effect || t, t.error, {
		user: true,
		...r
	});
}
/**
* Creates a reactive computation that runs during the render phase as DOM elements
* are created and updated but not necessarily connected.
*
* Same compute / effect split as `createEffect`, but scheduled inside the render
* queue rather than after it. Reach for this only when authoring renderer
* plumbing (custom DOM bindings, JSX-generated `insert()` / `spread()` calls).
* App code should use `createEffect`.
*
* ```typescript
* createRenderEffect<T>(compute, effectFn, options?: EffectOptions);
* ```
* @param compute a function that receives its previous value and returns a new value used to react on a computation
* @param effectFn a function that receives the new value and is used to perform side effects
* @param options `EffectOptions` -- name, defer, schedule, transparent
*
* @example
* ```ts
* // Custom directive: bind an element's textContent to a reactive source.
* function bindText(el: HTMLElement, source: () => string) {
*   createRenderEffect(
*     () => source(),
*     value => { el.textContent = value; }
*   );
* }
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/advanced/specialized-reactivity/create-render-effect
*/ function createRenderEffect$1(e, t, r) {
	effect$1(e, t, void 0, r);
}
/**
* Schedules `callback` to run **once** after the reactive graph has fully
* settled — i.e. once every pending async read inside the current owner has
* resolved and the queue has flushed. Each call registers a single fire; it
* does not create an ongoing subscription.
*
* The canonical lifecycle primitive in 2.0. Three main usages:
*
* - **Component-level setup-and-teardown** *(the most common shape)*: run
*   setup after the component's first stable render and **return a cleanup
*   function** to dispose it on owner disposal. This is the replacement for
*   the 1.x `onMount` + `onCleanup` pairing — setup and teardown live in one
*   block, and `onCleanup` is no longer the right tool for component
*   bodies. (`onMount` no longer exists in 2.0.)
* - **Post-settle "ready" hook:** run once after a component's first stable
*   render — analytics ping, focus, scroll-into-view, etc. No cleanup needed.
* - **Inside an event handler:** schedule work to run after the action /
*   transition triggered by the event has completed.
*
* Reactive reads inside the callback are *not* tracked — to react to
* subsequent settles, register a new `onSettled` each time.
*
* The callback runs during the settle flush itself, which gives it the same
* write semantics as every other effect-phase scope (the effect half of
* `createEffect`, event handlers):
*
* - **Writes** are queued into the same flush's continuation — dependent memos
*   and effects update before the flush returns — but reads inside the
*   callback keep returning the settled (pre-write) values. A callback never
*   observes its own unsettled write. Functional setters still compose:
*   `set(v => v + 1)` twice increments twice.
* - **`flush()` cannot be called** from inside the callback — the flush is
*   already running (dev throws; production is a no-op). To force a drain
*   after this settle, defer it: `queueMicrotask(() => flush())`.
*
* `onCleanup` is **not** allowed inside the callback — return a cleanup
* function instead. The returned cleanup runs on owner disposal.
*
* A cleanup return is only honored when `onSettled` is called from an **owned**
* scope (e.g. a component body). When it fires out of band from an *unowned*
* scope — an event handler, a tracked effect, or another `onSettled` — there is
* no owner lifecycle to bind a cleanup to; returning one is a dev-mode error
* (and is dropped in production). Use the post-settle/event-handler forms below
* for one-shot work, and keep setup-with-teardown in an owned scope.
*
* @example
* ```tsx
* // Component-level setup + teardown — replaces onMount + onCleanup.
* // Subscribe to an external source on mount, unsubscribe on dispose.
* function useViewportWidth() {
*   const [width, setWidth] = createSignal(window.innerWidth);
*   onSettled(() => {
*     const onResize = () => setWidth(window.innerWidth);
*     window.addEventListener("resize", onResize);
*     return () => window.removeEventListener("resize", onResize);
*   });
*   return width;
* }
* ```
*
* @example
* ```tsx
* // Post-settle "ready" hook — no cleanup needed.
* function Dashboard() {
*   const data = createMemo(async () => fetchData());
*
*   onSettled(() => {
*     analytics.track("dashboard.ready");
*   });
*
*   return <Loading fallback={<Spinner />}><pre>{data()}</pre></Loading>;
* }
* ```
*
* @example
* ```tsx
* // Event-handler — runs after the action settles.
* function SaveButton() {
*   const save = action(function* () {
*     yield api.save();
*   });
*
*   const handleClick = () => {
*     save();
*     onSettled(() => toast("Saved!"));
*   };
*
*   return <button onClick={handleClick}>Save</button>;
* }
* ```
*
* @param callback Function to run; may return a cleanup function that fires
*   on owner disposal
*/ function onSettled(e) {
	const t = getOwner();
	t && !(t.l & 16) ? trackedEffect(() => untrack(e), void 0) : globalQueue.enqueue(2, function fire() {
		if (dirtyQueue.Et >= dirtyQueue.Fe) return globalQueue.enqueue(2, fire);
		e();
	});
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/flatten.js
/**
* Resolves nested accessors and arrays in a children tree to their rendered
* values. See the `children()` helper in solid-js for the memoized form.
*/
function flatten(r, t) {
	if (typeof r === "function" && !r.length) {
		if (t?.doNotUnwrap) return r;
		do
			r = r();
		while (typeof r === "function" && !r.length);
	}
	if (t?.skipNonRendered && (r == null || r === true || r === false || r === "")) return;
	if (Array.isArray(r)) {
		let e = [];
		if (flattenArray(r, e, t)) return () => {
			let r = [];
			flattenArray(e, r, {
				...t,
				doNotUnwrap: false
			});
			return r;
		};
		return e;
	}
	return r;
}
function flattenArray(r, t = [], e) {
	let o = null;
	let f = false;
	for (let n = 0; n < r.length; n++) try {
		let o = r[n];
		if (typeof o === "function" && !o.length) {
			if (e?.doNotUnwrap) {
				t.push(o);
				f = true;
				continue;
			}
			do
				o = o();
			while (typeof o === "function" && !o.length);
		}
		if (Array.isArray(o)) f = flattenArray(o, t, e) || f;
		else if (e?.skipNonRendered && (o == null || o === true || o === false || o === "")) {} else t.push(o);
	} catch (r) {
		if (!(r instanceof NotReadyError)) throw r;
		o = r;
	}
	if (o) throw o;
	return f;
}
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/boundaries.js
/** Boundaries — the display consumers between a frame reader and the root:
* `createLoadingBoundary` (`<Loading>`) and `createErrorBoundary`
* (`<Errored>`).
*
* A boundary is an owner whose context names it (`BOUNDARY`), so every node
* created under it finds it in O(1) and the enclosing boundaries through
* `_parent`; a `tree` (the content, flattened) and an `output` that shows
* the tree or the fallback. The output is a frame reader (CONFIG_REDERIVE):
* status reaching it from its content re-derives it instead of marking it,
* and its pass decides.
*
* Status: `GlobalQueue.notify` asks `catchStatus` before the root. The
* nearest collecting boundary of that status records the reader and shows
* its fallback, and the root never hears of it: a fallback-caught flight
* holds nothing (F-3, F-5). A loading boundary showing content forwards.
*
* The hold asks `hiddenBy`: a reader behind any fallback is not on screen
* and holds nothing (F-3).
*
* Reveal: the seam (`boundarySeam`) drops readers that settled, died, or
* landed and committed; a fallback with none left re-derives its output. A
* held reader is not settled: the content reveals at the commit (#3540).
*
* `on` (loading only): a pass of it after the mount arms the boundary for
* the flush; anything pending under it is collected and the fallback shows
* with the change's frame (D-17). */
/** Context key: the nearest boundary of a node, inherited at creation. */ var BOUNDARY = Symbol("");
/** Context key: the reveal controller a Loading boundary created here is a
* slot of (reveal.ts); a boundary clears it for its content — only direct
* children are slots. */ var REVEAL = Symbol("");
var revealHooks = null;
/** Boundaries with readers to sweep (or an arm to resolve) at the seam. */ var collecting = /* @__PURE__ */ new Set();
var boundaryOf = (e) => e.A[BOUNDARY];
/** An error boundary at or above `b` shows its fallback: content under it
* is not on screen. */ var behindError = (e) => !!e && (e.i === 2 && e.L || behindError(e._parent));
/** Catches what reaches it: an error boundary always; a loading one until it
* has shown content, or while re-armed. Behind an error fallback nothing is
* on screen, so the error boundary's recovery re-arms the subtree: a loading
* boundary there has not shown content (D-41, F-4, #4627) — a query; the
* boundary is fresh again once it catches (`caught`). */ var isCollecting = (e) => e.i === 2 || !e.D || e.h || behindError(e._parent);
/** The nearest loading boundary at or above `b` catches what is pending
* (#4926). */ var freshAbove = (e) => !!e && (e.i & 1 ? isCollecting(e) : freshAbove(e._parent));
/** The nearest error boundary at or above `b`, if any. */ var erroredOf = (e) => e && e.i !== 2 ? erroredOf(e._parent) : e;
/** The statuses that keep reader `r` of `b`: pending, `b`'s own — for an error
* boundary, only when no inner error boundary handles `r`'s errors (D-38, F-12)
* — and, for a loading boundary behind an error fallback, the error of a
* reader directly under it (an error boundary between them shows that error
* itself; a held signal it waits on has no context): there is nothing to
* reveal, the error shows above. Revealing re-derived the content, whose
* re-read retried the error's source: pending again, caught again, without
* end (#4870). The error's recovery answers the reader, which reveals it
* with the recovered content. */ var keeps = (e, r) => 1 | ((e.i === 2 ? erroredOf(r.A?.[BOUNDARY]) === e : r.A?.[BOUNDARY] === e && behindError(e._parent)) ? 2 : 0);
/** A reader `b` waits on: recorded for its `on`, and `b` visited at the seam. */ function record(e, r, n = r) {
	e.F.set(r, n);
	collecting.add(e);
}
/** The reader goes to the fallback: recorded, and the output re-derives
* (a no-op while the output's own pass is running — its post-check
* decides). */ function caught(e, r, n, o = r) {
	if (e.i === 2) {
		const t = laneStageHook ? passLane ?? (r.T?.Re?.P ? txOf(r) : null) : null;
		if (laneStageHook && !e.L) e.P = t;
		n ??= r.T?.U;
		o = n?.source ?? r;
		if (o.R & 64) o = r;
		const l = unwrapStatusError(n);
		if (laneStageHook && t) laneStageHook(e.U, t, true, false);
		setSignal(e.U, l);
		reportClientError(l, e.H, o);
	} else e.D = false;
	record(e, r, o);
	if (e.h) flip(e);
	if (!e.L) redraw(e);
	if (revealHooks && e.v !== null) revealHooks.V(e.v);
}
/** A re-armed boundary found something pending: fresh again, and the swap
* the arming pass asked for is that pass's lane's (if any): the output is
* the lane's work from its next pass's head — not a re-pass of the
* transaction holding its pending content, which would entangle that
* transaction with the arming frame's (#3540 `on: () => latest(dep)`). */ function flip(e) {
	e.D = false;
	e.P = e.B;
	const r = e.j;
	if (!e.P && r.l & 256 && txOf(r) !== flushTransaction) unhold(r);
	if (laneStageHook && e.P !== null && e.j !== null) laneStageHook(e.j, e.P, true, false);
}
function redraw(e) {
	if (e.j !== null && !(e.j.R & 96)) {
		enqueueSub(e.j);
		schedule();
	}
}
/** `catchHook` (scheduler.ts): status from a frame reader, nearest boundary first.
* A loading boundary on the way records a pending reader whether or not it
* catches it (its `on` may collect it later). */ function catchStatus(e, r, n) {
	if (r === 0) {
		if (collecting.size) {
			for (let r = boundaryOf(e); r; r = r._parent) if (!(r.F.get(e)?.m & keeps(r, e)) && r.F.delete(e) && !prune(r, 0)) {
				if (r.L) redraw(r);
				if (revealHooks && r.v !== null) revealHooks.V(r.v);
			}
		}
		return false;
	}
	for (let o = boundaryOf(e); o; o = o._parent) {
		if (!(o.i & r)) {
			if (o.L && o.i > r) record(o, e);
			continue;
		}
		if (isCollecting(o)) {
			caught(o, e, n);
			return o.h ? 2 : true;
		}
		record(o, e);
	}
	return false;
}
/** The nearest loading boundary that would catch `node` was re-armed this
* flush. */ function armedOver(e) {
	for (let r = boundaryOf(e); r; r = r._parent) if (r.i & 1 && isCollecting(r)) return r.h;
}
/** The nearest boundary on `r`'s chain showing its fallback, if any
* (`hiddenHook`: `r` is behind a fallback). */ function hiddenBy(e, r) {
	for (let r = boundaryOf(e); r; r = r._parent) if (r.L) return r;
	let n, o = e.o;
	if (r || e.l & 16384) for (r ||= /* @__PURE__ */ new Set(), n = e.i != 1; o && (n = r.size == r.add(o.u).size || hiddenBy(o.u, r));) o = o.t;
	return n;
}
/** `heldRunHook` (scheduler.ts): a queued run behind a fallback waits for the
* reveal (F-3). A user effect would read a DOM that is not attached; a
* render update mounts Portals and head tags outside the hidden subtree. A
* render effect's first run is synchronous on creation and never comes
* here. The reveal re-queues the run by type (`release`). */ function heldRun(e) {
	const r = hiddenBy(e);
	if (r === void 0 || r.j.l & (laneStageHook ? 2304 : 256)) return false;
	(r.M ??= /* @__PURE__ */ new Set()).add(e);
	return true;
}
/** The reveal: the runs held behind the fallback are this flush's, each in
* its own phase — render updates with the frame that attaches the content,
* user effects after it. */ function release(e) {
	if (e.M === null) return;
	for (const r of e.M) {
		const e = r.i;
		globalQueue.enqueue(e === 3 ? 2 : e, e === 3 ? r.Z : r);
	}
	e.M = null;
}
/** `r`, held by error boundary `b` for the error `s` threw, is pending
* again after `s` answered, and a loading boundary between them that has
* not shown content catches it: that boundary is its display, beside the
* recovered content (D-41, F-4, #4627). Not while that boundary's swap to
* its fallback is staged in a hold (a recovery written in an action's tick):
* the error stays up until the hold reveals both (D-41, F-1). */ function caughtBelow(e, r, n) {
	if (!(n.m & 3 || r.m & 2)) {
		for (let n = boundaryOf(r); n && n !== e; n = n._parent) if (n.i & 1 && isCollecting(n)) return !(n.j.l & 256);
	}
	return false;
}
/** `n` reads `s`, directly or through derivations wherever they live (a
* hoisted memo, a derived store's derive, a loading boundary's output). Each
* upstream node is walked once (`seen`), so a shared upstream graph costs its
* size, not its paths. */ function reads(e, r, n) {
	for (let o = e.C, t; o; o = o.G) if ((t = o.S) === r || (n ||= /* @__PURE__ */ new Set()).size < n.add(t).size && reads(t, r, n)) return 1;
}
/** Drop the readers that settled or died. Settled: a loading reader no
* longer pending; an error's source neither errored nor in flight, or no
* longer read by the reader that caught it (D-41, #4644). A held reader is
* not settled: the content reveals at the commit. A reader pending again
* after the source that threw answered has no new answer yet: the error
* stays the display (D-41), unless a loading boundary under the error one
* catches it (`caughtBelow`, #4627).
*
* `pass` 0: a reader clearing asks whether it was the last (`catchStatus`).
* The first kept reader ends the walk, so a recovery of N readers walks
* each once (#4526). */ function prune(e, r) {
	const n = e.i | 1;
	for (const [o, t] of e.F) {
		if (!((o.R | t.R) & 64 || o.R & 32 && !(n & 2))) {
			const l = keeps(e, o);
			if ((o.m & l || t.m & l && reads(o, t)) && !(n & 2 && caughtBelow(e, o, t)) || n & 2 && t.l & 2097152 || o.l & 32768 && o.R & 8) {
				if (r === 0) break;
				continue;
			}
			if ((t !== e.K || e.h) && (t.l & 2304) === 256) {
				if (!r || !e.D) continue;
				joinFuture(txOf(t));
			}
		}
		e.F.delete(o);
	}
	return e.F.size;
}
/** A render effect outside `b` shows the frame before `t`'s writes: its run
* waits for `t` (`_queues`) or it re-runs at the landing (`_reruns`), so
* content `t` holds would show beside that frame (F-1). Display-ahead
* readers (F-6), readers behind a fallback and what `b`'s fallback owns are
* not that frame (F-3). */ var shownOutside = (e, r) => [...r.rn[0], ...r.fn].some((r, n) => {
	if (r.i !== 1 || r.R & 64 || r.l & 32768 || hiddenBy(r)) return;
	for (n = boundaryOf(r); n && n !== e;) n = n._parent;
	if (n) return;
	for (n = r.C; n; n = n.G) if (n.S === e.j) return;
	for (n = r._parent; n && n !== e.re;) n = n._parent;
	return !n;
});
/** `boundarySeamHook` (scheduler.ts), end of the seam: readers that settled, died,
* or landed and committed are dropped; a fallback with none left reveals
* next round. An arm resolves: nothing collected, nothing happened. */ function boundarySeam() {
	for (const e of collecting) {
		const r = e.j.R;
		if (r & 64) {
			collecting.delete(e);
			continue;
		}
		if (r & 32) continue;
		if (!e.D) {
			if (e.W) {
				for (const r of e.W) if (!(r.l & 256) || !shownOutside(e, txOf(r))) e.W.delete(r), e.F.delete(r);
			}
			for (const [r] of e.F) for (const n of r.m & 1 ? r.T?.se || [] : [r]) if (!(n.l & 256)) for (let o = n.C; o; o = o.G) {
				const t = o.S;
				if (t.l & 256) {
					if (n === r || !txOf(t).tt) record(e, t);
					else if (shownOutside(e, txOf(t))) record(e, t), (e.W ||= /* @__PURE__ */ new Set()).add(t);
				}
			}
		}
		prune(e);
		const n = e.j;
		if (e.i & 1 && !e.D && n.l & 256 && [...e.F].every(([, e]) => !(e.m & 1) && e.l & 256 && txOf(e) === txOf(n))) {
			e.F.clear();
			e.D = true;
		}
		e.h = false;
		if (e.F.size === 0) {
			collecting.delete(e);
			e.W = void 0;
			if (e.L) redraw(e);
			if (revealHooks && e.v !== null) revealHooks.V(e.v);
		}
	}
}
/** `on` changed after the mount: fresh again if anything under it is
* pending now; collecting for the rest of the flush either way. */ function arm(e) {
	if (!e.D) {
		if (e.L && e.P === null && e.B === null && passLane !== null) {
			e.B = passLane;
			flip(e);
			redraw(e);
		}
		return;
	}
	e.h = true;
	e.j.l &= ~CONFIG_FRAME;
	let r = passLane;
	if (r === null && globalQueue.Y && getOwner().l & 32768) {
		joinFuture(null);
		r = GlobalQueue.J(flushTransaction);
	}
	e.B = r;
	collecting.add(e);
	const n = e.F.size;
	heldUnder(e.H, flushTransaction, (r) => record(e, r));
	for (const [r] of e.F) if (e.F.size !== n || r.m & 1 && !(r.R & 64)) {
		for (let r = e._parent; r !== null; r = r._parent) if (r.i & 1) for (const [n] of e.F) r.F.delete(n);
		flip(e);
		redraw(e);
		return;
	}
}
/** The error boundary's `reset`: re-run what threw (a comparator throw
* names a signal — nothing to re-run). */ function reset(e) {
	for (const r of new Set(e.F.values())) if (r.X !== void 0 && !(r.R & 64)) recompute(r);
	schedule();
}
function createBoundary(e, r, n, o) {
	const t = createOwner();
	const l = {
		i: e,
		_parent: boundaryOf(t) ?? null,
		H: t,
		K: null,
		j: null,
		F: /* @__PURE__ */ new Map(),
		D: e === 2,
		h: false,
		B: null,
		P: null,
		L: false,
		M: null,
		v: null,
		$: false,
		ee: false,
		U: e === 2 ? signal(void 0, ERROR_SIGNAL) : null,
		ne: n,
		re: null
	};
	const a = e === 1 ? t.A[REVEAL] : null;
	if (getOwner()) cleanup(() => {
		collecting.delete(l);
		if (revealHooks && a) revealHooks.oe(a, l);
	});
	if (o) {
		let e = false;
		runWithOwner(t, () => computed(() => {
			try {
				o();
			} catch (e) {
				if (!(e instanceof NotReadyError)) {
					if (!globalQueue.notify(getOwner(), 2, 2, e)) {
						haltReactivity(e);
						throw e;
					}
					return;
				}
			}
			if (e) arm(l);
			else e = true;
		})).l |= CONFIG_REDERIVE;
	}
	const i = {
		...t.A,
		[BOUNDARY]: l
	};
	if (revealHooks !== null) i[REVEAL] = null;
	t.A = i;
	const s = runWithOwner(t, () => {
		const e = computed(r);
		return computed(() => flatten(read(e)));
	});
	l.K = s;
	if (revealHooks && a) revealHooks.te(a, l);
	const f = computed(() => {
		const r = getOwner();
		if (laneStageHook && l.i === 2) {
			if (l.L && r.l & 2048) l.P ??= txOf(r);
			if (l.P !== null) {
				setPassLane(l.P);
				r.R |= REACTIVE_LANE_READ;
				l.P = null;
			}
		}
		if (!l.h && !(r.l & 256)) r.l |= CONFIG_FRAME;
		if (l.$) {
			link(s, r);
			if (revealHooks && l.v !== null) revealHooks.V(l.v);
			if (l.$) {
				if (l.ee) {
					l.L = true;
					return;
				}
				return fallback(l);
			}
		}
		const n = laneStageHook && !l.D && r.l & 256 && r.le !== l.re?.le;
		const o = s.m & 3;
		if (o !== 0) {
			link(s, r);
			if (o & e) {
				if (isCollecting(l)) {
					caught(l, s, void 0);
					return fallback(l);
				}
				record(l, s);
			}
			if (e === 2 && l.L && !freshAbove(l)) return fallback(l);
			throw s.T.U;
		}
		if (isCollecting(l)) {
			if (l.F.size !== 0 && r.m & 4 && !(r.l & 256)) return fallback(l);
			if (prune(l, true) !== 0 && !n) return fallback(l);
		}
		let t;
		try {
			t = read(s);
			if (l.U) untrack(() => isThenable(t));
		} catch (r) {
			if (r instanceof NotReadyError ? e === 1 : e === 2) {
				if (isCollecting(l)) {
					caught(l, s, r);
					return fallback(l);
				}
				record(l, s);
			}
			throw r;
		}
		if (isCollecting(l)) {
			if (s.m & e & 1) caught(l, s);
			if (l.F.size !== 0) return n && passLane ? t : fallback(l);
		}
		l.D = true;
		if (l.L && swapHook) swapHook();
		l.L = false;
		const a = l.re;
		const drop = () => {
			if (!l.L && l.re === a) {
				if (a.m & 2) schedule();
				dispose(a);
				l.re = null;
			}
		};
		if (a !== null) l.j.le !== a.le ? drop() : globalQueue.enqueue(1, drop);
		release(l);
		if (revealHooks && l.v !== null) {
			const e = l.v;
			l.v = null;
			revealHooks.V(e);
		}
		return t;
	}, { ae: true });
	f.l |= CONFIG_REDERIVE;
	s.l |= CONFIG_FRAME;
	l.j = f;
	return accessor(f);
}
function fallback(e) {
	const r = getOwner();
	if (e.P !== null) {
		setPassLane(e.P);
		r.R |= REACTIVE_LANE_READ;
		e.P = null;
	}
	if (!e.L && swapHook) swapHook();
	e.L = true;
	if (e.re === null) e.re = runWithOwner(r._parent, () => computed(() => e.ne(e), {
		id: r.id,
		lazy: 1
	}));
	const n = passLane;
	const o = r.R;
	const t = read(e.re);
	setPassLane(n);
	r.R ^= (r.R ^ o) & (REACTIVE_PROBED | REACTIVE_LANE_READ);
	return t;
}
var ERROR_SIGNAL = {
	ownedWrite: true,
	ae: true
};
/**
* Lower-level primitive that backs the `<Loading>` flow control. Catches
* pending async reads inside `fn` and renders `fallback` until they settle.
*
* App code should use `<Loading fallback={...}>` instead — reach for this only
* when authoring custom boundary components.
*
* @param fn the tracked subtree
* @param fallback the fallback shown while async reads in `fn` are unresolved
* @param options `on` — a dependency list: a tracked function whose reads
*   re-arm the boundary. Its return value is irrelevant (never compared);
*   what matters is what it reads. Without `on`, a boundary that has shown
*   content keeps it through a refetch (the pending holds with the
*   transaction). With `on`, a write to anything it reads makes the boundary
*   fresh again: it stops waiting on its current content, and if something
*   under it is pending it shows `fallback` until the new content is ready;
*   if nothing is pending, the notification is a no-op. The fallback lands
*   with the same frame as the change that caused it — now, when nothing
*   else holds that frame; together with the rest of the new page during a
*   held navigation, not before it. If the same data is also read outside
*   the boundary, the frame waits on it and the fallback can never be seen
*   (DEV warns `LOADING_ON_OUTSIDE_HOLD`); the fix is structural — move the
*   outside read under the boundary so one hold owns the data. A frame held
*   past the content's landing by something else (the write's action, other
*   pending data) also shows no fallback; that is a race the fallback may
*   lose, a legitimate outcome, and not reported. A display-ahead read in
*   `on` (`latest()`) shows the fallback now, beside the held frame; that
*   is a capability, not the recommended shape. Optimistic writes and a
*   source going pending notify like any other. The children are not
*   re-created — they stay alive behind the fallback.
*
* @example
* ```tsx
* // Custom boundary component built on top of the primitive.
* function MyLoading(props: { fallback: JSX.Element; children: JSX.Element }) {
*   return createLoadingBoundary(
*     () => props.children,
*     () => props.fallback
*   ) as unknown as JSX.Element;
* }
* ```
*/ function createLoadingBoundary$1(e, r, n) {
	return createBoundary(1, e, () => r(), n?.on);
}
/**
* Lower-level primitive that backs the `<Errored>` flow control. Catches
* thrown errors inside `fn` and invokes `fallback(error, reset)` instead.
* `error` is an accessor for the latest captured error; `reset()` recomputes
* the failing sources so the boundary can attempt to recover.
*
* App code should use `<Errored fallback={...}>` instead — reach for this only
* when authoring custom boundary components.
*
* @example
* ```tsx
* // Custom boundary that wraps the primitive and adds telemetry.
* function TracedErrored(props: { fallback: (e: () => unknown) => JSX.Element; children: JSX.Element }) {
*   return createErrorBoundary(
*     () => props.children,
*     (err, reset) => {
*       reportError(err());
*       return props.fallback(err);
*     }
*   ) as unknown as JSX.Element;
* }
* ```
*/ function createErrorBoundary$1(e, r) {
	return createBoundary(2, e, (e) => r(accessor(e.U), () => reset(e)));
}
installBoundaryHooks(catchStatus, (e, r) => !r && (e.m & 4 ? catchStatus(e, 1) : armedOver(e)), hiddenBy, boundarySeam, heldRun);
// node_modules/.pnpm/@solidjs+signals@2.0.6/node_modules/@solidjs/signals/dist/prod/store/utils.js
function trueFn() {
	return true;
}
var EMPTY = Object.freeze({});
function leafOf(e, n) {
	return n === 3 ? (e = e()) || EMPTY : e;
}
/** @internal The record behind an `omit()` proxy: `source` with `hidden`
* keys removed. It is the proxy's TARGET, so the shared handler reads it as
* plain fields — no per-instance closures — and it is what props consumers
* walk directly (`merge`, `spread`, `ssrElement`): a view never materializes
* a copy, and a consumer that knows the record never goes through its traps
* (a `getOwnPropertyDescriptor` trap per key allocates a descriptor and a
* getter, so enumerating a proxy costs more than the copy it was avoiding).
* `hidden` is a key list or a predicate (`omit(props, k => k[0] === "$")`).
*
* An omit over a `merge()` holds the merge's RECORD (`MergeView`, kind
* `SOURCE_MERGE`) — never its proxy, so no read hops through a trap — and is
* one record however many leaves the merge has. A consumer walks it as ONE
* filtered entry (`sourceKeys` / `sourceGet` recurse into the merge's
* sources by function call), and a later `merge()` over it carries the
* record as one entry instead of copying its leaves: on a component chain of
* defaults + omit + spread (`merge(omit(merge(omit(props))))`) the layers
* nest as records, each a few fields, where a flatten to leaf views built a
* view and a combined key list per leaf per layer — the largest allocation
* of a Kobalte-shaped render. A merge leaf may be merge's memo for a
* function source; it is resolved on access. */ var OmitView = class {
	source;
	kind;
	hidden;
	/** see `MergeView.table` */
	table = 0;
	/** see `tableOwnKeys` / `tableDescriptor` */
	keys = void 0;
	descs = void 0;
	constructor(e, 
	/** of `source` — PLAIN, PROXY (a store or a foreign proxy), MEMO, or
	* MERGE (a `MergeView` record); never OMIT, a view over a view folds
	* into one. */
	n, t) {
		this.source = e;
		this.kind = n;
		this.hidden = t;
	}
};
function isHidden(e, n) {
	const t = e.hidden;
	return typeof t === "function" ? t(n) : t.includes(n);
}
function combineHidden(e, n) {
	if (typeof e !== "function" && typeof n !== "function") {
		const t = e.slice();
		for (let e = 0; e < n.length; e++) t.push(n[e]);
		return t;
	}
	return (t) => (typeof e === "function" ? e(t) : e.includes(t)) || (typeof n === "function" ? n(t) : n.includes(t));
}
function viewSource(e) {
	return leafOf(e.source, e.kind);
}
function recordOf(e) {
	return e[$RECORD];
}
function leafKeys(e, n) {
	if (n === 0) return Object.keys(e);
	if (n === 2 || e[$PROXY] === e) {
		const n = e[$STORE];
		return n?.p === e ? storeKeys(n) : Reflect.ownKeys(e);
	}
	return Object.keys(e);
}
/** @internal Own string keys of a source entry — every consumer skips
* symbols itself. */ function sourceKeys(e, n) {
	if (n === 1) {
		if (e.kind === 4) return mergeKeysOf(e.source, false, e);
		const n = leafKeys(viewSource(e), e.kind);
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
	return leafKeys(leafOf(e, n), n);
}
/** @internal `key in entry`. */ function sourceHas(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return false;
		return e.kind === 4 ? mergeHas(e.source, t) : t in viewSource(e);
	}
	return t in leafOf(e, n);
}
/** @internal `entry[key]` — the source's getter runs once, here. */ function sourceGet(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return e.kind === 4 ? mergeGet(e.source, t) : viewSource(e)[t];
	}
	return leafOf(e, n)[t];
}
function entryHasStaticKeys(e, n) {
	if (n === 0) return true;
	if (n !== 1) return false;
	if (e.kind === 0) return true;
	return e.kind === 4 && mergeHasStaticKeys(e.source);
}
function mergeHasStaticKeys(e) {
	const n = e.sources, t = e.kinds;
	for (let e = 0; e < n.length; e++) if (!entryHasStaticKeys(n[e], t[e])) return false;
	return true;
}
/** @internal Whether the own key set of a props object cannot change
* reactively: a plain object, or a merge/omit view over plain objects only.
* A consumer may then decide from `Object.getOwnPropertyDescriptor` once —
* "no `children` key" or "a data `children`" holds for the object's lifetime,
* so no tracking scope is needed for it (#3388). For a store, or a view with
* a store or memo leaf, keys can appear later and the reactive path is the
* only correct one. */ function hasStaticKeys(e) {
	if (!($PROXY in e)) return true;
	const n = recordOf(e);
	if (n instanceof MergeView) return mergeHasStaticKeys(n);
	return n !== void 0 && entryHasStaticKeys(n, 1);
}
function accessorDescriptor(e, n = true) {
	return {
		configurable: true,
		enumerable: n,
		get: e,
		set: trueFn
	};
}
/** The descriptor a consumer should see for `key` on an entry —
* the view proxies answer `getOwnPropertyDescriptor` with it, so it tells the
* truth through any depth of merge/omit layers.
*
* A DATA descriptor means "nothing reactive can hide behind this value": the
* key is a data property of a plain-object leaf — the compiler's own
* encoding of a static attribute. Everything else is an accessor: a getter
* on a leaf, a key on a store proxy (its "data" is a signal), or a key on a
* merge memo source (the whole object is reactive). That is what lets a
* consumer skip a reactive node for a static prop at the bottom of a
* component chain, and it is why the store case must NOT forward the store's
* own descriptor, which reports a value.
*
* `configurable: true` always — the target has no such property, and the
* Proxy invariants forbid reporting a non-configurable one. */
function sourceDescriptor(e, n, t, r = false) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return sourceDescriptor(e.source, e.kind, t, r);
	}
	if (n === 4) return mergeDescriptor(e, t);
	if (n === 3) return r || t in leafOf(e, n) ? accessorDescriptor(() => leafOf(e, n)[t]) : void 0;
	if (n === 2) {
		if (recordOf(e) !== void 0) return Reflect.getOwnPropertyDescriptor(e, t);
		return r || t in e ? accessorDescriptor(() => e[t]) : void 0;
	}
	const i = Reflect.getOwnPropertyDescriptor(e, t);
	if (i === void 0) return void 0;
	if (i.get !== void 0 || i.set !== void 0) return accessorDescriptor(() => e[t], i.enumerable);
	if (i.configurable) return i;
	return {
		configurable: true,
		enumerable: i.enumerable,
		writable: true,
		value: i.value
	};
}
/** @internal */ var MergeView = class {
	sources;
	kinds;
	/** key → the plain leaf that owns it (later sources win), built by an
	* enumeration or once the reads have paid for it (see `resolvedTable`)
	* when every leaf has static keys; `null` when one doesn't. Until then
	* the slot counts the per-key trap reads so far. One slot rather than a
	* counter field of its own: a view is built per source per component
	* layer, and each field initializer is a measurable share of a
	* constructor that small in the lower JIT tiers. */
	table = 0;
	/** see `tableOwnKeys` / `tableDescriptor` */
	keys = void 0;
	descs = void 0;
	constructor(e, 
	/** `kinds[i]` is what `sources[i]` is (see `SourceKind`). */
	n) {
		this.sources = e;
		this.kinds = n;
	}
};
/** @internal The record behind a merge() or omit() proxy — a `MergeView`
* (flattened `sources` with their `kinds`) or an `OmitView` — or undefined
* for anything else (a plain object, a store, a foreign proxy). Two fast
* traps on a proxy (`has`, then `$RECORD`), none on a plain object. */ function viewOf(e) {
	return e && $PROXY in e ? e[$RECORD] : void 0;
}
/** @internal The resolved key table of a merge/omit view — every own key of
* the view mapped to the plain object that owns it, in merged order (a key
* at the position of the last source that carries it, see `tableSet`) — or
* undefined when it has none: a leaf is a store or a memo source, whose
* keys can change, or the object is not a view at all.
*
* This is the flat object the eager copy used to build, made lazily and
* without copying: one pass over the leaves' own keys, then every
* `get`/`has`/descriptor is one lookup plus one read of the owning leaf, and
* a consumer (`spread` rerunning its effect) walks the table instead of
* re-deriving shadowing from the leaves each time. Own keys only, as the
* copy's were: a plain source's key set is fixed once merged (keys added to
* it later are not seen — the copy didn't see them either).
*
* It is built by an ENUMERATION — the `ownKeys` trap, or a consumer asking
* for it here — or once per-key reads have paid for it (`READS_FOR_TABLE`),
* not on the first read. A per-key read has a direct answer (a walk of the
* sources, last to first, one `in` each) whose cost is the source count,
* while the table's is every key of every leaf, so the walk wins until a
* view has been read about as many times as it has keys. On the server it
* never is: a component reads its props a few times, the element enumerates
* them once through its own source walk, and the view is gone — building on
* first read there cost a component chain a table per layer (profiled on
* the Kobalte-shaped chain: a third of SSR time in the table code and its
* garbage). On the
* client a view read on every reactive rerun crosses the threshold in its
* first few updates and is one lookup per read from then on, as before.
* Once built — by a `spread`, `Object.keys`, `{...props}`, or the count —
* every trap uses it. */ function resolvedTable(e) {
	if (!e || !($PROXY in e)) return void 0;
	const n = recordOf(e);
	if (n instanceof OmitView) return omitTable(n);
	return n === void 0 ? void 0 : mergeTable(n);
}
function mergeTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.sources, r = e.kinds;
		for (let n = 0; n < t.length; n++) if (!entryHasStaticKeys(t[n], r[n])) {
			e.table = null;
			return;
		}
		n = /* @__PURE__ */ new Map();
		collectTable$1(n, e, void 0);
		e.table = n;
	}
	return n === null ? void 0 : n;
}
function collectTable$1(e, n, t) {
	const r = n.sources, i = n.kinds;
	for (let n = 0; n < r.length; n++) {
		const f = r[n];
		if (i[n] === 1) {
			if (f.kind === 4) {
				if (t === void 0) t = [f];
				else t.push(f);
				collectTable$1(e, f.source, t);
				t.pop();
				continue;
			}
			const n = f.source;
			const r = Reflect.ownKeys(n);
			for (let i = 0; i < r.length; i++) {
				const u = r[i];
				if (!isHidden(f, u) && !hiddenByAny(t, u)) tableSet(e, u, n);
			}
		} else {
			const n = Reflect.ownKeys(f);
			for (let r = 0; r < n.length; r++) {
				const i = n[r];
				if (!hiddenByAny(t, i)) tableSet(e, i, f);
			}
		}
	}
}
function hiddenByAny(e, n) {
	if (e !== void 0) {
		for (let t = e.length - 1; t >= 0; t--) if (isHidden(e[t], n)) return true;
	}
	return false;
}
function tableSet(e, n, t) {
	if (e.has(n)) e.delete(n);
	e.set(n, t);
}
function omitTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.source;
		if (e.kind === 4) {
			if (!mergeHasStaticKeys(t)) {
				e.table = null;
				return;
			}
			n = /* @__PURE__ */ new Map();
			collectTable$1(n, t, [e]);
		} else if (e.kind === 0) {
			n = /* @__PURE__ */ new Map();
			const r = Reflect.ownKeys(t);
			for (let i = 0; i < r.length; i++) {
				const f = r[i];
				if (!isHidden(e, f)) n.set(f, t);
			}
		} else {
			e.table = null;
			return;
		}
		e.table = n;
	}
	return n === null ? void 0 : n;
}
var propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
function tableOwnKeys(e, n) {
	let t = e.keys;
	if (t === void 0) {
		t = e.keys = [];
		for (const [e, r] of n) if (propertyIsEnumerable.call(r, e)) t.push(e);
	}
	return t;
}
function tableDescriptor(e, n, t) {
	const r = n.get(t);
	if (r === void 0) return void 0;
	let i = e.descs;
	if (i === void 0) i = e.descs = /* @__PURE__ */ new Map();
	let f = i.get(t);
	if (f === void 0) {
		f = sourceDescriptor(r, 0, t);
		if (f === void 0) return void 0;
		i.set(t, f);
		return f;
	}
	if (f.get !== void 0) return f;
	return {
		configurable: true,
		enumerable: f.enumerable,
		writable: f.writable,
		value: r[t]
	};
}
var READS_FOR_TABLE = 16;
function mergeReadTable(e) {
	const n = e.table;
	if (typeof n === "object") return n === null ? void 0 : n;
	if (n + 1 < READS_FOR_TABLE) {
		e.table = n + 1;
		return;
	}
	return mergeTable(e);
}
function omitReadTable(e) {
	const n = e.table;
	if (typeof n === "object") return n === null ? void 0 : n;
	if (n + 1 < READS_FOR_TABLE) {
		e.table = n + 1;
		return;
	}
	return omitTable(e);
}
function tableOf(e) {
	const n = e.table;
	return typeof n === "object" && n !== null ? n : void 0;
}
var MISSING = Symbol();
function mergeLookup(e, n) {
	const t = tableOf(e);
	if (t !== void 0) {
		const e = t.get(n);
		return e === void 0 ? MISSING : e[n];
	}
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) {
		const t = i[e];
		if (t === 0) {
			const t = r[e];
			if (n in t) return t[n];
			continue;
		}
		if (t === 1) {
			const t = r[e];
			if (isHidden(t, n)) continue;
			if (t.kind === 4) {
				const e = mergeLookup(t.source, n);
				if (e !== MISSING) return e;
				continue;
			}
			const i = viewSource(t);
			if (n in i) return i[n];
		} else {
			const i = leafOf(r[e], t);
			if (n in i) return i[n];
		}
	}
	return MISSING;
}
function mergeGet(e, n) {
	const t = mergeLookup(e, n);
	return t === MISSING ? void 0 : t;
}
function mergeHas(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return t.has(n);
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) if (sourceHas(r[e], i[e], n)) return true;
	return false;
}
function mergeDescriptor(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return tableDescriptor(e, t, n);
	const r = e.sources, i = e.kinds;
	for (let t = r.length - 1; t >= 0; t--) {
		if (!sourceHas(r[t], i[t], n)) continue;
		return sourceDescriptor(r[t], i[t], n, true) ?? accessorDescriptor(() => mergeGet(e, n));
	}
}
function mergeKeysOf(e, n, t) {
	const r = [];
	collectKeys(e, t === void 0 ? void 0 : [t], n, r, null);
	return r;
}
function collectKeys(e, n, t, r, i) {
	const f = e.sources, u = e.kinds;
	for (let e = 0; e < f.length; e++) {
		let o = f[e], c = u[e];
		let s;
		if (c === 1) {
			if (o.kind === 4) {
				if (n === void 0) n = [o];
				else n.push(o);
				collectKeys(o.source, n, t, r, i);
				n.pop();
				continue;
			}
			s = o;
			c = o.kind;
			o = o.source;
		}
		o = leafOf(o, c);
		const d = t ? ownEnumerableKeys(o) : leafKeys(o, c);
		for (let e = 0; e < d.length; e++) {
			const t = d[e];
			if (s !== void 0 && isHidden(s, t)) continue;
			if (hiddenByAny(n, t)) continue;
			addKey(r, i, t, o);
		}
	}
}
function addKey(e, n, t, r) {
	const i = e.indexOf(t);
	if (i !== -1) {
		e.splice(i, 1);
		if (n !== null) n.splice(i, 1);
	}
	e.push(t);
	if (n !== null) n.push(r);
}
function mergeEnumerableKeys(e, n) {
	const t = mergeTable(e);
	if (t === void 0) return mergeKeysOf(e, true, n);
	const r = tableOwnKeys(e, t);
	if (n === void 0) return r;
	const i = [];
	for (let e = 0; e < r.length; e++) if (!isHidden(n, r[e])) i.push(r[e]);
	return i;
}
var mergeTraps = {
	get(e, n, t) {
		if (typeof n === "symbol") {
			if (n === $PROXY) return t;
			if (n === $RECORD) return e;
			if (n === $TARGET || n === $STORE) return void 0;
		}
		const r = e.table;
		let i;
		if (typeof r !== "object") {
			if (r + 1 < READS_FOR_TABLE) {
				e.table = r + 1;
				const t = e.sources, i = e.kinds;
				for (let r = t.length - 1; r >= 0; r--) {
					if (i[r] !== 0) return mergeGet(e, n);
					const f = t[r][n];
					if (f !== void 0 || n in t[r]) return f;
				}
				return;
			}
			i = mergeTable(e);
			if (i === void 0) return mergeGet(e, n);
		} else if (r === null) return mergeGet(e, n);
		else i = r;
		const f = i.get(n);
		return f === void 0 ? void 0 : f[n];
	},
	has(e, n) {
		if (n === $PROXY) return true;
		if (n === $TARGET || n === $RECORD) return false;
		const t = mergeReadTable(e);
		if (t !== void 0) return t.has(n);
		return mergeHas(e, n);
	},
	set: trueFn,
	deleteProperty: trueFn,
	getOwnPropertyDescriptor(e, n) {
		if (n === $PROXY || n === $TARGET || n === $RECORD) return void 0;
		const t = mergeReadTable(e);
		if (t !== void 0) return tableDescriptor(e, t, n);
		return mergeDescriptor(e, n);
	},
	ownKeys(e) {
		return mergeEnumerableKeys(e);
	}
};
var omitTraps = {
	get(e, n, t) {
		if (n === $PROXY) return t;
		if (n === $RECORD) return e;
		if (n === $TARGET || n === $STORE) return void 0;
		if (e.kind === 4) {
			const t = omitReadTable(e);
			if (t !== void 0) {
				const e = t.get(n);
				return e === void 0 ? void 0 : e[n];
			}
			if (isHidden(e, n)) return void 0;
			return mergeGet(e.source, n);
		}
		if (isHidden(e, n)) return void 0;
		return viewSource(e)[n];
	},
	has(e, n) {
		if (n === $PROXY) return true;
		if (n === $TARGET || n === $RECORD) return false;
		if (e.kind === 4) {
			const t = omitReadTable(e);
			if (t !== void 0) return t.has(n);
			if (isHidden(e, n)) return false;
			return mergeHas(e.source, n);
		}
		if (isHidden(e, n)) return false;
		return n in viewSource(e);
	},
	set: trueFn,
	deleteProperty: trueFn,
	getOwnPropertyDescriptor(e, n) {
		if (n === $PROXY || n === $TARGET || n === $RECORD) return void 0;
		if (e.kind === 4) {
			const t = omitReadTable(e);
			if (t !== void 0) return tableDescriptor(e, t, n);
		}
		return sourceDescriptor(e, 1, n);
	},
	ownKeys(e) {
		if (e.kind === 4) {
			const n = omitTable(e);
			if (n !== void 0) return tableOwnKeys(e, n);
			return mergeEnumerableKeys(e.source, e);
		}
		if (e.kind === 2) return sourceKeys(e, 1);
		const n = Reflect.ownKeys(viewSource(e));
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
};
/**
* Merges multiple props-like objects into a single proxy that *preserves
* reactivity*. Reads are forwarded to the right-most source that defines the
* property, so later sources override earlier ones (like `Object.assign`).
*
* Function arguments are treated as memo-backed sources — useful for passing
* derived defaults whose computation should track reactively.
*
* The result is a live VIEW of its sources, never a copy: creating it costs
* nothing per key, every read goes to the source that owns the key (a getter
* runs there, a data property is read live), and writing to it is a no-op.
* A single non-function source is returned as is. To own a mutable object,
* copy it: `{ ...merged }` snapshots the current values.
*
* Use this in component bodies to merge defaults / overrides without losing
* Solid's per-property tracking.
*
* Reading props, here and anywhere: a prop's getter is defined only for a
* read through its own object (`props.x`, `{ ...props }`, `Reflect.get`,
* these views). Forwarding its descriptor onto another object and reading it
* there is not supported — the compiler's server-side props keep their state
* on the instance, so the getter needs its object as receiver. A copy that
* must stay live defines its own getter that reads through the source, as
* the no-Proxy paths of merge() and omit() do.
*
* @example
* ```tsx
* function Button(_props: { label: string; type?: string; disabled?: boolean }) {
*   const props = merge({ type: "button", disabled: false }, _props);
*
*   return <button type={props.type} disabled={props.disabled}>{props.label}</button>;
* }
* ```
*/ function merge(...e) {
	if (e.length === 1 && typeof e[0] !== "function") return e[0];
	const n = new Array(e.length);
	const t = new Array(e.length);
	let r = 0;
	let i = void 0;
	let f = 0;
	for (let u = 0; u < e.length; u++) {
		const o = e[u];
		if (!o) continue;
		f++;
		i = o;
		if (typeof o === "function") {
			n[r] = createMemo$1(o);
			t[r++] = 3;
			continue;
		}
		if ($PROXY in o) {
			const e = recordOf(o);
			if (e instanceof MergeView) for (let i = 0; i < e.sources.length; i++) {
				n[r] = e.sources[i];
				t[r++] = e.kinds[i];
			}
			else if (e !== void 0) {
				n[r] = e;
				t[r++] = 1;
			} else {
				n[r] = o;
				t[r++] = 2;
			}
			continue;
		}
		n[r] = o;
		t[r++] = 0;
	}
	if (r !== n.length) {
		n.length = r;
		t.length = r;
	}
	if (SUPPORTS_PROXY) {
		if (f === 1 && typeof i !== "function") return i;
		return new Proxy(new MergeView(n, t), mergeTraps);
	}
	const u = Object.create(null);
	let o = false;
	let c = n.length - 1;
	for (let e = c; e >= 0; e--) {
		const t = n[e];
		if (!t) {
			e === c && c--;
			continue;
		}
		const r = Object.getOwnPropertyNames(t);
		for (let n = r.length - 1; n >= 0; n--) {
			const i = r[n];
			if (i === "__proto__" || i === "constructor") continue;
			if (!u[i]) {
				o = o || e !== c;
				const n = Object.getOwnPropertyDescriptor(t, i);
				u[i] = n.get ? {
					enumerable: true,
					configurable: true,
					get: n.get.bind(t)
				} : n;
			}
		}
	}
	if (!o) return n[c];
	const s = {};
	const d = Object.keys(u);
	for (let e = d.length - 1; e >= 0; e--) {
		const n = d[e], t = u[n];
		if (t.get) Object.defineProperty(s, n, t);
		else s[n] = t.value;
	}
	return s;
}
function omit(e, ...n) {
	let t = n.length === 1 && typeof n[0] === "function" ? n[0] : n;
	if (SUPPORTS_PROXY) {
		let n = e;
		let r = 0;
		if (typeof e === "function") r = 3;
		else if ($PROXY in e) {
			r = 2;
			const i = recordOf(e);
			if (i instanceof OmitView) {
				n = i.source;
				r = i.kind;
				t = combineHidden(i.hidden, t);
			} else if (i !== void 0) {
				n = i;
				r = 4;
			}
		}
		return new Proxy(new OmitView(n, r, t), omitTraps);
	}
	const r = {};
	const i = Object.getOwnPropertyNames(e);
	const f = typeof t === "function" ? t : t.length > 4 && i.length > t.length ? ((e) => (n) => e.has(n))(new Set(t)) : (e) => t.includes(e);
	for (const n of i) if (!f(n)) {
		const t = Object.getOwnPropertyDescriptor(e, n);
		if (!t.get && !t.set && t.enumerable && t.writable && t.configurable) r[n] = t.value;
		else if (t.get || t.set) Object.defineProperty(r, n, {
			enumerable: t.enumerable,
			configurable: true,
			get: t.get && t.get.bind(e),
			set: t.set && t.set.bind(e)
		});
		else Object.defineProperty(r, n, t);
	}
	return r;
}
// node_modules/.pnpm/solid-js@2.0.6/node_modules/solid-js/dist/solid.js
var IS_DEV = false;
function createContext(defaultValue, options) {
	function provider(props) {
		const value = props.value;
		const c = createMemo$1((p) => (p || setContext(provider, value), props.children), { lazy: true });
		return createMemo$1((p) => (p || setContext(provider, value), flatten(c())), {
			lazy: true,
			sync: true
		});
	}
	provider.id = Symbol(options && options.name || "");
	provider.defaultValue = defaultValue;
	return provider;
}
function useContext(context) {
	return getContext(context);
}
var sharedConfig$1 = {
	hydrating: false,
	registry: void 0,
	done: false
};
function isHydrating$1() {
	return sharedConfig$1.hydrating && (!sharedConfig$1.isClaiming || sharedConfig$1.isClaiming());
}
var _lazyHydrationLookup;
var createMemo = (...args) => {
	return createMemo$1(...args);
};
var createSignal = createSignal$1;
var createErrorBoundary = (...args) => createErrorBoundary$1(...args);
var createRoot = createRoot$1;
var createRenderEffect = createRenderEffect$1;
var createEffect = (...args) => createEffect$1(...args);
var createLoadingBoundary = (fn, fallback, options) => createLoadingBoundary$1(fn, fallback, options);
function createComponent(Comp, props, name, loc) {
	return untrack(() => Comp(props || {}));
}
function lazy(fn, options, moduleUrl) {
	const exportName = options?.export;
	let comp;
	let p;
	const load = () => {
		if (p) return p;
		const cur = p = fn();
		cur.then((mod) => {
			comp = () => exportName ? mod[exportName] : mod.default;
		}, () => {
			if (p === cur) p = void 0;
		});
		return cur;
	};
	const wrap = (props) => {
		if (sharedConfig$1.hydrating) comp = _lazyHydrationLookup(comp, moduleUrl, exportName);
		let local = comp;
		if (!local) {
			load();
			local = createMemo$1(() => {
				return load().then((mod) => exportName ? mod[exportName] : mod.default);
			});
		}
		let Comp;
		return createMemo$1(() => (Comp = (comp || local)()) ? createComponent(Comp, props) : "", { sync: true });
	};
	wrap.preload = load;
	wrap.moduleUrl = moduleUrl;
	return wrap;
}
var narrowedError = (name) => {
	throw `Stale read from <${name}>.`;
};
function Show(props) {
	const keyed = props.keyed;
	const conditionValue = createMemo$1(() => props.when, void 0);
	const condition = keyed ? conditionValue : createMemo$1(conditionValue, {
		equals: (a, b) => !a === !b,
		sync: true
	});
	return createMemo$1(() => {
		const c = condition();
		if (c) {
			const child = props.children;
			return typeof child === "function" && child.length > 0 ? keyed ? untrack(() => child(c), IS_DEV) : untrack(() => child(() => {
				condition() || narrowedError("Show");
				return conditionValue();
			}), IS_DEV) : child;
		}
		return props.fallback;
	}, { sync: true });
}
function Errored(props) {
	return createErrorBoundary(() => props.children, (err, reset) => {
		const f = props.fallback;
		return typeof f === "function" ? f(err, reset) : f;
	});
}
function Loading(props) {
	return createLoadingBoundary(() => props.children, () => props.fallback, "on" in props ? { on: () => props.on } : void 0);
}
// node_modules/.pnpm/solid-js@2.0.6/node_modules/solid-js/dist/internal.js
var heldRead = heldRead$1;
var sharedConfig = sharedConfig$1;
// node_modules/.pnpm/@solidjs+web@2.0.6_solid-js@2.0.6/node_modules/@solidjs/web/dist/web.js
var DOMWithState = {
	INPUT: {
		value: 1,
		defaultValue: 2,
		checked: 1,
		defaultChecked: 2
	},
	SELECT: { value: 1 },
	OPTION: {
		value: 1,
		selected: 1,
		defaultSelected: 2
	},
	TEXTAREA: {
		value: 1,
		defaultValue: 2
	},
	VIDEO: {
		muted: 1,
		defaultMuted: 2
	},
	AUDIO: {
		muted: 1,
		defaultMuted: 2
	}
};
var ChildProperties = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]);
var $$SLOT = /*#__PURE__*/ Symbol("slot");
var $$INDEX = /*#__PURE__*/ Symbol("index");
var $$HOST = /*#__PURE__*/ Symbol("host");
var DelegatedEvents = /*#__PURE__*/ new Set([
	"beforeinput",
	"click",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
]);
var Namespaces = {
	svg: "http://www.w3.org/2000/svg",
	mathml: "http://www.w3.org/1998/Math/MathML",
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
};
var transparentOptions = {
	transparent: true,
	sync: true
};
var syncOptions = { sync: true };
function effect(fn, effectFn, options) {
	createRenderEffect(fn, effectFn, options ? {
		sync: true,
		...options,
		transparent: !options.scope
	} : transparentOptions);
}
function memo(fn) {
	return getOwner() ? createMemo(() => fn(), syncOptions) : fn;
}
function reconcileArrays(parentNode, a, b, marker) {
	let bLength = b.length, aEnd = a.length, bEnd = bLength, aStart = 0, bStart = 0, stamped, after, index, anchor;
	while (aStart < aEnd && a[aStart] === b[bStart]) {
		aStart++;
		bStart++;
	}
	if (aStart === aEnd && bStart === bEnd) return;
	const mv = parentNode.moveBefore && parentNode.isConnected;
	const slot = marker || parentNode;
	const insert = (n, ref) => {
		mv && n.isConnected ? parentNode.moveBefore(n, ref) : parentNode.insertBefore(n, ref);
		if (marker || n[$$SLOT]) n[$$SLOT] = slot;
	};
	if (!aEnd) {
		for (const n of b) insert(n, marker);
		return;
	}
	const isLive = (n) => n && n.parentNode === parentNode && (!(n = n[$$SLOT]) || n === slot);
	const ref = (k) => {
		while (k < bLength && !isLive(b[k])) k++;
		return b[k] || (after && after.parentNode !== parentNode ? marker || null : after);
	};
	after = isLive(anchor = a[aEnd - 1]) ? anchor.nextSibling : marker || null;
	while (aStart < aEnd || bStart < bEnd) {
		if (a[aStart] === b[bStart]) {
			aStart++;
			bStart++;
			continue;
		}
		while (aEnd > aStart && bEnd > bStart && a[aEnd - 1] === b[bEnd - 1]) {
			aEnd--;
			bEnd--;
		}
		if (aEnd === aStart) {
			anchor = ref(bEnd);
			while (bStart < bEnd) insert(b[bStart++], anchor);
		} else if (!isLive(anchor = a[aStart])) aStart++;
		else if (b[bStart] === a[aEnd - 1] && (anchor === b[bEnd - 1] || !stamped && anchor === b[bStart + 1] && a[aStart + 1] === b[bStart + 2])) do {
			insert(a[--aEnd], anchor);
			bStart++;
		} while (aStart < aEnd - 1 && bStart < bEnd && anchor === b[bEnd - 1] && b[bStart] === a[aEnd - 1]);
		else if (bStart < bEnd && anchor === b[bEnd - 1] && a[aStart + 1] !== b[bEnd - 2] && isLive(b[bStart]) && isLive(a[aEnd - 1])) {
			insert(anchor, ref(bEnd));
			aStart++;
			bEnd--;
		} else {
			if (!stamped) {
				stamped = 1;
				for (index = bStart; index < bEnd;) b[index][$$INDEX] = index++;
			}
			if ((index = anchor[$$INDEX]) >= 0 && b[index] === anchor) {
				if (bStart < index && index < bEnd) {
					let i = aStart, sequence = 1;
					while (++i < aEnd && i < bEnd && a[i] === b[index + sequence]) sequence++;
					if (sequence > index - bStart) while (bStart < index) insert(b[bStart++], anchor);
					else {
						const newNode = b[bStart++];
						aStart++;
						mv ? insert(newNode, anchor) : parentNode.replaceChild(newNode, anchor);
						if (marker || newNode[$$SLOT]) newNode[$$SLOT] = slot;
					}
				} else aStart++;
			} else {
				anchor.remove();
				aStart++;
			}
		}
	}
}
var HEAD_ELIGIBLE_TAGS = /* @__PURE__ */ new Set([
	"title",
	"meta",
	"link",
	"style",
	"script",
	"base"
]);
var HEAD_ATTR_NAME = /^[a-zA-Z_][a-zA-Z0-9_:.-]*$/;
var RESOURCE_LINK_RELS = /* @__PURE__ */ new Set([
	"preload",
	"modulepreload",
	"prefetch",
	"preconnect",
	"dns-prefetch",
	"stylesheet"
]);
var RESOURCE_QUALIFIERS = [
	"as",
	"crossorigin",
	"type",
	"media",
	"imagesrcset",
	"imagesizes"
];
var STYLESHEET_FETCH_META = /* @__PURE__ */ new Set([
	"crossorigin",
	"integrity",
	"referrerpolicy",
	"fetchpriority"
]);
function evalHeadValue(v) {
	return typeof v === "function" ? v() : v;
}
function evalHeadProps(props, presets) {
	const out = {};
	for (const name in props) out[name] = presets && name in presets ? presets[name] : evalHeadValue(props[name]);
	return out;
}
function classifyHeadTag(desc) {
	const tag = desc.tag;
	if (tag === "link") {
		const rel = evalHeadValue(desc.props && desc.props.rel);
		return {
			resource: RESOURCE_LINK_RELS.has(rel),
			rel
		};
	}
	if (tag === "style") return { resource: !!(desc.props && "href" in desc.props) };
	if (tag === "script") return { resource: !!(desc.props && "src" in desc.props) };
	return { resource: false };
}
function qualifierValue(name, value) {
	if (value == null || value === false) return null;
	if (name === "imagesrcset" || name === "imagesizes") return typeof value === "string" && value !== "" ? value : null;
	const v = value === true ? "" : String(value);
	if (name === "as") return asciiLowerCase(v);
	if (name !== "crossorigin") return v;
	return v.length === 15 && v.toLowerCase() === "use-credentials" ? v.toLowerCase() : "anonymous";
}
function asciiLowerCase(value) {
	return value.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 32));
}
var JSON_SCRIPT_TYPE = /^(?:importmap|speculationrules)$|^[\t\n\r ]*(?:application\/json|text\/json|[\w!#$%&'*+.^`|~-]+\/[\w!#$%&'*+.^`|~-]*\+json)[\t\n\r ]*(?:;|$)/i;
function headBodyText(tag, props, text) {
	return tag === "script" && JSON_SCRIPT_TYPE.test(String(props.type)) ? text.replace(/</g, "\\u003C") : text;
}
function resourceIdentity(tag, props) {
	const url = String(props.href || props.src || "");
	let id = "res:" + tag + ":" + (props.rel || "") + ":" + url.length + ":" + url;
	for (let i = 0; i < RESOURCE_QUALIFIERS.length; i++) {
		const q = RESOURCE_QUALIFIERS[i];
		const value = qualifierValue(q, props[q]);
		if (value !== null) id += ":" + q + "=" + value.length + ":" + value;
	}
	return id;
}
function replaceableIdentity(tag, props, key, unique) {
	if (tag === "title") return "title";
	if (tag === "base") return "base";
	if (tag === "meta" && props.charset != null) return "charset";
	if (key != null) return tag + ":key:" + key;
	if (tag === "meta") {
		for (const ns of [
			"name",
			"property",
			"http-equiv"
		]) if (props[ns] != null) return "meta:" + ns + ":" + props[ns] + (props.media != null ? ":media=" + props.media : "");
		return unique;
	}
	if (tag === "link") {
		const rel = props.rel || "";
		if (rel === "icon" || rel === "apple-touch-icon") return "link:" + rel + (props.sizes != null ? ":sizes=" + props.sizes : "") + (props.type != null ? ":type=" + props.type : "");
		return "link:" + rel + ":" + (props.href || "");
	}
	return unique;
}
function resolveHead(groups) {
	const winners = /* @__PURE__ */ new Map();
	const sorted = groups.slice().sort((a, b) => a.seq - b.seq);
	for (let i = 0; i < sorted.length; i++) {
		const group = sorted[i];
		const byIdentity = /* @__PURE__ */ new Map();
		for (let j = 0; j < group.tags.length; j++) {
			const t = group.tags[j];
			let list = byIdentity.get(t.identity);
			if (!list) byIdentity.set(t.identity, list = []);
			list.push(t);
		}
		for (const [identity, tags] of byIdentity) if (identity === "title") winners.set(identity, {
			seq: group.seq,
			tags: [tags[tags.length - 1]]
		});
		else winners.set(identity, {
			seq: group.seq,
			tags
		});
	}
	return winners;
}
var SERVER_FUNCTION_METADATA = Symbol.for("solid.ServerFunctionMetadata");
function getServerFunctionMetadata(fn) {
	if (typeof fn !== "function") return void 0;
	return fn[SERVER_FUNCTION_METADATA] || void 0;
}
function isServerFunction(fn) {
	return typeof fn === "function" && !!fn[SERVER_FUNCTION_METADATA];
}
var SERVER_FUNCTION_RPC = Symbol.for("solid.ServerFunctionRPC");
function getServerFunctionRPC() {
	return globalThis[SERVER_FUNCTION_RPC];
}
var assetGates = /* @__PURE__ */ new WeakMap();
var waitAsset = (promise) => {
	let gate = assetGates.get(promise);
	if (!gate) {
		runWithOwner(null, () => {
			gate = createMemo(() => promise, { transparent: true });
		});
		assetGates.set(promise, gate);
	}
	gate();
};
var EVENT_KEY = "_$$";
var $$EVENT_OWNER = "_$SOLID_EVENT_OWNER";
var $$EVENT_TUPLE = Symbol();
var hasOwn = Object.prototype.hasOwnProperty;
var INNER_OWNED = {};
var delegatedEvents = /* @__PURE__ */ new Set();
var delegatedContainers = /* @__PURE__ */ new Map();
function voidFn() {}
var getRequestEvent = voidFn;
function takeHydrationValue(key) {
	const registry = globalThis._$HY && globalThis._$HY.r;
	if (!registry || !(key in registry)) return;
	const v = registry[key];
	delete registry[key];
	if (v !== null && typeof v === "object" && typeof v.then === "function") {
		if (v.s === 1) return {
			status: "resolved",
			value: v.v
		};
		if (v.s === 2) {
			v.then(void 0, voidFn);
			return {
				status: "rejected",
				error: v.v
			};
		}
		return {
			status: "pending",
			promise: v
		};
	}
	return {
		status: "resolved",
		value: v
	};
}
function hasServerLinkState() {
	const registry = globalThis._$HY && globalThis._$HY.r;
	return !!registry && registry.links === 1;
}
function render(code, element, init, options = {}) {
	let disposer;
	registerDelegatedRoot(element);
	try {
		createRoot((dispose) => {
			disposer = dispose;
			if (options.onError) getOwner()[ROOT_ERROR_HOOK] = options.onError;
			const tree = code();
			if (element === document) effect(() => flatten(tree), () => {});
			else insert(element, () => tree, element.firstChild ? null : void 0, init, {
				...options.insertOptions,
				schedule: true
			});
		}, { id: options.renderId });
		flush();
	} catch (err) {
		if (disposer) disposer();
		unregisterDelegatedRoot(element);
		throw err;
	}
	return () => {
		disposer();
		unregisterDelegatedRoot(element);
		element.textContent = "";
	};
}
function create(html, bypassGuard, flag) {
	const t = document.createElement("template");
	t.innerHTML = html;
	const node = t.content.firstChild;
	return flag === 2 ? node.firstChild : node;
}
function template(html, flag) {
	let node;
	const fn = (bypassGuard) => (node || (node = create(html, bypassGuard, flag)), flag === 1 ? document.importNode(node, true) : node.cloneNode(true));
	return fn;
}
function delegateEvents(eventNames) {
	for (const name of eventNames) if (!delegatedEvents.has(name)) {
		delegatedEvents.add(name);
		delegatedContainers.forEach((state, container) => attachDelegatedEvent(name, container, state));
	}
}
function registerDelegatedRoot(root) {
	registerDelegatedContainer(root, root);
}
function unregisterDelegatedRoot(root) {
	unregisterDelegatedContainer(root, root);
}
function registerDelegatedContainer(container, owner = container) {
	if (!container || !owner) return;
	let state = delegatedContainers.get(container);
	if (!state) delegatedContainers.set(container, state = {
		owners: /* @__PURE__ */ new Map(),
		handlers: /* @__PURE__ */ new Map()
	});
	state.owners.set(owner, (state.owners.get(owner) || 0) + 1);
	delegatedEvents.forEach((name) => attachDelegatedEvent(name, container, state));
}
function unregisterDelegatedContainer(container, owner = container) {
	const state = delegatedContainers.get(container);
	if (!state) return;
	const count = state.owners.get(owner);
	if (count > 1) state.owners.set(owner, count - 1);
	else state.owners.delete(owner);
	if (state.owners.size) return;
	state.handlers.forEach((handler, name) => {
		container.removeEventListener(name, resetDelegatedEvent, true);
		container.removeEventListener(name, handler);
	});
	delegatedContainers.delete(container);
}
function resetDelegatedEvent(e) {
	delete e[$$EVENT_OWNER];
}
function attachDelegatedEvent(name, container, state) {
	if (state.handlers.has(name)) return;
	const handler = (e) => eventHandler(e, container, state);
	state.handlers.set(name, handler);
	container.addEventListener(name, resetDelegatedEvent, true);
	container.addEventListener(name, handler);
}
function dispatchAsInteraction(e, fn) {
	return fn();
}
function getDelegatedRoot(node) {
	while (node) {
		if (delegatedContainers.get(node)?.owners.has(node)) return node;
		node = parentOf(node);
	}
}
var shadowHost = (node) => node.nodeType === 11 ? node.host : void 0;
var parentOf = (node) => node._$host || node.parentNode || shadowHost(node);
function findOwner(node, state) {
	let distance = 0;
	while (node) {
		if (state.owners.has(node)) return {
			owner: node,
			distance
		};
		distance++;
		node = parentOf(node);
	}
}
var claimHandlers = null;
var claimAttributeSets = [];
var CLAIM_SEAM = Symbol.for("solid.element-claims");
function registerElementClaim(handler, options) {
	(claimHandlers || (claimHandlers = globalThis[CLAIM_SEAM] = [])).push(handler);
	claimAttributeSets.push(options?.attributes || ["href", "action"]);
	return () => {
		const index = claimHandlers.indexOf(handler);
		if (index > -1) {
			claimHandlers.splice(index, 1);
			claimAttributeSets.splice(index, 1);
		}
	};
}
function runClaimHandlers(handlers, node) {
	for (let i = 0; i < handlers.length; i++) handlers[i](node);
}
function reclaimAttribute(node, name) {
	if (claimHandlers !== null && node._$claimed && claimAttributeSets.some((set) => set.includes(name.slice(name.indexOf(":") + 1)))) runClaimHandlers(claimHandlers, node);
}
function claimElement(node, owner) {
	if (claimHandlers !== null && !node._$claimed) {
		node._$claimed = true;
		if (owner === void 0) runClaimHandlers(claimHandlers, node);
		else runWithOwner(owner, () => runClaimHandlers(claimHandlers, node));
	}
	return node;
}
function setAttribute(node, name, value) {
	if (isHydrating(node)) return;
	const selectMultiple = name === "multiple" && node.localName === "select";
	if (value == null || value === false) node.removeAttribute(name);
	else {
		node.setAttribute(name, value === true ? "" : value);
		if (selectMultiple && !node._$multiple) {
			const options = node.options;
			for (let i = 0; i < options.length; i++) if (options[i].defaultSelected) options[i].selected = true;
		}
	}
	if (selectMultiple) node._$multiple = true;
	reclaimAttribute(node, name);
}
function setAttributeNS(node, namespace, name, value) {
	if (isHydrating(node)) return;
	if (value == null || value === false) node.removeAttributeNS(namespace, name.indexOf(":") > -1 ? name.split(":").pop() : name);
	else node.setAttributeNS(namespace, name, value === true ? "" : value);
	reclaimAttribute(node, name);
}
function className(node, value, prev) {
	if (typeof value === "number") value = "" + value;
	if (typeof prev === "number") prev = "" + prev;
	if (isHydrating(node)) {
		node._$classes = value && typeof value === "object" ? classListToObject(value) : void 0;
		return;
	}
	if (value == null || value === false) {
		if (prev || node._$classes) {
			node.removeAttribute("class");
			node._$classes = void 0;
		}
		return;
	}
	if (typeof value === "string") {
		if (node._$classes) node._$classes = void 0;
		value !== prev && node.setAttribute("class", value);
		return;
	}
	let applied;
	if (typeof prev === "string") {
		applied = {};
		node.removeAttribute("class");
	} else applied = node._$classes || classListToObject(prev || {});
	value = classListToObject(value);
	const classKeys = Object.keys(value);
	const prevKeys = Object.keys(applied);
	let i, len;
	for (i = 0, len = prevKeys.length; i < len; i++) {
		const key = prevKeys[i];
		if (!key || key === "undefined" || hasOwn.call(value, key)) continue;
		node.classList.remove(key);
	}
	for (i = 0, len = classKeys.length; i < len; i++) {
		const key = classKeys[i], classValue = !!value[key];
		if (!key || key === "undefined" || applied[key] === classValue || !classValue) continue;
		node.classList.add(key);
	}
	node._$classes = value;
}
function addEvent(node, name, handler, delegate) {
	if (delegate) {
		const key = EVENT_KEY + name;
		let data;
		if (Array.isArray(handler)) {
			data = handler[1];
			node[key] = handler[0];
		} else node[key] = handler;
		node[`${key}Data`] = data;
		return;
	}
	if (Array.isArray(handler)) {
		const handlerFn = handler[0];
		const listener = (e) => handlerFn.call(node, handler[1], e);
		listener[$$EVENT_TUPLE] = handler;
		node.addEventListener(name, listener);
		return listener;
	}
	node.addEventListener(name, handler, typeof handler !== "function" && handler);
	return handler;
}
function style(node, value, prev) {
	if (isHydrating(node)) return;
	if (!value) {
		if (prev || node._$styles) {
			setAttribute(node, "style");
			node._$styles = void 0;
		}
		return;
	}
	const nodeStyle = node.style;
	if (typeof value === "string") {
		node._$styles = void 0;
		return nodeStyle.cssText = value;
	}
	if (typeof prev === "string") {
		nodeStyle.cssText = "";
		prev = void 0;
	}
	let applied = node._$styles;
	if (!applied) applied = node._$styles = prev ? { ...prev } : {};
	let v, s;
	for (s in applied) if (!hasOwn.call(value, s) || value[s] == null) {
		nodeStyle.removeProperty(s);
		delete applied[s];
	}
	for (s in value) {
		if (!hasOwn.call(value, s)) continue;
		v = value[s];
		if (v != null && v !== applied[s]) {
			nodeStyle.setProperty(s, v);
			applied[s] = v;
		}
	}
}
function readShallow(value) {
	if (value === null || typeof value !== "object") return value;
	if (Array.isArray(value)) return value.map(readShallow);
	if (value[$PROXY] !== value) return value;
	const keys = Reflect.ownKeys(value);
	const out = {};
	for (let i = 0; i < keys.length; i++) {
		const k = keys[i];
		if (typeof k === "string") out[k] = value[k];
	}
	return out;
}
function spread(node, props, skipChildren, skip, name, loc) {
	const prevProps = {};
	const owner = claimHandlers !== null && (node.localName === "a" || node.localName === "form") ? getOwner() : void 0;
	let held = 0;
	const apply = (newProps) => {
		const r = newProps.ref;
		if (r !== prevProps.ref && (typeof r === "function" || Array.isArray(r))) ref(() => r, node);
		spreadHeld = held;
		assign(node, newProps, true, prevProps, true);
		spreadHeld = 0;
		if (owner !== void 0) claimElement(node, owner);
	};
	const read = (fn) => () => {
		const p = fn();
		held = heldRead();
		return p;
	};
	if (Array.isArray(props)) {
		effect(read(() => collectSources({}, props, void 0, skip)), apply);
		if (!skipChildren && !(skip !== void 0 && skip("children"))) insert(node, () => {
			for (let i = props.length - 1; i >= 0; i--) {
				const s = resolveSource(props[i]);
				if (s && entryHas(s, "children")) return entryGet(s, "children");
			}
		});
		return prevProps;
	}
	const collect = () => {
		const source = resolveSource(props);
		const newProps = {};
		const table = resolvedTable(source);
		if (table !== void 0) return collectTable(newProps, table, skip);
		if (source) {
			const view = viewOf(source);
			if (view instanceof OmitView) collectProps(newProps, view, 1, skip);
			else if (view !== void 0) collectSources(newProps, view.sources, view.kinds, skip);
			else collectProps(newProps, source, $PROXY in source ? 2 : 0, skip);
		}
		return newProps;
	};
	effect(read(collect), apply);
	if (!skipChildren && !(skip !== void 0 && skip("children")) && props) {
		if (typeof props !== "function" && hasStaticKeys(props)) {
			const desc = Object.getOwnPropertyDescriptor(props, "children");
			if (desc !== void 0) {
				if (desc.get === void 0) insert(node, desc.value);
				else insert(node, () => props.children);
			}
		} else insert(node, () => {
			const source = resolveSource(props);
			return source && entryHas(source, "children") ? entryGet(source, "children") : void 0;
		});
	}
	return prevProps;
}
function collectTable(out, table, skip) {
	for (const [prop, leaf] of table) {
		if (typeof prop !== "string" || prop === "children") continue;
		if (skip !== void 0 && skip(prop)) continue;
		const v = leaf[prop];
		out[prop] = prop === "style" || prop === "class" ? readShallow(v) : v;
	}
	return out;
}
function resolveSource(s) {
	return typeof s === "function" ? s() : s;
}
function entryHas(s, key) {
	const view = viewOf(s);
	return view instanceof OmitView ? sourceHas(view, 1, key) : key in s;
}
function entryGet(s, key) {
	const view = viewOf(s);
	return view instanceof OmitView ? sourceGet(view, 1, key) : s[key];
}
function collectSources(out, sources, kinds, skip) {
	const resolved = [];
	const resolvedKinds = [];
	for (let i = 0; i < sources.length; i++) pushEntry(resolved, resolvedKinds, sources[i], kinds !== void 0 ? kinds[i] : 3);
	for (let i = 0; i < resolved.length; i++) collectProps(out, resolved[i], resolvedKinds[i], skip, resolved, resolvedKinds, i + 1);
	return out;
}
function pushEntry(resolved, kinds, s, kind) {
	if (kind !== 3) {
		resolved.push(s);
		kinds.push(kind);
		return;
	}
	s = resolveSource(s);
	if (!s) return;
	const view = viewOf(s);
	if (view instanceof OmitView) {
		resolved.push(view);
		kinds.push(1);
	} else if (view !== void 0) {
		const f = view.sources, k = view.kinds;
		for (let j = 0; j < f.length; j++) pushEntry(resolved, kinds, f[j], k[j]);
	} else {
		resolved.push(s);
		kinds.push($PROXY in s ? 2 : 0);
	}
}
function collectProps(out, s, kind, skip, later, laterKinds, from) {
	const keys = sourceKeys(s, kind);
	outer: for (let i = 0; i < keys.length; i++) {
		const prop = keys[i];
		if (typeof prop !== "string" || prop === "children") continue;
		if (skip !== void 0 && skip(prop)) continue;
		if (later !== void 0) {
			for (let j = from; j < later.length; j++) if (sourceHas(later[j], laterKinds[j], prop)) continue outer;
		}
		const v = sourceGet(s, kind, prop);
		out[prop] = prop === "style" || prop === "class" ? readShallow(v) : v;
	}
}
function applyRef(r, element) {
	Array.isArray(r) ? r.flat(1e400).forEach((f) => f && f(element)) : r(element);
}
function ref(fn, element) {
	const resolved = untrack(fn);
	if (resolved === void 0) return;
	runRefCallback(() => applyRef(resolved, element));
}
var SCOPE_OPTIONS = { scope: true };
var hydrationRt = null;
var selectInsert = null;
var hostRt = null;
function installHostTagging() {
	hostRt = tagHost;
}
function insert(parent, accessor, marker, current, options) {
	const multi = marker !== void 0;
	if (multi && !current) current = [];
	if (hydrationRt !== null) current = hydrationRt.claimInitial(parent, multi, current);
	if (typeof accessor !== "function") {
		accessor = normalize(accessor, current, multi, true);
		if (typeof accessor !== "function") {
			insertExpression(parent, accessor, current, marker);
			hostRt !== null && options && options.host && hostRt(accessor, options.host);
			return;
		}
	}
	if (multi && current.length === 0) {
		const placeholder = document.createTextNode("");
		parent.insertBefore(placeholder, marker);
		current = [placeholder];
	}
	let ran = false;
	effect(() => {
		if (hydrationRt !== null) current = hydrationRt.reclaimRegion(current, parent, marker);
		const value = normalize(accessor(), current, multi, true);
		const again = ran;
		ran = true;
		if (typeof value !== "function") return value;
		effect(() => (hydrationRt !== null && (current = hydrationRt.reclaimRegion(current, parent, marker)), normalize(value, current, multi)), (inner) => {
			current = insertExpression(parent, inner, current, marker);
			hostRt !== null && options && options.host && hostRt(current, options.host);
		}, again && !(options && options.schedule) ? {
			...options,
			schedule: true
		} : options);
		return INNER_OWNED;
	}, (value) => {
		if (value === INNER_OWNED) return;
		current = insertExpression(parent, value, current, marker);
		hostRt !== null && options && options.host && hostRt(current, options.host);
	}, accessor.$s ? options ? {
		...options,
		scope: true
	} : SCOPE_OPTIONS : options);
}
function assign(node, props, skipChildren, prevProps = {}, skipRef = false) {
	const nodeName = node.nodeName;
	props || (props = {});
	for (const prop in prevProps) if (!(prop in props)) {
		if (prop === "children" || prevProps[prop] === null) continue;
		prevProps[prop] = assignProp(node, prop, null, prevProps[prop], skipRef, nodeName);
	}
	for (const prop in props) {
		if (prop === "children") {
			if (!skipChildren) insertExpression(node, normalize(props.children, void 0, false));
			continue;
		}
		prevProps[prop] = assignProp(node, prop, props[prop], prevProps[prop], skipRef, nodeName);
	}
}
var ASSET_REMOVAL_GRACE = 100;
var assetRegistry = /* @__PURE__ */ new Map();
function assetEntryKey(descriptor) {
	if (descriptor.policy === "exclusive") return "x|" + descriptor.key;
	return descriptor.type === "inline-style" ? "i|" + descriptor.id : descriptor.type + "|" + descriptor.href;
}
function findAssetElement(selector, attr, value, qualifiers) {
	for (const root of [document.head || document, document]) {
		const nodes = root.querySelectorAll(selector);
		for (let i = 0; i < nodes.length; i++) {
			const el = nodes[i];
			if (el.getAttribute(attr) === value && (!qualifiers || RESOURCE_QUALIFIERS.every((name) => qualifierValue(name, qualifiers[name]) === qualifierValue(name, el.getAttribute(name))))) return el;
		}
	}
}
function setAssetAttrs(el, attrs) {
	for (const name in attrs) el.setAttribute(name, attrs[name]);
}
function mountAssetElement(descriptor) {
	let el;
	if (descriptor.type === "inline-style") {
		el = findAssetElement("style[data-asset]", "data-asset", descriptor.id);
		if (!el) {
			el = document.createElement("style");
			el.setAttribute("data-asset", descriptor.id);
			el.textContent = descriptor.content || "";
		}
	} else {
		const rel = descriptor.type === "module" ? "modulepreload" : "stylesheet";
		el = findAssetElement(`link[rel="${rel}"]`, "href", descriptor.href);
		if (!el) {
			el = document.createElement("link");
			el.rel = rel;
			el.href = descriptor.href;
		}
	}
	if (descriptor.attrs) setAssetAttrs(el, descriptor.attrs);
	if (!el.isConnected) document.head.appendChild(el);
	return el;
}
var assetLoadSettled = /*#__PURE__*/ Promise.resolve();
function trackAssetLoad(entry, adopted) {
	if (entry.loadPromise) return;
	const el = entry.element;
	let settled = el.sheet != null;
	if (!settled && adopted && typeof performance !== "undefined" && performance.getEntriesByName) settled = performance.getEntriesByName(el.href).length > 0;
	if (settled) {
		entry.loadState = "loaded";
		entry.loadPromise = assetLoadSettled;
		return;
	}
	entry.loadState = "pending";
	entry.loadPromise = new Promise((resolve) => {
		const settle = entry.settle = (state) => {
			entry.loadState = state;
			resolve();
		};
		el.addEventListener("load", () => settle("loaded"), { once: true });
		el.addEventListener("error", () => settle("errored"), { once: true });
	});
}
function warmAsset(descriptor) {
	if (descriptor.policy === "exclusive" || descriptor.type === "inline-style") return;
	const key = assetEntryKey(descriptor);
	let entry = assetRegistry.get(key);
	if (!entry) {
		entry = {
			count: 0,
			element: null,
			timer: null
		};
		assetRegistry.set(key, entry);
	}
	let adopted = true;
	if (!entry.element || !entry.element.isConnected) {
		let el = findAssetElement(`link[rel="${descriptor.type === "module" ? "modulepreload" : "stylesheet"}"]`, "href", descriptor.href);
		if (!el && descriptor.type === "style") el = findAssetElement("link[rel=\"preload\"][as=\"style\"]", "href", descriptor.href);
		if (!el) {
			adopted = false;
			el = document.createElement("link");
			if (descriptor.type === "style") {
				el.setAttribute("rel", "preload");
				el.setAttribute("as", "style");
			} else el.setAttribute("rel", "modulepreload");
			el.setAttribute("href", descriptor.href);
			if (!document.body) el.setAttribute("blocking", "render");
		}
		if (descriptor.attrs) setAssetAttrs(el, descriptor.attrs);
		if (!el.isConnected) document.head.appendChild(el);
		entry.element = el;
		entry.loadState = void 0;
		entry.loadPromise = void 0;
	}
	if (descriptor.type === "style") trackAssetLoad(entry, adopted);
	return entry;
}
function acquireAsset(descriptor) {
	const key = assetEntryKey(descriptor);
	let entry = assetRegistry.get(key);
	if (descriptor.policy === "exclusive") {
		if (!entry) {
			entry = {
				original: descriptor.get(),
				set: descriptor.set,
				writers: []
			};
			assetRegistry.set(key, entry);
		}
		const writer = { value: descriptor.value };
		entry.writers.push(writer);
		entry.set(writer.value);
		let released = false;
		return () => {
			if (released) return;
			released = true;
			const index = entry.writers.indexOf(writer);
			const wasTop = index === entry.writers.length - 1;
			entry.writers.splice(index, 1);
			if (!wasTop) return;
			if (entry.writers.length) entry.set(entry.writers[entry.writers.length - 1].value);
			else {
				entry.set(entry.original);
				assetRegistry.delete(key);
			}
		};
	}
	if (!entry) {
		entry = {
			count: 0,
			element: null,
			timer: null
		};
		assetRegistry.set(key, entry);
	}
	if (entry.timer) {
		clearTimeout(entry.timer);
		entry.timer = null;
	}
	entry.count++;
	if (!entry.element || !entry.element.isConnected) entry.element = mountAssetElement(descriptor);
	else if (descriptor.type === "style" && entry.element.getAttribute("rel") === "preload") {
		entry.element.setAttribute("rel", "stylesheet");
		entry.element.removeAttribute("as");
	}
	let released = false;
	return () => {
		if (released) return;
		released = true;
		if (--entry.count > 0) return;
		entry.timer = setTimeout(() => {
			assetRegistry.delete(key);
			entry.element && entry.element.remove();
			if (entry.loadState === "pending") entry.settle("errored");
		}, ASSET_REMOVAL_GRACE);
	};
}
var headRegistrations = null;
var headSeq = 0;
var headUid = 0;
var headOwned = null;
var headApplied = null;
var headFallbackTitle = null;
var headScheduled = false;
var headMountedResources = /* @__PURE__ */ new Set();
function initHeadRegistry() {
	if (headRegistrations) return;
	headRegistrations = [];
	headOwned = /* @__PURE__ */ new Map();
	headApplied = /* @__PURE__ */ new Map();
	setSwapHook(scheduleHeadApply);
	const t = document.querySelector("title");
	headFallbackTitle = t ? t.hasAttribute("data-dh") ? t.getAttribute("data-dhf") : t.textContent : null;
	if (globalThis._$HY) globalThis._$HY.h = applyServerHeadOps;
}
function applyServerHeadOps(ops) {
	for (let i = 0; i < ops.length; i++) {
		const op = ops[i];
		const identity = op[0] === "t" ? "title" : op[1];
		if (headOwned.has(identity)) continue;
		if (op[0] === "t") setHeadTitle(op[1]);
		else if (op[0] === "r") {
			const els = headMarkedElements(identity);
			for (let j = 0; j < els.length; j++) els[j].remove();
		} else {
			const el = document.createElement(op[2]);
			for (const name in op[3]) el.setAttribute(name, op[3][name]);
			if (op[4] != null) el.textContent = op[4];
			el.setAttribute("data-dh", identity);
			document.head.appendChild(el);
		}
	}
}
function headMarkedElements(identity) {
	const nodes = document.head.querySelectorAll("[data-dh]");
	const out = [];
	for (let i = 0; i < nodes.length; i++) if (nodes[i].getAttribute("data-dh") === identity) out.push(nodes[i]);
	return out;
}
function setHeadTitle(text) {
	let el = document.querySelector("title");
	if (!el) {
		el = document.createElement("title");
		document.head.appendChild(el);
	}
	el.textContent = text;
	el.setAttribute("data-dh", "title");
	return el;
}
function scheduleHeadApply() {
	if (headScheduled) return;
	headScheduled = true;
	queueMicrotask(flushHeadRegistry);
}
function flushHeadRegistry() {
	if (sharedConfig.hydrating) {
		setTimeout(flushHeadRegistry, 0);
		return;
	}
	headScheduled = false;
	const winners = resolveHead(headRegistrations.filter((r) => !isHidden$1(r.node)));
	for (const [identity, els] of headOwned) {
		if (winners.has(identity)) continue;
		headOwned.delete(identity);
		headApplied.delete(identity);
		if (identity === "title") {
			if (headFallbackTitle != null) {
				const el = setHeadTitle(headFallbackTitle);
				el.removeAttribute("data-dh");
				el.removeAttribute("data-dhf");
			}
		} else for (let i = 0; i < els.length; i++) els[i].remove();
	}
	for (const [identity, winner] of winners) {
		let sig = "";
		for (let i = 0; i < winner.tags.length; i++) sig += winner.tags[i].tag + JSON.stringify(winner.tags[i].props) + "|";
		if (headApplied.get(identity) === sig) continue;
		headApplied.set(identity, sig);
		if (identity === "base" || identity === "charset") continue;
		if (identity === "title") {
			const children = winner.tags[0].props.children;
			setHeadTitle(children == null ? "" : String(children));
			headOwned.set(identity, []);
			continue;
		}
		const existing = headMarkedElements(identity);
		const els = [];
		for (let i = 0; i < winner.tags.length; i++) els.push(renderHeadElement(winner.tags[i], identity, existing));
		for (let i = 0; i < existing.length; i++) if (els.indexOf(existing[i]) === -1) existing[i].remove();
		headOwned.set(identity, els);
	}
}
function createHeadElement(tag, props) {
	const el = document.createElement(tag);
	for (const name in props) {
		if (name === "children" || name === "ref" || /^on[A-Z]/.test(name)) continue;
		if (!HEAD_ATTR_NAME.test(name)) continue;
		const v = props[name];
		if (v == null || v === false) continue;
		el.setAttribute(name, v === true ? "" : String(v));
	}
	if (props.children != null) el.textContent = headBodyText(tag, props, String(props.children));
	return el;
}
function renderHeadElement(t, identity, existing) {
	for (let i = 0; i < existing.length; i++) if (headElementMatches(existing[i], t)) return existing.splice(i, 1)[0];
	const el = createHeadElement(t.tag, t.props);
	el.setAttribute("data-dh", identity);
	document.head.appendChild(el);
	return el;
}
function headElementMatches(el, t) {
	if (el.tagName.toLowerCase() !== t.tag) return false;
	for (const name in t.props) {
		if (name === "children" || name === "ref" || /^on[A-Z]/.test(name)) continue;
		if (!HEAD_ATTR_NAME.test(name)) continue;
		const v = t.props[name];
		if (v == null || v === false) {
			if (el.hasAttribute(name)) return false;
		} else if (el.getAttribute(name) !== (v === true ? "" : String(v))) return false;
	}
	const children = t.props.children;
	return (children == null ? "" : headBodyText(t.tag, t.props, String(children))) === el.textContent;
}
function mountHeadResource(tag, props) {
	const identity = resourceIdentity(tag, props);
	if (headMountedResources.has(identity)) return;
	headMountedResources.add(identity);
	const url = props.href || props.src;
	let el = null;
	if (tag === "link" && url == null && typeof props.imagesrcset === "string") el = findAssetElement(`link[rel="${props.rel}"]`, "href", null, props);
	else if (url != null) {
		if (tag === "link") el = findAssetElement(`link[rel="${props.rel}"]`, "href", url, props);
		else if (tag === "script") el = findAssetElement("script[src]", "src", url);
		else el = findAssetElement("style[href]", "href", url);
	}
	if (!el) document.head.appendChild(createHeadElement(tag, props));
}
function gateHeadResource(props) {
	const descriptor = {
		type: props.rel === "stylesheet" ? "style" : "module",
		href: props.href
	};
	let gateable = props.rel === "stylesheet" && props.href != null;
	let attrs = null;
	for (const name in props) {
		if (name === "rel" || name === "href") continue;
		if (!STYLESHEET_FETCH_META.has(name)) gateable = false;
		if (!HEAD_ATTR_NAME.test(name)) continue;
		const v = props[name];
		if (v == null || v === false) continue;
		(attrs || (attrs = {}))[name] = v === true ? "" : String(v);
	}
	if (attrs) descriptor.attrs = attrs;
	effect(() => {
		const entry = warmAsset(descriptor);
		if (gateable && !isHydrating() && entry.loadState === "pending" && typeof waitAsset === "function") waitAsset(entry.loadPromise);
	}, () => acquireAsset(descriptor));
}
function useHead(tags) {
	initHeadRegistry();
	const reg = {
		seq: -1,
		tags: null,
		node: null
	};
	const uid = ++headUid;
	effect(() => {
		reg.node = getOwner();
		let list = typeof tags === "function" ? tags() : tags;
		if (!Array.isArray(list)) list = [list];
		const replaceable = [];
		const resources = [];
		for (let i = 0; i < list.length; i++) {
			const desc = list[i];
			if (!desc || !HEAD_ELIGIBLE_TAGS.has(desc.tag)) continue;
			const cls = classifyHeadTag(desc);
			const props = evalHeadProps(desc.props || {}, cls.rel !== void 0 ? { rel: cls.rel } : void 0);
			if (cls.resource) {
				if (desc.tag === "link" && (props.rel === "stylesheet" || props.rel === "modulepreload")) gateHeadResource(props);
				else if (desc.tag === "link") mountHeadResource(desc.tag, props);
				else resources.push({
					tag: desc.tag,
					props
				});
			} else {
				const key = evalHeadValue(desc.key);
				replaceable.push({
					tag: desc.tag,
					props,
					identity: replaceableIdentity(desc.tag, props, key, "u:c" + uid + ":" + i)
				});
			}
		}
		return {
			replaceable,
			resources
		};
	}, (evaluated) => {
		for (let i = 0; i < evaluated.resources.length; i++) mountHeadResource(evaluated.resources[i].tag, evaluated.resources[i].props);
		reg.tags = evaluated.replaceable;
		if (reg.seq < 0) reg.seq = ++headSeq;
		if (headRegistrations.indexOf(reg) === -1) headRegistrations.push(reg);
		scheduleHeadApply();
		return () => {
			const idx = headRegistrations.indexOf(reg);
			if (idx > -1) headRegistrations.splice(idx, 1);
			scheduleHeadApply();
		};
	});
}
function isHydrating(node) {
	if (!sharedConfig.hydrating) return false;
	if (sharedConfig.isClaiming && !sharedConfig.isClaiming()) return false;
	if (!node || node.isConnected) return true;
	return serverComponentClaims !== null && serverComponentClaims.claimed(node);
}
var serverComponentClaims = null;
function classListToObject(classList) {
	if (Array.isArray(classList)) {
		const result = {};
		flattenClassList(classList, result);
		classList = result;
	}
	if (classList && typeof classList === "object") {
		const result = {}, keys = Object.keys(classList);
		for (let i = 0, len = keys.length; i < len; i++) {
			const key = keys[i];
			if (!classList[key]) continue;
			const classNames = key.trim().split(/\s+/);
			for (let j = 0, nameLen = classNames.length; j < nameLen; j++) classNames[j] && (result[classNames[j]] = true);
		}
		return result;
	}
	return classList;
}
function flattenClassList(list, result) {
	for (let i = 0, len = list.length; i < len; i++) {
		const item = list[i];
		if (Array.isArray(item)) flattenClassList(item, result);
		else if (typeof item === "object" && item != null) Object.assign(result, item);
		else if (typeof item !== "boolean" && (item || item === 0)) result[item] = true;
	}
}
var spreadHeld = 0;
function assignProp(node, prop, value, prev, skipRef, nodeName) {
	if (prop === "style") return style(node, value, prev), value;
	if (prop === "class") return className(node, value, prev), value;
	if (value === prev && (spreadHeld || DOMWithState[nodeName]?.[prop] !== 1)) return prev;
	if (prop === "ref") {
		if (!skipRef && value) ref(() => value, node);
		return value;
	}
	let c;
	const hasNamespace = prop.indexOf(":") > -1;
	if (!hasNamespace && prop.startsWith("on") && (c = prop.charCodeAt(2)) > 64 && c < 91) {
		const name = prop.slice(2).toLowerCase();
		const delegate = DelegatedEvents.has(name);
		if (!delegate && prev) {
			if (Array.isArray(value) && typeof prev === "function" && prev[$$EVENT_TUPLE] === value) return prev;
			node.removeEventListener(name, prev, typeof prev !== "function" && prev);
		}
		if (delegate || value) {
			const attached = addEvent(node, name, value, delegate);
			delegate && delegateEvents([name]);
			if (!delegate) return attached;
		}
	} else if (hasNamespace && prop.slice(0, 5) === "prop:" || ChildProperties.has(prop) || DOMWithState[nodeName]?.[prop]) {
		if (hasNamespace) prop = prop.slice(5);
		else if (isHydrating(node) && !(prop === "value" && value != null && nodeName === "SELECT" && !node.length)) return value;
		if (prop === "value" && nodeName === "SELECT") writeSelectValue(node, value);
		else if ((prop === "value" || prop === "defaultValue") && (nodeName === "INPUT" || nodeName === "TEXTAREA")) {
			if (value == null && /^(checkbox|radio)$/.test(node.type)) node.removeAttribute("value");
			else node[prop] = value ?? "";
		} else node[prop] = value;
		reclaimAttribute(node, prop);
	} else {
		const ns = hasNamespace && Namespaces[prop.split(":")[0]];
		if (ns) setAttributeNS(node, ns, prop, value);
		else setAttribute(node, prop, value);
	}
	return value;
}
function eventHandler(e, container, state) {
	if (hydrationRt !== null && hydrationRt.dedupEvent(e)) return;
	const prev = e[$$EVENT_OWNER];
	let resumeNode;
	if (prev) {
		if (prev === true || prev === container || !container.contains(prev)) return;
		resumeNode = prev;
	}
	const owner = state.owners.size === 1 && state.owners.has(container) ? container : findOwner(e.target, state)?.owner;
	if (!owner) return;
	if (owner === resumeNode) return;
	e[$$EVENT_OWNER] = owner;
	let node = resumeNode || e.target;
	const key = EVENT_KEY + e.type;
	const define = (name, value) => Object.defineProperty(e, name, {
		configurable: true,
		value
	});
	const handleNode = () => {
		const handler = node[key];
		if (handler && !node.disabled) {
			define("currentTarget", node);
			const data = node[`${key}Data`];
			data !== void 0 ? handler.call(node, data, e) : typeof handler === "function" ? handler.call(node, e) : handler.handleEvent(e);
			if (e.cancelBubble) return;
		}
		const host = shadowHost(node);
		host && !host._$host && node.contains(e.target) && define("target", host);
		return true;
	};
	const atOwner = () => node === owner || node.parentNode === owner;
	const walkUpTree = () => {
		while (node && handleNode() && !atOwner()) node = parentOf(node);
	};
	if (resumeNode) {
		if (resumeNode === e.target) node = parentOf(resumeNode);
		if (node && node !== owner) walkUpTree();
	} else if (e.composedPath) {
		const path = e.composedPath();
		if (path.length) {
			define("target", path[0]);
			for (let i = 0; i < path.length; i++) {
				node = path[i];
				if (!handleNode()) break;
				if (node._$host) {
					node = node._$host;
					walkUpTree();
					break;
				}
				if (atOwner()) break;
			}
		} else walkUpTree();
	} else walkUpTree();
	delete e.target;
	delete e.currentTarget;
}
function keepPending(value, current) {
	if (!sharedConfig.boundaryScopes?.size || !current?.forEach) return value;
	const items = [].concat(value ?? []);
	let kept;
	current.forEach((n, k) => {
		const at = items.indexOf(current[k - 1]) + 1;
		if (items.includes(n)) n._$u = 0;
		else if (n._$u && n.data != "" + items[at]) {
			items.splice(at, 0, n);
			kept = items;
		}
	});
	return kept || value;
}
function insertExpression(parent, value, current, marker) {
	if (hydrationRt !== null && isHydrating(parent)) {
		if (value && value !== current) {
			const arr = Array.isArray(value);
			for (const n of arr ? value : [value]) if (n && n.nodeType) {
				if (!isHydrating(n)) return current;
			} else if (arr && (typeof n === "string" || typeof n === "number")) return current;
			if (arr && Array.isArray(current) && value.every((n) => current.includes(n))) {
				current.forEach((n) => value.includes(n) || (n._$u = 1));
				return current;
			}
		}
		return value;
	}
	if (value === current) return value;
	if (hydrationRt !== null && sharedConfig.hydrating && value && value.length !== 0) {
		const tracked = [].concat(current ?? []);
		if ([].concat(value).every((n) => (n === tracked[0] && tracked.shift(), n?.parentNode === parent)) && !tracked.length) return value;
	}
	const t = typeof value;
	if (t === "string" || t === "number") {
		const tc = typeof current;
		if (tc === "string" || tc === "number") parent.firstChild.data = value;
		else if (ownsAllChildren(parent, current)) parent.textContent = value;
		else {
			removeOwnedChildren(parent, current);
			parent.insertBefore(document.createTextNode(value), parent.firstChild);
		}
	} else if (value === void 0) cleanChildren(parent, current, marker);
	else if (value.nodeType) {
		if (Array.isArray(current)) cleanChildren(parent, current, marker ?? null, value);
		else if (current != null && current.nodeType) current.parentNode === parent ? parent.replaceChild(value, current) : parent.appendChild(value);
		else if (current != null && parent.firstChild) parent.replaceChild(value, parent.firstChild);
		else parent.appendChild(value);
		if (marker || value[$$SLOT]) value[$$SLOT] = marker || parent;
	} else if (Array.isArray(value)) {
		const currentArray = Array.isArray(current);
		for (let i = 0, len = value.length; i < len; i++) {
			const item = value[i], t = typeof item;
			if (t === "string" || t === "number") {
				const prev = currentArray ? current[i] : void 0;
				if (prev && prev.nodeType === 3) {
					const last = prev._$d;
					if (last !== item && (last !== void 0 || prev.data !== "" + item)) prev.data = prev._$d = item;
					value[i] = prev;
				} else value[i] = document.createTextNode(item);
			}
		}
		if (value.length === 0) cleanChildren(parent, current, marker);
		else if (currentArray) reconcileArrays(parent, current, value, marker);
		else {
			if (current != null) cleanChildren(parent, current);
			reconcileArrays(parent, [], value);
		}
	}
	selectInsert && selectInsert(parent);
	return value;
}
function selectChange(e) {
	(e = e.currentTarget || e)._$v = null;
	e.removeEventListener("change", selectChange, true);
}
function writeSelectValue(node, value) {
	const had = node._$v && node._$v.map;
	if (value != null && value.map) had || node.addEventListener("change", selectChange, true);
	else had && node.removeEventListener("change", selectChange, true);
	const write = node._$n = (node._$n || 0) + 1;
	if (value == null) {
		node._$v = null;
		return queueMicrotask(() => node._$n === write && (node.value = value)) || (node.value = value);
	}
	node._$v = value;
	(selectInsert ||= applySelectValue)(node);
	queueMicrotask(() => selectInsert(node));
}
function applySelectValue(p) {
	p && p._$v == null && (p = p.parentNode);
	const v = p && p._$v;
	if (v == null) return;
	if (v.map) {
		const o = [...p.options];
		for (let i = 0; i < o.length; i++) o[i].selected = v.some((x) => x == o[i].value);
		v.every((x) => o.some((el) => el.value == x)) && selectChange(p);
	} else p.value = v, p.selectedIndex > -1 && p.value == v && (p._$v = null);
}
function normalize(value, current, multi, doNotUnwrap) {
	value = flatten(value, {
		skipNonRendered: true,
		doNotUnwrap
	});
	if (doNotUnwrap && typeof value === "function") return value;
	if (multi && !Array.isArray(value)) value = [value != null ? value : ""];
	if (hydrationRt !== null) value = keepPending(value, current);
	if (hydrationRt !== null && sharedConfig.hydrating && Array.isArray(value)) for (let i = 0, len = value.length; i < len; i++) {
		const item = value[i], prev = current && current[i], t = typeof item;
		if ((t === "string" || t === "number") && prev && prev.nodeType === 3 && isHydrating(prev)) value[i] = prev;
	}
	return value;
}
function hostGetter() {
	return this[$$HOST]();
}
function tagHost(value, host) {
	if (Array.isArray(value)) for (let i = 0, len = value.length; i < len; i++) tagHost(value[i], host);
	else if (value && value.nodeType && value[$$HOST] !== host) {
		value[$$HOST] = host;
		Object.defineProperty(value, "_$host", {
			get: hostGetter,
			configurable: true
		});
	}
}
function ownsAllChildren(parent, current) {
	if (current == null) return true;
	if (Array.isArray(current)) return current.length ? parent.firstChild === current[0] && parent.lastChild === current[current.length - 1] : parent.firstChild === null;
	if (current === "") return parent.firstChild === null;
	if (current.nodeType) return parent.firstChild === current && parent.lastChild === current;
	const first = parent.firstChild;
	return first !== null && first.nodeType === 3 && parent.lastChild === first;
}
function removeOwnedChildren(parent, current) {
	if (Array.isArray(current)) for (let i = 0; i < current.length; i++) {
		const el = current[i];
		if (el.parentNode === parent) el.remove();
	}
	else if (current.nodeType) {
		if (current.parentNode === parent) current.remove();
	} else {
		const first = parent.firstChild;
		if (first && first.nodeType === 3) first.remove();
	}
}
function cleanChildren(parent, current, marker, replacement) {
	if (marker === void 0) {
		if (ownsAllChildren(parent, current)) return parent.textContent = "";
		return removeOwnedChildren(parent, current);
	}
	if (current.length) {
		let inserted = false;
		for (let i = current.length - 1; i >= 0; i--) {
			const el = current[i];
			if (replacement !== el) {
				const tag = el[$$SLOT];
				const owns = el.parentNode === parent && (!tag || tag === (marker || parent));
				if (replacement && !inserted && !i) owns ? parent.replaceChild(replacement, el) : parent.insertBefore(replacement, marker);
				else if (owns) el.remove();
			} else inserted = true;
		}
	} else if (replacement) parent.insertBefore(replacement, marker);
	if (replacement && (marker || replacement[$$SLOT])) replacement[$$SLOT] = marker || parent;
}
var ENVELOPE = Symbol.for("solid.ResponseEnvelope");
function isResponseEnvelope(value) {
	return !!(value && typeof value === "object" && value[ENVELOPE]);
}
var REVALIDATE_HEADER = "X-Revalidate";
function Portal(props) {
	return runWithOwner(createOwner(), () => portalImpl(props));
}
var claimPortal;
function portalImpl(props) {
	let kids = [];
	const treeMarker = document.createTextNode(""), startMarker = document.createTextNode(""), endMarker = document.createTextNode(""), mount = () => props.mount || document.body, content = createMemo(() => {
		const prev = claimPortal;
		kids = [];
		claimPortal = (n) => kids.push(n);
		try {
			return [startMarker, props.children];
		} finally {
			claimPortal = prev;
		}
	}, {
		ssrSource: "client",
		loadingValue: void 0
	});
	claimPortal && claimPortal(startMarker);
	createRenderEffect(() => [
		mount(),
		content(),
		getOwner()
	], ([, c, owner]) => {
		const m = untrack(mount);
		m.insertBefore(endMarker, kids.find((k) => k.parentNode === m) || null);
		const dispose = runWithOwner(owner, () => createRoot((d) => {
			installHostTagging();
			insert(m, c, endMarker, void 0, { host: () => treeMarker.parentNode });
			return d;
		}));
		return () => {
			dispose();
			let c = startMarker;
			while (c) {
				const n = c.nextSibling;
				m.removeChild(c);
				if (c === endMarker) break;
				c = n;
			}
		};
	}, {
		schedule: true,
		ssrSource: "client"
	});
	createEffect(mount, () => {
		const m = untrack(mount);
		const ownerRoot = getDelegatedRoot(treeMarker);
		if (!ownerRoot || ownerRoot.contains(m)) return;
		registerDelegatedContainer(m, ownerRoot);
		return () => unregisterDelegatedContainer(m, ownerRoot);
	}, { ssrSource: "client" });
	if (sharedConfig.hydrating) return createMemo(() => treeMarker, {
		ssrSource: "client",
		loadingValue: void 0
	});
	return treeMarker;
}
// node_modules/.pnpm/@solidjs+meta@2.0.0_@solidjs+web@2.0.6_solid-js@2.0.6__solid-js@2.0.6/node_modules/@solidjs/meta/dist/index.js
var HeadGroupContext = createContext(null);
var flattenChildren = (children) => {
	if (typeof children === "function") return flattenChildren(children());
	if (Array.isArray(children)) return children.map(flattenChildren).join("");
	return children == null ? "" : String(children);
};
function headTag(tag, props, body) {
	const tagProps = omit(props, "key", "children");
	const bodyValue = body ? createMemo(() => flattenChildren(props.children)) : void 0;
	const desc = {
		tag,
		props: body ? merge(tagProps, { get children() {
			return bodyValue();
		} }) : tagProps,
		key: () => props.key
	};
	const group = useContext(HeadGroupContext);
	if (group) group(desc);
	else useHead(desc);
	return null;
}
var Title = (props) => headTag("title", props, true);
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/frontend/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// virtual:file-routes
var route0 = {
	"page": true,
	"$component": {
		"src": "src/routes/[...404].tsx?pick=default&pick=$css&lang.tsx",
		"build": () => __vitePreload(() => import("./_.404_-DpVPHxMQ.js"), []),
		"import": () => __vitePreload(() => import("./_.404_-DpVPHxMQ.js"), [])
	},
	"path": "/*404"
};
var route1 = {
	"page": true,
	"$component": {
		"src": "src/routes/login/index.tsx?pick=default&pick=$css&lang.tsx",
		"build": () => __vitePreload(() => import("./index-COIWCt2w.js"), __vite__mapDeps([0,1,2])),
		"import": () => __vitePreload(() => import("./index-COIWCt2w.js"), __vite__mapDeps([0,1,2]))
	},
	"path": "/login/"
};
var route2 = {
	"page": true,
	"$component": {
		"src": "src/routes/user/index.tsx?pick=default&pick=$css&lang.tsx",
		"build": () => __vitePreload(() => import("./index-Txz8PFNY.js"), __vite__mapDeps([3,1])),
		"import": () => __vitePreload(() => import("./index-Txz8PFNY.js"), __vite__mapDeps([3,1]))
	},
	"path": "/user/"
};
var pageRoutes = [
	{
		...route0,
		id: "/*404",
		path: "/*404"
	},
	{
		...route2,
		id: "/user/",
		path: "/user/"
	},
	{
		...route1,
		id: "/login/",
		path: "/login/"
	}
];
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/utils.js
var hasSchemeRegex = /^(?:[a-z0-9]+:)?\/\//i;
var trimPathRegex = /^\/+|(\/)\/+$/g;
var mockBase = "http://sr";
function normalizePath(path, omitSlash = false) {
	const s = path.replace(trimPathRegex, "$1");
	return s ? omitSlash || /^[?#]/.test(s) ? s : "/" + s : "";
}
/**
* Pathname stripped of search/hash and trailing slash, percent-encoded the
* way `URL` (and so `location.pathname`) reports it, lowercased — the form
* link matching compares. Raw and encoded spellings (`/café`, `/caf%C3%A9`)
* meet; escapes are never decoded, so `%2F` is not a path separator.
*/
var comparablePath = (path) => {
	const p = normalizePath(path.split(/[?#]/, 1)[0]);
	return new URL(mockBase + p).pathname.toLowerCase().replace(/\/$/, "");
};
/**
* Whether a URL path (query and hash ignored) is the router's base path or under it, on a segment
* boundary: base `/app` covers `/app`, `/app/` and `/app/x`, not `/apple`.
* Case-insensitive; no base (`""` or `/`) covers every path.
*/
function isUnderBase(pathname, base) {
	const b = base.toLowerCase().replace(/\/+$/, "");
	const p = pathname.split(/[?#]/, 1)[0].toLowerCase();
	return !b || !p || p === b || p.startsWith(b + "/");
}
/** A query string as an order-independent comparable string. */
var comparableQuery = (search) => {
	const params = new URLSearchParams(search);
	params.sort();
	return params.toString();
};
/**
* The link-state rule shared by claimed anchors and `useLinkState`, bound to
* a location so links matched against the same one share its parse. The
* returned matcher takes a link's already-resolved target (path, optional
* query and hash):
*
* - `current` — same pathname and same query (parameter order and hash aside)
* - `active` — same pathname or one under it; the router's root (`base`, or
*   `/` without one) only matches exactly, since it is a prefix of every
*   page. `end` makes every link exact-only.
*/
function linkMatcher({ pathname, search }, base, end) {
	const loc = comparablePath(pathname);
	const root = comparablePath(base);
	return (target, path = target === void 0 ? "" : comparablePath(target)) => {
		if (target === void 0) return {
			active: false,
			current: false
		};
		if (loc !== path) return {
			active: !end && path !== "" && path !== root && loc.startsWith(path + "/"),
			current: false
		};
		const hashless = target.split("#", 1)[0];
		const q = hashless.indexOf("?");
		return {
			active: true,
			current: comparableQuery(search) === comparableQuery(q < 0 ? "" : hashless.slice(q))
		};
	};
}
function resolvePath(base, path, from) {
	if (hasSchemeRegex.test(path)) return;
	const basePath = normalizePath(base);
	const fromPath = from && normalizePath(from);
	const result = path.startsWith("/") ? "" : !fromPath ? basePath : fromPath.toLowerCase().indexOf(basePath.toLowerCase()) !== 0 ? basePath + fromPath : fromPath;
	return (result || "/") + normalizePath(path, !result);
}
function invariant(value, message) {
	if (value == null) throw new Error(message);
	return value;
}
function joinPaths(from, to) {
	return normalizePath(from).replace(/\/*(\*.*)?$/g, "") + normalizePath(to);
}
/** Run a Standard Schema synchronously — the only mode search params support. */
function validateSearch(schema, raw) {
	const outcome = schema["~standard"].validate(raw);
	if (outcome instanceof Promise) throw new Error("Async Standard Schema validation is not supported for search params");
	return outcome;
}
function extractSearchParams(url) {
	const params = Object.create(null);
	url.searchParams.forEach((value, key) => {
		if (key in params) {
			if (Array.isArray(params[key])) params[key].push(value);
			else params[key] = [params[key], value];
		} else params[key] = value;
	});
	return { ...params };
}
function createMatcher(path, partial, matchFilters) {
	const [pattern, splat] = path.split("/*", 2);
	const segments = pattern.split("/").filter(Boolean);
	const len = segments.length;
	return (location) => {
		const locSegments = location.split("/");
		if (locSegments[0] === "") locSegments.shift();
		if (locSegments.length && locSegments[locSegments.length - 1] === "") locSegments.pop();
		if (locSegments.includes("")) return null;
		const lenDiff = locSegments.length - len;
		if (lenDiff < 0 || lenDiff > 0 && splat === void 0 && !partial) return null;
		const match = {
			path: len ? "" : "/",
			params: {}
		};
		const filters = matchFilters;
		for (let i = 0; i < len; i++) {
			const segment = segments[i];
			const dynamic = segment[0] === ":";
			const locSegment = dynamic ? locSegments[i] : locSegments[i].toLowerCase();
			const key = dynamic ? segment.slice(1) : segment.toLowerCase();
			let value;
			if (dynamic && matchSegment(value = decodeParam(locSegment), filters?.[key])) match.params[key] = value;
			else if (dynamic || !matchSegment(locSegment, key)) return null;
			match.path += `/${locSegment}`;
		}
		if (splat) {
			const remainder = lenDiff ? locSegments.slice(-lenDiff).map(decodeParam).join("/") : "";
			if (matchSegment(remainder, filters?.[splat])) match.params[splat] = remainder;
			else return null;
		}
		return match;
	};
}
var decodeParam = (segment) => {
	try {
		return decodeURIComponent(segment);
	} catch {
		return segment;
	}
};
var matchSegment = (input, filter) => filter === void 0 || (typeof filter === "function" ? filter(input) : Array.isArray(filter) ? filter.includes(input) : filter instanceof RegExp ? filter.test(input) : filter === input);
function scoreRoute(route) {
	const [pattern, splat] = route.pattern.split("/*", 2);
	const segments = pattern.split("/").filter(Boolean);
	return segments.reduce((score, segment) => score + (segment.startsWith(":") ? 2 : 3), segments.length - (splat === void 0 ? 0 : 1));
}
function createMemoObject(fn) {
	const map = /* @__PURE__ */ new Map();
	const owner = getOwner();
	return new Proxy({}, {
		get(_, property) {
			if (!map.has(property)) runWithOwner(owner, () => map.set(property, createMemo(() => fn()[property])));
			return map.get(property)();
		},
		getOwnPropertyDescriptor() {
			return {
				enumerable: true,
				configurable: true
			};
		},
		ownKeys() {
			return Reflect.ownKeys(fn());
		},
		has(_, property) {
			return property in fn();
		}
	});
}
function mergeSearchString(search, params) {
	const merged = new URLSearchParams(search);
	Object.entries(params).forEach(([key, value]) => {
		if (value == null || value === "" || value instanceof Array && !value.length) merged.delete(key);
		else if (value instanceof Array) {
			merged.delete(key);
			value.forEach((v) => {
				merged.append(key, String(v));
			});
		} else merged.set(key, String(value));
	});
	const s = merged.toString();
	return s ? `?${s}` : "";
}
function expandOptionals(pattern) {
	let match = /(\/?\:[^\/]+)\?/.exec(pattern);
	if (!match) return [pattern];
	let prefix = pattern.slice(0, match.index);
	let suffix = pattern.slice(match.index + match[0].length);
	const prefixes = [prefix, prefix += match[1]];
	while (match = /^(\/\:[^\/]+)\?/.exec(suffix)) {
		prefixes.push(prefix += match[1]);
		suffix = suffix.slice(match[0].length);
	}
	return expandOptionals(suffix).reduce((results, expansion) => [...results, ...prefixes.map((p) => p + expansion)], []);
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/claims.js
/**
* Claimed forms are handed to this slot instead of the claims importing the
* action module: the action side installs it on first action creation (see
* data/action.ts), where form `aria-busy` state lives, so an app that never
* creates an action never pulls the data layer in through its claims.
*/
var formClaim;
/**
* The compiler claims every `a[href]` and `form[action]` at creation, and the
* runtime re-claims on `href`/`action` writes and after a server-component
* morph changes the element. Forms go to the action layer's slot above, which
* re-applies `aria-busy` while their action is in flight. This consumer gives each router-managed anchor the link-state
* vocabulary without a wrapper component:
*
* - `aria-current="page"` — the location matches the link exactly, query
*   included (parameter order aside)
* - `data-active` — pathname exact or prefix match (the router's root, its
*   base path, exact only)
* - `data-pending` — the link is the target of an in-flight navigation;
*   opt-in through `createRouter({ links: pendingLinks })`. Without the
*   plugin, claims never read pending state and the sweep does not track it.
*
* The matching rule is `linkMatcher`, shared with `useLinkState`. The router
* only touches an `aria-current` it wrote itself: one the author set (a
* stepper's `"step"`, a static `"page"`) is left in place, current or not.
*
* Elements are claimed at creation, so late mounts (`<Show>`, `<For>`,
* portals) are correct immediately. One render effect (owned by the router)
* subscribes to the location and sweeps a registry of claimed anchors —
* anchors themselves carry no reactive machinery, just a registry entry
* removed by their creating owner's cleanup. State is applied once at claim
* so it is correct before the next navigation; re-claims (an `href` write)
* are the same one-shot untracked refresh, reading the element's current
* `href` from the DOM.
*/
function setupLinkClaims(router, explicitLinks, links) {
	const basePath = router.base.path();
	const plugin = links && links(router, basePath);
	const serverState = hasServerLinkState();
	const claimed = /* @__PURE__ */ new WeakMap();
	const registry = /* @__PURE__ */ new Set();
	function isSvg(el) {
		return el.namespaceURI === "http://www.w3.org/2000/svg";
	}
	/** The anchor's resolved URL when the router manages it, else `undefined`. */
	function managedUrl(a) {
		if (explicitLinks && !a.hasAttribute("link")) return;
		const svg = isSvg(a);
		return managedLinkUrl({
			href: svg ? a.href.baseVal : a.getAttribute("href"),
			target: svg ? a.target.baseVal : a.target,
			rel: a.getAttribute("rel"),
			download: a.hasAttribute("download"),
			link: true
		}, false, document.baseURI, window.location.origin, basePath);
	}
	const match = locationMatcher(router, basePath);
	function linkState(a) {
		router.location;
		const routing = plugin && plugin.track();
		const url = managedUrl(a);
		const target = url && url.pathname + url.search;
		const { active, current } = match(target);
		return {
			active,
			pending: !!routing && plugin.pending(target),
			current
		};
	}
	function apply(a, rec, { active, pending, current }) {
		active ? a.setAttribute("data-active", "") : a.removeAttribute("data-active");
		if (plugin) pending ? a.setAttribute("data-pending", "") : a.removeAttribute("data-pending");
		const value = a.getAttribute("aria-current");
		if (rec.owned && value !== null && value !== "page") rec.owned = false;
		else if (current) {
			if (value === null) {
				a.setAttribute("aria-current", "page");
				rec.owned = true;
			}
		} else if (rec.owned) {
			if (value !== null) a.removeAttribute("aria-current");
			rec.owned = false;
		}
	}
	const refresh = (a, rec) => untrack(() => apply(a, rec, linkState(a)));
	createRenderEffect(() => (router.location.pathname, router.location.search, plugin && plugin.track()), () => registry.forEach((a) => refresh(a, claimed.get(a))), { transparent: true });
	onCleanup(registerElementClaim((node) => {
		const name = node.nodeName.toUpperCase();
		if (name === "FORM") return formClaim;
		if (name !== "A") return;
		const a = node;
		const existing = claimed.get(a);
		if (existing) return refresh(a, existing);
		const hydrating = serverState && isHydrating$1();
		const rec = { owned: (hydrating || serverState && a.isConnected) && a.getAttribute("aria-current") === "page" && a.hasAttribute("data-active") };
		claimed.set(a, rec);
		if (getOwner()) {
			registry.add(a);
			onCleanup(() => registry.delete(a));
		}
		if (!hydrating || !rec.owned && a.getAttribute("aria-current") !== null) refresh(a, rec);
	}));
}
/** A link's resolved URL when the router manages it, else `undefined`. */
function managedLinkUrl(a, explicitLinks, page, origin, basePath) {
	if (explicitLinks && !a.link || a.target || !a.href || a.download) return;
	if (a.rel && a.rel.split(/\s+/).includes("external")) return;
	let url = void 0;
	if (!url) {
		let parsed;
		try {
			parsed = new URL(a.href, page);
		} catch {
			return;
		}
		if (parsed.origin !== origin) return;
		url = parsed;
	}
	if (!isUnderBase(url.pathname, basePath)) return;
	return url;
}
/** Matches targets against the router's location, sharing its parse until it changes. */
function locationMatcher(router, basePath) {
	let matched;
	let match;
	return (target, comparable) => {
		const location = router.location;
		const key = location.pathname + location.search;
		if (key !== matched) {
			matched = key;
			match = linkMatcher(location, basePath);
		}
		return match(target, comparable);
	};
}
/**
* Link preload strategies reach route preloading through this slot instead
* of the event wiring importing it: a strategy installs it when it runs (see
* preload.ts), so an app with no strategy and no `usePreloadRoute` never
* ships route preloading.
*/
var linkPreloader;
function setLinkPreloader(preloader) {
	linkPreloader = preloader;
}
function setupNativeEvents({ preload, explicitLinks = false, actionBase = "/_server" } = {}) {
	return (router) => {
		const basePath = router.base.path();
		const navigateFromRoute = router.navigatorFactory(router.base);
		function isSvg(el) {
			return el.namespaceURI === "http://www.w3.org/2000/svg";
		}
		function handleAnchor(evt) {
			if (evt.defaultPrevented || evt.button !== 0 || evt.metaKey || evt.altKey || evt.ctrlKey || evt.shiftKey) return;
			return findAnchor(evt);
		}
		function findAnchor(evt) {
			const a = evt.composedPath().find((el) => el instanceof Node && el.nodeName.toUpperCase() === "A");
			const url = a && anchorUrl(a);
			return url && [a, url];
		}
		/** The anchor's URL when the router manages it, else `undefined`. */
		function anchorUrl(a) {
			if (explicitLinks && !a.hasAttribute("link")) return;
			const svg = isSvg(a);
			const href = svg ? a.href.baseVal : a.href;
			if ((svg ? a.target.baseVal : a.target) || !href && !a.hasAttribute("state")) return;
			const rel = (a.getAttribute("rel") || "").split(/\s+/);
			if (a.hasAttribute("download") || rel.includes("external")) return;
			const url = new URL(href, document.baseURI);
			if (url.protocol !== "https:" && url.protocol !== "http:") return;
			if (url.origin !== window.location.origin || !isUnderBase(url.pathname, basePath)) return;
			return url;
		}
		function handleAnchorClick(evt) {
			const res = handleAnchor(evt);
			if (!res) return;
			const [a, url] = res;
			const to = router.parsePath(url.pathname + url.search + url.hash);
			const state = a.getAttribute("state");
			evt.preventDefault();
			dispatchAsInteraction(evt, () => navigateFromRoute(to, {
				resolve: false,
				replace: a.hasAttribute("replace"),
				scroll: !a.hasAttribute("noscroll"),
				state: state ? JSON.parse(state) : void 0
			}));
		}
		function handleFormSubmit(evt) {
			if (evt.defaultPrevented) return;
			const form = evt.target;
			const ref = evt.submitter && evt.submitter.hasAttribute("formaction") ? evt.submitter.getAttribute("formaction") : form.getAttribute("action");
			if (!ref || ref.startsWith("https://action/")) return;
			const url = new URL(ref, document.baseURI);
			if (!router.parsePath(url.pathname + url.search).startsWith(actionBase) || form.method.toUpperCase() !== "POST") return;
		}
		const handleSubmit = (evt) => dispatchAsInteraction(evt, () => handleFormSubmit(evt));
		delegateEvents(["click", "submit"]);
		document.addEventListener("click", handleAnchorClick);
		document.addEventListener("submit", handleSubmit);
		onCleanup(() => {
			document.removeEventListener("click", handleAnchorClick);
			document.removeEventListener("submit", handleSubmit);
		});
		if (preload && preload !== true) [].concat(preload).forEach((strategy) => strategy({
			anchor: findAnchor,
			url: anchorUrl,
			preload: (url, data) => linkPreloader(router, url, data)
		}));
	};
}
// node_modules/.pnpm/@solidjs+web@2.0.6_solid-js@2.0.6/node_modules/@solidjs/web/server-functions/dist/client.js
var UNNAMED_FLIGHT_SOURCE = "true";
var flightConfig = { consumers: /* @__PURE__ */ new Map() };
function assertFlightSource(source) {
	if (source === UNNAMED_FLIGHT_SOURCE || source === "" || source.includes(",")) throw new TypeError(`Invalid flight data source id "${source}": ids ride the ${SINGLE_FLIGHT_HEADER} header as a comma-separated list, and "true" is reserved for the unnamed registration (the bare consumer/hook signatures).`);
}
function subscribeFlightData(sourceOrConsumer, maybeConsumer) {
	const named = typeof sourceOrConsumer === "string";
	if (named) assertFlightSource(sourceOrConsumer);
	const source = named ? sourceOrConsumer : UNNAMED_FLIGHT_SOURCE;
	const consumer = named ? maybeConsumer : sourceOrConsumer;
	flightConfig.consumers.set(source, consumer);
	return () => {
		if (flightConfig.consumers.get(source) === consumer) flightConfig.consumers.delete(source);
	};
}
var REDIRECT_HEADER = "X-Server-Function-Redirect";
function decodeRedirectHeaderValue(value) {
	if (typeof value !== "string") return void 0;
	const at = value.indexOf(" ");
	if (at < 0) return void 0;
	const status = Number(value.slice(0, at));
	const url = value.slice(at + 1);
	if (!Number.isInteger(status) || !url) return void 0;
	if (status !== 301 && status !== 302 && status !== 303 && status !== 307 && status !== 308) return void 0;
	let parsed;
	try {
		parsed = new URL(url);
	} catch {
		return;
	}
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return void 0;
	return {
		status,
		url
	};
}
var SINGLE_FLIGHT_HEADER = "X-Single-Flight";
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/paths.js
var encodeParam = (value) => String(value).split("/").map(encodeURIComponent).join("/");
/**
* The global Href brand (`@solidjs/web` reads the same registry symbol).
* On a paths node it holds the logical path — the routable pathname before
* `renderPath` decorates it for display (eg. hash mode's `#` prefix) — so
* `navigate()` and `redirect()` can route the node while `toString()` keeps
* yielding the display href for the DOM.
*/
var HREF = Symbol.for("solid.Href");
/**
* Creates the runtime path proxy. It is instance-scoped: `renderPath` comes
* from the router's history adapter (eg. hash routing prefixes `#`), and
* `base` is baked into every produced path.
*/
function createPathsProxy(renderPath = (p) => p, base = "") {
	const toHref = (pathname, suffix = "") => renderPath(pathname || "/") + suffix;
	function node(pathname) {
		const build = (...args) => {
			let path = pathname;
			for (let i = 0; i < args.length; i++) {
				const arg = args[i];
				if (typeof arg === "object" && arg !== null) {
					const hash = typeof args[i + 1] === "string" ? `#${args[i + 1]}` : "";
					return toHref(path, mergeSearchString("", arg) + hash);
				}
				path += `/${encodeParam(arg)}`;
			}
			return args.length ? node(path) : toHref(path);
		};
		return new Proxy(build, { get(_, prop) {
			if (prop === "toString" || prop === Symbol.toPrimitive) return () => toHref(pathname);
			if (typeof prop === "symbol") return prop === HREF ? pathname || "/" : void 0;
			return node(`${pathname}/${prop}`);
		} });
	}
	return node(normalizePath(base));
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/serverRouteShared.js
var SERVER_ROUTE = Symbol("solid-router.serverRoute");
/** The brand carried by a route component built with `serverRouteComponent()`, if any. */
function serverRouteOf(component) {
	return component?.[SERVER_ROUTE];
}
/**
* Derive a server route's call arguments from a match: the match's params
* (this route's pattern and its ancestors' — never a child's) and the route's
* `search` schema output when one is declared. Reads `query` only when a
* schema exists, so a search-agnostic route never tracks the query string.
*/
function serverRouteArgs(route, params, query) {
	const schema = route.key?.search;
	if (schema) {
		const raw = { ...query };
		const outcome = validateSearch(schema, raw);
		return {
			params: { ...params },
			search: outcome.issues ? raw : outcome.value
		};
	}
	return { params: { ...params } };
}
var shallowEqual = (a, b) => a === b || !!a && !!b && typeof a === "object" && typeof b === "object" && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);
/**
* Structural equality for the args memo: a navigation produces fresh match
* objects even when this level's params are unchanged, and an equal call
* must not re-enter the source (and refetch).
*/
function serverRouteArgsEqual(a, b) {
	return shallowEqual(a.params, b.params) && shallowEqual(a.search, b.search);
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/routing.js
var MAX_REDIRECTS = 100;
/**
* Resolves a write against `headed`, the location the router is heading to
* — the integration's current value as its functional updater serves it, an
* unflushed write of this same tick included. `undefined` means nothing to
* write: the composer declined, or the router is already heading there (same
* `value` and `state`). The one place the no-op rule lives, for every
* integration (see `LocationWrite`).
*/
function resolveLocationWrite(headed, next) {
	const value = typeof next.value === "function" ? next.value(headed) : next.value;
	if (value === void 0 || value === headed.value && next.state === headed.state) return;
	return {
		...next,
		value
	};
}
/** Consider this API opaque and internal. It is likely to change in the future. */
var RouterContextObj = createContext();
var RouteContextObj = createContext();
function useOptionalContext(context) {
	try {
		return useContext(context);
	} catch {
		return;
	}
}
var useRouter = () => invariant(useContext(RouterContextObj), "<A> and 'use' router primitives can be only used inside a Route.");
/**
* Retrieves method to do navigation. The method accepts a path to navigate to and an optional object with the following options:
*
* - resolve (*boolean*, default `true`): resolve the path against the current route
* - replace (*boolean*, default `false`): replace the history entry
* - scroll (*boolean*, default `true`): scroll to top after navigation
* - state (*any*, default `undefined`): pass custom state to `location.state`
*
* **Note**: The state is serialized using the structured clone algorithm which does not support all object types.
*
* @example
* ```js
* const navigate = useNavigate();
*
* if (unauthorized) {
*   navigate("/login", { replace: true });
* }
* ```
*/
var useNavigate = () => useRouter().navigatorFactory();
var encodeSegment = (s) => encodeURIComponent(s).replace(/%(2B|40|3A|24|26|2C|3B|3D)/g, (m) => decodeURIComponent(m));
var lazyBoundaries = /* @__PURE__ */ new WeakMap();
var lazyTreeCounter = 0;
var [lazyTreeVersion, setLazyTreeVersion] = createSignal(0);
/** Reactive read of the lazy-subtree version — recompile compiled branches when it changes. */
function trackLazySubtrees() {
	return lazyTreeVersion();
}
function getLazyBoundary(thunk) {
	let record = lazyBoundaries.get(thunk);
	if (!record) lazyBoundaries.set(thunk, record = { thunk });
	return record;
}
/**
* Kicks (or joins) a boundary's resolution. Returns the resolved routes
* synchronously once available, the in-flight promise otherwise.
*
* Failure contract (same as solid's lazy(), 2.0.0-rc.1: the platform
* re-fetches a failed dynamic import): each client router's async boundary
* reader retains the rejection as reactive error status, so the destination
* error boundary receives it without refiring the import. The shared record
* holds that rejection through the current turn for concurrent readers, then
* clears so a later tracked retry — boundary reset() or a new navigation —
* starts a fresh import. Server records are shared across requests and hold
* nothing, so each request retries. Commit is always async — even for thunks
* returning arrays — so the version bump never writes a signal from inside a
* render computation.
*/
function resolveLazySubtree(record) {
	if (record.resolved) return record.resolved;
	if (record.error !== void 0) {
		if (!record.sweep) {
			record.sweep = true;
			queueMicrotask(() => record.error = record.sweep = void 0);
		}
		throw record.error;
	}
	return record.promise ||= Promise.resolve(record.thunk()).then((m) => {
		record.resolved = Array.isArray(m) ? m : m.default || m.routes || [];
		lazyTreeCounter++;
		setLazyTreeVersion(lazyTreeCounter);
		return record.resolved;
	}, (e) => {
		record.error = e ?? /* @__PURE__ */ new Error();
		record.sweep = true;
		queueMicrotask(() => record.error = record.sweep = void 0);
		record.promise = void 0;
		throw e;
	});
}
/**
* The unresolved boundaries in a match chain. Rendering gates on these (the
* route-states memo suspends until they land — see routers/components.tsx)
* and the server's flight collector awaits them before its preload pass.
*/
function unresolvedLazyMatches(matches) {
	const pending = [];
	for (const match of matches) if (match.route.lazy && !match.route.lazy.resolved) pending.push(match.route.lazy);
	return pending;
}
function createLazyPlaceholder(pattern, record) {
	const placeholderPattern = pattern + "/*";
	return {
		key: record,
		originalPath: "*",
		pattern: placeholderPattern,
		matcher: createMatcher(placeholderPattern),
		lazy: record
	};
}
function createRoutes(routeDef, base = "") {
	const { component, preload, children, info } = routeDef;
	const isLeaf = !children || Array.isArray(children) && !children.length;
	const shared = {
		key: routeDef,
		component,
		preload,
		info
	};
	return asArray(routeDef.path).reduce((acc, originalPath) => {
		for (const expandedPath of expandOptionals(originalPath)) {
			const path = joinPaths(base, expandedPath);
			let pattern = isLeaf ? path : path.split("/*", 1)[0];
			pattern = pattern.split("/").map((s) => /^[:*]/.test(s) ? s : encodeSegment(s)).join("/");
			acc.push({
				...shared,
				originalPath,
				pattern,
				matcher: createMatcher(pattern, !isLeaf, routeDef.matchFilters)
			});
		}
		return acc;
	}, []);
}
function createBranch(routes, index = 0) {
	return {
		routes,
		score: scoreRoute(routes[routes.length - 1]) * 1e4 - index,
		matcher(location) {
			const matches = [];
			for (let i = routes.length - 1; i >= 0; i--) {
				const route = routes[i];
				const match = route.matcher(location);
				if (!match) return null;
				matches.unshift({
					...match,
					route
				});
			}
			return matches;
		}
	};
}
function asArray(value) {
	return Array.isArray(value) ? value : [value];
}
function createBranches(routeDef, base = "", stack = [], branches = []) {
	const routeDefs = asArray(routeDef);
	for (let i = 0, len = routeDefs.length; i < len; i++) {
		const def = routeDefs[i];
		if (def && typeof def === "object") {
			if (def.path === void 0) def.path = "";
			const routes = createRoutes(def, base);
			for (const route of routes) {
				stack.push(route);
				let children = def.children;
				if (typeof children === "function") {
					const record = getLazyBoundary(children);
					if (record.resolved) children = record.resolved;
					else {
						stack.push(createLazyPlaceholder(route.pattern, record));
						branches.push(createBranch([...stack], branches.length));
						stack.pop();
						stack.pop();
						continue;
					}
				}
				const isEmptyArray = Array.isArray(children) && children.length === 0;
				if (children && !isEmptyArray) createBranches(children, route.pattern, stack, branches);
				else {
					const branch = createBranch([...stack], branches.length);
					branches.push(branch);
				}
				stack.pop();
			}
		}
	}
	return stack.length ? branches : branches.sort((a, b) => b.score - a.score);
}
function getRouteMatches(branches, location) {
	for (let i = 0, len = branches.length; i < len; i++) {
		const match = branches[i].matcher(location);
		if (match) return match;
	}
	return [];
}
function mergeParams(matches) {
	const params = {};
	for (let i = 0; i < matches.length; i++) Object.assign(params, matches[i].params);
	return params;
}
function createLocation(path, state, queryWrapper) {
	const url = createMemo((prev = new URL(mockBase)) => {
		const path_ = path();
		try {
			return new URL(path_[0] === "/" ? mockBase + path_ : path_, mockBase);
		} catch (err) {
			return prev;
		}
	}, { equals: (a, b) => a.href === b.href });
	const pathname = createMemo(() => url().pathname);
	const search = createMemo(() => url().search);
	const hash = createMemo(() => url().hash);
	const queryFn = createMemo(() => extractSearchParams(new URL(search(), mockBase)));
	return {
		get pathname() {
			return pathname();
		},
		get search() {
			return search();
		},
		get hash() {
			return hash();
		},
		get state() {
			return state();
		},
		get key() {
			return "";
		},
		query: queryWrapper ? queryWrapper(queryFn) : createMemoObject(queryFn)
	};
}
var preloadIntent;
function getIntent() {
	return preloadIntent || useOptionalContext(RouterContextObj)?.intent?.();
}
function setPreloadIntent(intent) {
	const prev = preloadIntent;
	preloadIntent = intent;
	return prev;
}
var inPreloadFn = false;
function getInPreloadFn() {
	return inPreloadFn;
}
function setInPreloadFn(value) {
	inPreloadFn = value;
}
function createRouterContext(integration, branches, getContext, options = {}) {
	let submissions;
	{
		const write = integration.signal[1];
		integration.signal[1] = (next) => (submissions && submissions[1]([]), write(next));
	}
	const { signal: [source, setSource], utils = {} } = integration;
	const parsePath = utils.parsePath || ((p) => p);
	const renderPath = utils.renderPath || ((p) => p);
	const beforeLeave = utils.beforeLeave || {};
	const basePath = resolvePath("", options.base || "");
	const initialSource = untrack(source);
	if (basePath === void 0) throw new Error(`${basePath} is not a valid base path`);
	else if (basePath && !initialSource.value) setSource({
		value: basePath,
		replace: true,
		scroll: false,
		_navigation: 1
	});
	let flushed = initialSource;
	const location = createLocation(() => (flushed = source()).value, () => source().state, utils.queryWrapper);
	const routerOwner = getOwner();
	const lazyReaders = /* @__PURE__ */ new WeakMap();
	const readLazySubtree = (record) => {
		let read = lazyReaders.get(record);
		if (!read) {
			read = runWithOwner(routerOwner, () => createMemo(() => {
				const result = resolveLazySubtree(record);
				return result instanceof Promise ? result.then(() => void 0) : void 0;
			}, { transparent: true }));
			lazyReaders.set(record, read);
		}
		return read();
	};
	const matchPath = (pathname) => getRouteMatches(branches(), options.transformUrl ? options.transformUrl(pathname) : pathname);
	const matches = createMemo(() => {
		const m = matchPath(location.pathname);
		const pending = unresolvedLazyMatches(m);
		if (pending.length) for (const boundary of pending) readLazySubtree(boundary);
		return m;
	}, void 0);
	const headedLocation = () => flushed;
	const unsettled = (change) => change._navigation !== void 0 && !!integration.settled && !integration.settled(change);
	const transitionIntent = () => {
		const head = headedLocation();
		if (!unsettled(head)) return;
		const navigation = head._navigation;
		return navigation === -1 ? "native" : navigation && navigation > 0 ? "navigate" : void 0;
	};
	const buildParams = () => mergeParams(matches());
	const wrapParams = utils.paramsWrapper ? (getParams) => utils.paramsWrapper(getParams, branches) : (getParams) => createMemoObject(getParams);
	const params = wrapParams(buildParams);
	const baseRoute = {
		pattern: basePath,
		params,
		path: () => basePath,
		outlet: () => null,
		resolvePath(to) {
			return resolvePath(basePath, to);
		}
	};
	return {
		base: baseRoute,
		location,
		params,
		wrapParams,
		intent: transitionIntent,
		_source: source,
		_owner: routerOwner,
		_routeOwner: getContext,
		_match: matchPath,
		renderPath,
		parsePath,
		navigatorFactory,
		matches,
		beforeLeave,
		singleFlight: options.singleFlight === void 0 ? true : options.singleFlight,
		get submissions() {
			return submissions ||= createSignal([], { ownedWrite: true });
		}
	};
	function navigateFromRoute(route, to, options) {
		untrack(() => {
			if (typeof to === "number") {
				if (!to) {} else if (utils.go) utils.go(to);
				return;
			}
			const { replace, resolve, scroll, state: nextState } = {
				replace: false,
				resolve: true,
				scroll: true,
				...options
			};
			const resolveTarget = (to) => {
				if (to[0] === "#") to = parsePath(to);
				if (!resolve) return resolvePath((!to || to[0] === "?") && location.pathname || "", to);
				if (to[0] === "/") return route.resolvePath(to);
				const url = new URL(to, mockBase + location.pathname + location.search + location.hash);
				return url.origin === "http://sr" ? url.pathname + url.search + url.hash : void 0;
			};
			const unroutable = (to) => /* @__PURE__ */ new Error(`Path '${to}' is not a routable path`);
			const headed = headedLocation();
			let compose;
			let resolvedTo;
			const href = typeof to !== "string" ? to[HREF] : void 0;
			if (href === void 0 && typeof to === "function") {
				const build = to;
				compose = (headed) => {
					const raw = build(headed);
					const resolved = resolveTarget(raw);
					if (resolved === void 0) throw unroutable(raw);
					return resolved;
				};
				resolvedTo = compose(headed);
			} else {
				if (typeof to !== "string") to = href || to.toString();
				resolvedTo = resolveTarget(to);
				if (resolvedTo === void 0) throw unroutable(to);
			}
			const navigationDepth = headed._navigation !== void 0 && headed._navigation > 0 && unsettled(headed) ? headed._navigation : 0;
			if (navigationDepth >= MAX_REDIRECTS) throw new Error("Too many redirects");
			if (!isUnderBase(resolvedTo, basePath)) window.location.href = resolvedTo;
			else if (!beforeLeave.current || beforeLeave.current.confirm(resolvedTo, options)) runWithOwner(null, () => setSource({
				value: compose || resolvedTo,
				state: nextState,
				replace: navigationDepth ? headed.replace : replace,
				scroll: navigationDepth ? headed.scroll : scroll,
				_navigation: navigationDepth + 1
			}));
		});
	}
	function navigatorFactory(route) {
		route = route || useOptionalContext(RouteContextObj) || baseRoute;
		return ((to, options) => navigateFromRoute(route, to, options));
	}
}
function createRouteContext(router, parent, outlet, match, matches = () => [match()]) {
	const { base, location, wrapParams } = router;
	const { pattern, component, preload } = match().route;
	const path = createMemo(() => match().path);
	const params = wrapParams(() => mergeParams(matches()));
	component?.preload?.();
	const prevInPreloadFn = inPreloadFn;
	inPreloadFn = true;
	let data;
	try {
		data = preload ? preload({
			params,
			location,
			intent: router.intent?.() || "initial"
		}) : void 0;
	} finally {
		inPreloadFn = prevInPreloadFn;
	}
	return {
		parent,
		pattern,
		params,
		path,
		outlet: () => {
			if (!component) return outlet();
			const routeProps = {
				params,
				location,
				data,
				get children() {
					return outlet();
				}
			};
			const server = serverRouteOf(component);
			if (server) {
				const args = createMemo(() => serverRouteArgs(match().route, match().params, location.query), { equals: serverRouteArgsEqual });
				return server.render(args, routeProps);
			}
			return createComponent(component, routeProps);
		},
		resolvePath(to) {
			return resolvePath(base.path(), to, path());
		}
	};
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/data/query.js
var LocationHeader = "Location";
var REDIRECT_STATUSES = /* #__PURE__ */ new Set([
	301,
	302,
	303,
	307,
	308
]);
var PRELOAD_TIMEOUT = 5e3;
var CACHE_TIMEOUT = 18e4;
var responseBodyHeaders = /* #__PURE__ */ new Set([
	"content-type",
	"content-length",
	"content-encoding",
	"transfer-encoding",
	"content-disposition",
	"content-language",
	"content-location",
	"content-range",
	"accept-ranges",
	"etag",
	"last-modified",
	"x-revalidate"
]);
var bootTime = Date.now();
var NativePromise = Promise;
var cacheMap = /* @__PURE__ */ new Map();
setInterval(() => {
	const now = Date.now();
	for (let [k, v] of cacheMap.entries()) if (!v[4].count && now - v[0] > CACHE_TIMEOUT) cacheMap.delete(k);
}, 3e5);
function getCache() {
	return cacheMap;
}
var revalidateHooks = [];
var flightHooks = [];
/** Fans a single-flight payload out to registered keyed stores (the query
* cache itself is seeded by the caller via query.set). */
function deliverFlightData(data) {
	for (const hook of flightHooks) hook(data);
}
/**
* Revalidates the given cache entry/entries.
*/
function revalidate(key, force = true) {
	const now = Date.now();
	cacheKeyOp(key, (entry) => {
		force && (entry[0] = 0);
		entry[4][1]((v) => v === now ? now + 1 : now);
	});
	const keys = key === void 0 ? void 0 : Array.isArray(key) ? key : [key];
	for (const hook of revalidateHooks) hook(keys, force);
}
function cacheKeyOp(key, fn) {
	key && !Array.isArray(key) && (key = [key]);
	for (let k of cacheMap.keys()) if (key === void 0 || matchKey(k, key)) fn(cacheMap.get(k));
}
function query(fn, name) {
	if (isServerFunction(fn) && !getServerFunctionMetadata(fn)?.method) {
		const rpc = getServerFunctionRPC();
		if (rpc) fn = rpc.GET(fn);
	}
	const cachedFn = ((...args) => {
		const cache = getCache();
		const intent = untrack(getIntent);
		const inPreloadFn = getInPreloadFn();
		const router = getOwner() ? useRouter() : void 0;
		const navigate = router && router.navigatorFactory();
		const now = Date.now();
		const key = name + hashKey(args);
		let cached = cache.get(key);
		let tracking;
		if (getObserver() && true) {
			tracking = true;
			onCleanup(() => cached[4].count--);
		}
		if (cached && cached[0] && (!intent && isHydrating$1() || cached[0] > 0 && (intent === "native" || cached[4].count || Date.now() - cached[0] < PRELOAD_TIMEOUT))) {
			const handed = cached[3] === "preload" && intent !== "preload";
			if (handed) {
				cached[0] = now;
				cached[3] = intent;
				intent === "navigate" && cached[4][1](cached[0]);
			}
			if (tracking) {
				cached[4].count++;
				cached[4][0]();
			}
			let res = cached[1];
			if (intent !== "preload") {
				res = settle(res);
				if (!handed) intent === "navigate" && cached[4][1](cached[0]);
			}
			inPreloadFn && "then" in res && res.catch(() => {});
			return res;
		}
		let res;
		let adopted = false;
		if (!intent || now - bootTime < (intent === "native" ? CACHE_TIMEOUT : PRELOAD_TIMEOUT)) {
			const entry = takeHydrationValue(key);
			if (entry) {
				adopted = true;
				res = entry.status === "pending" ? entry.promise : entry.status === "resolved" ? NativePromise.resolve(entry.value) : NativePromise.reject(entry.error);
			}
		}
		if (!adopted) res = fn(...args);
		const stamp = adopted ? bootTime : now;
		if (cached) {
			cached[0] = stamp;
			cached[1] = res;
			cached[3] = intent;
			intent === "navigate" && cached[4][1](cached[0]);
		} else {
			cache.set(key, cached = [
				stamp,
				res,
				,
				intent,
				createSignal(stamp, { ownedWrite: true })
			]);
			cached[4].count = 0;
		}
		if (tracking) {
			cached[4].count++;
			cached[4][0]();
		}
		if (intent !== "preload") res = settle(res);
		inPreloadFn && "then" in res && res.catch(() => {});
		return res;
		function settle(v) {
			let cookies = void 0;
			if (!("then" in v)) return handleResponse(false, v, cookies)(v);
			return v.then(handleResponse(false, v, cookies), handleResponse(true, v, cookies));
		}
		function handleResponse(error, source, cookies) {
			return async (v) => {
				let enveloped;
				let hasEnveloped = false;
				if (isResponseEnvelope(v)) {
					enveloped = v.value;
					hasEnveloped = true;
					v = v.response;
				}
				if (v instanceof Response) {
					const e = getRequestEvent();
					if (e) {
						const headers = e.response.headers;
						const skipCookies = cookies?.has(headers);
						for (const [key, value] of v.headers) {
							if (responseBodyHeaders.has(key)) continue;
							if (key === "set-cookie") {
								if (!skipCookies) headers.append(key, value);
							} else if (headers.get(key) !== value) headers.set(key, value);
						}
						if (!skipCookies && v.headers.has("set-cookie")) cookies?.add(headers);
					}
					if (applyServerResponse(v, router, navigate, false, e)) return new Promise(() => {});
					if (hasEnveloped) v = enveloped;
					else if (v.body) {
						const rpc = getServerFunctionRPC();
						if (rpc) {
							const decoded = await rpc.decodeResponse(v);
							if (decoded !== void 0) v = decoded;
						}
					}
				}
				if (error) {
					if (cached[1] === source) cached[0] = -1;
					throw v;
				}
				if (cached[1] === source) cached[2] = v;
				return v;
			};
		}
	});
	cachedFn.keyFor = (...args) => name + hashKey(args);
	cachedFn.key = name;
	return cachedFn;
}
query.get = (key) => {
	return getCache().get(key)[2];
};
query.set = (key, value) => {
	const cache = getCache();
	const now = Date.now();
	let cached = cache.get(key);
	if (cached) {
		cached[0] = now;
		cached[1] = Promise.resolve(value);
		cached[2] = value;
		cached[3] = "preload";
	} else {
		cache.set(key, cached = [
			now,
			Promise.resolve(value),
			value,
			"preload",
			createSignal(now, { ownedWrite: true })
		]);
		cached[4].count = 0;
	}
};
query.delete = (key) => getCache().delete(key);
query.clear = () => getCache().clear();
/**
* The reserved `X-Revalidate` key meaning every entry — `revalidate: "*"`
* on `@solidjs/web`'s response helpers (`REVALIDATE_ALL` there). The
* host-independent spelling of "all", for hosts whose default is narrower
* than this router's.
*/
/**
* Applies a server function response's routing metadata, shared by query
* reads and the single-flight consumer. The redirect carrier (or a real
* redirect status's `Location`) navigates — softly within the router base,
* otherwise as a document load — and `X-Revalidate` keys are invalidated
* before the navigation (so the destination's preloads miss and fetch
* fresh) and swept after it, inside the same transition, so surviving
* consumers refetch and hold the commit. Flight data, when delivered, seeds
* the cache between the two. A read declares nothing by default; a mutation
* (`mutation`) with no header revalidates everything. Returns whether the
* response redirected.
*/
function applyServerResponse(v, router, navigate, mutation, e, flightData) {
	let url = v ? v.headers.get(LocationHeader) : null;
	let carried;
	let declared = null;
	if (v && true) {
		carried = decodeRedirectHeaderValue(v.headers.get(REDIRECT_HEADER));
		url = carried?.url ?? (REDIRECT_STATUSES.has(v.status) ? url : null);
		declared = v.headers.get(REVALIDATE_HEADER);
	}
	if (url === null && !mutation) return false;
	const sweep = mutation || declared !== null;
	const keys = declared !== null ? readRevalidateKeys(declared) : void 0;
	sweep && cacheKeyOp(keys, (entry) => entry[0] = 0);
	if (url !== null) {
		const target = new URL(url, window.location.href);
		if (navigate && target.origin === window.location.origin) {
			const local = !!carried || url[0] === "/" && url[1] !== "/";
			const resolved = target.pathname + target.search + target.hash;
			const path = local ? resolved : router.parsePath(resolved);
			if (isUnderBase(path, router.base.path()) && (local || new URL(router.renderPath(path), window.location.href).href === target.href)) navigate(path, {
				replace: true,
				resolve: false
			});
			else window.location.href = target.href;
		} else window.location.href = target.href;
	}
	if (flightData) {
		Object.keys(flightData).forEach((k) => query.set(k, flightData[k]));
		deliverFlightData(flightData);
	}
	sweep && revalidate(keys, false);
	return url !== null;
}
var flightApplications = 0;
/**
* Registers the router as the single-flight consumer of the server function
* transport. Subscribing is the opt-in: while registered, the transport
* sends the `X-Single-Flight` request header on mutations and delivers the
* folded payload here — fresh route data is seeded into the `query` cache
* and the envelope metadata (redirect, `X-Revalidate` keys) is applied
* before the caller sees its plain return value, whether the call came from
* an action or straight from an event handler. The Router subscribes at
* mount on the client unless `singleFlight={false}`. Returns the
* unsubscribe function.
*/
function setupFlightDataConsumer(router) {
	return subscribeFlightData((data, { response }) => {
		flightApplications++;
		applyServerResponse(response, router, router.navigatorFactory(), true, void 0, data);
	});
}
/**
* Reads an `X-Revalidate` header value into the keys the cache ops take.
* Named keys are prefix-matched; an empty declaration (`revalidate: []`)
* yields `[""]`, which `matchKey` matches to nothing; the reserved `*`
* yields `undefined` — this router's own spelling of everything, the same
* scope an action with no declaration gets, so an author who wrote "all"
* explicitly lands on the same path as the default.
*/
function readRevalidateKeys(value) {
	const keys = value.split(",");
	return keys.includes("*") ? void 0 : keys;
}
function matchKey(key, keys) {
	for (let k of keys) if (k && key.startsWith(k)) return true;
	return false;
}
function hashKey(args) {
	return JSON.stringify(args, (_, val) => isPlainObject(val) ? Object.keys(val).sort().reduce((result, key) => {
		result[key] = val[key];
		return result;
	}, Object.create(null)) : val);
}
function isPlainObject(obj) {
	let proto;
	return obj != null && typeof obj === "object" && (!(proto = Object.getPrototypeOf(obj)) || proto === Object.prototype);
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/routers/components.jsx
function Root(props) {
	const location = props.routerState.location;
	const params = props.routerState.params;
	const data = createMemo(() => props.preload && untrack(() => {
		setInPreloadFn(true);
		try {
			return props.preload({
				params,
				location,
				intent: getIntent() || "initial"
			});
		} finally {
			setInPreloadFn(false);
		}
	}));
	const RootComp = props.root;
	if (RootComp) return createComponent(RootComp, {
		params,
		location,
		get data() {
			return data();
		},
		get children() {
			return props.children;
		}
	});
	return props.children;
}
function Routes(props) {
	const disposers = [];
	let root;
	let prevMatches;
	onCleanup(() => disposers.forEach((dispose) => dispose()));
	const owner = createRoot(() => getOwner());
	const routeStates = createMemo((prev) => {
		const nextMatches = props.routerState.matches();
		const previousMatches = prevMatches;
		let equal = previousMatches && nextMatches.length === previousMatches.length;
		const next = [];
		for (let i = 0, len = nextMatches.length; i < len; i++) {
			const prevMatch = previousMatches && previousMatches[i];
			const nextMatch = nextMatches[i];
			if (prev && prevMatch && nextMatch.route.key === prevMatch.route.key) next[i] = prev[i];
			else {
				equal = false;
				disposers[i]?.();
				runWithOwner(owner, () => createRoot((dispose) => {
					disposers[i] = dispose;
					const routeKey = nextMatch.route.key;
					const matchesAtLevel = createMemo((prev) => {
						const routeMatches = props.routerState.matches();
						const m = routeMatches[i];
						return m && m.route.key === routeKey ? routeMatches : prev || nextMatches;
					});
					next[i] = createRouteContext(props.routerState, next[i - 1] || props.routerState.base, createOutlet(() => routeStates()?.[i + 1]), () => matchesAtLevel()[i], matchesAtLevel);
				}));
			}
		}
		disposers.splice(nextMatches.length).forEach((dispose) => dispose());
		if (prev && equal) {
			prevMatches = nextMatches;
			return prev;
		}
		root = next[0];
		prevMatches = nextMatches;
		return next;
	});
	return memo(createOutlet(() => routeStates() && root));
}
var createOutlet = (child) => {
	return () => createComponent(Show, {
		get when() {
			return child();
		},
		keyed: true,
		children: (c) => createComponent(RouteContextObj, {
			value: c,
			get children() {
				return c.outlet();
			}
		})
	});
};
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/routers/history.js
function bindEvent(target, type, handler) {
	target.addEventListener(type, handler);
	return () => target.removeEventListener(type, handler);
}
var depth;
function saveCurrentDepth() {
	const h = window.history;
	let d = h.state?._depth;
	if (d == null) {
		d = depth == null ? h.length - 1 : depth + 1;
		h.replaceState({
			...h.state,
			_depth: d
		}, "");
	}
	depth = h.state?._depth ?? d;
}
function keepDepth(state) {
	return {
		...state,
		_depth: window.history.state && window.history.state._depth
	};
}
function nextDepth(state) {
	return {
		...state,
		_depth: (depth ?? window.history.length - 1) + 1
	};
}
function notifyIfNotBlocked(notify, block) {
	let ignore = false;
	return () => {
		const prevDepth = depth;
		saveCurrentDepth();
		const delta = prevDepth == null ? null : depth - prevDepth;
		if (ignore) {
			ignore = false;
			return;
		}
		if (delta && block(delta)) {
			ignore = true;
			window.history.go(-delta);
		} else notify();
	};
}
function scrollToHash(hash, fallbackTop) {
	const el = hash && document.getElementById(hash);
	if (el) el.scrollIntoView();
	else if (fallbackTop) window.scrollTo(0, 0);
}
function browserHistory() {
	const getSource = () => {
		const s = window.history.state;
		return {
			value: window.location.pathname + window.location.search + window.location.hash,
			state: s && s._depth && Object.keys(s).length === 1 ? void 0 : s
		};
	};
	const beforeLeave = {};
	saveCurrentDepth();
	return {
		get: getSource,
		set({ value, replace, scroll, state }) {
			if (replace) window.history.replaceState(keepDepth(state), "", value);
			else window.history.pushState(nextDepth(state), "", value);
			scrollToHash(decodeURIComponent(window.location.hash.slice(1)), scroll);
			saveCurrentDepth();
		},
		init: (notify) => bindEvent(window, "popstate", notifyIfNotBlocked(notify, (delta) => {
			const guard = beforeLeave.current;
			if (!guard) return false;
			if (delta) return !guard.confirm(delta);
			else {
				const s = getSource();
				return !guard.confirm(s.value, { state: s.state });
			}
		})),
		utils: {
			go: (delta) => window.history.go(delta),
			beforeLeave
		}
	};
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/routers/scrollRestoration.js
var STORAGE_KEY = "solid-router:scroll";
var AUTO_KEY = "solid-router:scroll-auto";
/**
* Explicit scroll restoration for back/forward navigation. The browser's
* native same-document heuristic is unreliable for suspense-driven rendering:
* if the destination route forces a layout while the document is still short,
* the saved offset for the previous entry is clamped and lost (#577).
*
* Positions are captured continuously from the scroll event, keyed by the
* `_depth` the router already stamps on every history entry — capturing at
* scroll time (rather than at exit) stays correct through `useBeforeLeave`
* blocked/reverted traversals. The map persists to sessionStorage on pagehide
* so restoration survives reloads, which `scrollRestoration = "manual"`
* otherwise disables.
*
* Restoration is a single scroll once the traversal settles — the same strategy
* SvelteKit, TanStack Router and React Router use. Settling after the
* transition commits is what makes the offset reachable; chasing a still-
* growing document afterwards (a ResizeObserver re-asserting the offset as
* content arrives) was tried and removed: no peer router does it, an
* unbounded observer re-clamps the viewport to the bottom when the target is
* never reachable (a list that is genuinely shorter now), and scroll-induced
* layout changes can feed it back into itself. Content that commits after the
* transition settles — an image without reserved space, a boundary below the
* fold — keeps whatever offset the document can hold.
*
* A server-rendered document load is the exception: the browser restores it
* natively once the document — streamed boundaries included — has loaded,
* which a restore at the first client flush cannot match. So an entry is
* handed back to the browser (`auto`) whenever its document may unload
* (pagehide), and a hydrating router arriving on a handed-back entry leaves
* the restore to the browser: it does not scroll, and it takes the entry back
* (`manual`) only after load or at the first client navigation, whichever
* comes first. A programmatic scroll during the load cancels the native
* restore in Firefox and WebKit, and WebKit restores just after the load
* event, so a `manual` write before then — inside a load listener included —
* suppresses it; the write waits a task. Handed-back depths are tracked here
* rather than read from `history.scrollRestoration`, which Firefox reports as
* the mode before pagehide after a reload. An entry this router pushed and
* never handed back stays `manual` and gets no native restore, so the router
* restores it as on a client-rendered load.
*/
function createScrollRestoration(hydrating) {
	const h = window.history;
	saveCurrentDepth();
	const depth = () => window.history.state && window.history.state._depth;
	let positions = {};
	let handedBack = {};
	try {
		positions = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {};
		handedBack = JSON.parse(sessionStorage.getItem(AUTO_KEY)) || {};
	} catch {}
	const manual = () => {
		h.scrollRestoration = "manual";
		const d = depth();
		if (d != null) delete handedBack[d];
	};
	const d = depth();
	let deferred = !!hydrating && (h.scrollRestoration === "auto" || d != null && !!handedBack[d]);
	if (!deferred) manual();
	const claim = () => {
		if (!deferred) return;
		deferred = false;
		manual();
	};
	let timer;
	let programmatic = false;
	let pending;
	const unbind = [
		bindEvent(window, "scroll", () => {
			const d = depth();
			if (d != null) positions[d] = window.scrollY;
			if (!programmatic) pending = void 0;
		}),
		bindEvent(window, "pagehide", () => {
			h.scrollRestoration = "auto";
			const d = depth();
			if (d != null) handedBack[d] = 1;
			try {
				sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
				sessionStorage.setItem(AUTO_KEY, JSON.stringify(handedBack));
			} catch {}
		}),
		bindEvent(window, "pageshow", (e) => {
			if (e.persisted) manual();
		}),
		bindEvent(window, "load", () => deferred && (timer = setTimeout(claim))),
		() => clearTimeout(timer)
	];
	const restore = () => {
		if (pending == null) return;
		const y = positions[pending];
		pending = void 0;
		if (y == null) return;
		programmatic = true;
		window.scrollTo(0, y);
		programmatic = false;
	};
	return {
		/**
		* When the adapter notifies a traversal: mark the target and restore once
		* the transition carrying it settles. The adapter notifies right before
		* the location write, in the same tick, so the settle is that write's —
		* a same-URL traversal included, which no location key would see.
		*/
		onPop() {
			claim();
			pending = depth();
			runWithOwner(null, () => onSettled(restore));
		},
		/** The initial page settled: restore a reload/back_forward arrival. */
		settled: () => restore(),
		/** Before a client navigation writes history: the entry it creates copies the current mode. */
		beforeWrite: claim,
		/** After a push: forward entries died, and this depth may be reused. */
		onPush() {
			const d = depth();
			if (d != null) {
				for (const k in positions) +k >= d && delete positions[k];
				for (const k in handedBack) +k >= d && delete handedBack[k];
			}
		},
		create() {
			onCleanup(() => unbind.forEach((u) => u()));
			if (deferred) {
				document.readyState === "complete" && claim();
				return;
			}
			const [nav] = performance.getEntriesByType?.("navigation");
			if (nav && nav.type !== "navigate") pending = depth();
		}
	};
}
/**
* Threads restoration through a history adapter: pushes prune dead forward
* entries, and adapter notifications (unblocked pops) mark the traversal
* target. Notification runs after the adapter's depth bookkeeping, so the
* marked depth is the entry being restored to.
*/
function withScrollRestoration(history, restoration) {
	return {
		...history,
		set(next) {
			restoration.beforeWrite();
			history.set(next);
			next.replace || restoration.onPush();
		},
		init: history.init && ((notify) => history.init((value) => {
			restoration.onPop();
			notify(value);
		}))
	};
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/routers/factory.jsx
/** Wraps a history adapter in the integration signal the router core consumes. Must run under a reactive owner. */
function createIntegration(history, match) {
	let committing = false;
	const settled = /* @__PURE__ */ new WeakSet();
	const wrap = (value) => typeof value === "string" ? { value } : value;
	const [read, write] = createSignal(wrap(history.get()), {
		equals: (a, b) => a.value === b.value && a.state === b.state && a._navigation === b._navigation,
		ownedWrite: true
	});
	const signal = [read, (next) => {
		let written;
		const commit = () => {
			write((headed) => (written = resolveLocationWrite(headed, next)) || headed);
			if (written && written._navigation) {
				const next = written;
				runWithOwner(null, () => onSettled(() => {
					settled.add(next);
					if (next._navigation < 0 || read() !== next) return;
					committing = true;
					try {
						history.set(next);
					} finally {
						committing = false;
					}
				}));
			}
		};
		untrack(read).value;
		commit();
	}];
	history.init && onCleanup(history.init((value = history.get()) => {
		if (committing) return;
		signal[1]({
			...wrap(value),
			_navigation: -1
		});
	}));
	return {
		signal,
		settled: (write) => settled.has(write),
		utils: history.utils
	};
}
function createRouter(config) {
	const basePath = (config.base || "").replace(/\/+$/, "");
	let compiled;
	let compiledVersion = -1;
	const branches = () => {
		const version = trackLazySubtrees();
		if (!compiled || compiledVersion !== version) {
			compiled = createBranches(config.routes, basePath);
			compiledVersion = version;
		}
		return compiled;
	};
	const renderPath = config.history && config.history.utils && config.history.utils.renderPath || void 0;
	const matchPath = (pathname) => getRouteMatches(branches(), config.transformUrl ? config.transformUrl(pathname) : pathname);
	const pathnameOf = (url) => typeof url === "string" ? new URL(url, mockBase).pathname : url[HREF];
	function RouterComponent(props) {
		const root = untrack(() => props.children);
		let restoration;
		let history = config.history;
		if (config.scrollRestoration ?? !history) {
			restoration = createScrollRestoration(isHydrating$1());
			history = withScrollRestoration(history || browserHistory(), restoration);
		}
		const integration = createIntegration(history || browserHistory(), matchPath);
		let context;
		const buildContext = () => createRouterContext(integration, branches, () => context, {
			base: basePath,
			singleFlight: config.singleFlight,
			transformUrl: config.transformUrl
		});
		const routerState = buildContext();
		setupNativeEvents({
			preload: config.preloadLinks,
			explicitLinks: config.explicitLinks,
			actionBase: config.actionBase
		})(routerState);
		setupLinkClaims(routerState, config.explicitLinks, config.links);
		if (routerState.singleFlight) onCleanup(setupFlightDataConsumer(routerState));
		restoration && restoration.create();
		onSettled(() => restoration && restoration.settled());
		return createComponent(RouterContextObj, {
			value: routerState,
			get children() {
				return createComponent(Root, {
					routerState,
					root,
					get preload() {
						return config.preload;
					},
					get children() {
						return [memo(() => {
							return (context = getOwner()) && null;
						}), createComponent(Routes, {
							routerState,
							branches
						})];
					}
				});
			}
		});
	}
	const instance = Object.assign(RouterComponent, {
		routes: config.routes,
		config,
		match(url) {
			return matchPath(pathnameOf(url)).map(({ route, path, params }) => ({
				path: route.originalPath,
				pattern: route.pattern,
				match: path,
				params,
				info: route.info
			}));
		},
		keysFor(url) {
			const keys = [];
			for (const { route } of matchPath(pathnameOf(url))) {
				const key = serverRouteOf(route.component)?.call?.key;
				typeof key === "string" && key && !keys.includes(key) && keys.push(key);
			}
			return keys;
		}
	});
	let paths;
	Object.defineProperty(instance, "paths", { get: () => paths || (paths = createPathsProxy(renderPath, basePath)) });
	return instance;
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/preloadRoute.js
/**
* Warms the routes `url` matches: their lazy components (and any lazy
* subtree on the way) load, and with `preloadData` their `preload` functions
* run under `intent: "preload"`. Only link preload strategies and
* `usePreloadRoute` import it, so apps using neither don't ship it.
*/
function preloadRoute(router, url, preloadData) {
	const next = router._match(url.pathname);
	const boundary = next.find((m) => m.route.lazy && !m.route.lazy.resolved);
	if (boundary) try {
		resolveLazySubtree(boundary.route.lazy).then(() => preloadRoute(router, url, preloadData), () => {});
	} catch {}
	let current;
	try {
		current = untrack(router.matches);
	} catch {}
	const { location } = router;
	const query = extractSearchParams(url);
	const inputs = (p, q, s, r) => {
		const a = serverRouteArgs(r, p, q);
		a.search === void 0 && (a.search = s);
		return a;
	};
	const prevIntent = setPreloadIntent("preload");
	const prevInPreloadFn = getInPreloadFn();
	try {
		for (let match in next) {
			const { route, params } = next[match];
			const { preload, component } = route;
			component?.preload?.();
			const now = current && current[match];
			const unchanged = now && now.route.key === route.key && serverRouteArgsEqual(inputs(params, query, url.search, route), inputs(now.params, location.query, location.search, route));
			setInPreloadFn(true);
			preloadData && !unchanged && runWithOwner(router._routeOwner(), () => {
				const server = serverRouteOf(component);
				server && server.call(serverRouteArgs(route, params, query));
				preload && preload({
					params,
					location: {
						pathname: url.pathname,
						search: url.search,
						hash: url.hash,
						query,
						state: null,
						key: ""
					},
					intent: "preload"
				});
			});
			setInPreloadFn(prevInPreloadFn);
		}
	} finally {
		setInPreloadFn(prevInPreloadFn);
		setPreloadIntent(prevIntent);
	}
}
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/preload.js
/**
* Preload a link when the pointer rests on it for `delay` ms (default 20),
* when it takes focus, and on touchstart, once per link: a link that already
* preloaded (by any of these) does not preload again until the pointer or
* focus moves elsewhere, and a focus or touch cancels a pending hover preload. These
* listeners do not check modifier keys or `defaultPrevented`; clicks still do.
* Warms route code and, unless `data` is false (default true), runs the
* matched routes' `preload` functions.
*
* @example
* ```ts
* const Router = createRouter({ routes, preloadLinks: intentPreload() });
* ```
*/
var intentPreload = ({ delay = 20, data = true } = {}) => (ctx) => {
	let timeout;
	let lastElement;
	setLinkPreloader(preloadRoute);
	const onIntent = (evt) => {
		const move = evt.type === "mousemove";
		if (move) clearTimeout(timeout);
		const res = ctx.anchor(evt);
		const link = res && res[0].getAttribute("preload") !== "false" ? res : void 0;
		if (!link) return lastElement = void 0;
		const [a, url] = link;
		if (lastElement === a) return;
		if (!move) {
			clearTimeout(timeout);
			lastElement = a;
			return ctx.preload(url, data);
		}
		timeout = setTimeout(() => {
			ctx.preload(url, data);
			lastElement = a;
		}, delay);
	};
	const passive = { passive: true };
	document.addEventListener("focusin", onIntent, passive);
	document.addEventListener("touchstart", onIntent, passive);
	document.addEventListener("mousemove", onIntent, passive);
	onCleanup(() => {
		clearTimeout(timeout);
		document.removeEventListener("focusin", onIntent);
		document.removeEventListener("touchstart", onIntent);
		document.removeEventListener("mousemove", onIntent);
	});
};
// node_modules/.pnpm/@solidjs+router@2.0.1_@solidjs+web@2.0.6_solid-js@2.0.6__filesystem-routing@0.5.0_vite@8.4.6_jiti@2.7.0___solid-js@2.0.6/node_modules/@solidjs/router/dist/fs.js
/**
* Converts the nested page entries of a file-system route manifest into
* route definitions: code-split `$component` refs become `lazy` components
* (their `src` doubles as the `moduleUrl` core resolves assets and islands
* against), eager refs — a manifest delivered with `codeSplitting: false` —
* pass their component through as-is (no `lazy` wrapper; the module is
* already statically imported), and each entry's `route` config export is
* spread into its definition. Pass the result to `createRouter({ routes })`.
*/
function fileRoutes(entries) {
	const components = /* @__PURE__ */ new Map();
	const componentOf = (entry, config) => {
		const ref = entry.$component;
		if ("require" in ref) return ref.require().default;
		let component = components.get(ref.src);
		if (!component) {
			component = lazy(ref.import, void 0, ref.src);
			components.set(ref.src, component);
		}
		return component;
	};
	const toRoute = (entry) => {
		const config = entry.$$route?.require().route ?? {};
		return {
			...config,
			path: entry.path,
			component: entry.$component ? componentOf(entry, config) : void 0,
			info: {
				...config.info,
				filesystem: true
			},
			children: entry.children ? entry.children.map(toRoute) : void 0
		};
	};
	return entries.map(toRoute);
}
// src/router.ts
var Router = createRouter({
	routes: [...fileRoutes(pageRoutes), {
		path: "/",
		component() {
			useNavigate()("/frontend/user", { replace: true });
			return null;
		}
	}],
	base: "/frontend",
	preloadLinks: intentPreload()
});
var { paths } = Router;
// src/components/header.tsx
var _tmpl$$1 = /* @__PURE__ */ template(`<header><a class=logo>RustiCal`);
function Header(props) {
	var _el$ = _tmpl$$1();
	var _el$2 = _el$.firstChild;
	var _o$ = getOwner();
	insert(_el$, () => {
		return props.children;
	}, null);
	effect(() => props.home, (_v$, _$p) => {
		_v$ !== _$p && setAttribute(_el$2, "href", _v$);
		claimElement(_el$2, _o$);
	});
	return _el$;
}
// src/App.tsx
var _tmpl$ = /* @__PURE__ */ template(`<div>`);
var _tmpl$2 = /* @__PURE__ */ template(`<main>`);
var _tmpl$3 = /* @__PURE__ */ template(`<span>Loading…`);
var HeaderTarget = createContext();
function HeaderPortal(props) {
	const getHeader = useContext(HeaderTarget);
	return createComponent(Show, {
		get when() {
			return getHeader();
		},
		children: (target) => createComponent(Portal, {
			get mount() {
				return target();
			},
			get children() {
				return props.children;
			}
		})
	});
}
function App() {
	const [header, setHeader] = createSignal();
	return createComponent(Router, { children: (props) => [createComponent(Title, { children: "Solid App" }), createComponent(HeaderTarget, {
		value: header,
		get children() {
			return [createComponent(Header, {
				get home() {
					return paths();
				},
				get children() {
					var _el$ = _tmpl$();
					ref(() => {
						return setHeader;
					}, _el$);
					return _el$;
				}
			}), (() => {
				var _el$2 = _tmpl$2();
				insert(_el$2, createComponent(Loading, {
					get fallback() {
						return _tmpl$3();
					},
					get children() {
						return props.children;
					}
				}));
				return _el$2;
			})()];
		}
	})] });
}
// src/main.tsx
var root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");
render(() => createComponent(App, {}), root);
export { createSignal as _, delegateEvents as a, readShallow as c, template as d, Errored as f, createMemo as g, createComponent as h, className as i, setAttribute as l, Show as m, Title as n, effect as o, Loading as p, claimElement as r, insert as s, HeaderPortal as t, spread as u, omit as v, getOwner as y };
