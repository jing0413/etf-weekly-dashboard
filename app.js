/* components.js */
(() => {
  const {
    useEffect
  } = React;
  const LIVE_BASE = "https://jing0413.github.io/etf-weekly-dashboard/";
  const TOOL_LINKS = [{
    no: "01",
    title: "策略研究与回测",
    copy: "在同一入口查看策略说明、调仓持仓、净值回撤与超额收益。",
    href: LIVE_BASE + "dashboard.html"
  }, {
    no: "02",
    title: "ETF 产品筛选",
    copy: "按赛道、规模、流动性与跟踪质量筛选可交易产品。",
    href: LIVE_BASE + "etf-screen-detail-improved.html"
  }];
  function copySnapshot(value) {
    return JSON.parse(JSON.stringify(value || {
      meta: {},
      strategies: {}
    }));
  }
  function adaptSnapshot(raw, fixture = "current") {
    const data = copySnapshot(raw);
    data.meta = data.meta || {};
    data.strategies = data.strategies || {};
    if (fixture === "single") {
      data.strategies = data.strategies.huaxia ? {
        huaxia: data.strategies.huaxia
      } : {};
      data.meta.count = Object.keys(data.strategies).length;
    }
    if (fixture === "no-adjustment") {
      Object.values(data.strategies).forEach(s => {
        s.latestAdj = {
          date: s.metrics?.end || data.meta.end || "",
          added: [],
          removed: [],
          reason: "本期模型信号未变化，组合延续上一期持仓。"
        };
      });
    }
    if (fixture === "missing-metrics") {
      const first = Object.values(data.strategies)[0];
      if (first?.metrics) {
        first.metrics.sharpe = null;
        first.metrics.vol = null;
        first.metrics.ret_1m = null;
      }
    }
    if (fixture === "missing-nav") {
      const target = data.strategies.fuguo || Object.values(data.strategies)[0];
      if (target) target.nav = [];
    }
    if (fixture === "long-reason") {
      const target = data.strategies.fuguo || Object.values(data.strategies)[0];
      if (target) {
        target.latestAdj = target.latestAdj || {};
        const base = target.latestAdj.reason || "本期策略信号发生变化。";
        target.latestAdj.reason = base + " 同时需要继续观察流动性、行业拥挤度、政策预期与外部利率扰动对组合的共同影响；若后续信号未确认，将优先控制回撤并保留再平衡空间。";
      }
    }
    Object.entries(data.strategies).forEach(([key, s]) => {
      s.key = key;
      s.metrics = s.metrics || {};
      s.latestAdj = s.latestAdj || {
        date: "",
        added: [],
        removed: [],
        reason: ""
      };
      s.latestAdj.added = s.latestAdj.added || [];
      s.latestAdj.removed = s.latestAdj.removed || [];
      s.unchanged = s.unchanged || [];
      s.holdingsNow = s.holdingsNow || [];
      s.nav = s.nav || [];
      s.adjDates = s.adjDates || [];
    });
    return data;
  }
  function monthlyReturns(strategy) {
    const groups = new Map();
    (strategy?.nav || []).forEach(row => {
      const month = String(row.d || "").slice(0, 7);
      if (!month || typeof row.nav !== "number") return;
      const rows = groups.get(month) || [];
      rows.push(row);
      groups.set(month, rows);
    });
    return [...groups].map(([month, rows]) => ({
      month,
      value: rows.length && rows[0].nav ? rows[rows.length - 1].nav / rows[0].nav - 1 : null
    })).filter(row => typeof row.value === "number");
  }
  function fmtPct(value, digits = 1) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "—";
    const sign = value > 0 ? "+" : "";
    return sign + (value * 100).toFixed(digits) + "%";
  }
  function fmtNumber(value, digits = 2) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "—";
    return value.toFixed(digits);
  }
  function valueClass(value) {
    return typeof value !== "number" ? "" : value > 0 ? "pos" : value < 0 ? "neg" : "";
  }
  function conclusionFor(key, strategy) {
    const risk = strategy?.metrics?.status?.risk || "状态待补";
    const trend = strategy?.metrics?.status?.trend || "趋势待补";
    if (key === "huaxia") {
      return "组合仍处防守位，行业暴露更集中。当前观察重点是企稳信号是否形成，以及新调入方向能否改善回撤路径。";
    }
    if (key === "fuguo") {
      return "组合保持多赛道均衡，但短期风险温度抬升。当前更适合跟踪内需修复与外部利率扰动的相对强弱。";
    }
    return "当前策略状态为“" + risk + " / " + trend + "”，建议结合调仓记录与净值路径继续验证。";
  }
  function LogoMark() {
    return React.createElement("span", {
      className: "logo-mark",
      "aria-hidden": "true"
    }, React.createElement("i", null), React.createElement("i", null), React.createElement("i", null));
  }
  function PublicBrand() {
    return React.createElement("a", {
      className: "public-brand",
      href: LIVE_BASE + "overview.html",
      target: "_blank",
      rel: "noreferrer"
    }, React.createElement(LogoMark, null), React.createElement("span", null, React.createElement("span", {
      className: "public-wordmark"
    }, "ETF \u7814\u7A76\u5DE5\u5177\u7BB1"), React.createElement("span", {
      className: "public-tagline"
    }, "\u7B56\u7565\u7814\u7A76\u4E0E\u56DE\u6D4B \xB7 \u4EA7\u54C1\u7B5B\u9009")));
  }
  function PublicMasthead({
    meta
  }) {
    return React.createElement("header", {
      className: "public-masthead"
    }, React.createElement(PublicBrand, null), React.createElement("nav", {
      className: "public-nav",
      "aria-label": "\u5DE5\u5177\u5BFC\u822A"
    }, TOOL_LINKS.map(tool => React.createElement("a", {
      key: tool.title,
      href: tool.href,
      target: "_blank",
      rel: "noreferrer"
    }, tool.title))), React.createElement("span", {
      className: "data-stamp"
    }, "\u6570\u636E\u622A\u81F3 ", meta?.end || "—"));
  }
  function PrototypeBar({
    variant,
    onVariant,
    onAbout
  }) {
    const variants = [["portal", "门户卡片"], ["research", "研究中心"]];
    return React.createElement("header", {
      className: "prototype-bar"
    }, React.createElement("div", {
      className: "proto-brand"
    }, React.createElement(LogoMark, null), React.createElement("span", {
      className: "proto-brand-name"
    }, "ETF \u7814\u7A76\u5DE5\u5177\u7BB1"), React.createElement("span", {
      className: "proto-label"
    }, "overview prototype")), React.createElement("nav", {
      className: "variant-switcher",
      "aria-label": "\u539F\u578B\u65B9\u6848\u5207\u6362"
    }, variants.map(([key, label]) => React.createElement("button", {
      key: key,
      type: "button",
      "aria-pressed": variant === key,
      onClick: () => onVariant(key)
    }, label))), React.createElement("div", {
      className: "prototype-actions"
    }, React.createElement("span", {
      className: "proto-label"
    }, "\u53CC\u89C6\u56FE\u5171\u7528\u771F\u5B9E\u5FEB\u7167"), React.createElement("button", {
      className: "ghost-dark",
      type: "button",
      onClick: onAbout
    }, "\u539F\u578B\u8BF4\u660E")));
  }
  function ToolGrid({
    compact = false
  }) {
    if (compact) {
      return React.createElement("div", {
        className: "directory"
      }, React.createElement("h3", null, "\u5DE5\u5177\u76EE\u5F55"), TOOL_LINKS.map(tool => React.createElement("a", {
        className: "directory-link",
        key: tool.title,
        href: tool.href,
        target: "_blank",
        rel: "noreferrer"
      }, React.createElement("span", null, tool.no), React.createElement("span", null, React.createElement("strong", null, tool.title, " \u2197"), React.createElement("small", null, tool.copy)))));
    }
    return React.createElement("div", {
      className: "tool-grid"
    }, TOOL_LINKS.map(tool => React.createElement("a", {
      className: "tool-card",
      key: tool.title,
      href: tool.href,
      target: "_blank",
      rel: "noreferrer"
    }, React.createElement("span", {
      className: "tool-index"
    }, tool.no), React.createElement("span", {
      className: "arrow-link",
      "aria-hidden": "true"
    }, "\u2197"), React.createElement("h3", null, tool.title), React.createElement("p", null, tool.copy), React.createElement("span", {
      className: "tool-graphic",
      "aria-hidden": "true"
    }))));
  }
  function StrategySwitch({
    strategies,
    active,
    onChange
  }) {
    const entries = Object.entries(strategies || {});
    if (!entries.length) return null;
    return React.createElement("div", {
      className: "strategy-switch",
      role: "group",
      "aria-label": "\u9009\u62E9\u7B56\u7565"
    }, entries.map(([key, strategy]) => React.createElement("button", {
      key: key,
      type: "button",
      "aria-pressed": active === key,
      onClick: () => onChange(key)
    }, React.createElement("span", {
      className: "strategy-color",
      style: {
        background: strategy.color || "#2859c5"
      }
    }), strategy.name || key)));
  }
  function SectionHeading({
    eyebrow,
    title,
    copy,
    right
  }) {
    return React.createElement("div", {
      className: "section-heading"
    }, React.createElement("div", null, eyebrow && React.createElement("div", {
      className: "eyebrow"
    }, eyebrow), React.createElement("h2", null, title), copy && React.createElement("p", null, copy)), right);
  }
  function EtfList({
    items
  }) {
    if (!items?.length) return React.createElement("div", {
      className: "empty-state"
    }, "\u672C\u671F\u65E0\u53D8\u66F4");
    return React.createElement("div", {
      className: "etf-list"
    }, items.map((item, index) => React.createElement("div", {
      className: "etf-item",
      key: (item.code || item.name || "") + index
    }, React.createElement("span", {
      className: "etf-name",
      title: item.name
    }, item.name || "未命名产品"), React.createElement("span", {
      className: "etf-code"
    }, item.code || "—"))));
  }
  function RebalancePanel({
    strategy,
    dense = false,
    mode = "all"
  }) {
    if (!strategy) return React.createElement("div", {
      className: "empty-state"
    }, "\u6682\u65E0\u53EF\u5C55\u793A\u7B56\u7565");
    const adj = strategy.latestAdj || {};
    const reason = adj.reason || "本期未披露文字说明，按周度模型信号执行。";
    return React.createElement("div", {
      className: "rebalance-wrap"
    }, mode !== "holdings" && React.createElement("div", {
      className: "rebalance-top"
    }, React.createElement("div", {
      className: "date-lockup"
    }, React.createElement("div", {
      className: "caption"
    }, "\u6700\u65B0\u751F\u6548\u65E5"), React.createElement("div", {
      className: "date"
    }, adj.date || "—")), React.createElement("div", {
      className: "reason-box"
    }, React.createElement("strong", null, "\u8C03\u4ED3\u7406\u7531\uFF1A"), reason)), mode !== "holdings" && React.createElement("div", {
      className: "trade-columns"
    }, React.createElement("section", {
      className: "trade-box add"
    }, React.createElement("div", {
      className: "trade-head"
    }, React.createElement("strong", null, "\u8C03\u5165"), React.createElement("span", {
      className: "count"
    }, adj.added?.length || 0, " \u9879")), React.createElement(EtfList, {
      items: adj.added
    })), React.createElement("section", {
      className: "trade-box remove"
    }, React.createElement("div", {
      className: "trade-head"
    }, React.createElement("strong", null, "\u8C03\u51FA"), React.createElement("span", {
      className: "count"
    }, adj.removed?.length || 0, " \u9879")), React.createElement(EtfList, {
      items: adj.removed
    }))), mode !== "holdings" && !dense && React.createElement("section", null, React.createElement("div", {
      className: "subhead"
    }, React.createElement("h3", null, "\u7EE7\u7EED\u6301\u6709"), React.createElement("span", {
      className: "count"
    }, strategy.unchanged?.length || 0, " \u9879")), strategy.unchanged?.length ? React.createElement("div", {
      className: "carry-row"
    }, strategy.unchanged.map((item, index) => React.createElement("span", {
      className: "carry-chip",
      key: (item.code || item.name) + index
    }, item.name, " \xB7 ", item.code))) : React.createElement("div", {
      className: "muted small"
    }, "\u6682\u65E0\u7EE7\u7EED\u6301\u6709\u9879")), mode !== "trades" && React.createElement("section", {
      className: "holdings-block"
    }, React.createElement("div", {
      className: "subhead"
    }, React.createElement("h3", null, "\u5F53\u524D\u6301\u4ED3"), React.createElement("span", {
      className: "count"
    }, strategy.holdingsNow?.length || 0, " \u9879 \xB7 ", strategy.kind === "brokerage" ? "官方披露权重" : "等权")), strategy.holdingsNow?.length ? React.createElement("div", {
      className: "holding-grid"
    }, strategy.holdingsNow.map((item, index) => React.createElement("div", {
      className: "holding-chip",
      key: (item.code || item.name) + index
    }, React.createElement("strong", {
      title: item.name
    }, item.name), React.createElement("span", null, item.code || "—", typeof item.weight === "number" ? ` · ${(item.weight * 100).toFixed(0)}%` : "", item.idx ? " · " + item.idx : "")))) : React.createElement("div", {
      className: "empty-state"
    }, "\u6682\u65E0\u5F53\u524D\u6301\u4ED3\u6570\u636E")));
  }
  function StrategyNotes({
    strategies
  }) {
    return React.createElement("div", {
      className: "editorial-summary"
    }, Object.entries(strategies || {}).map(([key, strategy]) => React.createElement("article", {
      className: "panel strategy-note",
      key: key
    }, React.createElement("div", {
      className: "eyebrow"
    }, key === "huaxia" ? "STRATEGY A" : "STRATEGY B"), React.createElement("h3", null, strategy.name), React.createElement("p", null, conclusionFor(key, strategy)), React.createElement("div", {
      className: "status-row"
    }, React.createElement("span", {
      className: "status-pill"
    }, strategy.metrics?.status?.risk || "状态待补"), React.createElement("span", {
      className: "status-pill neutral"
    }, strategy.metrics?.status?.trend || "趋势待补")))));
  }
  function MetricsMatrix({
    strategies
  }) {
    const directionalFields = new Set(["total_ret", "ann_ret", "ret_1m", "ret_3m", "alpha_total", "sharpe"]);
    const columns = [["total_ret", "累计收益", v => fmtPct(v)], ["ann_ret", "年化收益", v => fmtPct(v)], ["max_dd", "最大回撤", v => fmtPct(v)], ["ret_1m", "近1月", v => fmtPct(v)], ["ret_3m", "近3月", v => fmtPct(v)], ["alpha_total", "累计超额", v => fmtPct(v)], ["vol", "年化波动", v => fmtPct(v)], ["sharpe", "夏普", v => fmtNumber(v)], ["win_days", "胜率", v => fmtPct(v)], ["days", "样本日", v => typeof v === "number" ? String(v) : "—"]];
    const entries = Object.entries(strategies || {});
    if (!entries.length) return React.createElement("div", {
      className: "empty-state"
    }, "\u6682\u65E0\u6307\u6807\u6570\u636E");
    return React.createElement("div", {
      className: "metrics-scroll",
      tabIndex: "0",
      "aria-label": "\u53EF\u6A2A\u5411\u6EDA\u52A8\u7684\u6838\u5FC3\u6307\u6807\u8868"
    }, React.createElement("table", {
      className: "metrics-table"
    }, React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", null, "\u7B56\u7565"), columns.map(([, label]) => React.createElement("th", {
      key: label
    }, label)))), React.createElement("tbody", null, entries.map(([key, strategy]) => React.createElement("tr", {
      key: key
    }, React.createElement("td", null, React.createElement("strong", null, strategy.name), React.createElement("br", null), React.createElement("span", {
      className: "muted small"
    }, strategy.metrics?.status?.risk || "—", " / ", strategy.metrics?.status?.trend || "—")), columns.map(([field, label, formatter]) => {
      const value = strategy.metrics?.[field];
      return React.createElement("td", {
        className: directionalFields.has(field) ? valueClass(value) : "",
        key: field,
        title: label
      }, formatter(value), field === "max_dd" && React.createElement(React.Fragment, null, React.createElement("br", null), React.createElement("span", {
        className: "muted small"
      }, strategy.metrics?.max_dd_date || "日期待补")));
    }))))));
  }
  function PrototypeFooter({
    meta
  }) {
    return React.createElement("footer", {
      className: "prototype-footer"
    }, React.createElement("span", null, "ETF \u7814\u7A76\u5DE5\u5177\u7BB1 \xB7 \u9AD8\u4FDD\u771F\u4EA4\u4E92\u539F\u578B"), React.createElement("span", null, "\u6570\u636E\u5FEB\u7167\u751F\u6210\u4E8E ", meta?.generated || "—", " \xB7 \u5386\u53F2\u7ED3\u679C\u4E0D\u4EE3\u8868\u672A\u6765\u8868\u73B0"));
  }
  function DesignDialog({
    open,
    onClose,
    fixture,
    onFixture
  }) {
    useEffect(() => {
      if (!open) return;
      const onKey = event => event.key === "Escape" && onClose();
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);
    if (!open) return null;
    const tests = [["current", "真实快照"], ["single", "单策略"], ["no-adjustment", "无调仓"], ["missing-metrics", "缺失指标"], ["missing-nav", "缺失净值"], ["long-reason", "超长理由"]];
    return React.createElement("div", {
      className: "design-dialog",
      role: "presentation",
      onMouseDown: e => e.target === e.currentTarget && onClose()
    }, React.createElement("section", {
      className: "design-sheet",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "design-title"
    }, React.createElement("div", {
      className: "design-sheet-head"
    }, React.createElement("div", null, React.createElement("div", {
      className: "eyebrow"
    }, "PROTOTYPE NOTES"), React.createElement("h2", {
      id: "design-title"
    }, "\u539F\u578B\u8BF4\u660E")), React.createElement("button", {
      className: "icon-button",
      type: "button",
      "aria-label": "\u5173\u95ED\u539F\u578B\u8BF4\u660E",
      onClick: onClose
    }, "\xD7")), React.createElement("div", {
      className: "design-grid"
    }, React.createElement("div", {
      className: "design-note"
    }, React.createElement("strong", null, "\u5171\u540C\u57FA\u7EBF"), React.createElement("p", null, "\u53CC\u89C6\u56FE\u5171\u7528\u6570\u636E\u3001\u7814\u7A76\u84DD\u4E0E\u6696\u767D\u89C6\u89C9\u4EE4\u724C\uFF0C\u4EE5\u53CA\u7EA2\u6DA8\u7EFF\u8DCC\u3001\u6A59\u8272\u98CE\u9669\u544A\u8B66\u8BED\u4E49\u3002")), React.createElement("div", {
      className: "design-note"
    }, React.createElement("strong", null, "\u4FE1\u606F\u4F18\u5148\u7EA7"), React.createElement("p", null, "\u9996\u9875\u53EA\u56DE\u7B54\u201C\u672C\u5468\u600E\u4E48\u8C03\u3001\u73B0\u5728\u6301\u6709\u4EC0\u4E48\u201D\uFF1B\u51C0\u503C\u3001\u6307\u6807\u548C\u6708\u5EA6\u6536\u76CA\u7559\u5728\u6DF1\u5EA6\u7814\u7A76\u89C6\u56FE\u3002")), React.createElement("div", {
      className: "design-note"
    }, React.createElement("strong", null, "\u771F\u5B9E\u5FEB\u7167"), React.createElement("p", null, "\u9ED8\u8BA4\u6570\u636E\u6765\u81EA\u73B0\u6709\u7EBF\u4E0A\u9875\u9762\uFF0C\u5305\u542B\u4E24\u5957\u7B56\u7565\u4E0E\u4E2D\u8BC1800\u7684 119 \u4E2A\u4EA4\u6613\u65E5\u3002")), React.createElement("div", {
      className: "design-note"
    }, React.createElement("strong", null, "\u79FB\u690D\u63A5\u53E3"), React.createElement("p", null, "\u9875\u9762\u53EA\u8BFB\u53D6 window.__data\uFF0C\u5E76\u5728\u5165\u53E3\u505A\u8F7B\u91CF\u9002\u914D\uFF0C\u4E0D\u4F9D\u8D56\u73B0\u6709\u751F\u6210\u811A\u672C\u3002"))), React.createElement("h3", null, "\u6D4B\u8BD5\u72B6\u6001"), React.createElement("p", {
      className: "muted small"
    }, "\u7528\u4E8E\u68C0\u67E5\u5355\u7B56\u7565\u3001\u7A7A\u6570\u636E\u4E0E\u6781\u7AEF\u6587\u6848\u3002\u5207\u56DE\u201C\u771F\u5B9E\u5FEB\u7167\u201D\u5373\u53EF\u6062\u590D\u3002"), React.createElement("div", {
      className: "test-row",
      role: "group",
      "aria-label": "\u539F\u578B\u6D4B\u8BD5\u72B6\u6001"
    }, tests.map(([key, label]) => React.createElement("button", {
      key: key,
      type: "button",
      "aria-pressed": fixture === key,
      onClick: () => onFixture(key)
    }, label))), React.createElement("p", {
      className: "data-source"
    }, "\u6765\u6E90\uFF1Ajing0413/etf-weekly-dashboard \u7684\u516C\u5F00 overview.html\uFF1B\u672C\u539F\u578B\u4E0D\u4F1A\u5199\u56DE\u6216\u53D1\u5E03\u5230\u516C\u5F00\u4ED3\u5E93\u3002")));
  }
  window.ETFComponents = {
    LIVE_BASE,
    TOOL_LINKS,
    adaptSnapshot,
    monthlyReturns,
    fmtPct,
    fmtNumber,
    valueClass,
    conclusionFor,
    LogoMark,
    PublicBrand,
    PublicMasthead,
    PrototypeBar,
    ToolGrid,
    StrategySwitch,
    SectionHeading,
    RebalancePanel,
    StrategyNotes,
    MetricsMatrix,
    PrototypeFooter,
    DesignDialog
  };
})();
/* portal-comparison-v5.js */
(() => {
  const {
    useEffect,
    useMemo,
    useRef,
    useState
  } = React;
  function prepareComparison(strategies) {
    const sources = Object.entries(strategies || {}).map(([key, strategy]) => ({
      key,
      name: strategy.name || key,
      color: strategy.color || "#2859c5",
      rows: (strategy.nav || []).filter(row => row.d && typeof row.nav === "number" && Number.isFinite(row.nav) && row.nav > 0).sort((a, b) => a.d.localeCompare(b.d))
    })).filter(item => item.rows.length);
    if (!sources.length) return {
      series: [],
      dates: []
    };

    // Only shared observations enter a multi-strategy comparison; missing dates are never filled as zero.
    const common = sources.slice(1).reduce((dates, item) => new Set(item.rows.filter(row => dates.has(row.d)).map(row => row.d)), new Set(sources[0].rows.map(row => row.d)));
    const dates = [...common].sort();
    const series = sources.map(item => {
      const included = item.rows.filter(row => common.has(row.d));
      const base = included[0]?.nav;
      return {
        key: item.key,
        name: item.name,
        color: item.color,
        values: base ? included.map(row => ({
          d: row.d,
          value: row.nav / base - 1
        })) : []
      };
    }).filter(item => item.values.length);
    return {
      series,
      dates
    };
  }
  function PortalComparisonChart({
    strategies,
    children
  }) {
    const stageRef = useRef(null);
    const comparison = useMemo(() => prepareComparison(strategies), [strategies]);
    const [visible, setVisible] = useState({});
    const shown = comparison.series.filter(item => visible[item.key] !== false);
    const signature = JSON.stringify(comparison.series.map(item => [item.key, item.values.length, item.values.at(-1)?.value, visible[item.key]]));
    useEffect(() => {
      const stage = stageRef.current;
      if (!stage) return undefined;
      let cancelled = false;
      stage.ready.then(({
        d3
      }) => {
        if (cancelled) return;
        stage.draw(({
          width,
          height,
          view,
          layer,
          t,
          tips,
          esc
        }) => {
          const parse = d3.utcParse("%Y-%m-%d");
          const series = shown.map(item => ({
            ...item,
            values: item.values.map(row => ({
              ...row,
              date: parse(row.d)
            })).filter(row => row.date)
          })).filter(item => item.values.length);
          if (!series.length) return stage.showEmpty("请选择至少一套策略查看业绩曲线");
          const all = series.flatMap(item => item.values);
          const margin = {
            top: 22,
            right: width < 620 ? 14 : 24,
            bottom: 40,
            left: width < 620 ? 48 : 58
          };
          const xBase = d3.scaleUtc(d3.extent(all, row => row.date), [margin.left, width - margin.right]);
          const x = view.x(xBase);
          const extent = d3.extent([...all.map(row => row.value), 0]);
          const pad = Math.max((extent[1] - extent[0]) * .09, .015);
          const y = d3.scaleLinear([extent[0] - pad, extent[1] + pad], [height - margin.bottom, margin.top]).nice();
          const grid = layer("grid").attr("transform", `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(width - margin.left - margin.right)).tickFormat(""));
          grid.select(".domain").remove();
          grid.selectAll("line").attr("stroke", "#dedbd2").attr("stroke-dasharray", "2 5");
          const xAxis = layer("x-axis").attr("transform", `translate(0,${height - margin.bottom})`).call(d3.axisBottom(x).ticks(width < 620 ? 4 : 7).tickFormat(d3.utcFormat("%m/%d")));
          xAxis.select(".domain").attr("stroke", "#b9c0c5");
          xAxis.selectAll("text").attr("fill", "#687783").attr("font-size", 12);
          const yAxis = layer("y-axis").attr("transform", `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(value => `${(value * 100).toFixed(0)}%`));
          yAxis.select(".domain").remove();
          yAxis.selectAll("text").attr("fill", "#687783").attr("font-size", 12);
          layer("zero").selectAll("line").data([0]).join("line").attr("x1", margin.left).attr("x2", width - margin.right).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", "#8f9aa2").attr("stroke-width", 1);
          const line = d3.line().defined(row => Number.isFinite(row.value)).x(row => x(row.date)).y(row => y(row.value));
          const paths = layer("series").selectAll("path.comparison-line").data(series, item => item.key).join("path").attr("class", "comparison-line").attr("fill", "none").attr("stroke", item => item.color).attr("stroke-width", 2.7).attr("stroke-linecap", "round").attr("stroke-linejoin", "round");
          t(paths).attr("d", item => line(item.values));
          const endpoints = layer("endpoints").selectAll("circle").data(series, item => item.key).join("circle").attr("r", 4).attr("fill", "#fffefa").attr("stroke-width", 2);
          endpoints.attr("cx", item => x(item.values.at(-1).date)).attr("cy", item => y(item.values.at(-1).value)).attr("stroke", item => item.color);
          const hoverRows = comparison.dates.map(date => ({
            d: date,
            date: parse(date),
            values: series.map(item => {
              const row = item.values.find(value => value.d === date);
              return row ? {
                name: item.name,
                value: row.value
              } : null;
            }).filter(Boolean)
          }));
          const hoverWidth = Math.max(7, (width - margin.left - margin.right) / Math.max(hoverRows.length, 1));
          const hover = layer("hover").selectAll("rect").data(hoverRows, item => item.d).join("rect").attr("fill", "transparent").attr("x", item => x(item.date) - hoverWidth / 2).attr("y", margin.top).attr("width", hoverWidth).attr("height", height - margin.top - margin.bottom);
          tips(hover, item => ({
            html: `<b>${esc(item.d)}</b><br>${item.values.map(entry => `${esc(entry.name)}　${entry.value > 0 ? "+" : ""}${esc((entry.value * 100).toFixed(2))}%`).join("<br>")}`
          }));
        });
        stage.refresh();
      });
      return () => {
        cancelled = true;
      };
    }, [signature, comparison]);
    const period = comparison.dates.length ? `${comparison.dates[0]} — ${comparison.dates.at(-1)}` : "暂无共同区间";
    return React.createElement("section", {
      className: "v5-portal-section",
      id: "portal-performance",
      "aria-labelledby": "portal-performance-title"
    }, React.createElement("div", {
      className: "v5-section-heading"
    }, React.createElement("div", null, React.createElement("div", {
      className: "v2-eyebrow"
    }, "PERFORMANCE COMPARISON"), React.createElement("h2", {
      id: "portal-performance-title"
    }, "\u7B56\u7565\u6307\u6807\u4E0E\u8D70\u52BF\u5BF9\u7167")), React.createElement("p", null, "\u5168\u90E8\u7B56\u7565\u6309\u5171\u540C\u4EA4\u6613\u65E5\u5BF9\u9F50\uFF0C\u533A\u95F4\u9996\u65E5\u5F52\u96F6\uFF1B\u4EC5\u5207\u6362\u663E\u9690\u4E0D\u6539\u53D8\u533A\u95F4\u3002")), React.createElement("p", {
      className: "v7-source-warning"
    }, "\u53E3\u5F84\u63D0\u793A\uFF1A\u56FD\u4FE1\u3001\u534E\u798F\u4E3A\u5B98\u65B9\u5C55\u793A\u51C0\u503C\uFF0C\u534E\u590F\u3001\u5BCC\u56FD\u4E3A\u7F51\u7AD9\u81EA\u7B97\u56DE\u6D4B\uFF1B\u6570\u636E\u6765\u6E90\u3001\u8D39\u7528\u4E0E\u6210\u4EA4\u89C4\u5219\u4E0D\u540C\u3002\u66F2\u7EBF\u4EC5\u7528\u4E8E\u8D70\u52BF\u89C2\u5BDF\uFF0C\u4E0D\u4EE3\u8868\u540C\u53E3\u5F84\u6536\u76CA\u6392\u540D\u3002"), React.createElement("div", {
      className: "panel v5-comparison-panel"
    }, children, React.createElement("div", {
      className: "v5-comparison-toolbar"
    }, React.createElement("div", {
      className: "v5-comparison-period"
    }, React.createElement("span", null, "\u5BF9\u6BD4\u533A\u95F4"), React.createElement("strong", null, period)), React.createElement("div", {
      className: "chart-controls",
      role: "group",
      "aria-label": "\u5207\u6362\u7B56\u7565\u66F2\u7EBF"
    }, comparison.series.map(item => React.createElement("button", {
      className: "chart-toggle",
      type: "button",
      "aria-pressed": visible[item.key] !== false,
      onClick: () => setVisible(current => ({
        ...current,
        [item.key]: current[item.key] === false
      })),
      key: item.key
    }, React.createElement("span", {
      className: "legend-stroke",
      style: {
        background: item.color
      }
    }), item.name)))), React.createElement("chart-stage", {
      ref: stageRef,
      name: "\u591A\u7B56\u7565\u8D70\u52BF\u5BF9\u7167",
      zoom: "x",
      "max-zoom": "12"
    })));
  }
  function PortalHoldings({
    strategies
  }) {
    const entries = Object.entries(strategies || {});
    return React.createElement("section", {
      className: "v5-portal-section",
      id: "portal-holdings",
      "aria-labelledby": "portal-holdings-title"
    }, React.createElement("div", {
      className: "v5-section-heading"
    }, React.createElement("div", null, React.createElement("div", {
      className: "v2-eyebrow"
    }, "CURRENT ETF HOLDINGS"), React.createElement("h2", {
      id: "portal-holdings-title"
    }, "\u4E24\u5957\u7B56\u7565\u5F53\u524D\u6301\u4ED3")), React.createElement("p", null, "\u76F4\u63A5\u5C55\u793A\u4E24\u5957\u7EC4\u5408\uFF0C\u4E0D\u968F\u4E0A\u65B9\u7B56\u7565\u5207\u6362\u800C\u9690\u85CF\u3002")), entries.length ? React.createElement("div", {
      className: "v5-holdings-grid"
    }, entries.map(([key, strategy], strategyIndex) => React.createElement("article", {
      className: "v5-holdings-card",
      key: key
    }, React.createElement("div", {
      className: "v5-holdings-head"
    }, React.createElement("div", null, React.createElement("span", {
      className: "v5-holdings-ordinal",
      style: {
        color: strategy.color
      }
    }, String(strategyIndex + 1).padStart(2, "0")), React.createElement("h3", null, strategy.name)), React.createElement("strong", null, strategy.holdingsNow?.length || 0, " \u53EA ETF")), React.createElement("div", {
      className: "v5-holdings-meta"
    }, React.createElement("span", null, "\u5F53\u524D\u6301\u4ED3 \xB7 \u7B49\u6743\u914D\u7F6E"), React.createElement("span", null, strategy.latestAdj?.date || "—", " \u751F\u6548")), strategy.holdingsNow?.length ? React.createElement("ol", {
      className: "v5-holdings-list"
    }, strategy.holdingsNow.map((holding, index) => React.createElement("li", {
      key: `${holding.code || holding.name}-${index}`
    }, React.createElement("span", {
      className: "v5-holding-index"
    }, String(index + 1).padStart(2, "0")), React.createElement("div", null, React.createElement("strong", null, holding.name || "未命名 ETF"), (holding.idx || holding.idx_name) && React.createElement("small", null, holding.idx || holding.idx_name)), React.createElement("code", null, holding.code || "—")))) : React.createElement("div", {
      className: "empty-state"
    }, "\u6682\u65E0\u5F53\u524D\u6301\u4ED3\u6570\u636E")))) : React.createElement("div", {
      className: "empty-state"
    }, "\u6682\u65E0\u7B56\u7565\u6570\u636E"));
  }
  window.ETFPortalV5 = {
    PortalComparisonChart,
    PortalHoldings
  };
})();
/* portal-v11.js */
// V11 总览重构版 · 决策首页
// 结构：Hero（含本期速览）→ 策略速览卡（调仓 + 持仓）→ 本轮调仓共性与差异 → 四策略业绩对照 → 研究工具入口 → 方法口径（折叠）
(() => {
  const {
    useMemo,
    useState
  } = React;
  const {
    fmtPct,
    valueClass
  } = window.ETFComponents;
  const {
    PortalComparisonChart
  } = window.ETFPortalV5;
  function SignalRow({
    label,
    children
  }) {
    return React.createElement("div", {
      className: "v2-signal-row"
    }, React.createElement("span", null, label), React.createElement("p", null, children));
  }
  function portalInsights(strategiesMap) {
    const entries = Object.entries(strategiesMap || {});
    const weekly = entries.filter(([, strategy]) => strategy.kind !== "brokerage");
    const monthly = entries.filter(([, strategy]) => strategy.kind === "brokerage");
    const weeklyAdded = weekly.flatMap(([, strategy]) => strategy.latestAdj?.added || []);
    const weeklyRemoved = weekly.flatMap(([, strategy]) => strategy.latestAdj?.removed || []);
    const weeklyDates = weekly.map(([, strategy]) => strategy.latestAdj?.date || "").filter(Boolean).sort();
    const monthlyDates = monthly.map(([, strategy]) => strategy.latestAdj?.date || "").filter(Boolean).sort();
    return {
      weekly,
      monthly,
      weeklyAdded,
      weeklyRemoved,
      latestWeeklyDate: weeklyDates.at(-1) || "—",
      latestMonthlyDate: monthlyDates.at(-1) || "—"
    };
  }

  /* ---------- 主题归纳（仅用于共性分析，按名称关键词） ---------- */
  const THEME_RULES = [["证券", /(证券|券商)/], ["银行", /银行/], ["地产", /(房地产|地产)/], ["煤炭", /(煤炭|焦煤)/], ["石油石化", /(石油|石化|油气)/], ["黄金贵金属", /(黄金|贵金属)/], ["有色金属", /(有色|稀土|稀有金属)/], ["电力", /(电力|绿电)/], ["新能源", /(电池|新能源|光伏|锂)/], ["半导体", /(半导体|芯片|集成电路)/], ["医药", /(医药|创新药|生物科技|医疗)/], ["传媒游戏", /(传媒|游戏|影视)/], ["通信", /通信/], ["金融科技", /金融科技/], ["化工", /化工/], ["农业", /(农业|畜牧|养殖|种业)/], ["红利低波", /(红利低波|红利)/], ["军工船舶", /(船舶|军工|国防)/], ["科技成长", /(科技|算力|软件|港股通)/], ["人工智能", /(人工智能|AI)/i]];
  function themeFor(item) {
    const text = `${item?.name || ""} ${item?.idx || item?.idx_name || ""}`;
    return THEME_RULES.find(([, pattern]) => pattern.test(text))?.[0] || "";
  }

  /* ---------- 行业方向分析 ---------- */
  function directionAnalysis(strategiesMap) {
    const rows = Object.entries(strategiesMap || {}).map(([key, s]) => {
      const add = [...new Set((s.latestAdj?.added || []).map(themeFor).filter(Boolean))];
      const rem = [...new Set((s.latestAdj?.removed || []).map(themeFor).filter(Boolean))];
      return {
        key,
        s,
        add,
        rem
      };
    });
    const shared = field => {
      const map = {};
      rows.forEach(row => {
        if (!row.s.name) return;
        row[field].forEach(theme => {
          const entry = map[theme] = map[theme] || {
            count: 0,
            names: []
          };
          entry.count += 1;
          entry.names.push(row.s.name);
        });
      });
      return Object.entries(map).filter(([, x]) => x.count >= 2).map(([theme, x]) => ({
        theme,
        count: x.count,
        names: x.names
      })).sort((a, b) => b.count - a.count || a.theme.localeCompare(b.theme, "zh-CN"));
    };
    return {
      rows,
      sharedAdd: shared("add"),
      sharedRem: shared("rem")
    };
  }

  /* ---------- Hero ---------- */
  function PortalHero({
    data
  }) {
    const insights = portalInsights(data.strategies);
    const topic = window.__etf6040Data;
    const counts = window.etfSummary.high?.counts || {};
    return React.createElement("section", {
      className: "v2-portal-hero v3-portal-hero v11-portal-hero",
      "aria-labelledby": "portal-title"
    }, React.createElement("div", {
      className: "v2-hero-copy"
    }, React.createElement("div", {
      className: "v2-kicker"
    }, "ETF STRATEGY + CROSS-MARKET RESEARCH"), React.createElement("h1", {
      id: "portal-title"
    }, "\u8DDF\u8E2A\u7B56\u7565\uFF0C\u9A8C\u8BC1\u8868\u73B0\uFF0C", React.createElement("br", null), "\u6BD4\u8F83 60/40 ETF\u3002"), React.createElement("p", null, "\u56DB\u5957\u5468\u5EA6\u4E0E\u6708\u5EA6\u7B56\u7565\u7684\u8C03\u4ED3\u3001\u6301\u4ED3\u4E0E\u4E1A\u7EE9\u5BF9\u7167\uFF0C\u914D\u5957 ETF \u7B5B\u9009\u300160/40 \u4E13\u9898\u4E0E\u521B\u65B0\u9AD8\u699C\u5355\u3002")), React.createElement("div", {
      className: "v2-week-summary"
    }, React.createElement("div", {
      className: "v2-summary-head"
    }, React.createElement("span", null, "\u672C\u671F\u901F\u89C8"), React.createElement("time", null, data.meta?.end || "—")), React.createElement(SignalRow, {
      label: "\u5468\u5EA6"
    }, insights.weekly.length, " \u5957\u81EA\u7B97\u7B56\u7565 \xB7 \u672C\u671F ", insights.weeklyAdded.length, " \u5165 ", insights.weeklyRemoved.length, " \u51FA \xB7 ", insights.latestWeeklyDate, " \u751F\u6548"), React.createElement(SignalRow, {
      label: "\u6708\u5EA6"
    }, insights.monthly.length, " \u5957\u673A\u6784\u7EC4\u5408 \xB7 ", insights.latestMonthlyDate, " \u751F\u6548"), React.createElement(SignalRow, {
      label: "\u4E13\u9898"
    }, "60/40 \u8DE8\u5E02\u573A \xB7 ", topic?.products?.length || 0, " \u53EA\u5DF2\u5165\u901A + ", (topic?.proposed || []).length, " \u53EA\u62DF\u7EB3\u5165\uFF08", topic?.review?.effective || "—", " \u751F\u6548\uFF09"), React.createElement(SignalRow, {
      label: "\u521B\u65B0\u9AD8"
    }, "20 \u65E5\u65B0\u9AD8 ", counts.d20 ?? "—", " \u53EA \xB7 \u5386\u53F2\u65B0\u9AD8 ", counts.history ?? "—", " \u53EA\uFF08", window.etfSummary.high?.asOf || "—", "\uFF09")));
  }

  /* ---------- 01 策略速览卡（调仓 + 持仓） ---------- */
  function ChipList({
    items,
    tone,
    emptyLabel,
    max = 2,
    expanded,
    onToggle
  }) {
    if (!items?.length) return React.createElement("em", {
      className: "v11-chip-empty"
    }, emptyLabel);
    const shown = expanded ? items : items.slice(0, max);
    const hidden = items.length - shown.length;
    return React.createElement("span", {
      className: "v11-chip-row"
    }, shown.map((item, index) => React.createElement("span", {
      className: `v11-chip ${tone}`,
      key: `${item.code || item.name}-${index}`,
      title: `${item.name || "未命名 ETF"} ${item.code || ""}`
    }, item.name || item.code || "未命名 ETF", item.code ? React.createElement("small", null, item.code) : null)), hidden > 0 && React.createElement("button", {
      className: "v11-chip more",
      type: "button",
      onClick: onToggle
    }, "+", hidden), expanded && items.length > max && React.createElement("button", {
      className: "v11-chip more",
      type: "button",
      onClick: onToggle
    }, "\u6536\u8D77"));
  }
  function statusTone(risk) {
    return /进攻|积极|强劲|机会/.test(risk || "") ? "up" : "down";
  }
  function StrategyCard({
    strategy,
    number,
    onOpenResearch
  }) {
    const metrics = strategy.metrics || {};
    const status = metrics.status || {};
    const latest = strategy.latestAdj || {};
    const holdings = strategy.holdingsNow || [];
    const isBrokerage = strategy.kind === "brokerage";
    const [expanded, setExpanded] = useState(false);
    const toggle = () => setExpanded(value => !value);
    return React.createElement("article", {
      className: "v11-strategy-card"
    }, React.createElement("header", {
      className: "v11-card-head"
    }, React.createElement("span", {
      className: "v11-card-ordinal",
      style: {
        color: strategy.color
      }
    }, String(number).padStart(2, "0")), React.createElement("div", {
      className: "v11-card-name"
    }, React.createElement("h3", null, strategy.name || "未命名策略"), React.createElement("small", null, isBrokerage ? "月度 · 官方展示" : "周度 · 自算回测")), React.createElement("div", {
      className: "v11-card-status"
    }, React.createElement("span", {
      className: `v11-status-pill ${statusTone(status.risk)}`
    }, status.risk || "待补"), React.createElement("span", null, status.trend || "待补"))), React.createElement("div", {
      className: "v11-card-trades"
    }, React.createElement("div", {
      className: "v11-trade-line"
    }, React.createElement("span", null, "\u8C03\u5165 ", React.createElement("b", null, latest.added?.length || 0)), React.createElement(ChipList, {
      items: latest.added,
      tone: "add",
      emptyLabel: "\u672C\u671F\u65E0\u8C03\u5165",
      max: 2,
      expanded: expanded,
      onToggle: toggle
    })), React.createElement("div", {
      className: "v11-trade-line"
    }, React.createElement("span", null, "\u8C03\u51FA ", React.createElement("b", null, latest.removed?.length || 0)), React.createElement(ChipList, {
      items: latest.removed,
      tone: "remove",
      emptyLabel: "\u672C\u671F\u65E0\u8C03\u51FA",
      max: 2,
      expanded: expanded,
      onToggle: toggle
    }))), React.createElement("div", {
      className: "v11-card-holdings"
    }, React.createElement("span", {
      className: "v11-trade-label"
    }, "\u6301\u4ED3 ", React.createElement("b", null, holdings.length)), React.createElement(ChipList, {
      items: holdings,
      tone: "hold",
      emptyLabel: "\u6682\u65E0\u6301\u4ED3\u6570\u636E",
      max: 4,
      expanded: expanded,
      onToggle: toggle
    })), React.createElement("footer", {
      className: "v11-card-foot"
    }, React.createElement("div", {
      className: "v11-card-facts"
    }, React.createElement("span", null, "\u751F\u6548 ", React.createElement("b", null, latest.date || "—"))), React.createElement("div", {
      className: "v11-card-return"
    }, React.createElement("strong", {
      className: valueClass(metrics.total_ret)
    }, fmtPct(metrics.total_ret, 2)), React.createElement("small", null, isBrokerage ? `官方区间至 ${strategy.dataAsOf || "—"}` : `自算至 ${strategy.period?.end || "—"}`))), React.createElement("button", {
      className: "v11-card-link",
      type: "button",
      onClick: () => onOpenResearch(strategy.key)
    }, "\u67E5\u770B\u660E\u7EC6\u4E0E\u9A8C\u8BC1", React.createElement("span", {
      "aria-hidden": "true"
    }, "\u2192")));
  }
  function StrategyOverview({
    strategies,
    onOpenResearch
  }) {
    const entries = useMemo(() => Object.entries(strategies || {}), [strategies]);
    return React.createElement("section", {
      className: "v5-portal-section v11-strategy-section",
      "aria-labelledby": "v11-strategy-title"
    }, React.createElement("div", {
      className: "v5-section-heading"
    }, React.createElement("div", null, React.createElement("div", {
      className: "v2-eyebrow"
    }, "LATEST ACTION"), React.createElement("h2", {
      id: "v11-strategy-title"
    }, "\u672C\u671F\u8C03\u4ED3\u4E0E\u5F53\u524D\u6301\u4ED3")), React.createElement("p", null, "\u6BCF\u5957\u7B56\u7565\u4E00\u5F20\u5361\uFF1A\u72B6\u6001\u3001\u672C\u671F\u8C03\u4ED3\u4E0E\u5F53\u524D\u6301\u4ED3\uFF1B\u533A\u95F4\u6536\u76CA\u3001\u9010\u9879\u9A8C\u8BC1\u89C1\u7B56\u7565\u7814\u7A76\u9875\u3002")), React.createElement("div", {
      className: "v11-strategy-grid"
    }, entries.map(([key, strategy], index) => React.createElement(StrategyCard, {
      key: key,
      strategy: {
        ...strategy,
        key
      },
      number: index + 1,
      onOpenResearch: onOpenResearch
    }))));
  }

  /* ---------- 02 本轮调仓 · 行业方向 ---------- */
  function DirectionTags({
    tags,
    tone,
    noneLabel
  }) {
    if (!tags.length) return React.createElement("span", {
      className: "v11-dir-none"
    }, noneLabel);
    return React.createElement("span", {
      className: "v11-dir-tags"
    }, tags.map(theme => React.createElement("span", {
      className: `v11-dir-tag ${tone}`,
      key: theme
    }, theme)));
  }
  function ConsensusSection({
    strategies
  }) {
    const {
      rows,
      sharedAdd,
      sharedRem
    } = useMemo(() => directionAnalysis(strategies), [strategies]);
    const addText = sharedAdd.length ? sharedAdd.map(x => `${x.theme}（${x.names.join("、")}）`).join("；") : "四套策略无共同调入行业";
    const remText = sharedRem.length ? sharedRem.map(x => `${x.theme}（${x.names.join("、")}）`).join("；") : "四套策略无共同调出行业";
    return React.createElement("section", {
      className: "v5-portal-section v11-consensus-section",
      "aria-labelledby": "v11-consensus-title"
    }, React.createElement("div", {
      className: "v5-section-heading"
    }, React.createElement("div", null, React.createElement("div", {
      className: "v2-eyebrow"
    }, "INDUSTRY DIRECTION"), React.createElement("h2", {
      id: "v11-consensus-title"
    }, "\u672C\u8F6E\u8C03\u4ED3 \xB7 \u884C\u4E1A\u65B9\u5411")), React.createElement("p", null, "\u6309\u540D\u79F0 / \u6307\u6570\u5173\u952E\u8BCD\u5F52\u7EB3\u884C\u4E1A\u65B9\u5411\uFF0C\u4EC5\u5224\u65AD\u65B9\u5411\u662F\u5426\u4E00\u81F4\uFF0C\u4E0D\u6784\u6210\u6295\u8D44\u5EFA\u8BAE\u3002")), React.createElement("div", {
      className: "v11-direction-summary"
    }, React.createElement("span", null, React.createElement("b", null, "\u8C03\u5165"), "\u65B9\u5411\u662F\u5426\u4E00\u81F4\uFF1A", React.createElement("strong", null, sharedAdd.length ? "有重合" : "不一致"), React.createElement("em", null, addText)), React.createElement("span", null, React.createElement("b", null, "\u8C03\u51FA"), "\u65B9\u5411\u662F\u5426\u4E00\u81F4\uFF1A", React.createElement("strong", null, sharedRem.length ? "有重合" : "不一致"), React.createElement("em", null, remText))), React.createElement("ul", {
      className: "v11-direction-list"
    }, rows.map(({
      key,
      s,
      add,
      rem
    }) => React.createElement("li", {
      key: key
    }, React.createElement("strong", {
      style: {
        color: s.color
      }
    }, s.name), React.createElement("span", {
      className: "v11-direction-item"
    }, React.createElement("b", null, "\u8C03\u5165"), React.createElement(DirectionTags, {
      tags: add,
      tone: "add",
      noneLabel: "\u65E0"
    })), React.createElement("span", {
      className: "v11-direction-item"
    }, React.createElement("b", null, "\u8C03\u51FA"), React.createElement(DirectionTags, {
      tags: rem,
      tone: "remove",
      noneLabel: "\u65E0"
    }))))));
  }

  /* ---------- 03 研究工具入口 ---------- */
  function ToolCard({
    eyebrow,
    title,
    desc,
    stats,
    goLabel = "进入",
    onOpen
  }) {
    return React.createElement("button", {
      className: "v11-tool-card",
      type: "button",
      onClick: onOpen
    }, React.createElement("span", {
      className: "v11-tool-eyebrow"
    }, eyebrow), React.createElement("strong", {
      className: "v11-tool-title"
    }, title), React.createElement("span", {
      className: "v11-tool-desc"
    }, desc), React.createElement("span", {
      className: "v11-tool-stats"
    }, stats.map(([value, label]) => React.createElement("span", {
      key: label
    }, React.createElement("strong", null, value), label))), React.createElement("span", {
      className: "v11-tool-go"
    }, goLabel, " ", React.createElement("i", {
      "aria-hidden": "true"
    }, "\u2192")));
  }
  function ToolsSection({
    onScreen,
    on6040,
    onHighs,
    onEnhancement
  }) {
    const overview = window.etfSummary.filter?.overview || {};
    const filterAsOf = window.etfSummary.filter?.asOf || "—";
    const topic = window.__etf6040Data;
    const highMeta = window.etfSummary.high || {};
    const counts = highMeta.counts || {};
    return React.createElement("section", {
      className: "v5-portal-section v11-tools-section",
      "aria-labelledby": "v11-tools-title"
    }, React.createElement("div", {
      className: "v5-section-heading"
    }, React.createElement("div", null, React.createElement("div", {
      className: "v2-eyebrow"
    }, "RESEARCH TOOLS"), React.createElement("h2", {
      id: "v11-tools-title"
    }, "\u7814\u7A76\u5DE5\u5177")), React.createElement("p", null, "\u6309\u7814\u7A76\u76EE\u7684\u9009\u62E9\u5165\u53E3\uFF1A\u8DE8\u5E02\u573A\u4E13\u9898\u3001\u4EF7\u683C\u7A81\u7834\uFF0C\u6216\u540C\u6307\u6570\u4EA7\u54C1\u6BD4\u8F83\u3002")), React.createElement("div", {
      className: "v11-tools-grid"
    }, React.createElement(ToolCard, {
      eyebrow: "60/40 TOPIC",
      title: "60/40 \u8DE8\u5E02\u573A\u4E13\u9898",
      desc: "\u6E2F\u80A1\u4E0A\u5E02\u3001\u4EE5\u6E2F\u80A1\u4E3A\u4E3B\u5E76\u914D\u7F6E\u5883\u5916\u8D44\u4EA7\u7684\u8DE8\u5E02\u573A ETF\uFF0C\u542B\u672C\u671F\u6E2F\u80A1\u901A\u540D\u5355\u53D8\u52A8\u3002",
      stats: [[topic?.products?.length || 0, "只已入通"], [(topic?.proposed || []).length, "只本期拟纳入"], [topic?.review?.effective || "—", "拟名单生效"]],
      goLabel: "\u8FDB\u5165\u4E13\u9898",
      onOpen: on6040
    }), React.createElement(ToolCard, {
      eyebrow: "PRICE BREAKOUTS",
      title: "ETF \u521B\u65B0\u9AD8",
      desc: "\u524D\u590D\u6743\u6536\u76D8\u4EF7\u4E25\u683C\u9AD8\u4E8E\u524D\u9AD8\u7684\u4EA7\u54C1\u699C\u5355\uFF0C\u8986\u76D6 5 \u65E5\u300120 \u65E5\u3001\u534A\u5E74\u4E0E\u5386\u53F2\u56DB\u4E2A\u5468\u671F\u3002",
      stats: [[counts.d20 ?? "—", "只 20 日新高"], [counts.history ?? "—", "只历史新高"], [highMeta.asOf || "—", "行情截止"]],
      goLabel: "\u67E5\u770B\u699C\u5355",
      onOpen: onHighs
    }), React.createElement(ToolCard, {
      eyebrow: "SCREENING",
      title: "ETF \u540C\u6307\u6570\u7B5B\u9009",
      desc: "\u5168\u5E02\u573A\u53EF\u6BD4\u4EA7\u54C1\u6309\u8DDF\u8E2A\u6307\u6570\u805A\u5408\uFF0C\u6BD4\u8F83\u89C4\u6A21\u3001\u8D39\u7387\u3001\u6210\u4EA4\u4E0E\u6EA2\u4EF7\u3002",
      stats: [[overview.screenedRows || 0, "只入选产品"], [overview.uniqueIndices || 0, "个可比指数"], [filterAsOf, "快照日期"]],
      goLabel: "\u5F00\u59CB\u7B5B\u9009",
      onOpen: () => onScreen({})
    }), React.createElement(ToolCard, {
      eyebrow: "INDEX ENHANCEMENT",
      title: "\u6307\u6570\u589E\u5F3A",
      desc: "\u540C\u4E00\u6307\u6570\u3001\u540C\u4E00\u671F\u95F4\uFF0C\u5BF9\u7167\u4EF7\u683C\u6307\u6570\u6DA8\u8DCC\u5E45\u3001ETF \u573A\u5185\u6DA8\u8DCC\u5E45\u548C\u8D85\u989D\u3002",
      stats: [[window.etfSummary.enhancement.products, "只增强 ETF"], [window.etfSummary.enhancement.groups, "组有价格指数基准"], [window.etfSummary.enhancement.asOf, "数据截至"]],
      goLabel: "\u67E5\u770B\u6307\u589E",
      onOpen: onEnhancement
    })));
  }

  /* ---------- 04 方法与口径（折叠） ---------- */
  function MethodSection({
    data
  }) {
    const monthlySource = Object.values(data.strategies || {}).find(strategy => strategy.kind === "brokerage")?.sourceUrl;
    return React.createElement("section", {
      className: "v5-portal-section v11-method-section",
      "aria-labelledby": "v11-method-title"
    }, React.createElement("details", {
      className: "v11-method-details"
    }, React.createElement("summary", null, React.createElement("span", null, React.createElement("b", {
      id: "v11-method-title"
    }, "\u6570\u636E\u6765\u6E90\u4E0E\u65B9\u6CD5"), React.createElement("small", null, "\u5468\u5EA6\u81EA\u7B97\u56DE\u6D4B / \u6708\u5EA6\u5B98\u65B9\u5C55\u793A / \u7B5B\u9009\u5FEB\u7167\uFF0C\u4E09\u5957\u53E3\u5F84\u5206\u5F00\u5217\u793A"))), React.createElement("div", {
      className: "v11-method-body"
    }, React.createElement("div", {
      className: "v7-method-grid"
    }, React.createElement("article", null, React.createElement("span", null, "\u5468\u5EA6\u7B56\u7565"), React.createElement("h3", null, "\u7F51\u7AD9\u81EA\u7B97\u56DE\u6D4B"), React.createElement("p", null, "\u4F7F\u7528\u771F\u5B9E ETF \u884C\u60C5\u8FD8\u539F\u7B56\u7565\u8DEF\u5F84\uFF1B\u8C03\u4ED3\u65E5\u3001\u6301\u4ED3\u548C\u9A8C\u8BC1\u8BB0\u5F55\u89C1\u7B56\u7565\u8BE6\u60C5\u3002"), React.createElement("small", null, "\u56DE\u6D4B\u6570\u636E\u81F3 ", data.meta?.end || "—")), React.createElement("article", null, React.createElement("span", null, "\u6708\u5EA6\u7EC4\u5408"), React.createElement("h3", null, "\u673A\u6784\u5B98\u65B9\u5C55\u793A"), React.createElement("p", null, "\u56FD\u4FE1\u3001\u534E\u798F\u7684\u914D\u7F6E\u6743\u91CD\u4E0E\u4E1A\u7EE9\u6CBF\u7528\u5B98\u65B9\u5C55\u793A\uFF1B\u8D39\u7528\u4E0E\u6210\u4EA4\u89C4\u5219\u672A\u62AB\u9732\u3002"), monthlySource ? React.createElement("a", {
      href: monthlySource,
      target: "_blank",
      rel: "noreferrer"
    }, "\u67E5\u770B\u5B98\u65B9\u6765\u6E90 \u2197") : React.createElement("small", null, "\u5B98\u65B9\u6765\u6E90\u5F85\u8865\u5145")), React.createElement("article", null, React.createElement("span", null, "ETF \u4EA7\u54C1"), React.createElement("h3", null, "\u540C\u6307\u6570\u7B5B\u9009"), React.createElement("p", null, "\u4EA7\u54C1\u89C4\u6A21\u3001\u7EFC\u5408\u8D39\u7387\u300120 \u65E5\u6210\u4EA4\u989D\u3001\u5468\u6DA8\u8DCC\u4E0E\u6EA2\u4EF7\u7387\u5747\u4FDD\u7559\u539F\u59CB\u5FEB\u7167\u53E3\u5F84\u3002"), React.createElement("small", null, "\u7B5B\u9009\u5FEB\u7167 ", window.etfSummary.filter?.asOf || "—"))), React.createElement("p", {
      className: "v7-method-note"
    }, "\u4EC5\u4F9B\u7814\u7A76\u53C2\u8003\uFF0C\u4E0D\u6784\u6210\u4EA7\u54C1\u63A8\u8350\u6216\u6536\u76CA\u627F\u8BFA\u3002\u8DE8\u53E3\u5F84\u66F2\u7EBF\u4EC5\u7528\u4E8E\u8D70\u52BF\u89C2\u5BDF\uFF0C\u4E0D\u7528\u4E8E\u6536\u76CA\u6392\u540D\u3002"))));
  }

  /* ---------- 业绩对照 ---------- */
  function BrokerageSummary({
    strategies,
    allStrategies = false,
    embedded = false
  }) {
    const entries = Object.values(strategies || {}).filter(s => allStrategies || s.kind === "brokerage");
    if (!entries.length) return null;
    return React.createElement("section", {
      className: embedded ? "v8-comparison-metrics" : "panel panel-pad v7-brokerage-summary",
      "aria-label": allStrategies ? "四策略指标对照" : "国信与华福官方指标比较"
    }, !embedded && React.createElement(React.Fragment, null, React.createElement("div", {
      className: "v2-eyebrow"
    }, "MONTHLY PORTFOLIOS"), React.createElement("h2", null, "\u56FD\u4FE1\u4E0E\u534E\u798F \xB7 \u5B98\u65B9\u6307\u6807")), embedded && React.createElement("h3", null, "\u7B56\u7565\u6307\u6807"), React.createElement("p", {
      className: "muted small"
    }, "\u8868\u683C\u4FDD\u7559\u5404\u7B56\u7565\u539F\u59CB\u7EDF\u8BA1\u533A\u95F4\uFF1B\u7D2F\u8BA1\u6536\u76CA\u3001\u6700\u5927\u56DE\u64A4\u548C\u590F\u666E\u5BF9\u5E94\u5404\u884C\u6240\u5217\u533A\u95F4\u3002", embedded && "下方曲线统一到共同交易日，区间不同，末值可能与表格不同。"), React.createElement("div", {
      className: "metrics-scroll",
      tabIndex: "0",
      "aria-label": "\u53EF\u6A2A\u5411\u6EDA\u52A8\u7684\u7B56\u7565\u6307\u6807\u8868"
    }, React.createElement("table", {
      className: "metrics-table"
    }, React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", null, "\u7B56\u7565 / \u53E3\u5F84"), React.createElement("th", null, "\u8FD11\u6708"), React.createElement("th", null, "\u8FD13\u6708"), React.createElement("th", null, "\u8FD16\u6708"), React.createElement("th", null, "\u533A\u95F4\u7D2F\u8BA1\u6536\u76CA"), React.createElement("th", null, "\u6700\u5927\u56DE\u64A4"), React.createElement("th", null, "\u590F\u666E"), React.createElement("th", null, "\u7EDF\u8BA1\u533A\u95F4"))), React.createElement("tbody", null, entries.map(s => React.createElement("tr", {
      key: s.key
    }, React.createElement("td", null, React.createElement("strong", {
      style: {
        color: s.color
      }
    }, s.name), React.createElement("small", {
      className: "v8-metric-meta"
    }, s.kind === "brokerage" ? "月度 · 官方展示" : "周度 · 自算回测")), ["ret_1m", "ret_3m", "ret_6m", "total_ret", "max_dd"].map(k => React.createElement("td", {
      key: k,
      className: valueClass(s.metrics[k])
    }, fmtPct(s.metrics[k], 2))), React.createElement("td", null, typeof s.metrics.sharpe === "number" ? s.metrics.sharpe.toFixed(2) : "—"), React.createElement("td", null, React.createElement("span", {
      className: "v8-metric-date"
    }, s.period?.start || "—"), React.createElement("small", {
      className: "v8-metric-meta"
    }, "\u81F3 ", s.dataAsOf || s.period?.end || "—"))))))), React.createElement("p", {
      className: "muted small"
    }, "\u2014 \u8868\u793A\u672A\u63D0\u4F9B\u8BE5\u9879\u6307\u6807\uFF0C\u4E0D\u6309\u96F6\u8BA1\u7B97\u3002", React.createElement("a", {
      href: entries.find(s => s.sourceUrl)?.sourceUrl,
      target: "_blank",
      rel: "noreferrer"
    }, "\u56FD\u4FE1\u3001\u534E\u798F\u5B98\u65B9\u6570\u636E\u6765\u6E90 \u2197")));
  }

  /* ---------- 页面组装 ---------- */
  function PortalPage({
    data,
    onOpenResearch,
    onScreen,
    on6040,
    onHighs,
    onEnhancement
  }) {
    return React.createElement("main", {
      id: "main-content",
      className: "v2-main v2-portal",
      "data-screen-label": "\u603B\u89C8\u91CD\u6784\u7248 V11 \xB7 \u603B\u89C8"
    }, React.createElement(PortalHero, {
      data: data
    }), React.createElement(StrategyOverview, {
      strategies: data.strategies,
      onOpenResearch: onOpenResearch
    }), React.createElement(ConsensusSection, {
      strategies: data.strategies
    }), React.createElement("section", {
      className: "v5-portal-section",
      "aria-label": "\u56DB\u7B56\u7565\u4E1A\u7EE9\u5BF9\u7167"
    }, React.createElement(DeferredComparison, {
      strategies: data.strategies
    }, React.createElement(BrokerageSummary, {
      strategies: data.strategies,
      allStrategies: true,
      embedded: true
    }))), React.createElement(ToolsSection, {
      onScreen: onScreen,
      on6040: on6040,
      onHighs: onHighs,
      onEnhancement: onEnhancement
    }), React.createElement(MethodSection, {
      data: data
    }), React.createElement("footer", {
      className: "v2-footer"
    }, React.createElement("span", null, "ETF \u7814\u7A76\u5DE5\u5177\u7BB1 \xB7 \u603B\u89C8\u91CD\u6784\u7248 V11"), React.createElement("span", null, "\u5404\u7B56\u7565\u622A\u6B62\u65E5\u89C1\u5361\u7247\u4E0E\u8BE6\u60C5 \xB7 \u4EC5\u4F9B\u7814\u7A76\u53C2\u8003")));
  }
  window.ETFPortalV11 = {
    PortalPage,
    BrokerageSummary
  };
})();
/* app-v11.js */
const {
  useEffect,
  useMemo,
  useState
} = React;
const {
  adaptSnapshot,
  RebalancePanel,
  MetricsMatrix,
  fmtPct,
  valueClass
} = window.ETFComponents;
const {
  PortalPage: PortalPageV11,
  BrokerageSummary
} = window.ETFPortalV11;
function clone(value) {
  return JSON.parse(JSON.stringify(value || {}));
}
function normalizeHolding(item) {
  if (!item) return item;
  return {
    ...item,
    idx: item.idx || item.idx_name || ""
  };
}
function mergeSourceData(overviewSource, backtestSource, fixture) {
  const unified = clone(overviewSource);
  unified.meta = unified.meta || {};
  unified.meta.sources = ["策略总览", "双策略回测看板"];
  unified.strategies = unified.strategies || {};
  Object.assign(unified.strategies, clone(window.__brokerageData));
  Object.entries(unified.strategies).forEach(([key, strategy]) => {
    const research = clone(backtestSource?.[key] || (window.__monthlyResearch || window.etfSummary.monthly)[key] || strategy.research || {});
    strategy.research = research;
    strategy.generated = research.generated || unified.meta.generated;
    if (research.latest) {
      const addedCodes = new Set((research.latest.in || []).map(item => item.code));
      const derivedUnchanged = (research.holdings_now || strategy.holdingsNow || []).filter(item => !addedCodes.has(item.code));
      strategy.latestAdj = {
        date: research.latest.effective || strategy.latestAdj?.date || "",
        added: research.latest.in || strategy.latestAdj?.added || [],
        removed: research.latest.out || strategy.latestAdj?.removed || [],
        reason: research.latest.reason || strategy.latestAdj?.reason || ""
      };
      strategy.unchanged = derivedUnchanged.map(normalizeHolding);
    }
    const enrichedByCode = new Map((research.holdings_now || []).map(item => [item.code, normalizeHolding(item)]));
    strategy.holdingsNow = (strategy.holdingsNow || research.holdings_now || []).map(item => ({
      ...enrichedByCode.get(item.code),
      ...normalizeHolding(item)
    }));
  });
  return adaptSnapshot(unified, fixture);
}
function Logo() {
  return React.createElement("span", {
    className: "v2-logo",
    "aria-hidden": "true"
  }, React.createElement("i", null), React.createElement("i", null), React.createElement("i", null));
}
function Header({
  view,
  onNavigate,
  meta
}) {
  const monthlyStrategies = Object.values(window.__brokerageData || {});
  const monthlyConfigDate = monthlyStrategies.map(strategy => strategy.latestAdj?.date || "").sort().at(-1) || "—";
  return React.createElement("header", {
    className: "v2-header v3-header"
  }, React.createElement("div", {
    className: "v2-header-inner"
  }, React.createElement("button", {
    className: "v2-brand",
    type: "button",
    ...warmOnIntent("portal"),
    onClick: () => onNavigate("portal"),
    "aria-label": "\u8FD4\u56DE\u603B\u89C8"
  }, React.createElement(Logo, null), React.createElement("span", null, React.createElement("strong", null, "ETF \u7814\u7A76\u5DE5\u5177\u7BB1"), React.createElement("small", null, "\u7B56\u7565\u3001\u56DE\u6D4B\u4E0E\u7B5B\u9009\u5DF2\u6574\u5408"))), React.createElement("nav", {
    className: "v2-global-nav",
    "aria-label": "\u5168\u7AD9\u5BFC\u822A"
  }, React.createElement("button", {
    type: "button",
    "aria-current": view === "portal" ? "page" : undefined,
    ...warmOnIntent("portal"),
    onClick: () => onNavigate("portal")
  }, "\u603B\u89C8"), React.createElement("button", {
    type: "button",
    "aria-current": view === "research" ? "page" : undefined,
    ...warmOnIntent("research"),
    onClick: () => onNavigate("research")
  }, "\u7B56\u7565\u7814\u7A76"), React.createElement("button", {
    type: "button",
    "aria-current": view === "screen" ? "page" : undefined,
    ...warmOnIntent("screen"),
    onClick: () => onNavigate("screen")
  }, "ETF \u7B5B\u9009"), React.createElement("button", {
    type: "button",
    "aria-current": view === "6040" ? "page" : undefined,
    ...warmOnIntent("6040"),
    onClick: () => onNavigate("6040")
  }, "60/40 ETF"), React.createElement("button", {
    type: "button",
    "aria-current": view === "highs" ? "page" : undefined,
    ...warmOnIntent("highs"),
    onClick: () => onNavigate("highs")
  }, "ETF \u521B\u65B0\u9AD8"), React.createElement("button", {type:"button", "aria-current":view === "enhancement" ? "page" : undefined, onClick:() => onNavigate("enhancement")}, "指数增强"))));
}
function buildStrategyUsage(strategiesMap) {
  const usage = {};
  Object.entries(strategiesMap || {}).forEach(([key, strategy]) => {
    const addedCodes = new Set((strategy.latestAdj?.added || []).map(item => item.code).filter(Boolean));
    (strategy.holdingsNow || []).forEach(holding => {
      if (!holding.code) return;
      if (!usage[holding.code]) usage[holding.code] = [];
      usage[holding.code].push({
        key,
        name: strategy.name || "未命名策略",
        color: strategy.color,
        frequency: strategy.frequency || (strategy.kind === "brokerage" ? "月度" : "周度"),
        effectiveDate: strategy.latestAdj?.date || "",
        weight: holding.weight,
        isNew: addedCodes.has(holding.code)
      });
    });
  });
  return usage;
}
function resolveSeed(seed, rawFilterData) {
    const holdingCode = seed.origin?.holdingCode || "";
    const matchedProduct = holdingCode ? (rawFilterData.rows || []).find(item => item.code === holdingCode) : null;
    const trackingIndex = matchedProduct?.index || "";
    const peerCount = trackingIndex ? (rawFilterData.rows || []).filter(item => item.index === trackingIndex).length : 0;
    return (matchedProduct ? {
      ...seed,
      query: trackingIndex,
      origin: {
        ...seed.origin,
        trackingIndex,
        indexCode: rawFilterData.indexCodes?.[trackingIndex] || matchedProduct.indexCode || "",
        peerCount
      }
    } : seed);
}
function initialView() {
  const value = window.location.hash.slice(1);
  return ["portal","research","screen","6040","highs","enhancement"].includes(value) ? value : "portal";
}

