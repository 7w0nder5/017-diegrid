from io import BytesIO
from unittest.mock import patch
import math
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

import public_capacitor as subject


class PublicCapacitorTest(unittest.TestCase):
    def make_archive(self, header=subject.HEADER):
        temporary = TemporaryDirectory()
        path = Path(temporary.name) / "fixture.zip"
        content = ["Date,4/6/2026", "Time,4:33:24 PM", "", ",".join(header), ""]
        content += [
            "1,1,4,1,0.1,0.002,0.1,19.894,0.01",
            "2,2,14,1,0.1,0.002,0.1,5.685,0.01",
        ]
        with ZipFile(path, "w") as archive:
            archive.writestr("sweep.csv", "\n".join(content) + "\n")
        return temporary, path

    def test_csv_parser_preserves_units_and_conditions(self):
        temporary, path = self.make_archive()
        try:
            with ZipFile(path) as archive:
                rows = subject.read_sweep(archive, "sweep.csv")
            self.assertEqual([row["frequencyHz"] for row in rows], [4.0, 14.0])
            self.assertEqual({row["dcBiasV"] for row in rows}, {1.0})
            self.assertEqual({row["acLevelV"] for row in rows}, {0.1})
        finally:
            temporary.cleanup()

    def test_csv_parser_rejects_changed_unit_field(self):
        header = list(subject.HEADER)
        header[2] = "Frequency (kHz)"
        temporary, path = self.make_archive(tuple(header))
        try:
            with ZipFile(path) as archive:
                with self.assertRaisesRegex(ValueError, "unexpected CSV"):
                    subject.read_sweep(archive, "sweep.csv")
        finally:
            temporary.cleanup()

    def test_series_rlc_fit_recovers_an_exact_trace(self):
        resistance, inductance, capacitance = 0.035, 120e-9, 2.2e-3
        rows = []
        for frequency in (4, 40, 400, 4_000, 40_000, 400_000, 4_000_000):
            omega = 2 * math.pi * frequency
            reactance = omega * inductance - 1 / (omega * capacitance)
            rows.append({
                "frequencyHz": frequency,
                "seriesResistanceOhm": resistance,
                "seriesCapacitanceF": -1 / (omega * reactance),
                "impedanceOhm": math.hypot(resistance, reactance),
            })
        fit = subject._fit_series_rlc(rows)
        self.assertAlmostEqual(fit["resistanceOhm"], resistance, places=12)
        self.assertAlmostEqual(fit["inductanceH"], inductance, places=18)
        self.assertAlmostEqual(fit["capacitanceF"], capacitance, places=12)
        self.assertLess(fit["trainingImpedanceError"]["maxAbsoluteOhm"], 1e-12)

    def test_relative_fit_has_no_access_to_holdout_and_matches_noiseless_data(self):
        rows = []
        for f in (4, 300, 2000, 10000, 50000, 1000000):
            w = 2*math.pi*f
            x = w*100e-9-1/(w*0.002)
            rows.append(dict(frequencyHz=f, seriesResistanceOhm=0.04,
                             seriesCapacitanceF=-1/(w*x), impedanceOhm=math.hypot(0.04, x)))
        for r in (True, False):
            for x in (True, False):
                fit = subject._fit_series_rlc(rows[:-1], rows[-1:], weight_r=r, weight_x=x)
                shifted = subject._fit_series_rlc(rows[:-1], [dict(rows[-1], impedanceOhm=125)], weight_r=r, weight_x=x)
                self.assertLess(fit.pop("holdoutImpedanceError")["meanAbsoluteOhm"], 1e-10)
                self.assertGreater(shifted.pop("holdoutImpedanceError")["meanAbsoluteOhm"], 100)
                self.assertEqual(fit, shifted)
        with self.assertRaisesRegex(ValueError, "positive impedance"):
            subject._fit_series_rlc([dict(rows[0], impedanceOhm=0), *rows[1:]], weight_x=True)

    def test_archive_verifier_fails_closed(self):
        temporary, path = self.make_archive()
        try:
            with self.assertRaisesRegex(ValueError, "archive size"):
                subject.verify_archive(path)
        finally:
            temporary.cleanup()

    def test_bad_download_never_replaces_existing_input(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "source.zip"
            path.write_bytes(b"preserve")
            with patch.object(subject, "urlopen") as fetch:
                with self.assertRaisesRegex(ValueError, "archive size"):
                    subject.download_archive(path)
                fetch.assert_not_called()
            self.assertEqual(path.read_bytes(), b"preserve")

    def test_overlong_response_is_deleted_without_publishing_it(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "source.zip"
            with patch.object(subject, "urlopen", return_value=BytesIO(b"abc")), patch.object(subject, "ARCHIVE_BYTES", 2):
                with self.assertRaisesRegex(ValueError, "exceeds"):
                    subject.download_archive(path)
            self.assertEqual(list(path.parent.iterdir()), [])

    def test_grouped_split_keeps_duplicate_frequency_together(self):
        rows = [{"frequencyHz": frequency, "tag": tag} for frequency, tag in [
            (10, "a"), (10, "b"), (20, "c"), (30, "d"), (40, "e"), (50, "f"), (50, "g")
        ]]
        training, holdout = subject._grouped_split(rows)
        training_frequencies = {row["frequencyHz"] for row in training}
        holdout_frequencies = {row["frequencyHz"] for row in holdout}
        self.assertFalse(training_frequencies & holdout_frequencies)
        self.assertEqual(holdout_frequencies, {50})


if __name__ == "__main__":
    unittest.main()
