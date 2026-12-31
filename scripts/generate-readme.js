/**
 * generate-readme.js
 *
 * Reads data/airports.json and generates README.md, README-SIMPLE.md,
 * and airport-data-derived docs such as docs/blacklist.md.
 * Run after sync-from-astro.js to update derived documentation with latest data.
 *
 * Usage: node scripts/generate-readme.js [--dry-run]
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { appendLicenseAndDisclosure, LICENSE_ANCHOR } from './license-disclosure.js';

import { recommendationRating, ratingReview, ratingReviewDate } from './airport-ratings.js';

const RISK_WATCH_ANCHOR = 'risk-watch';
const DEFUNCT_ANCHOR = 'defunct-list';
const RISK_WATCH_TOKEN = /暂停推荐|高危观察|风险观察|观察中|不要新购|连带观察|停续费观察|维持暂缓|完全不能用|谨慎新购|升级维护|^观察$|^观察[·・]/;

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const JSON_PATH = join(ROOT, 'data', 'airports.json');
const REPO_PATH = 'everett7623/airport-recommendations';
const REPO_URL = `https://github.com/${REPO_PATH}`;
const LEGACY_VISITOR_ID = 'everett7623.airport-recommendations-2026';

function resolveDisplayYear(version) {
  const year = String(version || '').slice(0, 4);
  return /^\d{4}$/.test(year) && Number(year) >= 2027 ? year : '2027';
}

// 本期编辑推荐的排序与展示文案；直达链接从同步数据读取。
const FIXED_FEATURED_AIRPORTS = [
  {
    name: 'COCODUCK VPN',
    positioning: 'No.1 性价比主力',
    lineType: 'IEPL 专线 / BGP',
    pricing: '**¥17/月**（100GB）',
    description: '专线月付门槛低，日常刷网页、看视频的首选中端主力。',
  },
  {
    name: '肯の机',
    positioning: 'No.2 硬核直连主力',
    lineType: 'CN2 GIA / 9929 / CMIN2（VLESS）',
    pricing: '**¥35~40/月**（100GB）',
    description: '三网顶级优化直连，晚高峰延迟低、丢包少，适合游戏与代码玩家。',
  },
  {
    name: 'Fastlink',
    positioning: 'No.3 亲民老牌',
    lineType: 'BGP 入口 / IPLC',
    pricing: '**¥20/月**（100GB）',
    description: '老牌大厂，月付门槛亲民，适合预算有限但想要稳定日常过渡的用户。',
  },
  {
    name: '喵喵网络',
    positioning: 'No.4 最佳防失联备用',
    lineType: 'Hysteria2 协议直连',
    pricing: '**¥20 一次性**（100GB 不限时）',
    description: '新协议暴力抗封锁，流量永久不过期，强烈推荐作为防失联的第二备用。',
  },
  {
    name: 'Viking Links',
    positioning: 'No.5 大流量/家庭合租',
    lineType: '专线 + 优化直连',
    pricing: '**¥72/月**（500GB）或季付 ¥118',
    description: '单月总价略高但给足 500GB，每 GB 均摊极便宜，适合 4K 影音与多设备。',
  },
  {
    name: 'MESL',
    positioning: 'No.6 进阶专线',
    lineType: 'IEPL 纯专线',
    pricing: '**¥49~50/月**（120~200GB）',
    description: '正规高规格专线，晚高峰稳定性强，适合对画质与连通率有进阶要求的用户。',
  },
  {
    name: '网际快车',
    positioning: 'No.7 超低门槛尝鲜',
    lineType: 'Vless / Hysteria2',
    pricing: '**免费试用 / ¥6.8 起**（20GB）',
    description: '门槛极低支持试用，但节点与流量规格较小，仅适合轻度网页浏览。',
  },
  {
    name: 'TAG',
    positioning: 'No.8 全球全能冷门库',
    lineType: 'IEPL 专线（Shadowsocks）',
    pricing: '**¥114/月**（500GB）或季付 ¥185',
    description: '节点覆盖 190+ 国家和地区，流媒体与特殊地区首选，但价格昂贵适合极客。',
  },
  {
    name: 'ImmTelecom',
    positioning: 'No.9 唯云系高品质专线',
    lineType: '唯云 IEPL/IPLC 专线',
    pricing: '**约 ¥70+/月**（500GB 起）',
    description: '线路品质优秀但基本以大容量起售，总支出较高，面向高端散客与小团队。',
  },
  {
    name: 'WgetCloud',
    positioning: 'No.10 商务溢价机皇',
    lineType: 'BGP 专线（Trojan/SS）',
    pricing: '**¥79~99/月**（基础版需长周期）',
    description: '线路稳定性顶尖，但无平价轻量包，普通个人用户自费购买意愿较低。',
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function log(msg, level = 'info') {
  const prefix = { info: '  ℹ', ok: '  ✅', warn: '  ⚠️', err: '  ❌', header: '\n📌' }[level] || '  ·';
  console.log(`${prefix} ${msg}`);
}

function listNames(airports = [], count = 2, fallback = '-') {
  const names = airports.slice(0, count).map(a => a?.name).filter(Boolean);
  return names.length ? names.join('、') : fallback;
}

function stripAirportSuffix(title) {
  return title.replace(/机场$/, '');
}

const CATEGORY_ANCHORS = {
  free_trial: 'category-free-trial',
  budget: 'category-budget',
  balanced: 'category-balanced',
  premium: 'category-premium',
  payAsYouGo: 'category-pay-as-you-go',
};
const NO_AFF_ANCHOR = 'category-no-aff';
const DISCLAIMER_ANCHOR = 'disclaimer';

function categoryAnchor(key) {
  return CATEGORY_ANCHORS[key] || `category-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

function getAllAirports(data) {
  return [...new Map([
    ...Object.values(data.categories || {}).flatMap(c => c.airports || []),
    ...(data.no_aff || []),
    ...(data.directory_only || []),
  ].map(a => [a.name, a])).values()];
}

function getDefunctAirports(data) {
  return Array.isArray(data.defunct) ? data.defunct : [];
}

function isRiskWatchAirport(airport) {
  const tokens = [...(airport.tags || []), ...(airport.features || [])];
  return tokens.some(token => RISK_WATCH_TOKEN.test(String(token || '').trim()));
}

function riskWatchPriority(airport) {
  const tokens = [...(airport.tags || []), ...(airport.features || [])].map(token => String(token || '').trim());
  if (tokens.some(token => /高危观察|不要新购|完全不能用/.test(token))) return 0;
  if (tokens.some(token => /暂停推荐|停续费观察|维持暂缓|升级维护/.test(token))) return 1;
  if (tokens.some(token => token === '观察' || /风险观察|观察中|连带观察|观察[·・]|谨慎新购/.test(token))) return 2;
  const review = ratingReview(airport);
  if (review?.status === '暂停推荐') return 1;
  if (review?.status === '观察中') return 2;
  return 3;
}

function effectiveStars(airport) {
  const review = ratingReview(airport);
  if (!review || review.stars === null) return -1;
  const stars = airport.isUnderMaintenance ? Math.min(review.stars, 2) : review.stars;
  return Number.isInteger(stars) ? stars : -1;
}

/** 口碑优先：非风险 > 星级高 > 编辑精选 > 名称。风险条目在混排列表中一律置后。 */
function compareByReputation(left, right) {
  const leftRisk = Number(isRiskWatchAirport(left));
  const rightRisk = Number(isRiskWatchAirport(right));
  if (leftRisk !== rightRisk) return leftRisk - rightRisk;
  const starDiff = effectiveStars(right) - effectiveStars(left);
  if (starDiff) return starDiff;
  const pickDiff = Number(Boolean(right.isEditorPick)) - Number(Boolean(left.isEditorPick));
  if (pickDiff) return pickDiff;
  return String(left.name || '').localeCompare(String(right.name || ''), 'zh-CN');
}

