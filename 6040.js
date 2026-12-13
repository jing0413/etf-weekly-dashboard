/* etf-6040-v12.js */
// etf-6040-v12.jsx · 60/40 ETF 策略分类版（strategy-first redesign）
// 由 deploy_dist 里的 V12 压缩组件还原为 JSX 源码，纳入正式构建流程。
// 挂载为 window.ETF6040V9，与 app-v11.jsx 的引用保持一致。

function ETF6040ValueV12({
  value,
  signed = true
}) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return React.createElement("span", {
      className: "v12-number"
    }, "\u2014");
  }
  const number = Number(value);
  const cls = number > 0 ? "positive" : number < 0 ? "negative" : "";
  return React.createElement("span", {
    className: `v9-return v12-number ${cls}`
  }, signed && number > 0 ? "+" : "", number.toFixed(2), "%");
}
function ETF6040CategoryV12(data, key) {
  return data.categories.find(item => item.key === key);
}
function ETF6040PortalEntryV12({
  onOpen
}) {
  const data = window.__etf6040Data;
  const leaders = [...data.products].sort((a, b) => b.ytd - a.ytd).slice(0, 3);
  return React.createElement("section", {
    className: "v5-portal-section v9-6040-entry",
    "aria-labelledby": "portal-6040-title"
  }, React.createElement("div", {
    className: "v9-entry-copy"
  }, React.createElement("div", {
    className: "v2-eyebrow"
  }, "CROSS-MARKET ETF SPECIAL"), React.createElement("h2", {
    id: "portal-6040-title"
  }, "\u6E2F\u80A1\u901A 60/40 ETF"), React.createElement("p", null, "13 \u53EA\u8DE8\u5E02\u573A ETF \u6309\u7B56\u7565\u6027\u8D28\u5206\u6210\u79D1\u6280\u3001\u7EA2\u5229\u4E0E\u73B0\u91D1\u6D41\u3001\u54D1\u94C3\u4E09\u7C7B\u3002"), React.createElement("div", {
    className: "v9-entry-stats"
  }, React.createElement("span", null, React.createElement("strong", null, data.products.length), "\u53EA\u4EA7\u54C1"), React.createElement("span", null, React.createElement("strong", null, data.categories.length), "\u7C7B\u7B56\u7565"), React.createElement("span", null, React.createElement("strong", null, data.findings[0].metric), "\u6536\u76CA\u9996\u5C3E\u5DEE"), React.createElement("span", null, React.createElement("strong", null, data.meta.asOf), "\u6570\u636E\u622A\u6B62")), React.createElement("button", {
    type: "button",
    className: "v9-entry-cta",
    onClick: onOpen
  }, "\u8FDB\u5165\u4E13\u9898\u6BD4\u8F83"), React.createElement("small", null, "\u5206\u7C7B\u53E3\u5F84\uFF1A\u7B56\u7565\u6027\u8D28\uFF0C\u800C\u975E\u5355\u7EAF\u6309\u5883\u5916\u5E02\u573A\u5212\u5206\u3002")), React.createElement("div", {
    className: "v9-entry-board",
    "aria-label": "\u5E74\u5185\u8868\u73B0\u524D\u4E09"
  }, React.createElement("div", {
    className: "v9-entry-board-head"
  }, React.createElement("span", null, "\u5E74\u5185\u8868\u73B0"), React.createElement("em", null, "\u6309\u7B56\u7565\u5206\u7C7B\u540E\u518D\u6BD4\u8F83")), leaders.map((item, index) => React.createElement("div", {
    className: "v9-entry-rank",
    key: item.code
  }, React.createElement("b", null, "0", index + 1), React.createElement("span", null, React.createElement("strong", null, item.name), React.createElement("small", null, item.code, " \xB7 ", ETF6040CategoryV12(data, item.category)?.label)), React.createElement(ETF6040ValueV12, {
    value: item.ytd
  }))), React.createElement("div", {
    className: "v12-entry-strategies"
  }, data.categories.map(category => React.createElement("div", {
    className: "v12-entry-strategy",
    key: category.key
  }, React.createElement("b", null, category.label), React.createElement("span", null, data.products.filter(item => item.category === category.key).length, " \u53EA"))))));
}
function ETF6040StrategyMapV12({
  data
}) {
  return React.createElement("section", {
    className: "v12-section v12-section-shell",
    "aria-labelledby": "v12-strategy-title"
  }, React.createElement("div", {
    className: "v12-section-head"
  }, React.createElement("div", null, React.createElement("div", {
    className: "v2-eyebrow"
  }, "STRATEGY MAP"), React.createElement("h2", {
    id: "v12-strategy-title"
  }, "\u4E09\u7C7B\u7B56\u7565\uFF0C\u4E09\u79CD\u7EC4\u5408\u89D2\u8272")), React.createElement("p", null, "\u540C\u6837\u662F 60/40 \u7ED3\u6784\uFF0C\u5883\u5916 40% \u7684\u8D44\u4EA7\u9009\u62E9\u4F1A\u8BA9\u6536\u76CA\u3001\u6CE2\u52A8\u548C\u56DE\u64A4\u8D70\u5411\u5B8C\u5168\u4E0D\u540C\u3002")), React.createElement("div", {
    className: "v12-strategy-grid"
  }, data.categories.map(category => {
    const products = data.products.filter(item => item.category === category.key);
    return React.createElement("article", {
      className: "v12-strategy-card",
      style: {
        "--strategy-color": category.color
      },
      key: category.key
    }, React.createElement("div", {
      className: "v12-strategy-card-head"
    }, React.createElement("span", null, category.en, " \xB7 ", category.role), React.createElement("strong", null, products.length)), React.createElement("h3", null, category.label), React.createElement("p", null, category.description), React.createElement("div", {
      className: "v12-strategy-metrics"
    }, React.createElement("div", null, React.createElement("small", null, "\u5E74\u5316\u6CE2\u52A8"), React.createElement("b", null, category.volatility)), React.createElement("div", null, React.createElement("small", null, "\u6700\u5927\u56DE\u64A4"), React.createElement("b", null, category.drawdown))), React.createElement("div", {
      className: "v12-strategy-codes"
    }, products.map(item => React.createElement("code", {
      key: item.code
    }, item.code.replace(".HK", "")))));
  })));
}
function ETF6040FindingsV12({
  findings
}) {
  return React.createElement("section", {
    className: "v12-section",
    "aria-labelledby": "v12-findings-title"
  }, React.createElement("div", {
    className: "v12-section-head"
  }, React.createElement("div", null, React.createElement("div", {
    className: "v2-eyebrow"
  }, "KEY FINDINGS"), React.createElement("h2", {
    id: "v12-findings-title"
  }, "\u6536\u76CA\u6BD4\u8F83\u7684\u4E09\u6761\u7ED3\u8BBA")), React.createElement("p", null, "\u5148\u770B\u5DEE\u5F02\u6765\u81EA\u54EA\u91CC\uFF0C\u518D\u770B\u98CE\u9669\u8C03\u6574\u540E\u7684\u8D28\u91CF\u548C\u53EF\u9A8C\u8BC1\u5468\u671F\u3002")), React.createElement("div", {
    className: "v12-findings"
  }, findings.map((finding, index) => React.createElement("article", {
    className: "v12-finding",
    key: finding.metric
  }, React.createElement("div", {
    className: "v12-finding-kicker"
  }, React.createElement("span", null, "0", index + 1), React.createElement("b", null, finding.metric)), React.createElement("h3", null, finding.title), React.createElement("p", null, finding.text)))));
}
function ETF6040TableV12({
  data
}) {
  const [sortKey, setSortKey] = React.useState("ytd");
  const [activeCategory, setActiveCategory] = React.useState("all");
  const sorter = (a, b) => {
    const av = a[sortKey],
      bv = b[sortKey];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    return sortKey === "vol" ? av - bv : bv - av;
  };
  const categories = activeCategory === "all" ? data.categories : data.categories.filter(item => item.key === activeCategory);
  const bestYtd = Math.max(...data.products.map(item => item.ytd).filter(Number.isFinite));
  const smallestDrawdown = Math.max(...data.products.map(item => item.drawdown).filter(Number.isFinite));
  return React.createElement("section", {
    className: "v12-comparison",
    "aria-labelledby": "v12-comparison-title"
  }, React.createElement("div", {
    className: "v12-section-head"
  }, React.createElement("div", null, React.createElement("div", {
    className: "v2-eyebrow"
  }, "PRODUCT COMPARISON"), React.createElement("h2", {
    id: "v12-comparison-title"
  }, data.products.length, " \u53EA ETF \u6309\u7B56\u7565\u5206\u7EC4")), React.createElement("p", null, "\u540C\u7C7B\u5148\u6BD4\u6536\u76CA\u4E0E\u98CE\u9669\uFF0C\u518D\u8DE8\u7C7B\u770B\u7EC4\u5408\u89D2\u8272\uFF0C\u907F\u514D\u628A\u4E0D\u540C\u6027\u8D28\u7684\u4EA7\u54C1\u6DF7\u5728\u4E00\u5F20\u6392\u884C\u699C\u91CC\u3002")), React.createElement("div", {
    className: "v12-table-tools"
  }, React.createElement("div", {
    role: "group",
    "aria-label": "\u7B56\u7565\u7C7B\u578B\u7B5B\u9009"
  }, [{
    key: "all",
    label: "全部策略"
  }, ...data.categories].map(item => React.createElement("button", {
    type: "button",
    "aria-pressed": activeCategory === item.key,
    onClick: () => setActiveCategory(item.key),
    key: item.key
  }, item.label))), React.createElement("label", null, "\u7EC4\u5185\u6392\u5E8F", React.createElement("select", {
    value: sortKey,
    onChange: event => setSortKey(event.target.value)
  }, React.createElement("option", {
    value: "week"
  }, "\u5468\u6DA8\u5E45"), React.createElement("option", {
    value: "ytd"
  }, "\u4ECA\u5E74\u4EE5\u6765"), React.createElement("option", {
    value: "vol"
  }, "\u5E74\u5316\u6CE2\u52A8\uFF08\u4F4E\u5230\u9AD8\uFF09"), React.createElement("option", {
    value: "drawdown"
  }, "\u6700\u5927\u56DE\u64A4\uFF08\u5C0F\u5230\u5927\uFF09"), React.createElement("option", {
    value: "scale"
  }, "\u89C4\u6A21")))), categories.map(category => {
    const rows = data.products.filter(item => item.category === category.key).sort(sorter);
    return React.createElement("section", {
      className: "v12-group",
      style: {
        "--strategy-color": category.color
      },
      key: category.key,
      "aria-labelledby": `v12-group-${category.key}`
    }, React.createElement("div", {
      className: "v12-group-head"
    }, React.createElement("div", null, React.createElement("h3", {
      id: `v12-group-${category.key}`
    }, category.label), React.createElement("b", null, rows.length, " \u53EA \xB7 ", category.role)), React.createElement("p", null, "\u6CE2\u52A8 ", category.volatility, " \xB7 \u56DE\u64A4 ", category.drawdown)), React.createElement("div", {
      className: "v12-table-scroll",
      tabIndex: "0",
      "aria-label": `${category.label} ETF 对比表`
    }, React.createElement("table", null, React.createElement("thead", null, React.createElement("tr", null, ["产品", "海外 40% 方向", "周涨幅", "今年以来", "成立以来", "年化波动", "最大回撤", "规模", "管理费率"].map(label => React.createElement("th", {
      key: label
    }, label)))), React.createElement("tbody", null, rows.map(item => React.createElement("tr", {
      className: item.focus ? "v12-focus-row" : undefined,
      key: item.code
    }, React.createElement("td", {
      className: "v12-product"
    }, React.createElement("strong", null, item.name), item.localHongKong && React.createElement("span", {
      className: "v12-product-badge"
    }, "\u6E2F\u80A1\u672C\u5730\u80A1"), item.focus && React.createElement("span", {
      className: "v12-focus-badge"
    }, "\u91CD\u70B9\u5173\u6CE8"), React.createElement("code", null, item.code), React.createElement("small", null, "\u6210\u7ACB ", item.inception)), React.createElement("td", null, React.createElement("div", {
      className: "v12-overseas-direction"
    }, item.overseas), React.createElement("small", {
      className: "v12-overseas-leaders"
    }, React.createElement("b", null, "\u4EE3\u8868\uFF1A"), item.leaders)), React.createElement("td", null, React.createElement(ETF6040ValueV12, {
      value: item.week
    })), React.createElement("td", {
      className: item.ytd === bestYtd ? "v12-metric-highlight" : undefined
    }, React.createElement(ETF6040ValueV12, {
      value: item.ytd
    }), item.ytd === bestYtd && React.createElement("span", {
      className: "v12-metric-badge v12-metric-badge--return"
    }, "\u5E74\u5185\u6536\u76CA\u6700\u9AD8")), React.createElement("td", null, React.createElement(ETF6040ValueV12, {
      value: item.since
    })), React.createElement("td", null, React.createElement(ETF6040ValueV12, {
      value: item.vol,
      signed: false
    })), React.createElement("td", {
      className: item.drawdown === smallestDrawdown ? "v12-metric-highlight" : undefined
    }, React.createElement(ETF6040ValueV12, {
      value: item.drawdown,
      signed: false
    }), item.drawdown === smallestDrawdown && React.createElement("span", {
      className: "v12-metric-badge v12-metric-badge--drawdown"
    }, "\u56DE\u64A4\u6700\u5C0F")), React.createElement("td", null, React.createElement("span", {
      className: "v12-number"
    }, item.scale.toFixed(2)), React.createElement("small", null, " \u4EBF\u6E2F\u5143")), React.createElement("td", null, React.createElement(ETF6040ValueV12, {
      value: item.fee,
      signed: false
    }))))))));
  }), React.createElement("div", {
    className: "v12-table-note"
  }, React.createElement("p", null, "\u6807\u8BB0\u6309\u5168\u90E8 13 \u53EA\u4EA7\u54C1\u6BD4\u8F83\uFF1A\u6536\u76CA\u770B\u4ECA\u5E74\u4EE5\u6765\uFF0C\u56DE\u64A4\u770B\u6700\u5927\u56DE\u64A4\u7EDD\u5BF9\u503C\u30023 \u6708\u6210\u7ACB\u7684\u4EA7\u54C1\u4EC5\u7EA6 8 \u4E2A\u6708\u5386\u53F2\uFF0C\"\u4ECA\u5E74\u4EE5\u6765\"\u7EA6\u7B49\u4E8E\"\u6210\u7ACB\u4EE5\u6765\"\u3002\u4E0D\u540C\u6210\u7ACB\u65E5\u7684\u7D2F\u8BA1\u6536\u76CA\u4E0D\u5B9C\u76F4\u63A5\u4F5C\u4E3A\u540C\u5468\u671F\u6392\u540D\u3002\u4EE3\u8868\u516C\u53F8\u6839\u636E\u57FA\u91D1\u7BA1\u7406\u4EBA\u6216\u6307\u6570\u7F16\u5236\u65B9\u516C\u5F00\u8D44\u6599\u6574\u7406\uFF0C\u5B9E\u9645\u6301\u4ED3\u4F1A\u968F\u8C03\u4ED3\u53D8\u5316\u3002"), React.createElement("span", null, data.meta.source)));
}
function ETF6040PageV12() {
  const data = window.__etf6040Data;
  return React.createElement("main", {
    id: "main-content",
    className: "v2-main v12-6040-page",
    "data-screen-label": "60/40 ETF \u7B56\u7565\u5206\u7C7B\u7248"
  }, React.createElement("header", {
    className: "v12-6040-hero"
  }, React.createElement("div", null, React.createElement("div", {
    className: "v2-kicker"
  }, "HK STOCK CONNECT \xB7 60/40 ETF"), React.createElement("h1", null, "\u5148\u770B\u7B56\u7565\uFF0C", React.createElement("br", null), "\u518D\u770B\u6536\u76CA\u3002"), React.createElement("p", null, data.meta.note)), React.createElement("aside", {
    className: "v12-hero-ledger",
    "aria-label": "\u4E13\u9898\u6838\u5FC3\u6570\u636E"
  }, React.createElement("div", null, React.createElement("span", null, "\u4EA7\u54C1\u6570\u91CF"), React.createElement("strong", null, data.products.length, " \u53EA")), React.createElement("div", null, React.createElement("span", null, "\u7B56\u7565\u7C7B\u578B"), React.createElement("strong", null, data.categories.length, " \u7C7B")), React.createElement("div", null, React.createElement("span", null, "\u5E74\u5185\u9996\u5C3E\u5DEE"), React.createElement("strong", null, data.findings[0].metric)), React.createElement("div", null, React.createElement("span", null, "\u6570\u636E\u622A\u81F3"), React.createElement("strong", null, data.meta.asOf)))), React.createElement(ETF6040TableV12, {
    data: data
  }), React.createElement("footer", {
    className: "v2-footer"
  }, React.createElement("span", null, "ETF \u7814\u7A76\u5DE5\u5177\u7BB1 \xB7 60/40 ETF \u7B56\u7565\u5206\u7C7B"), React.createElement("span", null, "\u57FA\u4E8E\u516C\u5F00\u6570\u636E\u7684\u5BA2\u89C2\u5206\u6790\uFF0C\u4E0D\u6784\u6210\u6295\u8D44\u5EFA\u8BAE")));
}
window.ETF6040V9 = {
  ETF6040PortalEntry: ETF6040PortalEntryV12,
  ETF6040Page: ETF6040PageV12
};
