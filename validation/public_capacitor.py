"""Verify and analyze a public, instrument-measured capacitor impedance archive.

The source is not a DieGrid package measurement.  It is used to exercise the
same-frequency unit and residual calculations without relabeling simulation as
hardware evidence.
"""
from __future__ import annotations

import argparse
import csv
from hashlib import sha256
from io import TextIOWrapper
import json
import math
from pathlib import Path
from statistics import median
from tempfile import NamedTemporaryFile
from urllib.request import Request, urlopen
from zipfile import ZipFile

DATASET_DOI = "10.17632/92d7z8wxrj.1"
DATASET_PAGE = "https://data.mendeley.com/datasets/92d7z8wxrj/1"
DOWNLOAD_URL = "https://data.mendeley.com/public-api/zip/92d7z8wxrj/download/1"
ARCHIVE_BYTES = 17_734_580
ARCHIVE_SHA256 = "4cc0257c2ca5fdee6ad237b79ceb8dc3fbd19cde27d402d1a7a119587bc7b8b8"
ENTRIES = (
    "Aluminum Electrolytic Capacitor Sweep & Broadband/2200uf/data_2200uf_3.3V_Sweep 1-SM6rL9.csv",
    "Aluminum Electrolytic Capacitor Sweep & Broadband/2200uf/data_2200uf_3.3V_Sweep 2-JWdZOG.csv",
    "Aluminum Electrolytic Capacitor Sweep & Broadband/2200uf/data_2200uf_3.3V_Sweep 3-gHaQYo.csv",
)
HEADER = ("No.", "Time (sec)", "Frequency (Hz)", "DC Bias (V)", "AC Level (V)", "CS", "RS", "Z", "D")


def verify_archive(path: Path) -> dict:
    size = path.stat().st_size
    if size != ARCHIVE_BYTES:
        raise ValueError(f"archive size {size} does not equal {ARCHIVE_BYTES}")
    digest = sha256(path.read_bytes()).hexdigest()
    if digest != ARCHIVE_SHA256:
        raise ValueError(f"archive SHA-256 {digest} does not equal {ARCHIVE_SHA256}")
    return {"bytes": size, "sha256": digest}


def download_archive(path: Path) -> dict:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        return verify_archive(path)
    request = Request(DOWNLOAD_URL, headers={
        "User-Agent": "DieGrid/1.0 (https://github.com/7w0nder5/017-diegrid)"
    })
    temporary = None
    try:
        with urlopen(request, timeout=60) as response, NamedTemporaryFile(
            dir=path.parent, delete=False
        ) as output:
            temporary = Path(output.name)
            while block := response.read(1024 * 1024):
                if output.tell() + len(block) > ARCHIVE_BYTES:
                    raise ValueError("download exceeds published archive size")
                output.write(block)
        info = verify_archive(temporary)
        temporary.replace(path)
        return info
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def _float(value: str, name: str) -> float:
    number = float(value)
    if not math.isfinite(number):
        raise ValueError(f"{name} is not finite")
    return number


def read_sweep(archive: ZipFile, entry: str) -> list[dict]:
    with archive.open(entry) as raw, TextIOWrapper(raw, encoding="utf-8-sig", newline="") as stream:
        rows = csv.reader(stream)
        date = next(rows, None)
        time = next(rows, None)
        blank = next(rows, None)
        header = next(rows, None)
        separator = next(rows, None)
        if not date or date[0] != "Date" or len(date) != 2:
            raise ValueError(f"{entry}: invalid Date metadata")
        if not time or time[0] != "Time" or len(time) != 2:
            raise ValueError(f"{entry}: invalid Time metadata")
        if blank != [] or tuple(header or ()) != HEADER or separator != []:
            raise ValueError(f"{entry}: unexpected CSV preamble or fields")
        parsed = []
        for line, row in enumerate(rows, start=6):
            if not row:
                continue
            if len(row) != len(HEADER):
                raise ValueError(f"{entry}:{line}: expected {len(HEADER)} fields")
            index = int(row[0])
            if index != len(parsed) + 1:
                raise ValueError(f"{entry}:{line}: non-contiguous No.")
            parsed.append({
                "frequencyHz": _float(row[2], "Frequency (Hz)"),
                "dcBiasV": _float(row[3], "DC Bias (V)"),
                "acLevelV": _float(row[4], "AC Level (V)"),
                "seriesCapacitanceF": _float(row[5], "CS"),
                "seriesResistanceOhm": _float(row[6], "RS"),
                "impedanceOhm": _float(row[7], "Z"),
            })
    if not parsed:
        raise ValueError(f"{entry}: no samples")
    if any(row["frequencyHz"] <= 0 or row["impedanceOhm"] < 0 or row["seriesResistanceOhm"] < 0 for row in parsed):
        raise ValueError(f"{entry}: frequency and impedance fields must be non-negative")
    if any(a["frequencyHz"] >= b["frequencyHz"] for a, b in zip(parsed, parsed[1:])):
        raise ValueError(f"{entry}: frequency must increase strictly")
    return parsed


