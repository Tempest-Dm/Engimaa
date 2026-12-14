"""RK4 independent reference for SPEC v1.1from PUZZLE.

By default, it only checks warm-up, without writing files.
The --write-fixture option is reserved for T1c, after authorization.
"""

import argparse
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path


PARAMETERS = {
    "tauE": 10.0, "tauI": 20.0,
    "wEE": 10.0, "wEI": 10.0, "wIE": 10.0, "wII": 2.0,
    "thetaE": 2.5, "thetaI": 3.0,
    "P0": 1.5, "A": 0.35, "T": 100.0, "b": 0.0,
}
STEP = 0.01
WARMUP_STEPS = 300_000
PROTOCOL_STEPS = 40_000
SAMPLE_STRIDE = 20
EXPECTED_A = (0.43856182, 0.32347193)
# Official state from warmUp(), midpoint h=0.2, no rounding.
# Frozen to compare integrators with the same initial condition.
# Source: core/model.mjs, blob 67da11351003c530ab7251f887e88bd3d149fa1c.
OFFICIAL_INITIAL = (0.4385618150806919, 0.32347193171140726)
REFERENCE_TOLERANCE = 0.005
WARMUP_TOLERANCE = 1e-4


def sigmoid(z):
    return 1.0 / (1.0 + math.exp(-z))


def rhs(t, e, i):
    """Nominal equations without change, without control and without noise."""
    p = PARAMETERS
    stimulus = p["P0"] + p["A"] * math.sin(2 * math.pi * t / p["T"])
    excitation = p["wEE"] * e - p["wEI"] * i + stimulus + p["b"] - p["thetaE"]
    inhibition = p["wIE"] * e - p["wII"] * i - p["thetaI"]
    return ((sigmoid(excitation) - e) / p["tauE"],
            (sigmoid(inhibition) - i) / p["tauI"])


def rk4(t, state):
    e, i = state
    h = STEP
    a, b = rhs(t, e, i)
    c, d = rhs(t + h / 2, e + h * a / 2, i + h * b / 2)
    f, g = rhs(t + h / 2, e + h * c / 2, i + h * d / 2)
    j, k = rhs(t + h, e + h * f, i + h * g)
    return (e + h * (a + 2 * c + 2 * f + j) / 6,
            i + h * (b + 2 * d + 2 * g + k) / 6)


def max_difference(a, b):
    return max(abs(x - y) for x, y in zip(a, b))


def warm_up():
    state = (0.0, 0.0)
    at_2000 = None
    for n in range(WARMUP_STEPS):
        state = rk4(n * STEP, state)
        if n + 1 == 200_000:
            at_2000 = state
    return at_2000, state


def check_warmup():
    at_2000, at_3000 = warm_up()
    error = max_difference(at_3000, EXPECTED_A)
    official_error = max_difference(at_3000, OFFICIAL_INITIAL)
    convergence = max_difference(at_2000, at_3000)
    print(f"RK4 at 3000 UT: E={at_3000[0]:.12f}, I={at_3000[1]:.12f}")
    print(f"Maximum difference from SPEC 4.7: {error:.12e}")
    print(f"Official state (midpoint): {OFFICIAL_INITIAL!r}")
    print(f"Maximum RK4–official difference: {official_error:.12e}")
    print(f"Maximum difference between 2000 and 3000 UT: {convergence:.12e}")
    if not all(math.isfinite(x) for x in (*at_2000, *at_3000)):
        raise SystemExit("Failure: non-finite state.")
    if (error > REFERENCE_TOLERANCE or official_error > REFERENCE_TOLERANCE
            or convergence > WARMUP_TOLERANCE):
        raise SystemExit("Fault: Heating outside SPEC tolerances.")
    return at_3000, error, convergence


def reference_values(initial):
    """Resets the clock to zero, in the same phase as the periodic stimulus."""
    state = initial
    values = [list(state)]
    for n in range(PROTOCOL_STEPS):
        state = rk4(n * STEP, state)
        if (n + 1) % SAMPLE_STRIDE == 0:
            values.append(list(state))
    return values


def write_fixture(rk4_warmup_state, error, convergence):
    # The RK4 warm-up is just verification, never origin of the trajectory.
    values = reference_values(OFFICIAL_INITIAL)
    if len(values) != 2001 or not all(math.isfinite(x) for pair in values for x in pair):
        raise SystemExit("Fault: Invalid reference grid.")
    # SHA-256of E/I pairs in compact JSON UTF-8, without spaces.
    encoded = json.dumps(values, separators=(",", ":"), allow_nan=False).encode("utf-8")
    payload = {
        "metadata": {
            "spec_version": "1.1",
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "parameters": PARAMETERS,
            "integrator": "RK4",
            "integration_step_ut": STEP,
            "sample_step_ut": 0.2,
            "duration_ut": 400,
            "warmup_duration_ut": 3000,
            "warmup_initial": [0.0, 0.0],
            "protocol_initial": list(OFFICIAL_INITIAL),
            "protocol_initial_method": "midpoint",
            "protocol_initial_step_ut": 0.2,
            "rk4_warmup_final": list(rk4_warmup_state),
            "rk4_warmup_official_error": max_difference(
                rk4_warmup_state, OFFICIAL_INITIAL),
            "warmup_spec_error": error,
            "warmup_convergence_error": convergence,
            "columns": ["E", "I"],
            "values_sha256": hashlib.sha256(encoded).hexdigest(),
            "hash_encoding": "Python json.dumps(values, separators=(',', ':')), UTF-8",
        },
        "values": values,
    }
    target = Path(__file__).resolve().parents[1] / "tests/fixtures/reference.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    # Does not overwrite an existing fixture.
    with target.open("x", encoding="utf-8", newline="\n") as output:
        json.dump(payload, output, ensure_ascii=False, indent=2, allow_nan=False)
        output.write("\n")
    print(f"Fixture written: {target}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-fixture", action="store_true",
                        help="Write the fixture only for authorized T1c execution.")
    args = parser.parse_args()
    rk4_warmup_state, error, convergence = check_warmup()
    if args.write_fixture:
        write_fixture(rk4_warmup_state, error, convergence)
    else:
        print("Warm-up verified. No fixture written.")


if __name__ == "__main__":
    main()
