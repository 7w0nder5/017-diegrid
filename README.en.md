# DieGrid · Chiplet power integrity and electrothermal lab

[Open the lab](https://7w0nder5.github.io/017-diegrid/?lang=en) · [Offline release](https://github.com/7w0nder5/017-diegrid/releases/latest) · [中文](README.md)

**Can two more decoupling capacitors push a rail over its droop limit?** The starting design draws the same integrated charge in all four runs. Its DC drop remains close to 16.29 mV. Yet the transient peak rises from about 77.91 mV to 85.80 mV after adding two capacitor branches. A different pair of 48 nF parts at ports 1 and 2 brings the peak down to about 53.71 mV. Placement, capacitance and parasitics all change in that last comparison.

[![DieGrid in English](docs/english.png)](https://7w0nder5.github.io/017-diegrid/?lang=en#reversal)

**[iCEBreaker guard](fpga/README.md)** · RTL and synthesized UART traces match the reference on 512 lane-cycles of undervoltage, temperature, latch and recovery events. Bitstream built, physical board untested. Check [external traces](tests/guard-measurement.test.mjs) via `node tools/guard-capture.mjs capture.json`. Exit codes 0, 1 and 2 indicate match, mismatch and invalid input.

The [two-cycle fixture](tests/guard-measurement.test.mjs) defines the input. Limit each CLI input to 16 MiB and 32,768 consecutive cycles from reset. Hardware records require the raw file digest in `evidence.sha256`. Published traces also require `license`, HTTPS `authorizationUrl` and `retrieved` (YYYY-MM-DD). Verify the original file and permissions separately.

**[Recovery overflow](rtl/counter_tb.sv)** · With a longer recovery, 64 × 4 wrapped to zero in an 8-bit register. Clamping at 224 restores the six-step recovery sequence after the initial trip. Checked 254 pairs of counter lengths over 767 cycles each, covering lengths 2–255 for both counters.

**[Same-band impedance comparison](validation/public-capacitor.json)** · Fit a series RLC to [Kareem and Hur's 2,200 µF sweep](https://data.mendeley.com/datasets/92d7z8wxrj/1) under CC BY 4.0. Holding out every fifth frequency group gives 2,140 observations from 4 Hz to 8 MHz. Replacing median ESR with a training mean weighted by 1/|Z|² cuts magnitude MAPE from 93.99% to 6.04% and MAE from 73.55 to 39.42 mΩ. Weighting reactance too gives 8.52% MAPE but 150.68 mΩ MAE.

Hold out all 7,800 readings above 200 kHz instead and the same three fits give 7.75%, 7.73% and 16.01% MAPE. Local interpolation gains barely transfer to extrapolation. The electrolytic sweep cannot calibrate the package nF network.

Run `python validation/public_capacitor.py --archive sweep.zip --download` to fetch and verify the source. Omit `--download` when using a local copy. If the endpoint rejects a request, use Download All on the dataset page and point `--archive` to the unmodified ZIP.

All three filenames include 3.3V, while all 10,703 rows report 1 V in `DC Bias (V)`. The report preserves the column value. The applied bias is unresolved, so this analysis draws no conclusions about bias dependence.

**[Reproduce the simulation](tests/droop-interaction.test.mjs)** · `node --test tests/droop-interaction.test.mjs`

Cross capacitor placement with switching timing in four runs. Verify equal charge and DC droop before measuring the interaction in peak droop.

In the [web app](https://7w0nder5.github.io/017-diegrid/?lang=en), press `/` or select the search icon. Search in English or Chinese, then use the arrow keys and `Enter`. Switching views keeps your data. Built-in examples open in a separate tab.

## Why does a 2 °C rise rule out every layout?

In [Pad placement](https://7w0nder5.github.io/017-diegrid/?lang=en#pads), keep the 68 A demand and use example budgets of 40, 50 and 61 mV for zero, up to one and up to two opens. At 35 °C the successive filters leave 1,471, 282 and just **one** of 12,870 layouts. Its contacts are 1, 2, 4, 5, 6, 9, 11 and 14. Neither two-dimensional Pareto frontier contains this solution. A layout with a better intact and double-open peak can still fail the single-open limit.

Increase ambient temperature to 37 °C. Opening P2 and P6 now gives 61.1820 mV. No layout passes. At the original 35 °C, tightening the single-open budget to 49 mV also rules out every layout. In that case the maximum proportional demand falls to 67.8438 A. The model holds the four current ratios fixed. The 36.2015 °C crossover at the original limits assumes uniform linear resistance drift and excludes self-heating.

Use `node cli.mjs place-limit pads 40 50 61` or save **Limits and replay JSON**. The report contains the source project, limits, remaining counts, chosen pads and 37 direct nodal solves. Only a feasible layout can be applied from this panel. When no layout passes, the report still shows the smallest worst-case budget utilization and the necessary load reduction. The [independent regression](tests/placement.test.mjs) checks the full set of 476,190 cases with 32,318 distinct grounded sheets.

## Can one layout cover two 68 A workloads?

Run `node cli.mjs place-pair pads 40 50 61 22 23 14 9` or open [Pad placement](https://7w0nder5.github.io/017-diegrid/?lang=en#pads). Moving 2 A from compute A to compute B leaves five valid layouts at the second endpoint. None coincides with the sole original solution. The smallest worst-case utilization is **100.6503%**, with P13 open under the original load. Keeping the original optimum allows a shift of only 0.3291 A before opening P2 and P6 reaches 61 mV.

Replace the last four arguments with `22 21 14 11` to move 2 A to I/O. One layout covers both loads and every mixture in between. The limiting drop is 60.8469 mV with P2 and P6 open. Both sets of four regional currents use the project's activity multiplier.

For each fixed outage the conductance matrix stays constant. Every node's drop is affine in the load mixture. The maximum over nodes is convex, so both endpoints bound every interior peak even when the hottest node changes. The report includes 37 independent direct solves at each endpoint and at the midpoint, checking all 256 cells. The [regression](tests/placement.test.mjs) also enumerates all 952,380 endpoint cases for the first pair. These results assume fixed temperature, resistances and hotspot shares. They do not cover self-heating or independently varying regional currents outside this line segment.

## How much current can the scheduler move in any direction?

Open [Pad placement](https://7w0nder5.github.io/017-diegrid/?lang=en#pads) and select **Find safe redistribution**. Keep the total at 68 A. With 40, 50 and 61 mV limits, moving about 0.290223 A from compute B to memory brings cell 240 to 40 mV even with all contacts intact. Checking only the previous compute A to compute B direction would overstate the margin.

Run `node cli.mjs place-shift pads 40 50 62`. Eleven layouts pass at the nominal load. The best nominal layout still allows only 0.290223 A in every direction. Replacing P9 with P13 raises the guaranteed amount to 0.340090 A, about **17.2%** more. The first limit now occurs when P1 and P4 open and demand moves from I/O to compute A.

The transfer budget counts current leaving the donor regions once, equivalent to half the sum of absolute changes. Each region stays within 0–80 A before activity scaling. For each surviving contact set, solve the four unit responses with one factorization. At each cell, move current from the lowest voltage sensitivity to the highest until a region saturates or the drop reaches its limit. This maximizes the drop for a given transfer budget under the fixed linear model. The [tests](tests/placement.test.mjs) independently check all 12 directed moves for each feasible layout near the optimum and exercise multiple saturated regions. Temperature and hotspot shares remain fixed.

## Which peak should I use?

Run `node cli.mjs rails reversal`. For `bank`, the sampled midpoint result is about 85.73 mV. The continuous peak lies within 85.798–85.805 mV. Both exceed 80 mV. Refine the step if the budget falls between `lower` and `upper`.

[Circuit](examples/reversal.json) · [Transient solver](src/pulse.mjs) · [Peak bounds](src/enclosure.mjs) · [Cross-checks](docs/electrical.md)

## Start in the browser

Open the lab and choose **EN** in the toolbar. For an offline copy, extract [the release ZIP](https://github.com/7w0nder5/017-diegrid/releases/download/v1.0.0/DieGrid-1.0.0-offline.zip) and open `DieGrid.html` in Microsoft Edge. In a checkout, open [docs/index.html](docs/index.html). The application bundles all code and styles. It runs locally without a server, package installation or network requests.

Choose one of 23 editable experiments, then explore the 25 views. Focus a graph and use Left or Right to move the cursor. Hold Shift to move ten samples. Home and End select the endpoints. Links select a built-in example and view. Save a project before loading another example. Imported data, selected chart ranks and temporary sensing controls are separate from the project JSON.

| Experiment | What to change | What to inspect |
| --- | --- | --- |
| [Peak classification](https://7w0nder5.github.io/017-diegrid/?lang=en#miss) | Compare sampled and continuous peak estimates | An 80 mV crossing missed by the midpoint trace |
| [Launch order](https://7w0nder5.github.io/017-diegrid/?lang=en#recover) | Move through the schedule ranking | The best order and spacing at fixed charge |
| [Transfer impedance](https://7w0nder5.github.io/017-diegrid/?lang=en#transfer) | Choose a drive and a sense port | Self and transfer paths on a shared rail |
| [Component selection](https://7w0nder5.github.io/017-diegrid/?lang=en#budget) | Adjust area and install a part pair | Nominal peak, worst of nine corners and independent tolerances |
| [Pad placement](https://7w0nder5.github.io/017-diegrid/?lang=en#pads) | Adjust the three budgets or ambient temperature | Feasible counts, maximum DC load and the limiting fault |
| [Protection](https://7w0nder5.github.io/017-diegrid/?lang=en#protect) | Run the same plant with and without limiting | Service, loss, thermal storage, violations and recovery |
| [Thermal sensing](https://7w0nder5.github.io/017-diegrid/?lang=en#ev6/sensors) | Lose a sensor and vary the smoothing penalty | Reconstruction error and negative estimates |
| [Measurement fitting](https://7w0nder5.github.io/017-diegrid/?lang=en#extract) | Import complex impedance | Held-out frequencies, effective rank and time-domain response |
| [Evidence](https://7w0nder5.github.io/017-diegrid/?lang=en#reversal/evidence) | Select a witness or apply a frozen layout | The exact circuit or operating point behind a reported outcome |

## What the experiments show

The continuous run lasted **7 hours and 1 minute** and covered 9,855,322 matched designs, 41,885,116 solves and 45,413,318,656 time steps. At a 20 ps sampling step, adding the two capacitors to synchronously launched loads rescued 5,584,696 designs while pushing 5,882 previously passing designs above the 80 mV limit. The opening experiment illustrates the latter group.

- **Sampling changes decisions.** Comparing 1,048,576 designs under four strategies produced 440 false passes and 464 false rejects at a 20 ps midpoint step. [Follow-up calculations](validation/threshold/summary.json) and an [independent decimal solver](validation/decimal.json) resolved the two closest cases.
- **A corner objective can hurt independent trials.** With 256 tolerance draws per design and 8,192 nominal designs, minimizing the nominal peak produced 212,582 violations. Minimizing the worst of nine correlated corners produced 231,985. Both groups used the same 2,097,152 holdout draws. [Part selection data](validation/parts/summary.json)
- **Fewer sustained violations cost service.** Across 65,536 paired electrothermal scenarios the number of frames above 80 mV fell from 2,673,692 to 42,643. Mean dynamic demand served fell from 100% to 88.59%. A single excursion can precede the corrective action. [Feedback data](validation/control/summary.json)
- **Numerical agreement and measurement quality differ.** In a noisy, ill-conditioned inverse, one step of residual correction brought the worst disagreement with an independent SVD below 5.22 × 10⁻¹⁰ W. The physical reconstruction error can still be large when smoothing is disabled. [SVD comparison](validation/probe.json) · [Noise study](validation/inverse/summary.json)

## CLI and interchange

Node.js 22 or newer runs the CLI, tests and offline evidence checks without npm dependencies. Project arguments accept an example ID or a JSON path.

```sh
node cli.mjs --help
node cli.mjs list
node cli.mjs rails reversal
node cli.mjs report examples/protect.json
node cli.mjs schedule recover
node cli.mjs place-two pads
node cli.mjs place-limit pads 40 50 61
node --test tests/placement.test.mjs
node cli.mjs replay capture examples/currents.csv
node cli.mjs fit extract examples/impedance.csv
node cli.mjs sensors ev6
node --test
node validation/check.mjs
node validation/audit.mjs
```

Use [currents.csv](examples/currents.csv) for four currents in A sampled uniformly from zero at an integer interval of 1–200 ps. Use [impedance.csv](examples/impedance.csv) for complex mΩ values in drive and sense ports 0–3. Keep the exact headers. The solver holds out every fifth sorted frequency, including all measurements at that frequency.

To compare with ngspice, save the exported deck as `test.cir` in an empty directory and run `ngspice -n -b test.cir` there. It writes or replaces `diegrid_tran.txt` and `diegrid_ac.txt`. Load the transient file in the SPICE replay view. The batch study compares 8,396,800 voltage samples and 794,624 complex impedance values across [2,048 decks](validation/spice/summary.json).

## Reproduction and scope

The [endurance driver](validation/endurance.mjs) records wall time, CPU time, cumulative counts and conservation diagnostics every minute. A full run uses `node validation/endurance.mjs --seconds 25260 long-run` followed by `node validation/check.mjs long-run`. For a shorter smoke test use `--draws 64 smoke-run` and check with `node validation/check.mjs smoke-run smoke`. Each run requires a fresh directory. The [minute log](validation/seven-hours/minutes.jsonl) and [summary](validation/seven-hours/summary.json) are included. See the [validation guide](docs/validation.md) for every study invocation and the [RTL notes](docs/guard.md) for the scope of the formal proof.

The transient RLC rail and resistive supply sheet model different scales. The sheet feeds a four-layer, 256-cell thermal network and a sampled controller. The nanosecond rail is analyzed separately. The continuous peak bound accounts for interpolation error with affine excitation. It does not certify floating-point rounding or component uncertainty.

The EV6 example distributes simulated block power from [UVA HotSpot](https://github.com/uvahotspot/HotSpot/tree/f18831e48cef5d62580585cca0d7fab6c71bc3cc/examples/example1) into four geometric quadrants. See the [notice](NOTICE-HotSpot.txt) and [conversion code](tools/workload.py). Synthetic packages, simulated traces and RTL checks are intended for research and teaching. Physical sign-off requires extracted geometry, characterized components and measured hardware.


---

[Project index](https://github.com/7w0nder5)　·　[CI runs](https://github.com/7w0nder5/017-diegrid/actions)