def _percent_errors(actual: list[float], predicted: list[float]) -> dict:
    absolute = [abs(a - p) for a, p in zip(actual, predicted)]
    relative = [error / a * 100 for error, a in zip(absolute, actual) if a > 0]
    return {
        "meanAbsoluteOhm": sum(absolute) / len(absolute),
        "maxAbsoluteOhm": max(absolute),
        "meanRelativePercent": sum(relative) / len(relative),
        "maxRelativePercent": max(relative),
        "relativeSamples": len(relative),
    }


def _fit_series_rlc(rows: list[dict], evaluation: list[dict] | None = None, *,
                    weight_r: bool = False, weight_x: bool = False) -> dict:
    omega = [2 * math.pi * row["frequencyHz"] for row in rows]
    measured_z = [row["impedanceOhm"] for row in rows]
    measured_r = [row["seriesResistanceOhm"] for row in rows]
    reactance = []
    for row in rows:
        magnitude = math.sqrt(max(0.0, row["impedanceOhm"] ** 2 - row["seriesResistanceOhm"] ** 2))
        reactance.append(-magnitude if row["seriesCapacitanceF"] > 0 else magnitude)
    reference = math.sqrt(min(omega) * max(omega))
    a = [value / reference for value in omega]
    b = [-reference / value for value in omega]
    # Minimize sum |Z_model - Z_meter|^2 / |Z_meter|^2 on training data.
    # Resistance and signed reactance have disjoint parameters. Switching
    # the two weights independently isolates the effect of ESR estimation.
    if not measured_z or any(z <= 0 for z in measured_z):
        raise ValueError("training requires positive impedance magnitudes")
    if weight_x:
        a = [v / z for v, z in zip(a, measured_z)]
        b = [v / z for v, z in zip(b, measured_z)]
        reactance = [v / z for v, z in zip(reactance, measured_z)]
    aa = sum(value * value for value in a)
    ab = sum(x * y for x, y in zip(a, b))
    bb = sum(value * value for value in b)
    ax = sum(x * y for x, y in zip(a, reactance))
    bx = sum(x * y for x, y in zip(b, reactance))
    determinant = aa * bb - ab * ab
    if determinant <= 0:
        raise ValueError("series RLC fit is singular")
    alpha = (ax * bb - bx * ab) / determinant
    beta = (bx * aa - ax * ab) / determinant
    inductance = alpha / reference
    capacitance = 1 / (beta * reference)
    resistance = median(measured_r)
    if weight_r:
        weights = [1 / (z*z) for z in measured_z]
        resistance = math.fsum(w*r for w, r in zip(weights, measured_r)) / math.fsum(weights)
    if inductance <= 0 or capacitance <= 0:
        raise ValueError("series RLC fit produced a non-physical L or C")
    def errors(samples: list[dict]) -> dict:
        sample_omega = [2 * math.pi * row["frequencyHz"] for row in samples]
        predicted = [math.hypot(resistance, w * inductance - 1 / (w * capacitance)) for w in sample_omega]
        return _percent_errors([row["impedanceOhm"] for row in samples], predicted)
    return {
        "method": (("relative" if weight_x else "unweighted") + " least squares of signed reactance; "
                   + ("relative least squares" if weight_r else "median") + " series resistance"),
        "resistanceOhm": resistance,
        "inductanceH": inductance,
        "capacitanceF": capacitance,
        "trainingSamples": len(rows),
        "trainingImpedanceError": errors(rows),
        "holdoutSamples": len(evaluation or []),
        "holdoutImpedanceError": errors(evaluation) if evaluation else None,
    }


def _grouped_split(rows: list[dict]) -> tuple[list[dict], list[dict]]:
    frequencies = sorted({row["frequencyHz"] for row in rows})
    holdout_frequencies = {frequency for index, frequency in enumerate(frequencies) if index % 5 == 4}
    training = [row for row in rows if row["frequencyHz"] not in holdout_frequencies]
    holdout = [row for row in rows if row["frequencyHz"] in holdout_frequencies]
    return training, holdout


