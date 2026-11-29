# E13 experiment report — selected O1–O2 scope

Status: selected scope complete. O1 and O2 were profiled and implemented; O1
shows a small draw-time improvement in triangle workloads, while O2 removes
temporary allocations without a measurable end-to-end speedup. O3–O8 remain
deferred backlog items. This optional work does not authorize a release.

## Scope and baseline

The user selected optional E13 on 2026-11-29. This first bounded experiment
targets repeated frequency-key work in `LinkInstance`, where each pair/triple
lookup previously allocated particle and ID arrays, copied/sorted IDs, and
joined them into a key. The candidate replaces that path with direct canonical
pair/triple keys. It leaves triangle enumeration, canvas calls, frequency maps,
and cache lifetime unchanged.

The measured baseline was captured before runtime edits, from the working tree
at revision `525b0f45ae34dd8e80043627c02337efe1e31d45`. The tree already
contained the user's in-progress E12 changes. The fresh all-bundle SHA-256 was
`29c1cc318dc42e6d4079d278ee676aaa7c5f15b5b34aa428ad6325703e08e3ba`.
Chrome 158.0.8127.38, 800×600 viewport, DPR 1, seed `123456789`, 80 px link
distance, fixed positions, collisions disabled, and links frequency 1 were held
constant. Each condition used 10 warm-up ticks, 30 measured ticks, and 3
repetitions. The machine was a MacBook Pro running Darwin 27.2.0 on arm64; the
toolchain was Node 26.13.0 and pnpm 12.23.0. The bundle used Rollup with Terser.
The run had no browser errors or retained containers.

A first, heavier attempt used 9 repetitions and 60 measured ticks. The 1,000
particle triangle case exceeded Puppeteer's 180-second protocol timeout before
the harness returned its result. It is recorded as a saturated attempt, not as
a performance result. The reduced repeated run completed all six conditions.
Raw samples are in [`links-baseline.json`](links-baseline.json); the specific
500-particle CPU and heap profiles are in
[`profile-500-triangles-unminified/`](profile-500-triangles-unminified/).

## Baseline results

Median of the 3 repetitions; p95 is the median of each repetition's 30 frame
samples. Edge count is the unique undirected live link count after warm-up.

| Particles | Triangles |  Edges | Update median / p95 (ms) | Draw median / p95 (ms) |
| --------: | :-------: | -----: | -----------------------: | ---------------------: |
|       100 |    off    |    183 |              0.20 / 0.30 |            0.20 / 0.30 |
|       100 |    on     |    183 |              0.20 / 0.20 |            0.40 / 0.50 |
|       500 |    off    |  4,625 |              2.30 / 2.50 |            2.00 / 2.20 |
|       500 |    on     |  4,625 |              2.60 / 2.90 |          25.60 / 27.70 |
|     1,000 |    off    | 18,763 |             9.50 / 10.30 |            7.40 / 8.10 |
|     1,000 |    on     | 18,763 |             9.80 / 10.60 |        280.30 / 293.90 |

Triangles are the dominant measured draw cost at high density. In the
instrumented 500-particle triangle profile, Chrome sampled about 1,751 ms in
`#drawTriangles`, 577 ms in `getLinkKey`, 476 ms in `setLinkFrequency`, and 127
ms in GC across the profiled run. CPU samples are cumulative profiler samples,
not wall-clock frame totals. Heap sampling used a 16 KB interval and is
directional; it does not provide exact allocation counts.

## Candidate and comparison

`Utils.ts` now builds pair/triple keys directly from particle IDs with scalar
comparisons. This removes the per-lookup particle array, mapped ID array, copy,
and sort. The same string key format and map ownership remain in place, so the
frequency value, RNG call order, and recycled-ID behavior are preserved. The
bundle grew by 218 B minified (1,096 B raw) in the all bundle.

The candidate used the same Chrome, workload, seed, warm-up, repetitions, and
frame count. No page errors occurred; edge counts and RNG calls matched in every
condition.

| Particles | Triangles | Baseline draw median / p95 (ms) | Candidate draw median / p95 (ms) | Median change |
| --------: | :-------: | ------------------------------: | -------------------------------: | ------------: |
|       100 |    off    |                     0.20 / 0.30 |                      0.20 / 0.30 |            0% |
|       100 |    on     |                     0.40 / 0.50 |                      0.40 / 0.60 |            0% |
|       500 |    off    |                     2.00 / 2.20 |                      2.20 / 2.40 |          +10% |
|       500 |    on     |                   25.60 / 27.70 |                    22.80 / 25.60 |          −11% |
|     1,000 |    off    |                     7.40 / 8.10 |                      7.60 / 8.00 |           +3% |
|     1,000 |    on     |                 280.30 / 293.90 |                  262.10 / 281.80 |           −6% |

