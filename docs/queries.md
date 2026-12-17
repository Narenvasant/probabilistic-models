---
hide:
  - navigation
---

# Queries

<p class="lead">Every probabilistic model of the package answers the same questions through
the same interface. Here is one model, the user guide's Gaussian mixture, and the answers
the package itself gives. Switch the question with the buttons.</p>

<div class="chart" data-chart="queries" data-source="examples"></div>

## The questions

| question | what it computes | in the package |
|---|---|---|
| **Likelihood** | the density at a point, \(p(x)\) | `model.likelihood(events=points)` |
| **Probability of an event** | \(P(x \in A)\) for any set \(A\) of the product algebra, integrated exactly | `model.probability(event=event)` |
| **Marginal distribution** | the model over fewer variables, the others integrated out | `model.marginal(variables=[x])` |
| **Conditional distribution** | the model given an event (a truncation) or given values of some variables, itself a model | `model.truncated(event=event).distribution`, `model.conditional(point=...)` |
| **Moments** | means, variances and higher moments about any centre | `model.moment(order=..., center=...)`, `expectation()`, `variance()` |
| **Mode** | the most likely values, where the model is deterministic | `model.mode()` |
| **Sampling** | values drawn from the model | `model.sample(amount=n)` |
| **Distances** | how far two models are apart: the total variation (half the \(L_1\)) distance | `circuit.total_variation_distance(...)` |
| **do()** | the effect of setting a cause, on a causal circuit | [Causality](causality.md) |

Events are sets in the product algebra of `random_events`: intervals for continuous
variables, sets of values for symbolic ones, and their unions and products. So
\(P(0 \le x < 1 \;\lor\; 3 \le x \le 4)\) is one call, not a loop.

## One model, every answer

```python
import numpy as np
from krrood.random_events.interval import closed_open
from krrood.random_events.product_algebra import SimpleEvent
from krrood.random_events.variable import Continuous
from krrood.probabilistic_models.distributions.gaussian import GaussianDistribution
from krrood.probabilistic_models.probabilistic_circuit.rx.probabilistic_circuit import (
    ProbabilisticCircuit, SumUnit, leaf,
)

x = Continuous(name="x")
circuit = ProbabilisticCircuit()
mixture = SumUnit(probabilistic_circuit=circuit)
mixture.add_subcircuit(subcircuit=leaf(GaussianDistribution(variable=x, location=0, scale=1), circuit), log_weight=np.log(0.3))
mixture.add_subcircuit(subcircuit=leaf(GaussianDistribution(variable=x, location=2, scale=1), circuit), log_weight=np.log(0.7))

circuit.likelihood(events=np.array([[1.0]]))          # 0.242
event = SimpleEvent.from_data({x: closed_open(0, 1)}).as_composite_set()
circuit.probability(event=event)                       # 0.198
conditional = circuit.truncated(event=event).distribution
circuit.sample(amount=400)
circuit.mode()                                         # raises IntractableError
```

!!! note "Exact, or refused"
    The mode is the one question this mixture cannot answer: its two Gaussians overlap,
    so it is not *deterministic*, and replacing the sum by a maximum would give a wrong
    mode. The package raises `IntractableError` instead.
    [Circuits](circuits.md#the-three-properties) shows which property each question needs.