function sortByReputation(airports = []) {
  return [...airports].sort(compareByReputation);
}

function getRiskWatchAirports(data) {
  return getAllAirports(data)
    .filter(isRiskWatchAirport)
    .sort((left, right) => (
      effectiveStars(right) - effectiveStars(left)
      || riskWatchPriority(right) - riskWatchPriority(left)
      || String(left.name).localeCompare(String(right.name), 'zh-CN')
    ));
}

function getNormalIndexAirports(data) {
  return sortByReputation(getAllAirports(data).filter(airport => !isRiskWatchAirport(airport)));
}

function riskWatchSummary(airport) {
  const review = ratingReview(airport);
  if (review?.reason) return review.reason;
  if (airport.review?.verdict) return airport.review.verdict;
  const description = String(airport.description || '').trim();
  if (!description) return '暂无摘要';
  return description.length > 80 ? `${description.slice(0, 80)}…` : description;
}

function appendIndexRow(lines, airport) {
  const name = airport.isUnderMaintenance ? `${airport.name} ⚠️` : airport.name;
  const streamOk = airport.tags?.some(t => /流媒体|解锁|原生|Netflix/i.test(t)) || airport.features?.some(f => /流媒体|解锁|原生|Netflix/i.test(f)) ? '✅' : '❓';
  const chatGptOk = airport.tags?.some(t => /AI|ChatGPT|GPT/i.test(t)) || airport.features?.some(f => /AI|ChatGPT|GPT/i.test(f)) || airport.description?.includes('ChatGPT') ? '✅' : '❓';
  const tags = (airport.tags || []).slice(0, 3).map(t => `\`${t}\``).join(' ');
  const stars = recommendationRating(airport);
  const link = airport.url ? `[直达](${airport.url})` : '-';
  lines.push(`| **${name}** | ${airport.lineType || '-'} | ${airport.pricing || '-'} | 流媒体 ${streamOk} · ChatGPT ${chatGptOk} | ${tags} | ${stars} | ${reviewLink(airport)} | ${link} |`);
}

