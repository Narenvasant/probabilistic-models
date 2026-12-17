/*
 * Renders every <div class="chart" data-chart="..."> from assets/data/benchmark.json
 * with Vega-Lite. Colours come from the CSS tokens of the current colour scheme, and the
 * charts are drawn again when the reader switches between light and dark.
 */
(function () {
  const scriptSource = document.currentScript && document.currentScript.src;
  const siteRoot = scriptSource
    ? scriptSource.replace(/assets\/javascripts\/charts\.js.*$/, "")
    : "/";
  const dataPromises = {};

  const MECHANISMS = [
    "noisy-or",
    "categorical",
    "linear Gaussian",
    "linear non-Gaussian",
    "nonlinear additive",
  ];
  const HIDDEN = ["none hidden", "1–2 hidden"];
  const MATRIX_LEARNERS = [
    "PC (G²)",
    "PC (Fisher z)",
    "PC (KCI)",
    "PC (RCIT)",
    "FCI (G²)",
    "FCI (Fisher z)",
    "FCI (RCIT)",
    "GES (BDeu)",
    "GES (BIC)",
    "GRaSP (BDeu)",
    "GRaSP (BIC)",
    "BOSS (BDeu)",
    "BOSS (BIC)",
    "Exact search (BIC)",
    "DirectLiNGAM",
    "RCD",
    "RCD (no normality test)",
    "CAM-UV",
  ];
  const METRICS = {
    adjacency_f1: {
      label: "Adjacency F1",
      note: "How many of the true edges were found, and how few false ones (higher is better).",
      ramp: "blue",
      domain: [0, 1],
    },
    arrowhead_f1: {
      label: "Arrowhead F1",
      note: "How many edge directions are right (higher is better).",
      ramp: "blue",
      domain: [0, 1],
    },
    valid: {
      label: "Valid answers",
      note: "Share of cause–effect questions answered with an adjustment set that is valid in the true graph (higher is better).",
      ramp: "blue",
      domain: [0, 1],
    },
    invalid: {
      label: "Wrong answers",
      note: "Share of cause–effect questions answered confidently with an invalid adjustment set (lower is better).",
      ramp: "orange",
      domain: [0, 0.5],
    },
  };

  function tokens() {
    const style = getComputedStyle(document.body);
    const read = (name) => style.getPropertyValue(name).trim();
    const dark = document.body.getAttribute("data-md-color-scheme") === "slate";
    return {
      dark,
      ink1: read("--ink-1"),
      ink2: read("--ink-2"),
      grid: read("--grid"),
      axis: read("--axis"),
      surface: read("--surface-1"),
      series: [read("--series-1"), read("--series-2"), read("--series-3"), read("--series-4")],
      neutral: read("--neutral"),
      blue: [0, 1, 2, 3, 4, 5].map((step) => read(`--seq-${step}`)),
      orange: [0, 1, 2, 3, 4, 5].map((step) => read(`--seq-o-${step}`)),
    };
  }

  function config(theme) {
    return {
      background: null,
      font: "Inter, system-ui, sans-serif",
      view: { stroke: null },
      axis: {
        labelColor: theme.ink2,
        titleColor: theme.ink2,
        gridColor: theme.grid,
        domainColor: theme.axis,
        tickColor: theme.axis,
        labelFontSize: 11,
        titleFontSize: 11,
        titleFontWeight: 600,
        labelPadding: 6,
      },
      legend: {
        labelColor: theme.ink1,
        titleColor: theme.ink2,
        labelFontSize: 11,
        titleFontSize: 11,
        orient: "top",
        direction: "horizontal",
        symbolStrokeWidth: 2,
        labelLimit: 320,
      },
      header: { labelColor: theme.ink1, titleColor: theme.ink2, labelFontSize: 12, labelFontWeight: 600 },
      title: { color: theme.ink1, fontSize: 13, fontWeight: 700, anchor: "start" },
      text: { color: theme.ink1 },
    };
  }

  function format(value, digits = 2) {
    return value === null || value === undefined ? "–" : Number(value).toFixed(digits);
  }

  /* ---------- chart builders ---------- */

  function matrix(data, element, theme) {
    const metric = element.dataset.metric || "adjacency_f1";
    const meta = METRICS[metric];
    const ramp = theme[meta.ramp];
    const rows = data.conditions
      .filter((row) => MATRIX_LEARNERS.includes(row.learner) && row[metric] !== null)
      .map((row) => ({
        learner: row.learner,
        condition: `${row.mechanism}|${row.hidden_group}`,
        mechanism: row.mechanism,
        hidden: row.hidden_group,
        value: row[metric],
        finished: `${row.finished} of ${row.runs}`,
        assumptions: row.assumptions_hold ? "yes" : "no",
        label: format(row[metric]),
      }));
    const conditions = MECHANISMS.flatMap((mechanism) => HIDDEN.map((hidden) => `${mechanism}|${hidden}`));
    const middle = (meta.domain[0] + meta.domain[1]) / 2;
    const available = Math.max(element.clientWidth - 170, 400);
    const step = Math.max(Math.floor(available / 10) - 2, 36);
    const encoding = {
      x: {
        field: "hidden",
        type: "nominal",
        sort: HIDDEN,
        title: null,
        axis: {
          orient: "top",
          labelAngle: 0,
          labelExpr: "datum.label === 'none hidden' ? 'none' : '1–2'",
          labelColor: theme.ink2,
          labelFontSize: 10,
          domain: false,
          ticks: false,
        },
      },
      y: {
        field: "learner",
        type: "nominal",
        sort: MATRIX_LEARNERS,
        title: null,
        axis: { domain: false, ticks: false, labelFontSize: 11.5, labelColor: theme.ink1 },
      },
      tooltip: [
        { field: "learner", title: "Learner" },
        { field: "mechanism", title: "Data" },
        { field: "hidden", title: "Hidden causes" },
        { field: "value", title: meta.label, format: ".3f" },
        { field: "finished", title: "Runs finished" },
        { field: "assumptions", title: "Its assumptions hold" },
      ],
    };
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        data: { values: rows },
        facet: {
          column: {
            field: "mechanism",
            type: "nominal",
            sort: MECHANISMS,
            title: null,
            header: { labelExpr: "split(datum.label, ' ')", labelFontSize: 11.5, labelFontWeight: 700, labelColor: theme.ink1, labelPadding: 4 },
          },
        },
        spacing: 6,
        resolve: { axis: { y: "shared" } },
        spec: {
          width: { step },
          height: { step: 24 },
          encoding,
          layer: [
            {
              mark: { type: "rect", cornerRadius: 3, stroke: theme.surface, strokeWidth: 2 },
              encoding: {
                color: {
                  field: "value",
                  type: "quantitative",
                  title: meta.label,
                  scale: { domain: meta.domain, range: ramp, clamp: true },
                  legend: { orient: "bottom", direction: "horizontal", gradientLength: 220, format: ".1f" },
                },
              },
            },
            {
              transform: [{ filter: "datum.assumptions === 'yes'" }],
              mark: { type: "rect", cornerRadius: 3, fill: null, stroke: theme.ink1, strokeWidth: 1.5, strokeDash: [3, 2] },
            },
            {
              mark: { type: "text", fontSize: 10.5, fontWeight: 600 },
              encoding: {
                text: { field: "label" },
                color: {
                  condition: { test: `datum.value > ${middle}`, value: theme.dark ? "#0b0b0b" : "#ffffff" },
                  value: theme.ink1,
                },
              },
            },
          ],
        },
        config: config(theme),
      },
      table: {
        columns: ["Learner", "Data", "Hidden causes", meta.label, "Runs finished", "Its assumptions hold"],
        rows: rows.map((row) => [row.learner, row.mechanism, row.hidden, format(row.value, 3), row.finished, row.assumptions]),
      },
      note: `${meta.note} Under each kind of data: no hidden cause (none) or 1–2 hidden causes. Dashed outline: the learner's assumptions hold for that data.`,
    };
  }

  function curves(data, element, theme) {
    const metric = element.dataset.metric || "shd";
    const mechanism = element.dataset.mechanism;
    const learners = element.dataset.learners.split(";");
    const titles = {
      shd: "Wrong edges (SHD, lower is better)",
      adjacency_f1: "Adjacency F1 (higher is better)",
      arrowhead_f1: "Arrowhead F1 (higher is better)",
      valid: "Valid answers (higher is better)",
      invalid: "Wrong answers (lower is better)",
    };
    const rows = data.curves
      .filter((row) => row.mechanism === mechanism && learners.includes(row.learner) && row[metric] !== null)
      .map((row) => ({ learner: row.learner, rows: row.rows, value: row[metric], finished: `${row.finished} of ${row.runs}` }));
    const color = {
      field: "learner",
      type: "nominal",
      title: null,
      sort: learners,
      scale: { domain: learners, range: theme.series.slice(0, learners.length) },
    };
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: 240,
        data: { values: rows },
        encoding: {
          x: {
            field: "rows",
            type: "quantitative",
            scale: { type: "log", domain: [200, 5000], nice: false },
            axis: { values: [250, 1000, 4000], format: ",d", grid: false },
            title: "rows of data",
          },
          y: { field: "value", type: "quantitative", title: titles[metric], scale: { zero: true } },
          color,
        },
        layer: [
          { mark: { type: "line", strokeWidth: 2, interpolate: "monotone" } },
          {
            mark: { type: "point", filled: true, size: 80, stroke: theme.surface, strokeWidth: 2 },
            encoding: {
              tooltip: [
                { field: "learner", title: "Learner" },
                { field: "rows", title: "Rows", format: "," },
                { field: "value", title: titles[metric], format: ".2f" },
                { field: "finished", title: "Runs finished" },
              ],
            },
          },
          {
            transform: [{ filter: "datum.rows === 4000" }],
            mark: { type: "text", align: "left", dx: 9, fontSize: 11, fontWeight: 600 },
            encoding: { text: { field: "learner" }, color: { value: theme.ink1 } },
          },
        ],
        config: config(theme),
      },
      table: {
        columns: ["Learner", "Rows", titles[metric], "Runs finished"],
        rows: rows.map((row) => [row.learner, row.rows.toLocaleString("en"), format(row.value), row.finished]),
      },
      note: `${mechanism} data, no hidden cause, no tiers; 6–15 nodes together, 30 datasets per point.`,
    };
  }

  function outcomes(data, element, theme) {
    const mechanism = element.dataset.mechanism;
    const hidden = element.dataset.hidden || "none hidden";
    const learners = element.dataset.learners.split(";");
    const parts = [
      ["valid", "valid set"],
      ["invalid", "invalid set (confidently wrong)"],
      ["partial", "a range of candidates"],
      ["refused_answer", "refused"],
    ];
    const rows = [];
    for (const row of data.conditions) {
      if (row.mechanism !== mechanism || row.hidden_group !== hidden || !learners.includes(row.learner)) continue;
      parts.forEach(([field, label], order) => {
        if (row[field] !== null) rows.push({ learner: row.learner, outcome: label, order, value: row[field] });
      });
    }
    const labels = parts.map((part) => part[1]);
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: { step: 26 },
        data: { values: rows },
        mark: { type: "bar", cornerRadius: 2, stroke: theme.surface, strokeWidth: 2 },
        encoding: {
          y: { field: "learner", type: "nominal", sort: learners, title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1 } },
          x: {
            field: "value",
            type: "quantitative",
            stack: "normalize",
            title: "share of cause–effect questions",
            axis: { format: "%", grid: false },
          },
          order: { field: "order" },
          color: {
            field: "outcome",
            type: "nominal",
            title: null,
            sort: labels,
            scale: { domain: labels, range: theme.series },
          },
          tooltip: [
            { field: "learner", title: "Learner" },
            { field: "outcome", title: "Answer" },
            { field: "value", title: "Share", format: ".1%" },
          ],
        },
        config: config(theme),
      },
      table: {
        columns: ["Learner", "Answer", "Share"],
        rows: rows.map((row) => [row.learner, row.outcome, `${(row.value * 100).toFixed(1)}%`]),
      },
      note: `${mechanism} data, ${hidden === "none hidden" ? "no hidden cause" : "1–2 hidden causes"}, no tiers; all sizes and rows together.`,
    };
  }

  function networks(data, element, theme) {
    const metric = element.dataset.metric || "adjacency_f1";
    const learners = [
      "FCI (G²)",
      "Tetrad FCI",
      "Tetrad RFCI",
      "Tetrad GFCI",
      "Tetrad GRaSP-FCI",
      "pcalg FCI",
      "pcalg RFCI",
    ];
    const order = ["asia", "sachs", "child"];
    const rows = data.networks
      .filter((row) => learners.includes(row.learner) && order.includes(row.network) && row.rows === 20000 && !row.tiers)
      .map((row) => ({
        learner: row.learner,
        network: row.network,
        value: row[metric],
        seconds: row.seconds,
        who: row.learner === "FCI (G²)" ? "cram" : "Tetrad / pcalg",
      }));
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        data: { values: rows },
        facet: { column: { field: "network", type: "nominal", sort: order, title: null } },
        spec: {
          width: 190,
          height: { step: 22 },
          mark: { type: "bar", cornerRadiusEnd: 4, height: 14 },
          encoding: {
            y: { field: "learner", type: "nominal", sort: learners, title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1 } },
            x: { field: "value", type: "quantitative", scale: { domain: [0, 1] }, title: METRICS[metric].label, axis: { grid: true, tickCount: 4 } },
            color: {
              field: "who",
              type: "nominal",
              title: null,
              scale: { domain: ["cram", "Tetrad / pcalg"], range: [theme.series[0], theme.neutral] },
            },
            tooltip: [
              { field: "learner", title: "Learner" },
              { field: "network", title: "Network" },
              { field: "value", title: METRICS[metric].label, format: ".2f" },
              { field: "seconds", title: "Median seconds", format: ".1f" },
            ],
          },
        },
        resolve: { scale: { y: "shared" } },
        config: config(theme),
      },
      table: {
        columns: ["Learner", "Network", METRICS[metric].label, "Median seconds"],
        rows: rows.map((row) => [row.learner, row.network, format(row.value), format(row.seconds, 1)]),
      },
      note: "bnlearn networks with 1 or 2 nodes hidden, 20,000 rows, 5 seeds each; every learner on the same discretized data with the same G² test.",
    };
  }

  function speed(data, element, theme) {
    const nodes = Number(element.dataset.nodes || 10);
    const rows = data.speed
      .filter((row) => row.nodes === nodes && MATRIX_LEARNERS.includes(row.learner) && row.seconds !== null)
      .map((row) => ({ learner: row.learner, seconds: Math.max(row.seconds, 0.005) }));
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: { step: 22 },
        data: { values: rows },
        mark: { type: "bar", cornerRadiusEnd: 4, height: 14, color: theme.series[0] },
        encoding: {
          y: { field: "learner", type: "nominal", sort: "-x", title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1 } },
          x: {
            field: "seconds",
            type: "quantitative",
            scale: { type: "log", domain: [0.005, 1000] },
            axis: { values: [0.01, 0.1, 1, 10, 100, 1000], format: "~s", grid: true },
            title: "median seconds to learn one graph (log scale)",
          },
          tooltip: [
            { field: "learner", title: "Learner" },
            { field: "seconds", title: "Median seconds", format: ".2f" },
          ],
        },
        config: config(theme),
      },
      table: {
        columns: ["Learner", "Median seconds"],
        rows: rows.sort((a, b) => a.seconds - b.seconds).map((row) => [row.learner, format(row.seconds)]),
      },
      note: `Random graphs with ${nodes} nodes, every mechanism and row count, no tiers.`,
    };
  }

  function tiers(data, element, theme) {
    const learners = element.dataset.learners.split(";");
    const groups = {};
    for (const row of data.tiers) {
      if (!row.tiers || !learners.includes(row.learner)) continue;
      const group = (groups[row.learner] = groups[row.learner] || { runs: 0, refused: 0 });
      group.runs += row.runs;
      group.refused += row.refused;
    }
    const rows = learners
      .filter((learner) => groups[learner])
      .map((learner) => ({
        learner,
        share: groups[learner].refused / groups[learner].runs,
        counts: `${groups[learner].refused} of ${groups[learner].runs}`,
      }));
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: { step: 24 },
        data: { values: rows },
        encoding: {
          y: { field: "learner", type: "nominal", sort: learners, title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1 } },
          x: { field: "share", type: "quantitative", scale: { domain: [0, 0.7] }, axis: { format: "%", grid: true }, title: "runs refused because the learned graph breaks the tiers" },
          tooltip: [
            { field: "learner", title: "Learner" },
            { field: "share", title: "Refused", format: ".0%" },
            { field: "counts", title: "Runs" },
          ],
        },
        layer: [
          { mark: { type: "bar", cornerRadiusEnd: 4, height: 15, color: theme.series[0] } },
          {
            mark: { type: "text", align: "left", dx: 5, fontSize: 11 },
            encoding: { text: { field: "share", format: ".0%" }, color: { value: theme.ink1 } },
          },
        ],
        config: config(theme),
      },
      table: { columns: ["Learner", "Refused", "Runs"], rows: rows.map((row) => [row.learner, `${(row.share * 100).toFixed(0)}%`, row.counts]) },
      note: "Random graphs without hidden causes, with the true causal order given as tiers; every mechanism, size and row count.",
    };
  }

  function errors(data, element, theme) {
    const mechanism = element.dataset.mechanism || "noisy-or";
    const learners = element.dataset.learners.split(";");
    const kinds = [
      ["learned_error", "with the learned adjustment set"],
      ["oracle_error", "with the true (oracle) set"],
      ["unadjusted_error", "with no adjustment"],
    ];
    const rows = [];
    for (const row of data.curves) {
      if (row.mechanism !== mechanism || row.rows !== 4000 || !learners.includes(row.learner)) continue;
      for (const [field, label] of kinds) if (row[field] !== null) rows.push({ learner: row.learner, kind: label, value: row[field] });
    }
    const labels = kinds.map((kind) => kind[1]);
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: { step: 30 },
        data: { values: rows },
        mark: { type: "point", filled: true, size: 110, stroke: theme.surface, strokeWidth: 2, opacity: 1 },
        encoding: {
          y: { field: "learner", type: "nominal", sort: learners, title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1, grid: true } },
          x: { field: "value", type: "quantitative", title: "error of P(effect | do(cause)), mean absolute", axis: { grid: true } },
          color: { field: "kind", type: "nominal", title: null, sort: labels, scale: { domain: labels, range: theme.series.slice(0, 3) } },
          shape: { field: "kind", type: "nominal", sort: labels, scale: { domain: labels, range: ["circle", "diamond", "square"] }, title: null },
          tooltip: [
            { field: "learner", title: "Learner" },
            { field: "kind", title: "Estimate" },
            { field: "value", title: "Error", format: ".3f" },
          ],
        },
        config: config(theme),
      },
      table: { columns: ["Learner", "Estimate", "Error"], rows: rows.map((row) => [row.learner, row.kind, format(row.value, 3)]) },
      note: `${mechanism} data, 4,000 rows, no hidden cause, no tiers; 30 datasets per learner.`,
    };
  }

  function inline(data, element, theme) {
    const settings = JSON.parse(element.querySelector("script[type='application/json']").textContent);
    const series = settings.series;
    const rows = settings.rows.flatMap((row) =>
      series.map((name) => ({ x: row[settings.x], series: name, value: row[name] }))
    );
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: 240,
        data: { values: rows },
        encoding: {
          x: { field: "x", type: "quantitative", title: settings.x_title, scale: { zero: false }, axis: { grid: false } },
          y: { field: "value", type: "quantitative", title: settings.y_title, scale: { domain: settings.y_domain } },
          color: { field: "series", type: "nominal", title: null, sort: series, scale: { domain: series, range: theme.series.slice(0, series.length) } },
        },
        layer: [
          { mark: { type: "line", strokeWidth: 2 } },
          {
            mark: { type: "point", filled: true, size: 70, stroke: theme.surface, strokeWidth: 2 },
            encoding: {
              shape: { field: "series", type: "nominal", sort: series, legend: null },
              tooltip: [
                { field: "x", title: settings.x_title },
                { field: "series", title: "Answer" },
                { field: "value", title: settings.y_title, format: ".3f" },
              ],
            },
          },
        ],
        config: config(theme),
      },
      table: {
        columns: [settings.x_title, ...series],
        rows: settings.rows.map((row) => [row[settings.x], ...series.map((name) => format(row[name], 3))]),
      },
      note: settings.note,
    };
  }

  function diagnosis(data, element, theme) {
    const attempts = [...new Set(data.diagnoses.map((row) => row.attempt))];
    const order = [
      "pre approach linear velocity",
      "grasp linear velocity",
      "grasp closing velocity",
      "grasp stall min time",
      "lift linear velocity",
      "object friction",
      "transport linear velocity",
      "placing linear velocity",
      "release opening velocity",
      "retract linear velocity",
    ];
    const rows = data.diagnoses.flatMap((row) => [
      { ...row, which: "value of the failed attempt", support: row.failed_support, value: row.failed_value },
      { ...row, which: "corrected value", support: row.corrected_support, value: row.corrected_value },
    ]);
    const kinds = ["value of the failed attempt", "corrected value"];
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        data: { values: rows },
        facet: { column: { field: "attempt", type: "nominal", sort: attempts, title: null, header: { labelExpr: "split(datum.label, ' · ')" } } },
        spacing: 10,
        spec: {
          width: 175,
          height: { step: 22 },
          encoding: {
            y: {
              field: "parameter",
              type: "nominal",
              sort: order,
              title: null,
              axis: { domain: false, ticks: false, labelColor: theme.ink1, labelLimit: 190 },
            },
          },
          layer: [
            {
              mark: { type: "rule", strokeWidth: 2, color: theme.neutral },
              encoding: { x: { aggregate: "min", field: "support", type: "quantitative" }, x2: { aggregate: "max", field: "support" } },
            },
            {
              mark: { type: "point", filled: true, size: 90, stroke: theme.surface, strokeWidth: 1.5 },
              encoding: {
                x: { field: "support", type: "quantitative", title: "support by the successful attempts", axis: { grid: true, tickCount: 4 } },
                color: { field: "which", type: "nominal", title: null, sort: kinds, scale: { domain: kinds, range: [theme.series[1], theme.series[0]] }, legend: { orient: "top", direction: "horizontal" } },
                shape: { field: "which", type: "nominal", title: null, sort: kinds, scale: { domain: kinds, range: ["square", "circle"] } },
                tooltip: [
                  { field: "attempt", title: "Attempt" },
                  { field: "action", title: "Action" },
                  { field: "parameter", title: "Parameter" },
                  { field: "verdict", title: "Verdict" },
                  { field: "failed_value", title: "Failed value" },
                  { field: "corrected_value", title: "Corrected value" },
                  { field: "failed_support", title: "Support, failed", format: ".3f" },
                  { field: "corrected_support", title: "Support, corrected", format: ".3f" },
                ],
              },
            },
            {
              transform: [{ filter: "datum.verdict === 'primary cause' && datum.which === 'corrected value'" }],
              mark: { type: "text", align: "left", dx: 8, fontSize: 10.5, fontWeight: 700, text: "primary cause" },
              encoding: { x: { field: "support", type: "quantitative" }, color: { value: theme.ink1 } },
            },
          ],
        },
        config: config(theme),
      },
      table: {
        columns: ["Attempt", "Parameter", "Verdict", "Failed value", "Support", "Corrected value", "Support"],
        rows: data.diagnoses.map((row) => [row.attempt, row.parameter, row.verdict, row.failed_value, format(row.failed_support, 3), row.corrected_value, format(row.corrected_support, 3)]),
      },
      note: "Tower 1 of the Panda demo. Orange squares: each failed attempt's parameter values; blue dots: the corrected values the diagnosis proposes; both scored by how well the successful attempts support them.",
    };
  }

  function dots(data, element, theme) {
    const settings = JSON.parse(element.querySelector("script[type='application/json']").textContent);
    const series = settings.series;
    const labels = [...new Set(settings.rows.map((row) => row.label))];
    const range = settings.highlight ? [theme.series[0], theme.neutral] : theme.series.slice(0, series.length);
    const shapes = ["circle", "diamond", "square", "triangle-up"].slice(0, series.length);
    const x = {
      field: "value",
      type: "quantitative",
      title: settings.x_title,
      axis: { grid: true, ...(settings.x_format ? { format: settings.x_format } : {}) },
      scale: settings.log ? { type: "log" } : { zero: settings.zero !== false },
    };
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: { step: settings.step || 26 },
        data: { values: settings.rows },
        encoding: {
          y: { field: "label", type: "nominal", sort: labels, title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1, grid: true, labelLimit: 220 } },
        },
        layer: [
          {
            mark: { type: "rule", strokeWidth: 1.5, color: theme.grid },
            encoding: { x: { aggregate: "min", field: "value", type: "quantitative", scale: x.scale }, x2: { aggregate: "max", field: "value" } },
          },
          {
            mark: { type: "point", filled: true, size: 95, stroke: theme.surface, strokeWidth: 1.5, opacity: 1 },
            encoding: {
              x,
              color: { field: "series", type: "nominal", title: null, sort: series, scale: { domain: series, range } },
              shape: { field: "series", type: "nominal", title: null, sort: series, scale: { domain: series, range: shapes } },
              tooltip: [
                { field: "label", title: settings.label_title || "Setting" },
                { field: "series", title: "Answer" },
                { field: "value", title: settings.x_title, format: settings.tooltip_format || ".3f" },
              ],
            },
          },
        ],
        config: config(theme),
      },
      table: {
        columns: [settings.label_title || "Setting", ...series],
        rows: labels.map((label) => [label, ...series.map((name) => {
          const hit = settings.rows.find((row) => row.label === label && row.series === name);
          return hit ? format(hit.value, settings.digits ?? 3) : "–";
        })]),
      },
      note: settings.note,
    };
  }

  function statusgrid(data, element, theme) {
    const settings = JSON.parse(element.querySelector("script[type='application/json']").textContent);
    const status = {
      "held": { fill: "#0aac23", ink: "#ffffff", symbol: "✓" },
      "slipped out": { fill: "#f18a59", ink: "#0b0b0b", symbol: "↓" },
      "never held": { fill: "#dc3c3d", ink: "#ffffff", symbol: "✗" },
    };
    const rows = settings.rows.flatMap((row) =>
      row.cells.map((cell, index) => ({ row: row.row, column: settings.columns[index], outcome: cell, label: `${status[cell].symbol} ${cell}` }))
    );
    const outcomes = Object.keys(status);
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: { step: 34 },
        data: { values: rows },
        encoding: {
          x: { field: "column", type: "nominal", sort: settings.columns, title: null, axis: { orient: "top", labelAngle: 0, domain: false, ticks: false, labelColor: theme.ink1 } },
          y: { field: "row", type: "nominal", sort: settings.rows.map((row) => row.row), title: null, axis: { domain: false, ticks: false, labelColor: theme.ink1 } },
          tooltip: [
            { field: "row", title: "Object" },
            { field: "column", title: "Setting" },
            { field: "outcome", title: "Outcome" },
          ],
        },
        layer: [
          {
            mark: { type: "rect", cornerRadius: 4, stroke: theme.surface, strokeWidth: 3 },
            encoding: {
              color: {
                field: "outcome",
                type: "nominal",
                title: null,
                sort: outcomes,
                scale: { domain: outcomes, range: outcomes.map((name) => status[name].fill) },
                legend: { orient: "bottom", labelExpr: "datum.label === 'held' ? '✓ held' : datum.label === 'slipped out' ? '↓ slipped out' : '✗ never held'" },
              },
            },
          },
          {
            mark: { type: "text", fontSize: 11.5, fontWeight: 700 },
            encoding: {
              text: { field: "label" },
              color: { field: "outcome", type: "nominal", scale: { domain: outcomes, range: outcomes.map((name) => status[name].ink) }, legend: null },
            },
          },
        ],
        config: config(theme),
      },
      table: { columns: ["Object", ...settings.columns], rows: settings.rows.map((row) => [row.row, ...row.cells]) },
      note: settings.note,
    };
  }

  const QUERY_MODES = {
    likelihood: { label: "Likelihood" },
    probability: { label: "Probability of an event" },
    conditional: { label: "Conditional" },
    samples: { label: "Samples" },
    mode: { label: "Mode" },
  };

  function queries(data, element, theme) {
    const q = data.queries;
    const mode = element.dataset.query || "likelihood";
    const curve = q.grid.map((x, index) => ({ x, density: q.density[index], conditional: q.conditional[index] }));
    const base = {
      mark: { type: "line", strokeWidth: 2, color: mode === "conditional" ? theme.neutral : theme.series[0] },
      encoding: {
        x: { field: "x", type: "quantitative", title: "x", scale: { domain: [-4, 6] }, axis: { grid: false } },
        y: { field: "density", type: "quantitative", title: "density", scale: { domain: [0, mode === "conditional" ? 1.3 : 0.32] } },
      },
    };
    const area = { mark: { type: "area", opacity: 0.12, color: theme.series[0] }, encoding: base.encoding };
    const layers = [area, base];
    let answer = "";
    if (mode === "likelihood") {
      layers.push(
        { data: { values: [{ x: q.likelihood.x, y0: 0, y1: q.likelihood.value }] }, mark: { type: "rule", strokeWidth: 2, color: theme.ink1, strokeDash: [4, 3] }, encoding: { x: { field: "x", type: "quantitative" }, y: { field: "y0", type: "quantitative" }, y2: { field: "y1" } } },
        { data: { values: [{ x: q.likelihood.x, y: q.likelihood.value }] }, mark: { type: "point", filled: true, size: 110, color: theme.series[1], stroke: theme.surface, strokeWidth: 2 }, encoding: { x: { field: "x", type: "quantitative" }, y: { field: "y", type: "quantitative" }, tooltip: [{ field: "y", title: "p(x = 1)", format: ".3f" }] } }
      );
      answer = `p(x = 1) = ${q.likelihood.value.toFixed(3)}: one pass through the circuit, at a point.`;
    } else if (mode === "probability") {
      layers.push({
        transform: [{ filter: `datum.x >= ${q.probability.lower} && datum.x < ${q.probability.upper}` }],
        mark: { type: "area", opacity: 0.55, color: theme.series[0] },
        encoding: base.encoding,
      });
      answer = `P(0 ≤ x < 1) = ${q.probability.value.toFixed(3)}: the shaded area, integrated exactly, not sampled.`;
    } else if (mode === "conditional") {
      layers.push(
        { mark: { type: "area", opacity: 0.25, color: theme.series[0] }, encoding: { x: base.encoding.x, y: { field: "conditional", type: "quantitative" } } },
        { mark: { type: "line", strokeWidth: 2.5, color: theme.series[0] }, encoding: { x: base.encoding.x, y: { field: "conditional", type: "quantitative" }, tooltip: [{ field: "x", format: ".2f" }, { field: "conditional", title: "p(x | 0 ≤ x < 1)", format: ".3f" }] } }
      );
      answer = "p(x | 0 ≤ x < 1): conditioning truncates the circuit to the event; the result is again a circuit (blue), the prior in grey.";
    } else if (mode === "samples") {
      layers.push({
        data: { values: q.samples.map((value) => ({ value })) },
        mark: { type: "tick", color: theme.series[1], thickness: 1.5, size: 14, opacity: 0.7 },
        encoding: { x: { field: "value", type: "quantitative" }, y: { datum: 0.006, type: "quantitative" } },
      });
      answer = `${q.samples.length} samples drawn from the circuit, as ticks along the axis: they pile up where the density is high.`;
    } else {
      answer = "IntractableError: the two Gaussians overlap, so the mixture is not deterministic, and the package refuses to give a mode rather than a wrong one.";
    }
    layers.push({
      mark: { type: "rule", opacity: 0 },
      encoding: {
        x: { field: "x", type: "quantitative" },
        tooltip: [{ field: "x", format: ".2f" }, { field: "density", title: "p(x)", format: ".3f" }],
      },
      params: [{ name: "hover", select: { type: "point", fields: ["x"], nearest: true, on: "pointerover", clear: "pointerout" } }],
    });
    return {
      spec: { $schema: "https://vega.github.io/schema/vega-lite/v5.json", width: "container", height: 260, data: { values: curve }, layer: layers, config: config(theme) },
      table: { columns: ["Query", "Answer"], rows: [["p(x = 1)", q.likelihood.value], ["P(0 ≤ x < 1)", q.probability.value], ["mode", q.mode], ["samples", q.samples.length]] },
      note: `0.3·N(0, 1) + 0.7·N(2, 1), the user guide's mixture, answered by krrood-probabilistic-models. ${answer}`,
    };
  }

  function twoCurves(data, element, theme, settings) {
    const rows = settings.grid.flatMap((x, index) => settings.series.map(([field, label]) => ({ x, series: label, value: settings.values[field][index] })));
    const labels = settings.series.map(([, label]) => label);
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: 240,
        data: { values: rows },
        encoding: {
          x: { field: "x", type: "quantitative", title: "x", axis: { grid: false }, scale: { domain: [settings.grid[0], settings.grid[settings.grid.length - 1]] } },
          y: { field: "value", type: "quantitative", title: "density" },
          color: { field: "series", type: "nominal", title: null, sort: labels, scale: { domain: labels, range: [theme.series[0], theme.neutral] } },
          strokeDash: { field: "series", type: "nominal", sort: labels, scale: { domain: labels, range: [[1, 0], [5, 4]] }, legend: null },
        },
        layer: [
          { mark: { type: "line", strokeWidth: 2, interpolate: settings.interpolate || "linear" } },
          {
            mark: { type: "rule", opacity: 0 },
            encoding: { tooltip: [{ field: "x", format: ".2f" }, { field: "series" }, { field: "value", format: ".3f" }] },
          },
        ],
        config: config(theme),
      },
      table: { columns: ["x", ...labels], rows: settings.grid.filter((_, index) => index % 20 === 0).map((x, row) => [x, ...settings.series.map(([field]) => format(settings.values[field][row * 20], 3))]) },
      note: settings.note,
    };
  }

  function nyga(data, element, theme) {
    const n = data.nyga;
    return twoCurves(data, element, theme, {
      grid: n.grid,
      values: n,
      series: [["learned", "Nyga distribution, learned"], ["truth", "true density"]],
      interpolate: "step",
      note: "Learned with NygaInduction from 2,000 samples of 0.5·N(0, 1) + 0.5·N(5, 0.5), as in the package's documentation: a deterministic mixture of uniform distributions, with no functional form assumed.",
    });
  }

  function truncation(data, element, theme) {
    const t = data.truncation;
    return twoCurves(data, element, theme, {
      grid: t.grid,
      values: t,
      series: [["truncated", "N(0, 1) conditioned on 0.5 ≤ x ≤ 2"], ["gaussian", "N(0, 1)"]],
      note: "Conditioning a Gaussian on an interval gives a truncated Gaussian, computed in closed form by the package.",
    });
  }

  function lines(data, element, theme) {
    const settings = JSON.parse(element.querySelector("script[type='application/json']").textContent);
    const series = settings.series;
    return {
      spec: {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: 260,
        data: { values: settings.rows },
        encoding: {
          x: { field: "x", type: "quantitative", title: settings.x_title, scale: settings.x_log ? { type: "log" } : {}, axis: { values: settings.x_values, grid: false } },
          y: { field: "value", type: "quantitative", title: settings.y_title, scale: settings.y_log ? { type: "log" } : {}, axis: { format: settings.y_format || "~s" } },
          color: { field: "series", type: "nominal", title: null, sort: series, scale: { domain: series, range: theme.series.slice(0, series.length) } },
          strokeDash: { field: "series", type: "nominal", sort: series, scale: { domain: series, range: settings.dashes || series.map(() => [1, 0]) }, legend: null },
        },
        layer: [
          { mark: { type: "line", strokeWidth: 2 } },
          { mark: { type: "point", filled: true, size: 70, stroke: theme.surface, strokeWidth: 1.5 }, encoding: { tooltip: [{ field: "series" }, { field: "x", title: settings.x_title }, { field: "label", title: settings.y_title }] } },
        ],
        config: config(theme),
      },
      table: { columns: [settings.x_title, ...series], rows: [...new Set(settings.rows.map((row) => row.x))].map((x) => [x, ...series.map((name) => settings.rows.find((row) => row.x === x && row.series === name)?.label ?? "–")]) },
      note: settings.note,
    };
  }

  const BUILDERS = { matrix, curves, outcomes, networks, speed, tiers, errors, inline, diagnosis, dots, statusgrid, queries, nyga, truncation, lines };

  /* ---------- rendering ---------- */

  function tableOf({ columns, rows }) {
    const head = `<tr>${columns.map((column) => `<th>${column}</th>`).join("")}</tr>`;
    const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("");
    return `<details class="chart-table"><summary>Show the numbers</summary><table><thead>${head}</thead><tbody>${body}</tbody></table></details>`;
  }

  const CONTROLS = {
    matrix: { key: "metric", options: METRICS, initial: "adjacency_f1" },
    queries: { key: "query", options: QUERY_MODES, initial: "likelihood" },
  };

  function controlsFor(element) {
    const control = CONTROLS[element.dataset.chart];
    if (!control || element.previousElementSibling?.classList.contains("chart-controls")) return;
    const controls = document.createElement("div");
    controls.className = "chart-controls";
    for (const [metric, meta] of Object.entries(control.options)) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = meta.label;
      button.setAttribute("aria-pressed", String((element.dataset[control.key] || control.initial) === metric));
      button.addEventListener("click", () => {
        element.dataset[control.key] = metric;
        controls.querySelectorAll("button").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
        renderAll();
      });
      controls.appendChild(button);
    }
    element.parentNode.insertBefore(controls, element);
  }

  async function renderAll() {
    const charts = document.querySelectorAll(".chart[data-chart]");
    if (!charts.length || typeof vegaEmbed === "undefined") return;
    const theme = tokens();
    for (const element of charts) {
      controlsFor(element);
      const source = element.dataset.source || "benchmark";
      dataPromises[source] = dataPromises[source] || fetch(`${siteRoot}assets/data/${source}.json`).then((response) => response.json());
      const data = await dataPromises[source];
      const built = BUILDERS[element.dataset.chart](data, element, theme);
      let target = element.querySelector(".chart-canvas");
      if (!target) {
        target = document.createElement("div");
        target.className = "chart-canvas";
        element.appendChild(target);
      }
      await vegaEmbed(target, built.spec, { actions: false, renderer: "svg" });
      element.querySelectorAll(".chart-note, .chart-table").forEach((old) => old.remove());
      const note = document.createElement("p");
      note.className = "chart-note";
      note.textContent = built.note;
      element.appendChild(note);
      element.insertAdjacentHTML("beforeend", tableOf(built.table));
    }
  }

  new MutationObserver(() => renderAll()).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
  if (typeof document$ !== "undefined") {
    document$.subscribe(() => renderAll());
  } else {
    document.addEventListener("DOMContentLoaded", renderAll);
  }
})();
