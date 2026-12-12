// Only used on tool pages. Keep form values, imported rows and downloaded data intact.
(() => {
  const key='geo-handbook/locale';
  const root=document.documentElement;
  const shared=new URLSearchParams(location.search).get('lang');
  const valid=x=>x==='zh'||x==='en';
  let saved;
  try {saved=localStorage.getItem(key)} catch {}
  const device=(navigator.languages||[navigator.language]).find(x=>/^(en|zh)\b/i.test(x));
  let english=(valid(shared)?shared:valid(saved)?saved:/^zh/i.test(device||navigator.language)?'zh':'en')==='en';
  const originalTitle=document.title;
  const labels=new Map(Object.entries({
  "正在本地读取 CSV…": "Reading the CSV on this device…",
  "CSV 文件超过 2 MiB；请按周期拆分": "File larger than 2 MiB. Split it into smaller date ranges.",
  "一次最多导入 20,000 行；请按季度切分文件": "Import up to 20,000 rows at once. Split larger files by date.",
  "跳转到正文": "Skip to content",
  "首页": "Home",
  "26 章教程": "26 lessons",
  "实操实验": "Labs",
  "行业案例": "Cases",
  "30 天计划": "30 days",
  "工具箱": "Tools",
  "报价测算": "Pricing",
  "实验室": "Experiments",
  "模板": "Templates",
  "企业交付": "Client work",
  "官方依据": "Sources",
  "认识 Andy ↗": "Meet Andy ↗",
  "粘贴网页源码，给出可执行的修复清单。": "Check a page’s HTML for issues",
  "零安装，全部在浏览器中分析。使用你有权限的网站：打开源代码、复制 HTML、粘贴。不会向服务器上传；无法替代真实 HTTP 抓取、robots 规则和 Google/Bing 后台。": "Copy the source of a page you may inspect. The check runs entirely in your browser.",
  "原网页 URL（可选，用于核对 canonical）": "Page URL (optional, for canonical checks)",
  "网页源代码 HTML（请不要包含客户密码与私有信息）": "Page HTML · remove passwords and private data",
  "运行离线诊断": "Check HTML",
  "加载缺陷演示": "Try a flawed example",
  "下载正常示例": "Download a good example",
  "诊断结果": "Results",
  "等待输入。输入数据仅在你的设备上处理。": "Waiting for input. Your data stays on this device.",
  "建议下一步查看 Search Console URL Inspection、Bing Webmaster Tools，确认网页是否真的能被机器人抓取和索引。": "Follow up with a URL inspection in Search Console.",
  "开源免费 · 以可验证证据为准 · 最后核查 2026-11-05": "Free and open source · Last source review 2026-11-05",
  "作者：AI 酋长 Andy · 微信 AIPMAndy ·": "Andy · WeChat AIPMAndy ·",
  "公司官网": "Company",
  "咨询服务": "Consulting",
  "下载完整 PDF": "Download PDF",
  "咨询与企业合作": "Business enquiries",
  "GitHub 源码": "GitHub",
  "全部课程": "All lessons",
  "立即动手 · 16 个实操实验 →": "Explore 16 labs →",
  "导入测试 CSV，看清提及和真实引用。": "Measure mentions and citations",
  "此工具在浏览器内解析你从监测工具导出的 CSV。按平台、地区、前后阶段分组，只统计自然问题且确实触发 AI 回答的样本；不自动判断第三方排名。": "Import a monitoring CSV in your browser to compare brand mentions with citations linking to your site.",
  "选择本地监测 CSV 文件": "Select a local CSV",
  "查看合成教学演示数据": "Try synthetic data",
  "下载完整模拟 CSV ↧": "Download sample CSV ↓",
  "去记录真实测试 →": "Record a test →",
  "教学演示数据为人工构造，不能用作真实业绩或营销数字。": "Synthetic examples are for practice only.",
  "待分析": "Waiting for data",
  "选择你自己的 CSV，或者点击合成演示数据。": "Choose your CSV or try the synthetic example.",
  "重要：品牌直搜和未触发样本要排除。只有保持平台、地区、语言与问题一致，前后两期才适合进行有限的观察比较；任何百分比都不证明因果。": "Exclude branded searches and unanswered prompts. Compare the same questions, markets and platforms.",
  "给企业 GEO 项目报价，先算清交付成本。": "Price a GEO project",
  "按真实人员投入、内部成本与额外支出计算一份报价参考。所有数字只在浏览器本地计算，不是市场价格，也不是收入预测。先使用工作说明书确定客户能收到什么，再计算成本。": "Estimate a quote using labor, expenses and margin. Your inputs stay in this browser.",
  "项目总投入工时（小时）": "Project hours",
  "每小时内部完全成本（人民币元）": "Fully loaded hourly cost (CNY)",
  "外包、云服务、差旅等真实支出（元）": "Travel, cloud and outsourcing (CNY)",
  "预留质检及返工预算（元）": "Review and rework reserve (CNY)",
  "目标毛利率（0–90%，自行设定）": "Target gross margin (0–90%)",
  "根据我的数字计算": "Calculate quote",
  "下载详细成本测算 CSV": "Download cost worksheet",
  "等待输入实际成本": "Waiting for costs",
  "输入一个大于零的真实成本后生成估算。": "Enter at least one positive cost.",
  "报价与成交不同：你还需要明确客户页面数量、地区与语言、审批周期、真实素材依赖、修订次数及验收方式。": "Agree on page count, locations, languages, deliverables and acceptance criteria before quoting.",
  "下载企业 SOW": "Download statement of work",
  "本地分析不核验 URL 属于谁，也不使用 AI 平台内部排名数据。请保留截图证据并人工验证。": "Keep screenshots for manual review. This local check cannot verify URL ownership or access internal ranking data.",
  "主导航": "Navigation",
  "<!doctype html><html>...（粘贴查看源代码得到的 HTML）": "Paste the HTML from View Source…",
  "请先粘贴 HTML 源代码": "Paste HTML first",
  "在浏览器查看源代码（View page source），复制 HTML。此工具不会联网。": "Copy the HTML from View Source. The check works offline.",
  "文件过大": "File too large",
  "本地诊断限定为 2 MiB 的 HTML。": "HTML must be 2 MiB or less.",
  "本地 HTML 结构检查": "HTML structure check",
  "需检查的提示": "Items to review",
  "正文字符": "Body characters",
  "有效 JSON-LD": "Valid JSON-LD",
  "标题：": "Title",
  "描述：": "Description",
  "canonical：": "Canonical",
  "无": "Missing",
  "逐条修复建议": "Recommended fixes",
  "写准确、唯一的页面标题": "Write an accurate and unique title.",
  "让页面有清晰主标题，优先考虑可读性": "Use a clear primary heading.",
  "描述用户能获得的独特价值": "Explain what readers will find here.",
  "针对重要的规范页评估添加 canonical": "Consider specifying the preferred URL.",
  "确认是否有意指向另一规范页": "Check whether pointing to a different page was intentional.",
  "确认公开页面是否误设；不要修改需要隐藏的页面": "Verify whether the page should be public. Keep private pages excluded.",
  "检查是否只在 JavaScript 中呈现核心正文": "Check whether the main text depends on JavaScript.",
  "说明内容图片，装饰图按用途处理": "Describe informative images. Mark decorative images appropriately.",
  "修正 JSON 语法，并与页面真实事实核对": "Correct JSON syntax and check facts against the page.",
  "未检测到上述结构问题": "No structural issues detected",
  "这只意味着静态 HTML 初筛未报警，不代表 Google 已索引或 AI 已引用。": "Passing this check does not establish indexing or AI citations.",
  "注意：不检测 HTTP 状态、robots.txt、CDN、真实爬虫、搜索索引、AI 引用或排名。": "This check excludes HTTP status, robots.txt, CDN rules, crawler access, indexing, citations and rankings.",
  "合成样例分析（绝非实际业绩）": "Synthetic example · practice data only",
  "本地 CSV 分析结果": "Local CSV results",
  "文件行数": "Rows",
  "有效自然提问": "Valid queries",
  "排除品牌直搜": "Branded searches excluded",
  "排除未触发": "No answer",
  "阶段": "Phase",
  "平台": "Platform",
  "地区": "Region",
  "有效样本": "Samples",
  "品牌提及": "Mentions",
  "自有 URL 引用": "Owned citations",
  "CSV 文件无法分析": "Cannot read the CSV",
  "CSV 有未闭合的双引号": "Unclosed double quote",
  "CSV 没有数据": "Empty CSV",
  "请使用本项目监测工具导出的原始 CSV，核对是否包含 11 个必填列。": "Use an original monitoring export with all 11 required columns.",
  "请输入非负数；毛利率范围必须在 0–90%。": "Enter nonnegative costs and a margin of 0–90%.",
  "数值异常：请核对单位和实际成本。": "Check the amounts and units.",
  "所有成本都是 0，无法给出有意义的项目报价。请按真实情况填写。": "Enter at least one actual cost.",
  "你的项目成本估算": "Project estimate",
  "估算完全成本": "Total cost",
  "目标含毛利报价": "Target quote",
  "目标毛利额": "Gross profit",
  "公式：项目总成本 = 实际工时 × 小时内部成本 + 额外支出 + 质检预留；报价 = 成本 ÷ (1 − 目标毛利率)。": "Cost = hours × hourly cost + expenses + review reserve. Quote = cost ÷ (1 − target margin).",
  "此值只根据你的输入计算，未考虑税费、融资成本、应收账款回收或市场成交概率。不是官方/行业报价，更不保证客户接受。": "This estimate uses only your inputs and excludes taxes, financing and collections. It does not imply acceptance or a standard market rate."
}));
  const original=new WeakMap();
  function translate(s){
    if(labels.has(s))return labels.get(s);
    if(s.startsWith('['))return s.replace('[高]','[High]').replace('[严重]','[Critical]').replace('[中]','[Medium]').replace('[低]','[Low]').replace('页面缺少非空 title','Missing title').replace(/发现 (\d+) 个 H1/,'$1 H1 headings').replace('没有 meta description','Missing description').replace('没有 canonical','Missing canonical').replace('canonical 与输入网页 URL 不同','Canonical differs from the entered URL').replace('存在 noindex','noindex detected').replace(/HTML 正文约 (\d+) 字符/,'About $1 characters of body text').replace('部分图片没有 alt 属性','Missing alt attributes').replace('JSON-LD 无法被 JSON 解析','Invalid JSON-LD');
    return s.replace(/^引用=.+有 (\d+) 条引用标记.+$/,'$1 citations lack a URL. Only marked citations with a URL are counted.').replace(/^找到 (\d+) 个相同平台.+$/,'$1 matched questions by platform and region. Unpaired rates are not comparable. Results cannot establish causation.').replace('CSV 缺少必要列：','Missing columns · ');
  }
  const actions=document.createElement('div');
  actions.className='tool-locale';
  const back=document.createElement('a'), toggle=document.createElement('button');
  toggle.type='button';
  back.href='index.html';
  actions.append(back,toggle);
  const main=document.querySelector('main');
  (main||document.body).before(actions);
  const css=document.createElement('style');
  css.textContent='.tool-locale{display:flex;justify-content:space-between;align-items:center;gap:8px;max-width:1120px;margin:0 auto;padding:5px clamp(16px,4vw,34px);font:600 15px/1.4 system-ui,sans-serif;color:#22344b}.tool-locale a,.tool-locale button{display:inline-flex;align-items:center;min-height:44px;font:inherit;color:#153e83}.tool-locale a{text-decoration:underline;text-underline-offset:4px}.tool-locale button{cursor:pointer;width:auto;background:#fff;border:1px solid #8191ab;border-radius:10px;padding:5px 15px;white-space:nowrap}.tool-locale :focus-visible{outline:3px solid #136edd;outline-offset:2px}html:lang(en) body{overflow-wrap:anywhere}html:lang(en) main :is(select,input,textarea){max-width:100%;min-width:0}html:lang(en) main :is(label,button){white-space:normal;line-height:1.45}';
  css.textContent+='@media(max-width:530px){body header:has(.nav){position:static}body header .nav{display:block;padding-block:12px}body header .nav-links{margin-top:8px;justify-content:space-between}body .mobile-cta{position:static;display:block;margin:12px}}';
  document.head.append(css);
  function localize(node){
    if(!english){
      if(original.has(node)){node.nodeValue=original.get(node);original.delete(node)}
      return;
    }
    if(original.has(node))return;
    const value=node.nodeValue.trim(), parent=node.parentElement;
    if(!value||!parent||!/[一-龥]/.test(value)||parent.closest('pre,script,style,code,textarea,.tool-locale,tbody,#serpTitle,#serpDesc'))return;
    const result=translate(value);
    if(!result||result===value)return;
    if(parent.localName==='option'&&!parent.hasAttribute('value'))parent.value=parent.textContent;
    original.set(node,node.nodeValue);
    node.nodeValue=node.nodeValue.replace(value,()=>result);
  }
  function render(el){
    if(el.nodeType===Node.TEXT_NODE)return localize(el);
    if(el.nodeType!==Node.ELEMENT_NODE)return;
    const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walk.nextNode())localize(walk.currentNode);
  }
  const attributes=[];
  for(const name of ['placeholder','aria-label']){
    document.querySelectorAll('['+name+']').forEach(el=>{
      const initial=el.getAttribute(name);
      if(labels.has(initial)) attributes.push(()=>el.setAttribute(name,english?labels.get(initial):initial));
    });
  }
  function apply(){
    root.lang=english?'en':'zh-CN';
    back.textContent=english?'← Handbook':'← 返回手册';
    toggle.textContent=english?'中文':'English';
    toggle.lang=english?'zh-CN':'en';
    back.href='index.html?lang='+(english?'en':'zh');
    render(document.body);
    attributes.forEach(f=>f());
    document.title=english?(document.querySelector('h1')?.innerText.trim()||'Handbook')+' · Andy':originalTitle;
  }
  toggle.addEventListener('click',()=>{
    english=!english;
    const lang=english?'en':'zh';
    try{localStorage.setItem(key,lang)}catch{}
    if(shared&&location.protocol!=='file:'){
      const url=new URL(location.href);
      url.searchParams.set('lang',lang);
      history.replaceState(history.state,'',url);
    }
    apply();
  });
  apply();
  new MutationObserver(entries=>{
    if(english)entries.forEach(e=>e.addedNodes.forEach(render));
  }).observe(document.body,{childList:true,subtree:true});
  document.querySelectorAll('#diagnosisForm,#quote-form').forEach(form=>{
    form.addEventListener('submit',()=>{
      const target=document.querySelector('#diagOutput,#quote-status');
      if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});}
    });
  });
})();