function generateRiskWatchSection(data) {
  const riskAirports = getRiskWatchAirports(data);
  const lines = [
    `<a id="${RISK_WATCH_ANCHOR}"></a>`,
    '',
    '## ⚠️ 风险观察与暂停推荐',
    '',
    '> 从完整索引拆出的独立风险区。条目仍可能保留官网入口供核对，**不等于推荐购买**；观察记录也不能直接写成已确认跑路。恢复需人工复查订阅、节点和售后，不会因官网可访问自动回正。',
    '',
  ];
  if (!riskAirports.length) {
    lines.push('当前同步数据没有进入风险观察或暂停推荐的服务商。');
    lines.push('');
    lines.push('---');
    lines.push('');
    return lines;
  }
  lines.push(`当前 ${riskAirports.length} 家：本区已后置；区内仍按相对口碑（星级）优先，同星级再按风险轻重排列。观察记录不等于已确认跑路。`);
  lines.push('');
  lines.push('| 机场 | 推荐度 | 风险摘要 | 测评 | 官网 |');
  lines.push('|---|---|---|---|---|');
  for (const airport of riskAirports) {
    const link = airport.url ? `[直达](${airport.url})` : '-';
    lines.push(`| **${markdownCell(airport.name)}** | ${recommendationRating(airport)} | ${markdownCell(riskWatchSummary(airport))} | ${reviewLink(airport)} | ${link} |`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  return lines;
}

function generateDefunctSection(data, { detailed = true } = {}) {
  const defunctAirports = getDefunctAirports(data);
  const lines = [
    `<a id="${DEFUNCT_ANCHOR}"></a>`,
    '',
    '## ⛔ 下架与跑路记录',
    '',
    '> 来自 VPSKnow 同步的正式 `defunct` 名单。已确认跑路、停止导流或明确不再推荐的服务商列在这里；**不要再充值续费**。完整说明与自查建议见 [风险控制指南](docs/blacklist.md)。',
    '',
  ];
  if (!defunctAirports.length) {
    lines.push('当前同步数据未标记正式下架服务商。');
    lines.push('');
    lines.push('---');
    lines.push('');
    return lines;
  }
  if (detailed) {
    lines.push('| 名称 | 下架时间 | 线路类型 | 原价 | 原因 |');
    lines.push('|---|---|---|---|---|');
    for (const item of defunctAirports) {
      lines.push(`| **${markdownCell(item.name)}** | ${markdownCell(item.defunctDate)} | ${markdownCell(item.lineType)} | ${markdownCell(item.pricingWas)} | ${markdownCell(item.note)} |`);
    }
  } else {
    lines.push(defunctAirports.map(item => `**${item.name}**（${item.defunctDate || '日期待核'}）`).join(' · '));
    lines.push('');
    lines.push(`详情见 [docs/blacklist.md](docs/blacklist.md)。`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  return lines;
}

const ACCESS_TYPE_LABELS = {
  universal: '通用订阅',
  dedicated: '专用客户端',
  both: '通用订阅 + 专用客户端',
};

function accessTypeLabel(accessType, fallback = '待核对') {
  return ACCESS_TYPE_LABELS[accessType] || fallback;
}

function markdownCell(value) {
  return String(value ?? '-')
    .replace(/\r?\n/g, '<br>')
    .replace(/\|/g, '\\|');
}

// 按同步源分类顺序选取代表机场，每家的价格与名称一一对应。
function generateQuickSelectionGuide(data, detailPath = '') {
  const cats = data.categories;
  const groups = [
    { scene: '🆓 先测试后购买', type: '免费试用', airports: cats.free_trial?.airports, count: 2, anchor: categoryAnchor('free_trial') },
    { scene: '💰 预算有限（学生党）', type: '入门经济', airports: cats.budget?.airports, count: 3, anchor: categoryAnchor('budget') },
    { scene: '⚡ 日常使用（看剧、办公）', type: '性价比均衡', airports: cats.balanced?.airports, count: 3, anchor: categoryAnchor('balanced') },
    { scene: '👔 商务办公（专线候选）', type: '高端专线', airports: cats.premium?.airports, count: 2, anchor: categoryAnchor('premium') },
    { scene: '📦 轻度使用（备用）', type: '按量计费', airports: cats.payAsYouGo?.airports, count: 2, anchor: categoryAnchor('payAsYouGo') },
    { scene: '🔗 无AFF / 低AFF备选', type: '无AFF / 低AFF', airports: data.no_aff, count: 2, anchor: NO_AFF_ANCHOR },
  ];
  const lines = [
    '## ⚡ 快速选择指南',
    '',
    '**按使用场景初筛，先核对套餐再试用：**',
    '',
    `> 数据版本：${markdownCell(data.version || '未知日期')}；代表机场与价格随 VPSKnow 每日同步更新，按源分类顺序展示。`,
    '',
    '| 使用场景 | 推荐类型 | 参考价格（逐家对应） | 代表机场 | 详情 |',
    '|---------|---------|---------|---------|---------|',
  ];
  for (const group of groups) {
    const airports = sortByReputation(group.airports || [])
      .filter(a => !a.isUnderMaintenance && !isRiskWatchAirport(a))
      .slice(0, group.count);
    if (!airports.length) continue;
    const prices = airports.map(a => `${markdownCell(a.name)}：${markdownCell(a.pricing || '见详情')}`).join('<br>');
    const names = airports.map(a => markdownCell(a.name)).join('<br>');
    lines.push(`| ${group.scene} | ${group.type} | ${prices} | ${names} | [查看](${detailPath}#${group.anchor}) |`);
  }
  lines.push('');
  lines.push('> 一次性购买不等于永久有效，请核对对应套餐的有效期与流量重置规则。游戏用途需另测目标区服延迟和丢包。');
  return lines;
}

// 分类详情与无 AFF 区共用参数布局，长简介放在表格外。
function generateAirportDetails(airport) {
  const lines = [];
  if (airport.url) {
    lines.push(`**🔗 官网：** [直达](${airport.url})`);
    lines.push('');
  }
  lines.push('| 参数 | 说明 |');
  lines.push('|:---|:---|');
  lines.push(`| **价格** | ${markdownCell(airport.pricing || '待核对')} |`);
  lines.push(`| **线路** | ${markdownCell(airport.lineType || '待核对')} |`);
  lines.push(`| **接入** | ${accessTypeLabel(airport.accessType)} |`);
  lines.push(`| **优惠** | ${airport.coupon ? `\`${markdownCell(airport.coupon)}\`` : '未提供'} |`);
  lines.push(`| **特点** | ${markdownCell(airport.features?.length ? airport.features.join('，') : '未提供')} |`);
  lines.push(`| **推荐** | ${recommendationRating(airport)} |`);
  if (airport.review?.url) {
    const meta = [airport.review.status, airport.review.updated ? `更新 ${airport.review.updated}` : ''].filter(Boolean).join(' · ');
    lines.push(`| **测评** | [${markdownCell(airport.review.title || '查看测评')}](${airport.review.url})${meta ? `（${markdownCell(meta)}）` : ''} |`);
  }
  if (airport.description) {
    lines.push('');
    lines.push(`**简介：** ${airport.description}`);
  }
  if (airport.tags?.length) {
    lines.push('');
    lines.push(`**标签：** ${airport.tags.map(tag => `\`${tag}\``).join(' ')}`);
  }
  return lines;
}

function reviewLink(airport, label = '测评') {
  return airport.review?.url ? `[${label}](${airport.review.url})` : '-';
}

// 已测评机场索引：后置于推荐正文；口碑（星级）优先，风险观察条目排在表尾。
function generateReviewIndex(data) {
  const reviewed = getAllAirports(data).filter(a => a.review?.url);
  if (!reviewed.length) return [];
  const sorted = [...reviewed].sort((left, right) => {
    const reputation = compareByReputation(left, right);
    if (reputation) return reputation;
    return String(right.review?.updated || '').localeCompare(String(left.review?.updated || ''));
  });
  const lines = [
    '## 📝 已测评机场索引',
    '',
    `> 收录 ${getAllAirports(data).length} 家中已有 ${reviewed.length} 家完成 VPSKnow 实测并发布测评（随每日同步更新）。本表后置展示，并按口碑星级优先；风险观察条目排在表尾。未测评不等于不推荐，只是暂无实测记录。`,
    '',
    '| 机场 | 测评状态 | 测评结论 | 测评更新 | 测评 | 官网 |',
    '|---|---|---|---|---|---|',
  ];
  for (const a of sorted) {
    const official = a.url ? `[直达](${a.url})` : '-';
    lines.push(`| **${markdownCell(a.name)}** | ${markdownCell(a.review.status || '已测评')} | ${markdownCell(a.review.verdict || '-')} | ${markdownCell(a.review.updated || '-')} | ${reviewLink(a, '看测评')} | ${official} |`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  return lines;
}

function generateRiskFeedbackEntry() {
  return [
    '## 🛡️ 风险反馈入口',
    '',
    '遇到具体节点、订阅或客户端故障，请提交 [🛠️ 机场问题 / 故障反馈](https://github.com/everett7623/airport-recommendations/issues/new?template=service-issue.md)；官网失联、退款失败或疑似停止运营，请提交 [🚨 疑似跑路 / 下架报告](https://github.com/everett7623/airport-recommendations/issues/new?template=delist-report.md)。一次超时不等于跑路，未核实的 Issue 不代表项目结论。',
    '',
    '- [提交服务问题](https://github.com/everett7623/airport-recommendations/issues/new?template=service-issue.md)',
    '- [提交疑似跑路/下架报告](https://github.com/everett7623/airport-recommendations/issues/new?template=delist-report.md)',
    '- [查看风险反馈 Issue](https://github.com/everett7623/airport-recommendations/issues?q=is%3Aissue+label%3A%22%E2%9A%A0%EF%B8%8F+%E9%A3%8E%E9%99%A9%E5%8F%8D%E9%A6%88%22)',
    `- [查看风险观察区](#${RISK_WATCH_ANCHOR})`,
    `- [查看下架与跑路记录](#${DEFUNCT_ANCHOR})`,
    '- [查看已核实下架名单](docs/blacklist.md)',
    '- [查看评分与证据规则](docs/methodology.md)',
    '',
    '---',
    '',
  ];
}

// ─── Data Loading ────────────────────────────────────────────────────────────

function loadData() {
  try {
    const raw = readFileSync(JSON_PATH, 'utf-8');
    const stripped = raw.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    return JSON.parse(stripped);
  } catch (e) {
    log(`Failed to parse ${JSON_PATH}: ${e.message}`, 'err');
    log('Run scripts/sync-from-astro.js first, or check for JSON syntax errors.', 'info');
    process.exit(1);
  }
}

// ─── README.md Generator ─────────────────────────────────────────────────────

function generateFullReadme(data) {
  const cats = data.categories;
  const allAirports = getAllAirports(data);
  const defunctAirports = getDefunctAirports(data);

  const lines = [];

  const displayYear = resolveDisplayYear(data.version);
  const dateStr = data.version || `${displayYear}-01`;

  // Header
  lines.push(`# 机场推荐清单（${displayYear}）｜免费试用 / 性价比 / 专线 / 按量计费`);
  lines.push('');
  lines.push(`![GitHub last commit](https://img.shields.io/github/last-commit/${REPO_PATH})`);
  lines.push(`![Stars](https://img.shields.io/github/stars/${REPO_PATH}?style=social)`);
  lines.push(`![Forks](https://img.shields.io/github/forks/${REPO_PATH}?style=social)`);
  lines.push(`![Included](https://img.shields.io/badge/Included-${allAirports.length}%20Airports-informational)`);
  lines.push(`![Data](https://img.shields.io/badge/Data-${encodeURIComponent(dateStr)}-blue)`);
  lines.push(`![Visitors](https://visitor-badge.laobi.icu/badge?page_id=${LEGACY_VISITOR_ID})`);
  lines.push('[![许可证：CC BY-NC-SA 4.0](https://img.shields.io/badge/license-CC_BY--NC--SA_4.0-lightgrey)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)');
  lines.push('');
  lines.push('> **📌 本项目定位：** 机场推荐索引与筛选工具 | 覆盖免费试用、入门经济、性价比、高端专线、按量计费等全类型 | 支持关键词搜索与标签筛选 | 每日自动同步 VPSKnow 数据');
  lines.push('> 如果这个项目对你有帮助，请点个 Star ⭐ 支持一下！');
  lines.push('>');
  lines.push('> 💡 **更全的图文评测、实时测速数据与优惠活动请访问：** [VPSKnow.com/airport-recommendations](https://www.vpsknow.com/airport-recommendations)');
  lines.push('');
  lines.push('![OG Preview](public/og-image.svg)');
  lines.push('');
  lines.push(`**关键词：** 机场推荐、VPN推荐、科学上网、翻墙工具、梯子推荐、SS机场、V2Ray机场、Trojan机场、IPLC专线、IEPL专线、流媒体解锁、Netflix机场、ChatGPT节点、稳定机场、高速机场、${displayYear}机场推荐`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // TOC — 推荐正文在前；已测评、风险观察、下架与反馈入口后置。
  lines.push('## 📋 目录导航');
  lines.push('');
  lines.push('- [📢 最新活动与公告](#-最新活动与公告)');
  lines.push('- [⚡ 快速选择指南](#-快速选择指南)');
  lines.push('- [🏆 本期主推机场](#-本期主推机场)');
  for (const [key, cat] of Object.entries(cats)) {
    lines.push(`- [${cat.icon} ${cat.title}](#${categoryAnchor(key)})`);
  }
  if (data.no_aff?.length) lines.push(`- [🔗 无AFF / 纯净推荐](#${NO_AFF_ANCHOR})`);
  lines.push('- [📊 完整服务商索引](#-完整服务商索引)');
  lines.push('- [📝 已测评机场索引](#-已测评机场索引)');
  lines.push(`- [⚠️ 风险观察与暂停推荐](#${RISK_WATCH_ANCHOR})`);
  lines.push(`- [⛔ 下架与跑路记录](#${DEFUNCT_ANCHOR})`);
  lines.push('- [🛡️ 风险反馈入口](#-风险反馈入口)');
  lines.push('- [📚 使用教程](#-使用教程)');
  lines.push('- [❓ 常见问题](#-常见问题)');
  lines.push(`- [📄 许可与利益披露](#${LICENSE_ANCHOR})`);
  lines.push('- [⚠️ 免责声明](#disclaimer)');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Keep only a short tip up front; detailed risk entry is deferred.
  lines.push('> ⚠️ **风险提示：** 机场行业存在停服/跑路风险，建议**优先月付**，避免大额年付。同时备用 2–3 个机场互为容灾。详见后置的 [风险观察](#' + RISK_WATCH_ANCHOR + ')、[下架记录](#' + DEFUNCT_ANCHOR + ') 与 [风险控制指南](docs/blacklist.md)。');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Latest update
  lines.push('## 📢 最新活动与公告');
  lines.push('');
  lines.push(`### ${dateStr} 更新`);
  lines.push(`- ✅ **同步：** 与 [VPSKnow.com](https://www.vpsknow.com/airport-recommendations) 机场推荐数据同步更新。`);
  const changes = data.last_sync_changes;
  const changeVersion = changes?.version && changes.version !== dateStr ? `（${changes.version}）` : '';
  if (changes?.added?.length) {
    lines.push(`- 🆕 **新增${changeVersion}：** ${changes.added.join('、')}。`);
  }
  if (changes?.renamed?.length) {
    lines.push(`- 🏷️ **更名${changeVersion}：** ${changes.renamed.map(item => `${item.from} → ${item.to}`).join('；')}。`);
  }
  if (changes?.adjusted?.length) {
    lines.push(`- 🔄 **调整${changeVersion}：** ${changes.adjusted.join('、')} 的资料、分类或运营状态已更新。`);
  }
  for (const note of (changes?.notes || [])) {
    lines.push(`- ⚠️ **状态调整${changeVersion}：** ${note}。`);
  }
  if (changes?.removed?.length) {
    lines.push(`- 🧹 **清理${changeVersion}：** ${changes.removed.join('、')} 已移出推荐目录。`);
  }
  if (changes?.defunctAdded?.length) {
    lines.push(`- ⛔ **新增下架${changeVersion}：** ${changes.defunctAdded.join('、')}。`);
  }
  if (changes?.defunctRemoved?.length) {
    lines.push(`- ♻️ **恢复收录${changeVersion}：** ${changes.defunctRemoved.join('、')} 已移出正式下架记录。`);
  }
  if (defunctAirports.length) {
    const defunctNames = defunctAirports.map(d => d.name).join('、');
    lines.push(`- ⛔ **当前正式下架记录：** ${defunctNames}。`);
  }
  lines.push('');
  lines.push('👉 **查看完整评测与详细图文教程：[VPSKnow 机场推荐榜单](https://www.vpsknow.com/airport-recommendations)**（实时更新，内容更全）');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Quick selection guide
  lines.push(...generateQuickSelectionGuide(data));
  lines.push('');
  lines.push('---');
  lines.push('');

  // 本期编辑推荐
  lines.push('## 🏆 本期主推机场');
  lines.push('');
  lines.push('以下按大众读者的使用场景与购买门槛排序。');
  lines.push('');
  lines.push('- **日常主力高性价比**：选 **COCODUCK**（月付 17 元）或 **Fastlink**（月付 20 元）。');
  lines.push('- **延迟与晚高峰追求**：选 **肯の机**（三网直连天花板）或 **MESL**（纯专线）。');
  lines.push('- **常备防失联**：买一个 **喵喵网络**（20 元一次性不限时按量）作为主线波动时的救急备用。');
  lines.push('');
  lines.push('| 排序与定位 | 机场名称 | 类型/协议 | 起步价与规格 | 核心特点与定位描述 | 链接 |');
  lines.push('|---|---|---|---|---|---|');
  const airportByName = new Map(allAirports.map(a => [String(a.name || '').trim().toLowerCase(), a]));
  for (const featured of FIXED_FEATURED_AIRPORTS) {
    const a = airportByName.get(featured.name.trim().toLowerCase());
    if (!a) continue;
    const link = a.url ? `[直达](${a.url})` : '-';
    lines.push(`| **${markdownCell(featured.positioning)}** | **${markdownCell(featured.name)}** | ${markdownCell(featured.lineType)} | ${markdownCell(featured.pricing)} | ${markdownCell(featured.description)} | ${link} |`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');

  // Per-category detailed sections
  for (const [key, cat] of Object.entries(cats)) {
    lines.push(`<a id="${categoryAnchor(key)}"></a>`);
    lines.push('');
    lines.push(`## ${cat.icon} ${cat.title}`);
    lines.push('');
    lines.push(`**${cat.description}**`);
    lines.push('');

    sortByReputation(cat.airports).forEach((a, i) => {
      const badges = [];
      if (a.isNew) badges.push('🆕');
      if (a.isEditorPick) badges.push('🏆');
      if (a.isUnderMaintenance) badges.push('(⚠️ 维护提示)');
      const badgeStr = badges.length ? ' ' + badges.join(' ') : '';

      lines.push(`### ${i + 1}. ${a.name}${badgeStr}`);
      lines.push('');
      lines.push(...generateAirportDetails(a));
      // SKYLUMO cross-reference
      if (a.name === 'SKYLUMO' && key === 'budget' && cats.payAsYouGo) {
        lines.push('');
        lines.push(`> 💡 SKYLUMO 同时提供 [按量计费不限时流量包](#${categoryAnchor('payAsYouGo')})，适合作为备用机场。`);
      }
      lines.push('');
      lines.push('---');
      lines.push('');
    });

    // VPSKnow CTA after each category
    const vpsCta = `> 🔗 **更多${stripAirportSuffix(cat.title)}机场评测 →** [VPSKnow 机场推荐榜单](https://www.vpsknow.com/airport-recommendations)`;
    lines.push(vpsCta);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  // No-AFF section
  if (data.no_aff?.length) {
    lines.push(`<a id="${NO_AFF_ANCHOR}"></a>`);
    lines.push('');
    lines.push('## 🔗 无AFF / 纯净推荐');
    lines.push('');
    lines.push('**不含推广返利的独立推荐，业界公认的高品质选择**');
    lines.push('');
    lines.push('> 以下机场均为独立收录，点击链接**不含任何返利代码**，适合关注隐私或希望自行评估的用户。');
    lines.push('');

    for (const a of sortByReputation(data.no_aff)) {
      lines.push(`### ${a.name}`);
      lines.push('');
      lines.push(...generateAirportDetails(a));
      lines.push('');
      lines.push('---');
      lines.push('');
    }
  }

  // Full index + deferred review / risk / defunct blocks.
  const normalIndexAirports = getNormalIndexAirports(data);
  const riskWatchAirports = getRiskWatchAirports(data);
  lines.push('## 📊 完整服务商索引');
  lines.push(`> 星级复核：${ratingReviewDate}；公开证据评分，非本次节点实测。无AFF不加分。逐家理由与来源见 [评分复核](docs/ratings-review.md)。`);
  lines.push('');
  lines.push(`**正常收录 ${normalIndexAirports.length} 家，按口碑星级优先排列。** 已测评索引、风险观察 ${riskWatchAirports.length} 家与正式下架 ${defunctAirports.length} 家已后置到下方独立板块，支持 Ctrl+F 页面搜索。`);
  lines.push('');
  lines.push('| 机场名称 | 线路类型 | 最低价格 | 流媒体 / ChatGPT | 核心特色 | 推荐度 | 测评 | 官网 |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const airport of normalIndexAirports) appendIndexRow(lines, airport);

  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(...generateReviewIndex(data));
  lines.push(...generateRiskWatchSection(data));
  lines.push(...generateDefunctSection(data, { detailed: true }));
  lines.push(...generateRiskFeedbackEntry());

  // Client download section
  lines.push('## 📚 使用教程');
  lines.push('');
  lines.push('### 客户端下载');
  lines.push('');
  lines.push('- **Windows:** [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases) / [V2RayN](https://github.com/2dust/v2rayN/releases)');
  lines.push('- **macOS:** [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases)  / [Surge](https://nssurge.com/)');
  lines.push('- **iOS:** Shadowrocket（小火箭）/ Quantumult X');
  lines.push('- **Android:** [Clash Meta for Android](https://github.com/MetaCubeX/ClashMetaForAndroid/releases) / [v2rayNG](https://github.com/2dust/v2rayNG/releases)');
  lines.push('');
  lines.push('### 配置教程');
  lines.push('');
  lines.push('详细配置教程请查看对应开源指引或：[docs/client-setup.md](docs/client-setup.md)');
  lines.push('进阶排障与协议兼容性：[进阶指南](docs/advanced.md) · [协议说明](docs/protocols.md)。技术核验日期见各文档，与机场数据版本独立。');
  lines.push('');
  lines.push('> 🔗 **全平台客户端下载与保姆级配置教程 →** [VPSKnow 教程中心](https://www.vpsknow.com/guides)');
  lines.push('');
  lines.push('---');
  lines.push('');

  // FAQ section
  lines.push('## ❓ 常见问题');
  lines.push('');
  const faqPool = (airports = []) => sortByReputation(airports).filter(a => !isRiskWatchAirport(a));
  const freeTrialNames = listNames(faqPool(cats.free_trial?.airports), 2, '免费试用区机场');
  const budgetNames = listNames(faqPool(cats.budget?.airports), 2, '入门经济型机场');
  const balancedNames = listNames(faqPool(cats.balanced?.airports), 2, '性价比均衡机场');
  const premiumNames = listNames(faqPool(cats.premium?.airports), 3, '高端专线机场');
  const payAsYouGoNames = listNames(faqPool(cats.payAsYouGo?.airports), 2, '按量计费机场');
  const faqs = [
    ['Q1: 如何选择适合自己的机场？', `根据使用场景选择：新手先试用${freeTrialNames}；预算有限选${budgetNames}；日常主力选${balancedNames}；商务办公选${premiumNames}；轻度使用或备用选${payAsYouGoNames}。`],
    ['Q2: IPLC/IEPL 专线是什么？', 'IPLC/IEPL 是线路服务术语，机场标签不能单独证明端到端专线或性能保障；BGP 是路由协议。实际稳定性和速度应在自己的网络与时间段验证，详见 FAQ。'],
    ['Q3: 机场会不会跑路？', '优先选择运营时间长的老牌机场，购买月付套餐避免大额年付，同时备用2-3个机场互为容灾。'],
    ['Q4: 协议怎么选？', '先确认服务商参数、客户端内核和网络条件兼容。Hysteria 2 需要 UDP 通路；VLESS/REALITY、Trojan 与 AnyTLS 各有配置要求，不能按协议名称保证速度或抗封锁能力。参见 [协议与兼容性](docs/protocols.md)。'],
  ];
  for (const [q, a] of faqs) {
    lines.push(`### ${q}`);
    lines.push('');
    lines.push(`**A:** ${a}`);
    lines.push('');
  }
  lines.push('完整FAQ请查看：[docs/faq.md](docs/faq.md)');
  lines.push('');
  lines.push('> 🔗 **详细图文教程与客户端配置指南 →** [VPSKnow 教程中心](https://www.vpsknow.com/guides)');
  lines.push('');
  lines.push('---');
  lines.push('');

  appendLicenseAndDisclosure(lines, { includeAnchor: true });

  // Disclaimer
  lines.push(`<a id="${DISCLAIMER_ANCHOR}"></a>`);
  lines.push('');
  lines.push('## ⚠️ 免责声明');
  lines.push('');
  lines.push('1. 本项目仅供学习交流使用，请遵守当地法律法规。');
  lines.push('2. 使用代理服务仅用于学习、工作和娱乐等合法用途。');
  lines.push('3. 本项目不对任何机场的服务质量、稳定性负责。');
  lines.push('4. 机场存在行业特殊的停服或跑路风险，建议购买月付套餐。');
  lines.push('5. 请勿用于任何违法犯罪活动。');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Update log
  lines.push('## 📝 更新日志');
  lines.push('');
  lines.push('查看完整更新日志：[CHANGELOG.md](docs/changelog.md)');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Related links
  lines.push('## 🔗 相关链接');
  lines.push('');
  lines.push('- [VPSKnow 官网](https://www.vpsknow.com)');
  lines.push('- [机场推荐详细页](https://www.vpsknow.com/airport-recommendations)');
  lines.push('- [VPS推荐](https://www.vpsknow.com/vps-recommendations)');
  lines.push('- [VPS 推荐清单（GitHub 同步仓库）](https://github.com/everett7623/vps-recommendations)');
  lines.push('- [IP工具箱](https://www.vpsknow.com/ip-check)');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Star CTA
  lines.push('## ⭐ 支持项目');
  lines.push('');
  lines.push('如果这个列表成功帮到你规避了盲区，请点个 Star ⭐ 支持一下！');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Keywords footer
  lines.push(`**关键词标签：** \`机场推荐\` \`VPN推荐\` \`科学上网\` \`翻墙\` \`梯子推荐\` \`SS机场\` \`SSR机场\` \`V2Ray机场\` \`Trojan机场\` \`IPLC专线\` \`IEPL专线\` \`流媒体解锁\` \`Netflix机场\` \`Disney+机场\` \`ChatGPT节点\` \`TikTok解锁\` \`稳定机场\` \`高速机场\` \`性价比机场\` \`免费试用机场\` \`按量计费机场\` \`${displayYear}机场推荐\``);
  lines.push('');

  return lines.join('\n');
}

// ─── README-SIMPLE.md Generator ───────────────────────────────────────────────

function generateSimpleReadme(data) {
  const cats = data.categories;
  const allAirports = getAllAirports(data);
  const defunctAirports = getDefunctAirports(data);

  const lines = [];

  const displayYear = resolveDisplayYear(data.version);

  lines.push(`# 🚀 ${displayYear} 最新稳定高速机场推荐 | 科学上网梯子指南`);
  lines.push('');
  lines.push(`![GitHub last commit](https://img.shields.io/github/last-commit/${REPO_PATH})`);
  lines.push(`![Stars](https://img.shields.io/github/stars/${REPO_PATH}?style=social)`);
  lines.push(`![Included](https://img.shields.io/badge/Included-${allAirports.length}%20Airports-informational)`);
  lines.push(`![Data](https://img.shields.io/badge/Data-${encodeURIComponent(data.version || displayYear)}-blue)`);
  lines.push(`![Visitors](https://visitor-badge.laobi.icu/badge?page_id=${LEGACY_VISITOR_ID})`);
  lines.push('');
  lines.push('> **⚠️ 前言：** 本项目为科研、外贸、开发人员提供网络加速服务推荐。请遵守当地法律法规。**机场有跑路风险，建议优先月付。**');
  lines.push('>');
  lines.push(`> 📖 **完整版（${allAirports.length} 家机场详细评测）：** [README.md](README.md) | 🌐 **实时测速与图文详解：** [VPSKnow.com](https://www.vpsknow.com/airport-recommendations)`);
  lines.push('>');
  const riskWatchAirports = getRiskWatchAirports(data);
  const normalIndexAirports = getNormalIndexAirports(data);
  lines.push(`> 🔄 **数据同步：** ${data.version || '未知日期'} 已同步 VPSKnow，当前正常收录 ${normalIndexAirports.length} 家；风险观察 ${riskWatchAirports.length} 家；正式下架 ${defunctAirports.length} 家。`);
  lines.push(`> 🛡️ **风险反馈：** [提交服务问题](${REPO_URL}/issues/new?template=service-issue.md) · [提交疑似跑路/下架](${REPO_URL}/issues/new?template=delist-report.md) · [风险观察](#${RISK_WATCH_ANCHOR}) · [下架记录](#${DEFUNCT_ANCHOR}) · [完整名单](docs/blacklist.md)`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // Quick selection guide
  lines.push(...generateQuickSelectionGuide(data, 'README.md'));
  lines.push('');
  lines.push('---');
  lines.push('');

  // Top picks
  lines.push('## 🏆 核心推荐（闭眼入）');
  lines.push('');
  lines.push('| 机场 | 线路 | 接入方式 | 价格 | 一句话总结 | 直达 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  const picks = sortByReputation(getAllAirports(data).filter(a => a.isEditorPick && !isRiskWatchAirport(a)));
  for (const a of picks) {
    const shortDesc = (a.description || '').slice(0, 40);
    const link = a.url ? `[官网](${a.url})` : '-';
    lines.push(`| **${a.name}** | ${a.lineType || '-'} | ${accessTypeLabel(a.accessType)} | ${a.pricing || '-'} | ${shortDesc}... | ${link} |`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');

  // Full index — risk-watch airports move to the dedicated section below.
  lines.push('## 📊 完整索引（Ctrl+F 搜索）');
  lines.push(`> 星级复核：${ratingReviewDate}；公开证据评分，非本次节点实测。逐家理由见 [评分复核](docs/ratings-review.md)。`);
  lines.push('');
  lines.push(`正常收录 ${normalIndexAirports.length} 家，按口碑星级优先；风险观察与下架名单后置。`);
  lines.push('');
  lines.push('| 机场名称 | 线路类型 | 接入方式 | 最低价格 | 流媒体 | ChatGPT | 推荐度 | 测评 | 直达 |');
  lines.push('|---------|---------|---------|---------|-------|---------|-------|------|------|');
  for (const a of normalIndexAirports) {
    const name = a.isUnderMaintenance ? `${a.name} ⚠️` : a.name;
    const streamOk = a.tags?.some(t => /流媒体|解锁|原生|Netflix/i.test(t)) || a.features?.some(f => /流媒体|解锁|原生|Netflix/i.test(f)) ? '✅' : '❓';
    const chatOk = a.tags?.some(t => /AI|ChatGPT|GPT/i.test(t)) || a.features?.some(f => /AI|ChatGPT|GPT/i.test(f)) || a.description?.includes('ChatGPT') ? '✅' : '❓';
    const stars = recommendationRating(a);
    const link = a.url ? `[进入](${a.url})` : '-';
    lines.push(`| **${name}** | ${a.lineType || '-'} | ${accessTypeLabel(a.accessType)} | ${a.pricing || '-'} | ${streamOk} | ${chatOk} | ${stars} | ${reviewLink(a)} | ${link} |`);
  }
  lines.push('');

  // Maintenance warnings
  const maintAirports = normalIndexAirports.filter(a => a.isUnderMaintenance);
  if (maintAirports.length) {
    const warnings = maintAirports.map(a => `${a.name} 部分节点维护中`).join('；');
    lines.push(`> ⚠️ **注意：** ${warnings}。详见 [完整 README](README.md)。`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(...generateRiskWatchSection(data));
  lines.push(...generateDefunctSection(data, { detailed: false }));

  // Clients
  lines.push('## 📚 客户端与教程');
  lines.push('');
  lines.push('- **Windows:** [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases)');
  lines.push('- **macOS:** [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases)');
  lines.push('- **Android:** [Clash Meta](https://github.com/MetaCubeX/ClashMetaForAndroid)');
  lines.push('- **iOS:** Shadowrocket（美区）/ Quantumult X');
  lines.push('- **详细教程：** [docs/client-setup.md](docs/client-setup.md) | [VPSKnow 指导中心](https://www.vpsknow.com/guides)');
  lines.push(`- **服务问题：** [提交机场问题/故障](${REPO_URL}/issues/new?template=service-issue.md)`);
  lines.push(`- **疑似跑路：** [提交跑路/下架报告](${REPO_URL}/issues/new?template=delist-report.md) | [已核实下架名单](docs/blacklist.md)`);
  lines.push('');
  lines.push('---');
  lines.push('');

  appendLicenseAndDisclosure(lines);

  // Disclaimer
  lines.push('## ⚠️ 免责声明');
  lines.push('');
  lines.push('本项目仅供学习交流，请遵守当地法律。不对任何机场服务质量负责，建议购买月付套餐降低风险。');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Footer
  lines.push('<p align="center">');
  lines.push('  ⭐ 如果对你有帮助，请点亮 Star！<br>');
  lines.push(`  📖 <a href="README.md">查看完整版（${allAirports.length}机场详细评测）</a> | 🌐 <a href="https://www.vpsknow.com/airport-recommendations">VPSKnow 实时榜单</a>`);
  lines.push('</p>');
  lines.push('');
  lines.push(`**关键词：** \`机场推荐\` \`VPN推荐\` \`科学上网\` \`梯子\` \`SS机场\` \`V2Ray\` \`Trojan\` \`IPLC专线\` \`流媒体解锁\` \`Netflix\` \`ChatGPT\` \`${displayYear}\``);
  lines.push('');

  return lines.join('\n');
}

// ─── docs/blacklist.md Generator ───────────────────────────────────────────────

function generateBlacklist(data) {
  const cats = data.categories || {};
  const defunctAirports = getDefunctAirports(data);
  const primaryPool = [
    ...(cats.balanced?.airports || []),
    ...(cats.premium?.airports || []),
  ];
  const primaryExamples = primaryPool.filter(a => a.isEditorPick).slice(0, 3);
  const backupExamples = [
    ...(cats.payAsYouGo?.airports || []).slice(0, 2),
    ...(data.no_aff || []).slice(0, 1),
  ];
  const primaryText = listNames(primaryExamples, 3, '当前 README 中的性价比/高端专线推荐');
  const backupText = listNames(backupExamples, 3, '当前 README 中的按量计费或无 AFF 备选');

  const lines = [];

  lines.push('# ⛔ 已下架服务商记录（Delisted / Not Recommended）');
  lines.push('');
  lines.push('> **说明：**');
  lines.push('> 本页面用于记录 VPSKnow 当前同步数据中标记为 `defunct` 的服务商。');
  lines.push('> 机场行业变化快，部分服务商可能因停止运营、长期不可用、口碑下降等原因被移出榜单。');
  lines.push('> README 另有独立的 [下架与跑路记录](../README.md#defunct-list)；仍在观察、尚未写入本名单的条目见 [风险观察与暂停推荐](../README.md#risk-watch)。');
  lines.push('>');
  lines.push('> ⚠️ 本页面不构成任何法律意义上的指控，仅为公开信息整理与用户风险提示。');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## ✅ 下架标准（触发任意一条即移除）');
  lines.push('');
  lines.push('- 长期无法访问 / 节点持续不可用（≥30天）');
  lines.push('- 用户反馈大量异常扣费/封号');
  lines.push('- 运营团队失联，公告长期不更新');
  lines.push('- 频繁更换域名且无合理说明');
  lines.push('- 被社区普遍认为风险过高');
  lines.push('- 出现严重隐私或安全争议');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 📌 当前 VPSKnow 同步下架名单');
  lines.push('');
  lines.push(`> 数据版本：\`${data.version || 'unknown'}\`。本表由 \`data/airports.json\` 的顶层 \`defunct\` 自动生成。`);
  lines.push('');
  if (defunctAirports.length) {
    lines.push('| 名称 | 下架时间 | 线路类型 | 原价 | 原因 |');
    lines.push('|------|----------|---------|------|------|');
    for (const d of defunctAirports) {
      lines.push(`| **${markdownCell(d.name)}** | ${markdownCell(d.defunctDate)} | ${markdownCell(d.lineType)} | ${markdownCell(d.pricingWas)} | ${markdownCell(d.note)} |`);
    }
  } else {
    lines.push('当前 VPSKnow 同步数据未标记失联/下架服务商。');
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 🔍 用户如何自查机场风险？');
  lines.push('');
  lines.push('在购买前建议检查：');
  lines.push('');
  lines.push('### 1）是否支持月付');
  lines.push('- 月付是风险最低的选择');
  lines.push('- 避免一次性大额年付');
  lines.push('');
  lines.push('### 2）是否有公开社区讨论');
  lines.push('- V2EX / Reddit / Telegram 群组');
  lines.push('- 是否存在大量负面投诉');
  lines.push('');
  lines.push('### 3）运营是否透明');
  lines.push('- 是否长期更新公告');
  lines.push('- 是否有明确工单/客服渠道');
  lines.push('');
  lines.push('### 4）是否提供试用');
  lines.push('- 支持试用的机场一般更可信');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## ✅ 最佳风险控制策略（强烈建议）');
  lines.push('');
  lines.push('- 主力机场优先选择月付专线或当前 README 中的性价比/高端专线推荐');
  lines.push('- 备用机场优先选择按量计费、不限时流量或无 AFF 备选');
  lines.push('- 永远不要只依赖单一机场');
  lines.push('');
  lines.push('推荐组合示例（随 `data/airports.json` 自动更新）：');
  lines.push('');
  lines.push(`- 主力：${primaryText}`);
  lines.push(`- 备用：${backupText}`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## ⚠️ 免责声明');
  lines.push('');
  lines.push('- 本记录仅供用户参考');
  lines.push('- 服务质量随时可能变化');
  lines.push('- 建议所有用户自行测试后决定');
  lines.push('- 本项目不承担任何损失责任');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(`**最后更新：** ${data.version || 'unknown'}`);
  lines.push('');

  return lines.join('\n');
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const check = args.includes('--check');

  if (dryRun && check) {
    log('Use either --dry-run or --check, not both.', 'err');
    process.exit(1);
  }

  log('Derived Docs Generator', 'header');

  if (!existsSync(JSON_PATH)) {
    log(`airports.json not found at ${JSON_PATH}. Run sync-from-astro.js first.`, 'err');
    process.exit(1);
  }

  const data = loadData();
  log(`Loaded v${data.version} — ${Object.keys(data.categories).length} categories`);

  // Generate
  const fullReadme = generateFullReadme(data);
  const simpleReadme = generateSimpleReadme(data);
  const blacklist = generateBlacklist(data);
  const displayYear = resolveDisplayYear(data.version);
  const ogPath = join(ROOT, 'public', 'og-image.svg');
  const ogContent = existsSync(ogPath)
    ? readFileSync(ogPath, 'utf-8')
        .replace(/机场推荐清单 \d{4}/g, `机场推荐清单 ${displayYear}`)
        .replace(/\d{4} 年精选/g, `${displayYear} 年精选`)
    : null;

  const outputs = [
    [join(ROOT, 'README.md'), fullReadme],
    [join(ROOT, 'README-SIMPLE.md'), simpleReadme],
    [join(ROOT, 'docs', 'blacklist.md'), blacklist],
    ...(ogContent ? [[ogPath, ogContent]] : []),
  ];

  if (check) {
    const stale = outputs
      .filter(([path, content]) => !existsSync(path) || readFileSync(path, 'utf-8').replace(/\r\n/g, '\n') !== content.replace(/\r\n/g, '\n'))
      .map(([path]) => path.slice(ROOT.length + 1));

    if (stale.length) {
      for (const path of stale) log(`${path} is out of date`, 'err');
      log('Run npm run generate and commit the regenerated files.', 'info');
      process.exit(1);
    }

    log('Generated documentation is up to date', 'ok');
    return;
  }

  if (dryRun) {
    log('DRY RUN — would write:', 'header');
    log(`  README.md: ${fullReadme.length} bytes`);
    log(`  README-SIMPLE.md: ${simpleReadme.length} bytes`);
    log(`  docs/blacklist.md: ${blacklist.length} bytes`);
    return;
  }

  writeFileSync(join(ROOT, 'README.md'), fullReadme);
  log(`Wrote README.md (${fullReadme.length} bytes)`, 'ok');

  writeFileSync(join(ROOT, 'README-SIMPLE.md'), simpleReadme);
  log(`Wrote README-SIMPLE.md (${simpleReadme.length} bytes)`, 'ok');

  writeFileSync(join(ROOT, 'docs', 'blacklist.md'), blacklist);
  log(`Wrote docs/blacklist.md (${blacklist.length} bytes)`, 'ok');

  if (ogContent) {
    writeFileSync(ogPath, ogContent);
    log(`Synced public/og-image.svg year -> ${displayYear}`, 'ok');
  }

  log('\n✅ Derived documentation generation complete!', 'ok');
}

main();

