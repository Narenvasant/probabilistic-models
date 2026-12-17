"""
Compute the numbers the site's interactive charts show, with krrood-probabilistic-models
itself, following the examples of its documentation:

    python tools/compute_examples.py

It needs the package importable (``pip install krrood-probabilistic-models``) and writes
``docs/assets/data/examples.json``.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from krrood.probabilistic_models.distributions.gaussian import GaussianDistribution
from krrood.probabilistic_models.learning.structure.nyga_induction import NygaInduction
from krrood.probabilistic_models.probabilistic_circuit.rx.probabilistic_circuit import (
    ProbabilisticCircuit,
    SumUnit,
    leaf,
)
from krrood.random_events.interval import closed, closed_open
from krrood.random_events.product_algebra import SimpleEvent
from krrood.random_events.variable import Continuous

OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "assets" / "data" / "examples.json"


def densities(model, variable: Continuous, grid: np.ndarray) -> list[float]:
    """
    :return: The model's density at every point of the grid.
    """
    return [round(float(value), 6) for value in model.likelihood(events=grid.reshape(-1, 1))]


def mixture(variable: Continuous, components: list[tuple[float, float, float]]) -> ProbabilisticCircuit:
    """
    :param components: (weight, location, scale) of each Gaussian.
    :return: The Gaussian mixture as a circuit: a sum unit over Gaussian leaves.
    """
    circuit = ProbabilisticCircuit()
    root = SumUnit(probabilistic_circuit=circuit)
    for weight, location, scale in components:
        root.add_subcircuit(
            subcircuit=leaf(GaussianDistribution(variable=variable, location=location, scale=scale), circuit),
            log_weight=np.log(weight),
        )
    return circuit


def mode_answer(circuit: ProbabilisticCircuit) -> str:
    """
    :return: What the circuit answers when asked for its mode: a mixture of overlapping
        Gaussians is not deterministic, so the package refuses.
    """
    return "intractable" if not circuit.is_deterministic() else "tractable"


def queries() -> dict:
    """
    :return: The documentation's Gaussian mixture, 0.3 N(0, 1) + 0.7 N(2, 1), and the
        answers it gives to each kind of query.
    """
    x = Continuous(name="x")
    circuit = mixture(x, [(0.3, 0.0, 1.0), (0.7, 2.0, 1.0)])
    grid = np.linspace(-4, 6, 401)
    interval = SimpleEvent.from_data({x: closed_open(0, 1)}).as_composite_set()
    conditional = circuit.truncated(event=interval).distribution
    samples = circuit.sample(amount=400)[:, 0]
    return {
        "grid": [round(float(value), 4) for value in grid],
        "density": densities(circuit, x, grid),
        "likelihood": {"x": 1.0, "value": round(float(circuit.likelihood(events=np.array([[1.0]]))[0]), 4)},
        "probability": {"lower": 0.0, "upper": 1.0, "value": round(float(circuit.probability(event=interval)), 4)},
        "conditional": densities(conditional, x, grid),
        "mode": mode_answer(circuit),
        "samples": [round(float(value), 3) for value in samples],
    }


def nyga() -> dict:
    """
    :return: The documentation's Nyga distribution, learned from 2,000 samples of
        0.5 N(0, 1) + 0.5 N(5, 0.5), next to the true density.
    """
    np.random.seed(69)
    data = np.concatenate((np.random.normal(0, 1, size=(1000, 1)), np.random.normal(5, 0.5, size=(1000, 1))))
    x = Continuous(name="x")
    learned = NygaInduction(variable=x, minimum_samples_per_quantile=100).fit(data=data)
    truth = mixture(x, [(0.5, 0.0, 1.0), (0.5, 5.0, 0.5)])
    grid = np.linspace(-4, 7.5, 461)
    return {
        "grid": [round(float(value), 4) for value in grid],
        "learned": densities(learned, x, grid),
        "truth": densities(truth, x, grid),
    }


def truncation() -> dict:
    """
    :return: N(0, 1), and the same Gaussian conditioned on 0.5 <= x <= 2, as the
        documentation's truncated Gaussian chapter shows.
    """
    x = Continuous(name="x")
    gaussian = GaussianDistribution(variable=x, location=0, scale=1)
    conditioned = gaussian.truncated(event=SimpleEvent.from_data({x: closed(0.5, 2)}).as_composite_set()).distribution
    grid = np.linspace(-3, 3, 301)
    return {
        "grid": [round(float(value), 4) for value in grid],
        "gaussian": densities(gaussian, x, grid),
        "truncated": densities(conditioned, x, grid),
    }


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps({"queries": queries(), "nyga": nyga(), "truncation": truncation()}, indent=0))
    print("wrote", OUTPUT)


if __name__ == "__main__":
    main()
