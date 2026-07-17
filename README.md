# TRIMP Load Calculator

A small, dependency-free web tool for quantifying training load and monitoring
injury risk via the Acute:Chronic Workload Ratio (ACWR). Built for coaches and
practitioners who want a fast, transparent way to turn a session log into an
actionable load trend — no spreadsheet macros required.

**[Live demo](https://duarteconchinhas-fitshell.github.io/trimp-load-calculator/)**

## What it does

Paste a session log (date, duration, HR or RPE) and the tool computes:

- **Banister TRIMP** — exponential heart-rate-weighted training impulse
- **Edwards TRIMP** — HR-zone-weighted summed training impulse
- **Session-RPE (Foster)** — duration × perceived exertion (CR-10)
- **Rolling 7-day (acute) and 28-day (chronic) load averages**
- **ACWR** with risk-zone classification: sweet spot (0.8–1.3), caution, high risk (>1.5)

All calculations run client-side in vanilla JavaScript. No data leaves the browser.

## Why

Acute:Chronic Workload Ratio monitoring is one of the more actionable, evidence-backed
tools for flagging non-functional overreaching before it becomes an injury. Most
implementations live inside expensive athlete-management platforms. This is the
minimal open version — useful on its own, and a reference implementation for anyone
wiring load monitoring into a larger system.

## Usage

Open `index.html` in a browser, or visit the live demo. No build step, no
dependencies, no server required.

```
date, duration_min, value
2026-06-16, 60, 152        <- Banister: avg HR
2026-06-17, 45, 1;2;1;0;0  <- Edwards: minutes in zones 1-5
2026-06-18, 30, 6          <- Session-RPE: CR-10 score
```

## References

- Banister EW, Calvert TW, Savage MV, Bach T (1975). A systems model of training for athletic performance.
- Edwards S (1993). The heart rate monitor book.
- Foster C, Florhaug JA, Franklin J, et al. (2001). A new approach to monitoring exercise training. *J Strength Cond Res* 15(1):109-115.
- Gabbett TJ (2016). The training-injury prevention paradox: should athletes be training smarter and harder? *Br J Sports Med* 50(5):273-280.

## Roadmap

- [ ] CSV import/export
- [ ] Multi-athlete comparison view
- [ ] Coupled vs. uncoupled ACWR toggle
- [ ] Exponentially weighted moving average (EWMA) load model as an alternative to rolling averages
- [ ] Chart.js trend visualization

## License

MIT — see [LICENSE](LICENSE).