def analyze_archive(path: Path) -> dict:
    archive = verify_archive(path)
    with ZipFile(path) as zipped:
        missing = [entry for entry in ENTRIES if entry not in zipped.namelist()]
        if missing:
            raise ValueError("archive is missing exact entries: " + ", ".join(missing))
        sweeps = [read_sweep(zipped, entry) for entry in ENTRIES]
    rows = [row for sweep in sweeps for row in sweep]
    biases = sorted({row["dcBiasV"] for row in rows})
    levels = sorted({row["acLevelV"] for row in rows})
    if biases != [1.0] or levels != [0.1]:
        raise ValueError(f"measurement conditions changed: DC Bias (V)={biases}, AC Level (V)={levels}")
    if [len(sweep) for sweep in sweeps] != [1001, 1901, 7801]:
        raise ValueError("unexpected per-sweep sample counts")
    if [(sweep[0]["frequencyHz"], sweep[-1]["frequencyHz"]) for sweep in sweeps] != [
        (4.0, 10_000.0), (10_000.0, 200_000.0), (200_000.0, 8_000_000.0)
    ]:
        raise ValueError("unexpected per-sweep frequency ranges")
    frequencies = [row["frequencyHz"] for row in rows]
    cs_prediction = [
        math.hypot(row["seriesResistanceOhm"], -1 / (2 * math.pi * row["frequencyHz"] * row["seriesCapacitanceF"]))
        for row in rows
    ]
    training, holdout = _grouped_split(rows)
    low_band = [row for row in rows if row["frequencyHz"] <= 10_000]
    low_training, low_holdout = _grouped_split(low_band)
    band_fits = [{"frequencyBand": "4 Hz to 10 kHz", **_fit_series_rlc(low_training, low_holdout)}]
    # Unlike the interleaved holdout, nothing above the cutoff is seen
    # during the contiguous extrapolation test, including duplicate entries.
    lower = [row for row in rows if row["frequencyHz"] <= 200_000]
    upper = [row for row in rows if row["frequencyHz"] > 200_000]
    return {
        "schemaVersion": 1,
        "evidence": {
            "classification": "public-measurement",
            "title": "Aluminum Electrolytic Capacitor Sweep & Broadband",
            "authors": ["AKEEM BAYO KAREEM", "Jangwook Hur"],
            "doi": DATASET_DOI,
            "source": DATASET_PAGE,
            "download": DOWNLOAD_URL,
            "license": "CC BY 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
            "licenseCheck": "Dataset page reviewed manually on 2026-12-25. Archive digest covers data only.",
            "instrument": "HIOKI IM3536 LCR meter; four-terminal Kelvin",
            "published": "2026-05-08",
            "archive": archive,
            "entries": list(ENTRIES),
        },
        "conditions": {
            "dcBiasV": biases[0],
            "biasNote": "Entry names include 3.3V. All 10703 rows report 1 V in DC Bias (V). Actual applied bias is unresolved. Do not infer bias dependence.",
            "acLevelVrms": levels[0],
            "integration": "SLOW2",
            "ambientTemperatureC": {"nominal": 22, "tolerance": 2},
            "frequencyHz": {"minimum": min(frequencies), "maximum": max(frequencies)},
            "units": {"frequency": "Hz", "impedance": "ohm", "capacitance": "F", "voltage": "V RMS"},
        },
        "samples": {
            "totalRows": len(rows),
            "uniqueFrequencies": len(set(frequencies)),
            "perSweep": [len(sweep) for sweep in sweeps],
            "overlapFrequenciesHz": [10_000.0, 200_000.0],
        },
        "seriesCsConsistency": _percent_errors([row["impedanceOhm"] for row in rows], cs_prediction),
        "seriesRlc": {
            "split": "sorted frequency groups modulo 5; remainder 4 held out (20%); duplicate boundary observations remain in one partition",
            **_fit_series_rlc(training, holdout),
        },
        "fitSensitivity": {
            "objective": "Inverse squared measured magnitude weights on training rows only. Evaluate magnitude MAPE and absolute errors on the original grouped holdout.",
            "weightedROnly": _fit_series_rlc(training, holdout, weight_r=True),
            "weightedXOnly": _fit_series_rlc(training, holdout, weight_x=True),
            "weightedBoth": _fit_series_rlc(training, holdout, weight_r=True, weight_x=True),
            "extrapolation": {
                "trainThroughHz": 200_000,
                "baseline": _fit_series_rlc(lower, upper),
                "weightedROnly": _fit_series_rlc(lower, upper, weight_r=True),
                "weightedBoth": _fit_series_rlc(lower, upper, weight_r=True, weight_x=True),
            },
        },
        "bandLocalSeriesRlc": {
            "interpretation": "A physical series-RLC equivalent is fitted only where the sweep includes the capacitive-to-inductive transition. The narrower result quantifies the limit of one frequency-invariant three-element model.",
            "fits": band_fits,
            "notFitted": [
                {"frequencyBand": "above 10 kHz to 200 kHz", "reason": "inductive-only observations do not identify capacitance independently"},
                {"frequencyBand": "above 200 kHz to 8 MHz", "reason": "inductive-only observations do not identify capacitance independently"},
            ],
        },
        "comparability": {
            "comparable": "frequency-indexed impedance units, series-RLC calculation and residual reporting",
            "notComparable": "This 2200 uF aluminum electrolytic component and its fixture are not the DieGrid package/board nF branches, workload, or digital guard.",
            "decisionBoundary": "The fit validates the offline analysis path only; it does not calibrate DieGrid, qualify an FPGA board, or certify hardware randomness/reliability.",
        },
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=Path, required=True)
    parser.add_argument("--download", action="store_true", help="download the exact version-1 archive before analysis")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if args.output and args.output.resolve() == args.archive.resolve():
        parser.error("output must differ from the input archive")
    if args.download:
        download_archive(args.archive)
    report = analyze_archive(args.archive)
    rendered = json.dumps(report, indent=2, ensure_ascii=False) + "\n"
    if args.output:
        args.output.write_text(rendered, encoding="utf-8", newline="\n")
    else:
        print(rendered, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
