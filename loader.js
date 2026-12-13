const pending = new Map();
const loaded = new Set();
const routes = {
  portal: [], comparison: ["charts"],
  research: ["charts", "research"], screen: ["screen"],
  enhancement: ["enhancement"], highs: ["highs"], "6040": ["6040"]
};
function loadAsset(name) {
  if (!pending.has(name)) {
    pending.set(name, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = window.etfFiles[name];
      script.onload = () => {
        loaded.add(name);
        resolve();
      };
      script.onerror = () => {
        pending.delete(name);
        script.remove();
        reject(new Error(name));
      };
      document.head.appendChild(script);
    }));
  }
  return pending.get(name);
}
function useSection(view) {
  const [failure, setFailure] = React.useState(null);
  const [attempt, retry] = React.useReducer(n => n + 1, 0);
  const [, refresh] = React.useReducer(n => n + 1, 0);
  const ready = routes[view].every(name => loaded.has(name));
  React.useEffect(() => {
    if (ready) return;
    let active = true;
    Promise.all(routes[view].map(loadAsset)).then(
      () => { if (active) refresh(); },
      () => { if (active) setFailure(view); }
    );
    return () => { active = false; };
  }, [view, ready, attempt]);
  if (ready) return null;
  return React.createElement("div", {role:"status", className:"etf-loading"},
    failure === view ? React.createElement("button", {onClick: () => {
      setFailure(null);
      retry();
    }}, "加载失败，点击重试") : view === "comparison" ? "正在加载业绩对照图…" : "正在加载栏目…");
}
function Comparison(props) {
  const wait = useSection("comparison");
  return wait || React.createElement(window.ETFPortalV5.PortalComparisonChart, props);
}
function DeferredComparison(props) {
  const ref = React.useRef(null);
  const [near, show] = React.useState(!window.IntersectionObserver || loaded.has("charts"));
  React.useEffect(() => {
    if (near) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) show(true);
    }, {rootMargin:"500px"});
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);
  return near ? React.createElement(Comparison, props) :
    React.createElement("div", {ref, style:{minHeight:360}, "aria-hidden":true});
}

// Begin fetching on a direct link or clear navigation intent, never on idle alone.
function warmOnIntent(view) {
  const warm = () => {
    if (navigator.connection?.saveData) return;
    routes[view].forEach(name => loadAsset(name).catch(() => {}));
  };
  return {onPointerEnter: warm, onFocus: warm};
}
const linkedView = location.hash.slice(1);
if (Object.hasOwn(routes, linkedView) && linkedView !== "comparison") {
  routes[linkedView].forEach(name => loadAsset(name).catch(() => {}));
}
