# DieGrid supply and temperature guard

`rtl/diegrid_guard.v` is a synthesizable four-lane guard. Each lane consumes an
integer supply measurement in mV and an integer package-temperature measurement
in °C. The nominal rail is 800 mV. A measurement at or below 720 mV therefore
reaches the specified 80 mV droop limit and starts limiting. Temperature starts
limiting at 95 °C. These are model thresholds, not characterized silicon limits.

## Registered policy

All state and `current_limit_q8` outputs change on the rising clock edge.
`255` denotes the unrestricted request, `128` and `64` are protective limits,
and `0` is a latched fault. One dangerous edge enters `LIMITED`. A later
dangerous edge increments the persistence counter. A sample inside the
hysteresis band holds that counter, so dangerous → band → dangerous continues
accumulating. Only the precise release condition resets the bad counter and
starts recovery. Reaching three accumulated dangerous edges enters `FAULT`.
`inject_fault` has priority over every other input.
The fault remains latched until `clear_fault` is asserted while the lane is at
or above 760 mV and at or below 85 °C. Four qualifying release samples restore
limits in the sequence 64, 128, 192, 255. Values inside either hysteresis band
hold the current state and counter.

Chiplet `i` occupies `[i*W +: W]` in every flat RTL bus. The JavaScript API uses
arrays in chiplet order 0 through 3. `createGuard`, `stepGuard`, and `guardTrace`
are the cycle reference. `packGuardVector` defines the exact RTL vector packing.

## Evidence

`validation/guard.py` independently implements the state transition, generates
deterministic mixed corner/random traces, compares the JavaScript and Python
models, compiles the RTL with Icarus Verilog, compares every registered output,
and asks YoWASP Yosys to check a separate eight-state specification of one
lane at the default parameters. A 12-step SAT run and temporal induction
compare both counters, the two-bit mode, the command and all three alarms.
Counter observation ports exist only in formal builds. The monitor starts
after one reset edge. Subsequent inputs are unrestricted binary values.
The four-lane packing is exercised by simulation.

The top-level RTL also exposes the persistence and recovery lengths as
parameters.  A separate seven-cycle co-simulation sets recovery to six cycles
and checks the command sequence `128, 64, 128, 192, 224, 224, 255`.  This is an
important width boundary: without explicit saturation, `64 * 4` wraps to zero
when assigned to an 8-bit command.  The reference model and RTL now both hold
224 until the configured recovery count is reached.  The saved report records
this parameterized comparison independently from the default formal proof.

Elaboration uses explicit wires and a strict connectivity check. The script
rejects warnings and requires counterexamples from three modified RTL copies
that change the trip threshold, persistence length and recovery length.
`validation/guard.json` records the results. These checks do not establish analog sensor accuracy,
metastability immunity, clock-domain crossing correctness, regulator dynamics,
or hardware thermal limits.

Tool resolution is portable and deterministic. `validation/guard.py` first
uses the explicit `DIEGRID_IVERILOG`, `DIEGRID_VVP`, or `DIEGRID_YOSYS`
environment-variable value, then searches `PATH` for `iverilog`, `vvp`, or
`yowasp-yosys`, and finally falls back to the repository's existing BitForge
verification installation. An explicit override must name an existing file or
the run fails closed. The saved evidence records only each resolved file name,
not an absolute machine path.
