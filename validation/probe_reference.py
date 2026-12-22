"""Rebuild the 256-cell package, diagonalize the heat equation and invert with SVD."""
import os
for name in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'):
    os.environ[name] = '1'
from datetime import datetime, timezone
from hashlib import sha256
from itertools import combinations
from pathlib import Path
from platform import python_version
from subprocess import check_output
from time import perf_counter
import json
import sys
import numpy as np
import scipy
from scipy.linalg import eigh, lstsq

root = Path(__file__).resolve().parents[1]
files = ['src/network.mjs', 'src/thermal.mjs', 'src/probes.mjs', 'src/ev6.mjs',
         'src/refinement.mjs', 'validation/probe-fixture.mjs', 'validation/probe_reference.py']


def inputs():
    return {name: sha256((root / name).read_bytes().replace(b'\r\n', b'\n')).hexdigest() for name in files}


def now():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')


def modal(config, cooling):
    """Generalized modes G v = s C v, normalized in the heat capacity metric."""
    assert config['nx'] == config['ny'] == 8 and config['widthM'] == config['heightM']
    side = config['widthM'] / 8
    lap = np.diff(np.eye(8), axis=0)
    lap = lap.T @ lap
    plane = np.kron(lap, np.eye(8)) + np.kron(np.eye(8), lap)
    layers = config['layers']
    slabs = np.array([q['thicknessM'] for q in layers])
    k = np.array([q['kWmK'] for q in layers])
    c = np.array([q['densityKgM3'] * q['heatCapacityJkgK'] for q in layers])
    d = np.diff(np.eye(4), axis=0)
    vertical = d.T @ np.diag(2 * side**2 / (slabs[:-1]/k[:-1] + slabs[1:]/k[1:])) @ d
    vertical[0, 0] += side**2 * config['bottomH']
    vertical[3, 3] += side**2 * config['topH'] * cooling
    g = np.kron(vertical, np.eye(64)) + np.kron(np.diag(slabs * k), plane)
    cap = np.diag(np.repeat(slabs * side**2 * c, 64))
    s, v = eigh(g, cap)
    assert s.min() > 0
    # Four 4x4 sources in silicon. Observation rows average disjoint 2x2 blocks.
    inject = np.kron(np.eye(2), np.ones((4, 1)) / 4)
    excite = v[:64].T @ np.kron(inject, inject)
    pair = np.kron(np.eye(4), np.ones((1, 2)) / 2)
    sense = np.kron(np.eye(4), np.kron(pair, pair)) @ v
    return s, excite, sense


def optimal_scores(h):
    # Explicitly refactor all six possible single losses. Do not use downdates.
    sets = np.array(list(combinations(range(16), 6)))
    surviving = np.array(list(combinations(range(6), 5)))
    def noise(matrix):
        s = np.linalg.svd(matrix, compute_uv=False)
        return np.sqrt(np.mean(s**-2, axis=-1))
    losses = noise(h[sets[:, surviving]]).max(axis=1)
    full = noise(h[sets])
    return float(full[losses < 1e6].min()), float(losses.min())


def response(modes, layer, ids, dt, frames):
    # Each column is an independently excited one-watt spatial mode mixture.
    s, src, obs = modes
    pick = obs[16 * layer + np.array(ids)]
    attenuation = (1 + s * dt) ** -np.arange(1., frames + 1.)[:, None]
    coeff = (pick[None, :, :] * attenuation[:, None, :]) @ (dt * src)
    delay = np.subtract.outer(np.arange(frames), np.arange(frames))
    matrix = coeff[delay]
    matrix[delay < 0] = 0
    return matrix.transpose(0, 2, 1, 3).reshape(frames * len(ids), frames * 4)


def distance(a, b):
    return float(np.max(np.abs(a - np.asarray(b))))


def run(data):
    modes = {v: modal(data['config'], v) for v in (1., .8)}
    s, src, obs = modes[1.]
    steady = (obs / s) @ src
    watts = np.ravel(data['ev6']['powersW'])
    dt = data['ev6']['dtS']
    frames = len(watts) // 4
    diff = np.kron(np.diff(np.eye(frames), axis=0), np.eye(4))
    records = []
    for row in data['rows']:
        layer = row['layer']
        h = steady[16 * layer:16 * (layer + 1)]
        gain_error = distance(h, row['H'])
        score_error = distance(np.array(optimal_scores(h)), [row['nominal'], row['robust']])
        assert gain_error < 1e-9 and score_error < 1e-7
        for sample in row['examples']:
            args = (layer, sample['ids'], dt, frames)
            truth = response(modes[sample['scale']], *args)
            forward_error = distance(truth @ watts, np.ravel(sample['y']))
            assert forward_error < 1e-8
            nominal = response(modes[1.], *args)
            y = np.ravel(sample['obs'])
            for fit in sample['fits']:
                weight = fit['lambda']
                A = np.vstack((nominal, np.sqrt(weight) * diff)) if weight else nominal
                b = np.pad(y, (0, len(A) - len(y)))
                w, _, rank, singular = lstsq(A, b, lapack_driver='gelsd')
                error = distance(w, np.ravel(fit['w']))
                raw_error = distance(w, np.ravel(fit['raw']))
                assert rank == 4 * frames and error < 1e-6, (layer, weight, error)
                records.append(dict(layer=layer, sensors=len(sample['ids']), cooling=sample['scale'],
                                    penalty=weight, rank=int(rank), condition=float(singular[0] / singular[-1]),
                                    gainError=gain_error, scoreError=score_error,
                                    forwardErrorK=forward_error, rawErrorW=raw_error, fitErrorW=error))
    return records


if __name__ == '__main__':
    start, utc, source = perf_counter(), now(), inputs()
    data = json.loads(check_output(['node', 'validation/probe-fixture.mjs'], cwd=root))
    rows = run(data)
    assert source == inputs() and len(rows) == 24
    report = dict(startUtc=utc, utc=now(), seconds=perf_counter() - start, inputs=source, node=data['node'],
                  python=python_version(), numpy=np.__version__, scipy=scipy.__version__, rows=rows)
    with Path(sys.argv[1]).open('xb') as out:
        out.write((json.dumps(report, indent=2) + '\n').encode())
    print(len(rows), 'SVD fits, largest power difference', max(row['fitErrorW'] for row in rows), 'W')