These small-sample timing deltas are indicative, not a release budget claim.
The comparable 500-particle unminified CPU profiles showed the sampled frequency
key path (`setLinkFrequency` + `getLinkKey`) falling from about 1,053 ms to
`setFrequency` + `getPairKey` + `getTriangleKey` at about 483 ms. Sampled GC
fell from about 127 ms to 86 ms. Triangle enumeration and drawing remain
dominant at high density; the direct key change does not make the 1,000-particle
triangle workload inexpensive.

Candidate samples and instrumented profiles are in
[`candidate/`](candidate/) and
[`candidate-profile-500-triangles/`](candidate-profile-500-triangles/).
The candidate bundle SHA-256 is
`814292dfdc6b32d0ebcd02676b495aea60363988baa73c9e2c689845a49342ea`.

## Correctness and limitations

- Added deterministic checks for pair endpoint order, all six triangle vertex
  orders, stable frequency reuse, and one RNG call per new canonical key.
- All six browser workloads retain the same unique link counts and RNG counts
  before and after the change; each run leaves zero containers and reports no
  page errors.
- The workload uses fixed positions and headless Chrome. It does not measure
  visible GPU completion, full heap retention under long emitter churn, or
  visual pixel parity. Existing draw ordering and rendering code are unchanged.
- O1 is an initial candidate result, not a claim that all link/triangle costs
  are solved. The membership Set's temporary mapped array and the high-density
  triangle enumeration remain possible follow-ups, each requiring its own
  bounded profile.

## Validation

- `@tsparticles/interaction-particles-links:build` passed, including source
  formatting and lint. The rebuilt `@tsparticles/all` bundle passed and recorded
  the size delta above.
- Deterministic frequency tests passed as part of the primary CI test project:
  62 files and 947 tests passed.
- `@tsparticles/tests:lint:ci` and `@tsparticles/tests:prettify:ci` passed.
- The matched browser workload completed all 18 samples for baseline and
  candidate with zero page errors; unique edge counts and RNG calls matched.

## O2 — Connect interaction traversal

The source review found `query.slice(i + 1)` inside the nested Connect pair
loop. The measured scene used Chrome 158, an 800×600 viewport at DPR 1, seed
`271828182`, fixed particles, Connect distance 80 px, 10 warm-up ticks, 30
measured ticks, and 3 repetitions. Each sample ran the real `externalInteract`
path after initializing the particle grid. The baseline bundle was the O1
candidate
(`814292dfdc6b32d0ebcd02676b495aea60363988baa73c9e2c689845a49342ea`); the
candidate bundle was
`58b1b108716b1db3e9d68830680690a94236e059686df8196c3c7abe121caea3`.
Both bundles were built from the same workspace/toolchain, and the candidate
all-bundle output is 479,380 bytes. The baseline byte count was not retained,
so no O2 bundle-size delta is claimed.

The change traverses the query array by indices and preserves pair order,
distance checks, and draw calls. At 437 hover candidates, the old loop created
437 suffix arrays and copied 95,266 particle references per interaction tick;
the indexed loop creates neither. This count follows directly from the old
slice lengths and is independent of timing noise.

| Particles | Hover radius | Mean candidates | Baseline median / p95 (ms) | Candidate median / p95 (ms) | Median change |
| --------: | -----------: | --------------: | -------------------------: | --------------------------: | ------------: |
|       100 |          100 |               5 |                  0.0 / 0.1 |                   0.0 / 0.1 |       neutral |
|       100 |          250 |              44 |                  0.3 / 0.4 |                   0.3 / 0.4 |       neutral |
|       500 |          100 |              39 |                  1.1 / 1.2 |                   1.1 / 1.2 |       neutral |
|       500 |          250 |             219 |                 8.5 / 11.4 |                  8.1 / 10.9 |           −5% |
|     1,000 |          100 |              70 |                  3.3 / 4.5 |                   3.1 / 4.3 |           −6% |
|     1,000 |          250 |             437 |                31.8 / 99.1 |                32.1 / 101.2 |           +1% |

The timings show no reliable end-to-end speedup; the largest workload is draw
dominated and p95 variation is larger than the median differences. O2 is kept
as an allocation reduction with unchanged behavior, not as a claimed frame-time
optimization. Raw matched samples are in
[`connect-baseline/`](connect-baseline/) and
[`connect-candidate/`](connect-candidate/).

The targeted `@tsparticles/tests` `InteractionGeometry.ts` test target passed.
The candidate `@tsparticles/interaction-external-connect` and `@tsparticles/all`
builds passed with Nx (157 tasks succeeded, including dependencies), and the
browser workload completed all 18 samples with zero page errors. An initial
build caught strict indexed-access and lint constraints; the final implementation
uses explicit guards and the clean uncached build passed.

## Deferred candidates and exit

O3 (move, absorbers, emitters) and O4–O8 remain deferred and unprofiled in this
selected E13 pass. No edits or performance claims are made for those areas.
The plan permits a smaller selected subset; the backlog remains available for
future measurement. E13's selected scope is complete with O1/O2, while mandatory
E0–E12 and any separately scoped pre-release checks retain their existing status.
