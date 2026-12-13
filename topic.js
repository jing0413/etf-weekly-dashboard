/* data-6040.js */
window.__etf6040Data = {
  meta: {
    title: "13 只港股通 60/40 ETF",
    asOf: "2026-12-11",
    source: "Wind；规模与费率、收益与风险指标截至 2026-12-11",
    note: "这里的 60/40 不是传统股债配置，而是香港上市、以港股为主并配置约四成境外股票的跨市场 ETF。页面按策略性质分为红利与现金流、哑铃、科技三类。"
  },
  categories: [
    {key:"income", label:"红利 / 现金流类", en:"INCOME & CASH FLOW", role:"防御底仓", color:"#178267", volatility:"11%–13%", drawdown:"5%–12%", description:"以高股息、低波与自由现金流为核心，海外端覆盖美国、亚太与日本现金流资产。"},
    {key:"barbell", label:"哑铃类", en:"BARBELL", role:"攻守双驱动", color:"#c46b2b", volatility:"12%–29%", drawdown:"9%–20%", description:"港股高息承担防御，海外成长或亚洲科技提供弹性，把两类驱动放进同一只产品。"},
    {key:"tech", label:"科技类", en:"TECH GROWTH", role:"进攻弹性", color:"#4b63d3", volatility:"21%–35%", drawdown:"29%–39%", description:"港股端配置恒生科技或科技主题股，海外端聚焦美股科技七巨头、AI 算力或韩国存储链。"}
  ],
  findings: [
    {metric:"60.31pp", title:"年内收益首尾差距超过 60 个百分点", text:"3441 年内上涨 30.86%，3489 下跌 29.45%。差异主要来自境外 40% 配置方向，而不是“是否跨境”本身。"},
    {metric:"2.8", title:"风险调整后，3428 与 3441 最突出", text:"以 2% 无风险利率计算，3428 与 3441 年内夏普约 2.8 和 2.7；对应 Calmar 约 3.9 和 5.1。"},
    {metric:"85.8%", title:"3441 提供唯一较长的可验证记录", text:"其跟踪指数过去两年累计上涨 85.8%，最大回撤约 13%，年化波动约 11.7%，兼具收益、低波动与长样本。"}
  ],
  products: [
    {code:"3441.HK", name:"南方东西精选", category:"income", overseas:"美国自由现金流", leaders:"苹果 · 微软 · 博通", localHongKong:true, focus:true, inception:"2025-03-31", week:-1.38, ytd:29.79, oneYear:32.34, since:73.83, vol:11.23, drawdown:-8.16, scale:35.83, fee:0.99},
    {code:"3473.HK", name:"南方亚洲科技股息", category:"barbell", overseas:"中国台湾 / 日本 / 韩国 / 新加坡", leaders:"台积电 · 三星电子 · SK海力士", localHongKong:true, inception:"2026-03-27", week:null, ytd:17.39, oneYear:null, since:17.39, vol:28.61, drawdown:-19.91, scale:4.89, fee:0.99},
    {code:"3483.HK", name:"易方达亚太高股息", category:"income", overseas:"日本、澳大利亚", leaders:"必和必拓 · 日本电信电话 · 日本烟草", focus:true, inception:"2025-09-26", week:-1.18, ytd:8.81, oneYear:13.59, since:17.40, vol:13.13, drawdown:-11.41, scale:5.23, fee:0.50},
    {code:"3428.HK", name:"GX国寿港美", category:"barbell", overseas:"美国大型非金融", leaders:"苹果 · 英伟达 · 微软", inception:"2026-03-27", week:-3.39, ytd:9.72, oneYear:null, since:5.99, vol:14.06, drawdown:-9.23, scale:7.58, fee:0.75},
    {code:"3488.HK", name:"惠理港美红利低波", category:"income", overseas:"美国低波红利", leaders:"礼来 · Visa · 苹果", focus:true, inception:"2026-03-27", week:-0.50, ytd:7.58, oneYear:null, since:5.24, vol:10.97, drawdown:-5.08, scale:10.19, fee:0.90},
    {code:"3477.HK", name:"平安东西精选", category:"barbell", overseas:"美国大盘股", leaders:"英伟达 · 苹果 · 微软", inception:"2025-09-09", week:-0.87, ytd:-4.36, oneYear:-1.43, since:-1.05, vol:11.87, drawdown:-11.45, scale:6.10, fee:0.55},
    {code:"3535.HK", name:"南方港日现金流", category:"income", overseas:"日本现金流", leaders:"本田汽车 · 佳能 · 软银", inception:"2026-03-27", week:-0.95, ytd:-5.71, oneYear:null, since:-7.44, vol:11.68, drawdown:-11.22, scale:5.03, fee:0.99},
    {code:"3431.HK", name:"南方港韩科技", category:"tech", overseas:"韩国半导体", leaders:"SK Square · 三星电机 · SK海力士", inception:"2025-09-25", week:-0.45, ytd:0.19, oneYear:-1.19, since:-2.01, vol:35.33, drawdown:-38.91, scale:7.20, fee:0.99},
    {code:"3169.HK", name:"嘉实科技50", category:"tech", overseas:"美国科技", leaders:"英伟达 · 微软 · 苹果", inception:"2026-03-06", week:-0.23, ytd:-18.45, oneYear:null, since:-16.66, vol:22.85, drawdown:-28.63, scale:4.11, fee:0.99},
    {code:"3140.HK", name:"华夏港美AI", category:"tech", overseas:"美国 AI", leaders:"苹果 · 微软 · 英伟达", inception:"2026-03-18", week:-1.51, ytd:-21.30, oneYear:null, since:-24.39, vol:25.31, drawdown:-30.71, scale:4.32, fee:0.90},
    {code:"3406.HK", name:"平安科技精选", category:"tech", overseas:"美国科技", leaders:"苹果 · 英伟达 · Alphabet", inception:"2025-09-09", week:-0.59, ytd:-25.66, oneYear:-23.93, since:-27.80, vol:20.97, drawdown:-29.67, scale:4.93, fee:0.55},
    {code:"3442.HK", name:"南方港美科技", category:"tech", overseas:"美国科技七巨头", leaders:"苹果 · 微软 · 亚马逊", inception:"2025-03-31", week:-0.15, ytd:-26.74, oneYear:-25.21, since:-14.96, vol:21.48, drawdown:-31.14, scale:5.44, fee:0.99},
    {code:"3489.HK", name:"易方达AI", category:"tech", overseas:"全球 AI 精选", leaders:"英伟达 · 美光科技 · 博通", inception:"2025-09-26", week:-2.97, ytd:-30.95, oneYear:-29.66, since:-36.24, vol:27.39, drawdown:-38.67, scale:3.81, fee:0.90}
  ]
};

