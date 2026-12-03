# Gateway Claims final-UI conversion

**Status:** draft **Owner:** curtismu7 **Tier:** 2

## Goal
Bring Gateway Claims' mock gateway-version teaching app to the approved final UI without changing its claim decisions, release-evidence labels, AgentCore console contract, OBO scenarios, diagrams or honest Mock-only disclosure.

## Acceptance criteria
1. Use only canonical AI-DEMO-Standalone `main` `da1b968c1eb3b4824cc2a685fb261a6a5669a052`; exclude #865/#868/#874. Retained vendored files are byte-equal with refreshed pins; no shared file is edited.
2. Preserve all ten destinations, four vertical casts with AirGuard Airlines default, nested-claim and claims-users decisions, scope tiers and traps, AgentCore readings, latest-release measured/UNVERIFIED distinctions, OBO allow/deny/replay, per-workspace AgentCore console mutations/probes/scorecard, posture, run-fed Diagram, Talk track, Help, Postman, Verify, Shelf, Present and Reset. Every destination and tool remains reachable on desktop, compact and phone layouts in light/dark.
3. Preserve Mock-only behavior: no Real engine, credentials, tenant or gateway calls. The shared first-use disclosure and fixed Mock control continue to say Live is refused; API refusal semantics remain unchanged.
4. Adopt the canonical TopMenu/View, compact sheet, palette, dialogs and diagram-kit bytes. Apply the root text-size token app-locally. Scope the Present hotkey so release notes/dialogs cannot accidentally toggle it behind modal content. **Responsive-layout repair:** this ten-destination app uses its compact destination/tool sheet at every viewport, with Mode always visible; an inline row cannot fit all ten destinations and tools with Large text without horizontal overflow.
5. Generate only through existing commands, keep generated content stable, and publish a draft PR with `docs/FINAL-UI-CONVERSION.md`, independently reviewed exact head and fresh CI. No merge without separate authorization and owner visual acceptance.
6. Independent-review repair: modified/middle external-link activation stays fully native without sheet dismissal or focus movement; mapped wrapper children preserve React keys; conversion provenance names the actual published/reviewed head and CI rather than the earlier implementation.

## Unhappy paths
- Claim/type/depth/size errors and credential-looking text retain their masked refusal responses; nested object traps and candidate-policy shadow behavior remain distinguishable from permits.
- OBO expiry/replay and console confirmation mismatch leave protected state unchanged; workspace Reset restores only the caller's modelled gateway and audit state.
- Unavailable Real does not mutate the Mock workspace; failed data loads keep navigation usable; compact destinations do not remain obscured by an open sheet.
- Storage denial still leaves theme, text size, mode disclosure and lab actions usable; dialog keyboard handling cannot leak Present toggles to the page.

## Out of scope
Tenant/Real/live-gateway operations, new product verification, new release or business claims, Agent-run view, Story mode, recording, dependency upgrades, Docker/container/k8s edits, shared-source edits, submodule pins and unrelated WIP. Registry's separate test-only PR is untouched.

## Protected
All server engines, routes, masking/safety controls, generated story data and release-evidence wording; every existing scenario and refusal; measured/inferred/UNVERIFIED tags; raw mock-token labels; four vertical packs and AirGuard default; gateway-trace evidence semantics; per-workspace API behavior; existing generated documentation and downloads.

## Verification plan
Use isolated worktree `final-ui/gateway-claims-convert` based on `5d74254`. Add failing-first app-owned shell regressions for canonical navigation/tools and compact selection before conversion; preserve the existing broad component/server suites. Re-vendor only from the named canonical source and regenerate pins. Rerun full local gates (Air unreachable -> documented local Node 26 fallback), production build, free-port doctor, generated stability, static/pin/security checks, then production Chromium workflows for representative decisions and every destination at desktop/compact/phone, light/dark, Small/Medium/Large, blocked storage and dialogs. Inspect screenshots and browser errors. Finish with independent exact-head review and fresh CI; leave draft and unmerged for owner visual acceptance.

## Topology and shared-test handling
This lab has a teaching/run-fed Diagram but **no separate Agent-run view**. Keep canonical diagram-kit bytes. If its optional Agent-run integration test cannot run in this app, handle it only through the established explicit Vitest todo and throwing test-only import stub; never change production topology behavior or claim an Agent-run feature.