function App() {
  const [view, setView] = useState(initialView);
  useEffect(() => {
    const syncView = () => {
      if (location.hash !== "#main-content") setView(initialView());
    };
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);
  useEffect(() => {
    history.replaceState(null, "", location.pathname + location.search + "#" + view);
  }, [view]);
  const fixture = useMemo(() => new URLSearchParams(window.location.search).get("fixture") || "current", []);
  const wait = useSection(view);
  const rawOverview = window.__data || {};
  const rawBacktest = window.__backtestData || window.etfSummary.weekly;
  const rawFilterData = window.__etfFilterData || window.etfSummary.filter;
  const rawHighData = window.__etfHighData || {};
  const data = useMemo(() => mergeSourceData(rawOverview, rawBacktest, fixture), [fixture, rawBacktest, window.__monthlyResearch]);
  const strategyUsage = useMemo(() => buildStrategyUsage(data.strategies), [data.strategies]);
  const keys = Object.keys(data.strategies || {});
  const [activeKey, setActiveKey] = useState(() => {
    try {
      const stored = localStorage.getItem("etf-overview-v7-strategy");
      return keys.includes(stored) ? stored : keys[0] || "";
    } catch {
      return keys[0] || "";
    }
  });
  const [pendingAnchor, setPendingAnchor] = useState("");
  const [seed, setScreenSeed] = useState({});
  const screenSeed = useMemo(() => resolveSeed(seed, rawFilterData), [seed, rawFilterData]);
  useEffect(() => {
    try {
      localStorage.setItem("etf-overview-v7-strategy", activeKey);
    } catch {}
  }, [activeKey]);
  useEffect(() => {
    if (wait) return;
    const frame = requestAnimationFrame(() => {
      if (pendingAnchor) {
        document.getElementById(pendingAnchor)?.scrollIntoView({
          block: "start"
        });
        setPendingAnchor("");
      } else window.scrollTo({
        top: 0,
        behavior: "instant"
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [view, pendingAnchor, !!wait]);
  const navigate = next => {
    setPendingAnchor("");
    if (view === next) window.scrollTo({
      top: 0,
      behavior: "smooth"
    });else setView(next);
  };
  const enterResearch = anchor => {
    setPendingAnchor(anchor || "");
    if (view !== "research") setView("research");
  };
  const openResearchFor = key => {
    setActiveKey(key);
    enterResearch("research-action");
  };
  const openScreen = (seed = {}) => {
    setScreenSeed(seed);
    navigate("screen");
  };
  return React.createElement("div", {
    className: "v2-app v3-app v4-app v5-app v6-app v7-app v8-app v9-app v11-app"
  }, React.createElement("a", {
    className: "skip-link",
    href: "#main-content"
  }, "\u8DF3\u5230\u4E3B\u8981\u5185\u5BB9"), React.createElement(Header, {
    view: view,
    onNavigate: navigate,
    meta: data.meta
  }), wait || (view === "portal" && React.createElement(PortalPageV11, {
    data: data,
    onOpenResearch: openResearchFor,
    onScreen: openScreen,
    on6040: () => navigate("6040"),
    onHighs: () => navigate("highs"), onEnhancement: () => navigate("enhancement")
  })), !wait && view === "research" && React.createElement(ResearchPage, {
    data: data,
    rawOverview: rawOverview,
    rawBacktest: rawBacktest,
    activeKey: activeKey,
    onStrategy: setActiveKey
  }), !wait && view === "screen" && React.createElement(window.ETFFilterV8.ETFFilterPage, {
    key: `${screenSeed.query || ""}-${screenSeed.industry || ""}-${screenSeed.origin?.holdingCode || ""}`,
    data: rawFilterData,
    source: window.__etfFilterSource,
    initialQuery: screenSeed.query || "",
    initialIndustry: screenSeed.industry || "",
    context: screenSeed.origin || null,
    strategyUsage: strategyUsage,
    onOpenResearch: openResearchFor
  }), !wait && view === "enhancement" && React.createElement(IndexEnhancementPage), !wait && view === "6040" && React.createElement(window.ETF6040V9.ETF6040Page, null), !wait && view === "highs" && React.createElement(window.ETFHighsV11.ETFHighsPage, {
    data: rawHighData
  }));
}
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App, null));
