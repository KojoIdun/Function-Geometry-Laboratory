# Expanded edition — validation report

## Documentation checks

- 41 numbered notes preserved, with all original note filenames.
- 27,402 whitespace-delimited words across 41 notes (Markdown syntax counted); longest note: 874 words; shortest: 579 words.
- All 41 individual notes pass the 2,000-word maximum using whitespace-delimited counting.
- 16 Mermaid diagram blocks; 17 image placements referencing bundled assets.
- All relative asset links in the individual notes checked for existing targets. Master file uses the same asset folder from the ZIP root.
- Markdown and Mermaid diagrams are supplied as source; browser/editor rendering was not tested in every viewer.

## Executed Gaussian benchmark replay

The existing animation source was run with its export block disabled, then the 915 parameter pairs (721 contour vertices + 97 frames × 2 candidates) were checked using a separately written mpmath scalar density and SSR formula at 55 decimal digits. The input coordinates were 125 through 225 cm in increments of 5 cm. Exact decimal target 0.0015; synthetic reference mean 175 cm and sigma 9 cm.

| Check | Actual result |
|---|---:|
| Max absolute residual (production replay) | 1.476683358925257 × 10⁻¹⁶ |
| Max absolute residual (independent reference) | 1.4757945997721634 × 10⁻¹⁶ |
| Minimum sigma over sampled points | 5.410897225469216 cm |
| Midpoint parameter max absolute difference | 0.0 |
| Endpoint swap max absolute difference | 0.0 |

The check evaluates mathematical coordinates, not every rendered pixel, all possible points between sampled vertices, completeness of contour components, or every feature of the proposed software. The historical animation video was bundled, not regenerated in this edition. The prototype shown in the preview is not a verified implementation of the planned application.

See [raw results](assets/benchmark_replay_results.json) and [replay script](assets/replay_benchmark.py). The replay uses the original source plus an independent scalar oracle. It requires Python, NumPy, SciPy, Matplotlib and mpmath. It does not require FFmpeg unless exporting the original animation. The actual environment's versions are recorded in the raw results.

## Editorial decisions and limitations

The original 41-note organization and terminology are preserved. New tables, suggested IDs, schemas, fixtures, acceptance criteria and architecture diagrams are proposed refinements rather than user-approved final contracts. No full FGL/MVF/LRE/MRE/MUI implementation or general mathematical certification was attempted. Historical references were retained without a fresh literature/license review. Some repeated figures are intentionally reused across related notes.
