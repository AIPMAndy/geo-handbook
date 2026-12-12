(() => {
  'use strict';
  const start = document.querySelector('#first-task');
  if (!start) return;
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const meta = document.documentElement;
  const languageKey = 'geo-handbook/locale';
  const query = new URLSearchParams(location.search);
  const valid = value => ['zh','en'].includes(value) && value;
  let saved;
  try { saved = localStorage.getItem(languageKey); } catch {}
  const preferred = (navigator.languages || [navigator.language]).find(s => /^(en|zh)\b/i.test(s));
  let lang = valid(query.get('lang')) || valid(saved) || (/^zh/i.test(preferred || navigator.language) ? 'zh' : 'en');
  const say = (cn,en) => lang === 'en' ? en : cn;
  const menu = one('.deck-menu');
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  document.addEventListener('click', e => {
    if(!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', e => { if(!menu.contains(e.target)) menu.open = false; });
  let timer = 0;
  function tell(message) {
    const el = one('#deck-toast');
    el.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { el.textContent = ''; },3200);
  }
  async function copy(value, success) {
    try { await navigator.clipboard.writeText(value); tell(success); }
    catch {
      const modal = one('#deck-copy'), input = modal.querySelector('textarea');
      input.value = value;
      if (!modal.showModal) { window.prompt(say('请手动复制','Copy manually'),value); return; }
      modal.showModal();
      input.focus(); input.select();
    }
  }
  one('[data-copy-id]')?.addEventListener('click',() => copy('AIPMAndy',say('已复制微信号 AIPMAndy','WeChat ID copied · AIPMAndy')));
  const choices = all('[data-pick]');
  const options = ['mention','citation','mismatch'];
  let position = Math.max(0,options.indexOf(query.get('trace')));
  function choose(index) {
    position = index;
    start.dataset.step = index;
    choices.forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
    all('[data-panel]').forEach(n => n.hidden = Number(n.dataset.panel) !== index);
    paint();
  }
  choices.forEach((el,i) => el.addEventListener('click',() => choose(i)));
  function publicLink(){
    const target = new URL(one('link[rel="canonical"]').href);
    target.searchParams.set('lang',lang);
    if(options[position]) target.searchParams.set('trace',options[position]);

    return target.toString();
  }
  all('[data-share]').forEach(btn => btn.addEventListener('click',() => copy(publicLink(),say('分享链接已复制','Share link copied'))));
  const localized = ['GEO 手册 · AI 搜索引用与效果验证','GEO Handbook · Measure AI citations'];
  function language(){
    meta.lang = say('zh-CN','en');
    document.title = localized[Number(lang==='en')];
    one('meta[name="description"]').content = say('用模拟回答区分品牌提及与原文引用。分步完成 AI 搜索基线、网页诊断、样本记录和 CSV 复测，配套 26 章课程。','Compare a mention with a citation. Test a page, record a baseline and review AI search samples locally.');
    one('[data-language]').setAttribute('aria-label',say('EN · Switch to English','中文 · 切换至中文'));
    all('[data-english]').forEach(n => {
      if(!n.dataset.chinese) n.dataset.chinese=n.textContent;
      n.textContent = say(n.dataset.chinese,n.dataset.english);
    });
    all('[data-en-placeholder]').forEach(n => {
      if(!n.dataset.zhPlaceholder) n.dataset.zhPlaceholder = n.placeholder;
      n.placeholder = say(n.dataset.zhPlaceholder,n.dataset.enPlaceholder);
    });
    choose(position);
  }
  one('[data-language]').addEventListener('click',() => {
    lang = say('en','zh');
    try { localStorage.setItem(languageKey,lang); } catch {}
    if(query.has('lang') && location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.set('lang',lang); history.replaceState(history.state,'',url);
    }
    language();
  });
  function paint() {}
  language();
})();

// Original evidence, customer disclosures and source documents stay in Chinese.
(() => {
  const strings = new Map(Object.entries({
  "跟踪一条回答的来路": "Trace the answer back to its source",
  "从系统教程到可运行的工具，所有内容都围绕一个目标：帮助你真正完成 GEO 项目。": "A repeatable process for testing what AI systems can find and cite.",
  "先找到入口": "Pick a question",
  "从真实用户问题出发，找到值得投入的 GEO 场景。": "Look for something a customer would actually ask.",
  "教程负责建立体系": "Learn the method",
  "26 章内容把 GEO 的概念、方法和边界讲清楚。": "Work through 26 lessons from research to measurement.",
  "实验负责执行": "Try an experiment",
  "16 个可复现动作，适合新手从零开始，一步一步做。": "Use 16 labs to test one change at a time.",
  "工具负责验证": "Check the result",
  "页面检查、AI 引用记录、CSV 分析、报价测算，都能直接使用。": "Inspect a page, log a citation and compare runs.",
  "不是“我懂 GEO”。": "One question.",
  "而是“我能把 GEO 做出来”。": "A result a teammate can verify.",
  "真正拉开差距的，不是概念，而是你是否拥有一套别人一打开就能看懂、照着就能执行、做完还能验收的完整系统。": "Keep the source, dated observations and unanswered questions together.",
  "找到真实的购买问题": "Find a buying question",
  "先找客户真正会问的问题，而不是先堆关键词。": "Use customers’ own language to narrow the scope.",
  "做出可读、可抓、可引用的页面": "Make a page worth citing",
  "保证 AI 和搜索引擎都能理解你的内容与结构。": "Put the answer and supporting evidence on a readable, accessible page.",
  "记录原始 AI 提及与链接证据": "Keep the original answers",
  "分清曝光、引用、访问、线索和成交，不混淆指标。": "Distinguish mentions, citations, visits and sales.",
  "把方法变成企业交付": "Deliver the evidence",
  "从 SOW、周报、验收，到报价测算，形成服务闭环。": "Agree on the scope, reporting and acceptance criteria.",
  "按任务选择工具": "Choose a tool for the job",
  "如果你时间不多，先看实验。如果你要做内容体系，先看教程。如果你要开始服务客户，先看企业交付和模板。": "Start with a lab for a quick test, or follow the full course.",
  "16 个实操实验": "16 experiments",
  "适合立刻开始。每个实验都有明确目标、步骤、完成标准与失败处理。": "Follow each procedure and keep the evidence.",
  "立即开始 →": "Open labs →",
  "26 章完整教程": "26 lessons",
  "建立完整的 GEO 认知框架，适合系统学习，也适合对外讲解。": "Explore the complete method.",
  "查看全部章节 →": "View lessons →",
  "免费工具箱": "Free tools",
  "检查页面结构、记录 AI 引用、分析数据、支持项目复盘与内部汇报。": "Inspect HTML, record answers and analyze files.",
  "打开工具 →": "Open tools →",
  "25 套模板": "25 templates",
  "从问题池、技术审查到交付文档，让你减少从零搭建的时间。": "Use the question bank, audit sheets and review forms.",
  "下载模板 →": "Get templates →",
  "企业交付方案": "Client delivery",
  "适合拿去做顾问服务、内部项目推进、客户提案和标准化交付。": "Define scope and handoff for a project.",
  "查看交付结构 →": "Review delivery →",
  "官方依据与边界": "Official guidance",
  "所有关键结论尽量附官方依据，避免把猜测当方法，把传言当规则。": "Check the original sources and limits.",
  "查看依据 →": "Read sources →",
  "准备一份能复查的交付物": "Make your work reproducible",
  "如果你是创作者，它是你的内容资产。": "Creators can use the handbook to plan content.",
  "如果你是顾问，它是你的服务底稿。": "Consultants can document a test.",
  "如果你是团队负责人，它是你内部推进 GEO 的起点。": "Teams can standardize reviews.",
  "个人品牌": "Creators",
  "咨询服务": "Consulting",
  "企业网站": "Company sites",
  "AI 产品": "AI products",
  "开源项目": "Open source",
  "跨境业务": "Cross-border",
  "查看企业交付": "Client delivery",
  "打开 30 天行动清单": "Open the 30-day plan",
  "建一份可复测的实验记录": "Record a reproducible experiment",
  "六个操作实验、六套记录表格、一个本地实验卡生成器。从真实用户问题到技术检查、基线采样、内容改动与复测。": "Six tasks, six worksheets and a local experiment card generator. Compare a baseline and a repeat test.",
  "进入 GEO 实验室 →": "Open the lab →",
  "GEO 究竟在优化什么": "Define the purpose of GEO",
  "SEO、AEO、GEO 与 AI 搜索": "Understand SEO, AEO and AI search",
  "选一个最值得优化的客户场景": "Select a customer scenario",
  "建立 30 个可追踪的问题样本": "Track a set of 30 questions",
  "竞品和信息来源地图": "Map competitors and sources",
  "品牌实体信息统一": "Align your brand details",
  "网站可抓取性技术体检": "Check crawl access",
  "robots.txt 与 AI 爬虫控制": "Review robots.txt and AI crawlers",
  "站点地图、规范链接与索引": "Verify canonicals and sitemaps",
  "写出值得被引用的核心答案页": "Write a citable answer",
  "原创证据：案例、测试和实拍": "Collect first-hand evidence",
  "产品与服务页的购买信息": "Explain what buyers need to know",
  "FAQ 与真实问答库": "Build a real FAQ",
  "结构化数据与实体描述": "Describe entities with structured data",
  "多语言与不同地区市场": "Adapt answers to each region",
  "第三方公开信息与真实口碑": "Check independent reviews",
  "GitHub、文档与技术品牌内容": "Publish technical documentation",
  "行业报告与对比内容": "Prepare comparison reports",
  "ChatGPT Search 可见性测试": "Test ChatGPT Search visibility",
  "Google AI Overviews / AI Mode 测试": "Check Google AI results",
  "Bing / Copilot 与 IndexNow": "Review Bing and IndexNow",
  "数据采集与人工监测 SOP": "Record answers manually",
  "指标定义与效果归因": "Define metrics and attribution",
  "30 天第一个真实迭代实验": "Run a 30-day experiment",
  "企业 GEO 项目交付与报价逻辑": "Price an enterprise project",
  "对抗式审核：发现并修复自己的错误": "Challenge each claim",
  "开始学习 ↗": "Read lesson ↗",
  "打开保姆级步骤": "Read the lesson",
  "复制微信号": "Copy ID",
  "公司官网": "Company",
  "个人官网": "Personal site",
  "微信": "WeChat",
  "个人微信：": "WeChat",
  "作者：AI 酋长 Andy": "By Andy",
  "访问个人官网 ↗": "Personal site ↗",
  "访问星觉科技官网 ↗": "Company site ↗",
  "已复制 ✓": "Copied ✓",
  "标记完成": "Mark complete",
  "不可达到": "Not reachable",
  "已保存到当前浏览器。": "Saved in this browser.",
  "按当前假设每单广告后贡献": "Contribution after advertising",
  "当前假设下每单亏损": "Loss per order",
  "当前假设下每单刚好不亏": "Break-even",
  "这一组假设的单笔贡献为正；下一步核对收款、交付、退货和真实订单成本。": "Positive contribution. Check payment, delivery and returns against actual costs.",
  "当前成本结构不能达到你设定的每单目标利润。": "These costs exceed the target margin.",
  "广告获客费吃掉了贡献：先设损失上限，检查真实报价和渠道转化，不要扩大投放。": "Acquisition exceeds available margin. Check the quotes and actual conversion rate before scaling.",
  "广告前单笔贡献已经不为正：先调整售价、供货、物流或费用结构，广告不能修复负贡献。": "There is no contribution before ads. Review product and delivery costs first."
}));
  const previous = new WeakMap();
  const en = () => document.documentElement.lang === 'en';
  function renderText(node) {
    const value=node.nodeValue.trim();
    if (!value) return;
    if(!en()) {
      if(previous.has(node)) {
        node.nodeValue=previous.get(node);
        previous.delete(node);
      }
      return;
    }
    if (previous.has(node) || !/[\u3400-\u9fff]/.test(value)) return;
    const parent=node.parentElement;
    if(!parent || parent.closest('.deck,.deck-mast,#author-links,#deck-toast,#deck-copy,script,style,textarea,pre,code,dialog')) return;
    let translation=strings.get(value);
    if(!translation) {
      const clean=value
        .replace(/^(\d+)\s*章$/,'$1 lessons').replace(/^第\s*(\d+)\s*章$/,'Lesson $1')
        .replace(/^已完成 (\d+ \/ 30) 天$/,'$1 complete').replace(/^(\d+ \/ \d+) (?:已完成|项已完成|项)$/,'$1 complete')
        .replace(/^(\d+\/\d+) (章|例|个)$/,'$1').replace(/^找到 (.+) 张操作卡$/,'$1 cards')
        .replace(/^(\d+) 单$/,'$1 orders').replace(/^([\d.-]+) 元$/,'CNY $1')
        .replace(/^CHAPTER (\d+).*$/,'Lesson $1').replace(/^CH (\d+) · .+$/,'Lesson $1')
        .replace(/^(\d\d-\d\d) \/ .+$/,'Task $1')
        .replace(/^DAY (\d+) \/ .+$/,'Day $1').replace(/^第 (\d+) 天/,'Day $1')
        .replace(/^(\d+)件样本开卖前预备现金.+$/,'Cash reserve for $1 units. Verify the quotes and payout schedule separately.')
        .replace(/(.+)｜第一步$/,(_,name)=>(strings.get(name)||name)+' · First step')
        .replace(/^(\d+) 个动作 · (\d+) 分钟$/,'$1 actions · $2 min');
      if(clean!==value) translation=clean;
    }
    if (!translation) return;
    if (parent.localName==='option'&&!parent.hasAttribute('value')) parent.value=parent.textContent;
    previous.set(node,node.nodeValue);
    node.nodeValue=node.nodeValue.replace(value,()=>translation);
  }
  function render(tree) {
    if(tree.nodeType===Node.TEXT_NODE){renderText(tree);return;}
    if(tree.nodeType!==Node.ELEMENT_NODE) return;
    const walker=document.createTreeWalker(tree,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) renderText(walker.currentNode);
  }
  function install() {
    document.querySelectorAll('[data-search]').forEach(a=>{
      const title=a.querySelector('h3')?.textContent;
      if(strings.has(title)) a.dataset.search+=' '+strings.get(title).toLowerCase();
    });
    const placeholders={};
    function refresh(){
      render(document.querySelector('main'));
      document.querySelectorAll('footer,aside.author-strip').forEach(render);
      for(const [key,label] of Object.entries(placeholders)) {
        const input=document.getElementById(key);
        if(!input)continue;
        if(!input.dataset.original)input.dataset.original=input.placeholder;
        input.placeholder=en()?label:input.dataset.original;
      }
    }
    refresh();
    document.querySelector('[data-language]').addEventListener('click',refresh);
    const watch = new MutationObserver(records=>{
      if(!en())return;
      records.forEach(record=>record.addedNodes.forEach(render));
    });
    watch.observe(document.querySelector('main'),{subtree:true,childList:true});
  }
  if(document.readyState==='complete') install();
  else window.addEventListener('DOMContentLoaded',install,{once:true});
})();
