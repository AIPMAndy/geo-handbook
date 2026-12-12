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
    try { await navigator.clipboard.writeText(value); tell(success); return true; }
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
    target.searchParams.set('via','share');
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
  // Entries and draft text live in this page only. Event names carry no input values.
  function installWorksheet(config) {
    const panel=one('#worksheet');
    if(!panel)return;
    const by=id=>one('#wk-'+id);
    const inputs=all('#wk-form input');
    const text=v=>Array.isArray(v)?say(...v):v;
    const example=()=>config.example.map(text);
    const form=by('form'), request=by('ask');
    const source=query.get('via')==='share'?'share':!document.referrer?'direct':document.referrer.startsWith(location.origin+'/')?'internal':'referral';
    const events=Object.create(null);
    function record(action){
      events[action]=(events[action]||0)+1;
      panel.dispatchEvent(new CustomEvent('freekit:activity',{bubbles:true,detail:{source,action,count:events[action],tool:config.code}}));
    }
    const invalidLink=query.has('exercise')&&query.get('exercise')!=='1';
    let current=position;
    let usedExample=false, complete=false, changed=false, resultText='';
    const drafts=new Map();
    const labels=()=>Array.isArray(config.form[0][0])?config.form[position]:config.form;
    const label=()=>config.sections?text(config.sections[position]):
      choices[position]?.innerText.replace(/^\d+\s*/,'').trim()||say('单笔成本','Unit costs');
    const choice=()=>text(config.steps[position]);
    const trimValues=()=>inputs.map(input=>input.value.trim());
    function clearError(where){
      by(where===request?'ask-error':'error').textContent='';
      where.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
    }
    function error(where,input,message){
      by(where===request?'ask-error':'error').textContent=message;
      input.setAttribute('aria-invalid','true');input.focus();
    }
    function check(){
      clearError(form);
      const vals=trimValues();
      for(let n=0;n<vals.length;n++){
        const raw=vals[n], name=text(labels()[n]), kind=inputs[n].inputMode;
        if(!raw)return error(form,inputs[n],say('请填写「'+name+'」。','Enter a value for “'+name+'”.'));
        if(kind==='numeric'&&(!/^\d{1,9}$/.test(raw)||(!n&&Number(raw)===0)))
          return error(form,inputs[n],say(n?'请输入不超过九位的非负整数。':'样本数须为大于零的整数，最多九位。',n?'Use zero or a positive whole number, up to nine digits.':'Use a positive sample size, up to nine digits.'));
        if(kind==='decimal'&&(!/^\d{1,8}(?:\.\d{1,2})?$/.test(raw)||((!n||config.operation==='orders')&&Number(raw)===0)))
          return error(form,inputs[n],say('请检查「'+name+'」。金额最多八位整数、两位小数，售价和单笔贡献须为正。','Check “'+name+'”. Use up to eight digits and two decimals. Sale price and contribution must be positive.'));
        if(kind==='text'&&raw.length<2)
          return error(form,inputs[n],say('请把「'+name+'」写得更具体。','Add a little detail to “'+name+'”.'));
      }
      if(config.operation==='rate'&&Number(vals[1])>Number(vals[0]))
        return error(form,inputs[1],say('第二项应是第一项的子集，不能超过总数。','The second count cannot exceed the first.'));
      return true;
    }
    function outcome(values){
      const [a,b,c]=values, next=choice();
      const percent=Number(b)/Number(a)*100;
      const value=percent>0&&percent<.01?'<0.01':percent<100&&percent>99.99?'>99.99':String(Number(percent.toFixed(2)));
      const basis=text(labels()[1])+' '+b+' ÷ '+text(labels()[0])+' '+a;
      return [value+'%',basis,[Number(b)===0?
        say('先核对记录是否完整，再排查没有转化的原因。','Check for missing records before interpreting a zero result.'):
        say('这是本次样本的观察值。下次只改一个条件，按相同口径复查。','This is one sample. Change one thing and repeat with the same definition.'),next]];
    }
    function draw(){
      const vals=complete?trimValues():example();
      const [headline,basis,items]=outcome(vals);
      const kind=complete&&!usedExample?say('本次结果','Your result'):say('教学示例','Worked example');
      by('label').textContent=kind;
      by('head').textContent=headline;
      by('basis').textContent=basis;
      by('meter').style.width=(Number(vals[1])/Number(vals[0])*100)+'%';
      by('list').replaceChildren(...items.map(item=>{
        const li=document.createElement('li');li.textContent=item;return li;
      }));
      by('feedback').textContent=changed?say('输入已改变。重新提交前显示示例。','Inputs changed. Showing the example until you submit again.'):'';
      resultText=[text(config.title),kind+' · '+label(),headline,basis,...items.map((s,i)=>(i+1)+'. '+s),'',say('练习来源','Exercise')+' · '+one('link[rel="canonical"]').href].join('\n');
    }
    function refresh(){
      clearError(form);clearError(request);
      if(current!==position){
        drafts.set(current,{values:trimValues(),usedExample,complete,changed});
        const old=drafts.get(position);current=position;
        usedExample=!!old?.usedExample;complete=!!old?.complete;changed=!!old?.changed;
        inputs.forEach((input,n)=>input.value=old?.values[n]||'');
        resetPreview();
      }
      labels().forEach((name,i)=>{
        by('label-'+i).textContent=text(name);
        inputs[i].placeholder=say('例如，','e.g. ')+example()[i];
        if(usedExample)inputs[i].value=example()[i];
      });
      by('goal').placeholder=text(config.ask);
      by('choice').textContent=label();
      if(query.has('exercise')){
        by('received').hidden=false;
        by('received').textContent=invalidLink?say('这个版本的链接无法识别。可以从当前示例开始。','Unknown link version. Start with the current example.'):
          say('你打开的是公开练习。用下方示例试一次，或直接填自己的信息。','This is a shared exercise. Try the example or use your own inputs.');
      }
      draw();
      if(!by('preview').hidden)draft();
      one('#deck-toast').textContent='';
      const description=one('meta[name="description"]').content;
      const title=document.title;
      for(const [key,value]of Object.entries({'og:title':title,'og:description':description,'og:locale':say('zh_CN','en_US'),'twitter:title':title,'twitter:description':description})){
        const tag=one('meta[property="'+key+'"],meta[name="'+key+'"]');
        if(tag)tag.content=value;
      }
    }
    function show(){
      draw();
      const output=by('output');
      output.focus({preventScroll:true});
      if(output.getBoundingClientRect().bottom>innerHeight-30||output.getBoundingClientRect().top<85)
        output.scrollIntoView({block:'start'});
    }
    form.addEventListener('input',()=>{
      clearError(form);usedExample=false;changed=changed||complete;complete=false;draw();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!check())return;
      complete=true;changed=false;show();
      record(usedExample?'example':'activation');
      if(!usedExample&&source==='share')record('share_activation');
    });
    by('example').addEventListener('click',()=>{
      clearError(form);
      inputs.forEach((input,i)=>input.value=example()[i]);
      usedExample=true;complete=true;changed=false;show();record('example');
    });
    by('copy').addEventListener('click',async()=>{
      if(await copy(resultText,say('结果已复制','Result copied')))record('result_copy');
    });
    by('download').addEventListener('click',()=>{
      const a=document.createElement('a');
      const file=new Blob(['\uFEFF',resultText],{type:'text/plain;charset=utf-8'});
      const url=URL.createObjectURL(file);
      a.href=url;a.download=languageKey.split('/')[0]+'-exercise.txt';
      a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
      by('feedback').textContent=say('已请求下载。请查看浏览器下载列表。','Download requested. Check your browser downloads.');
      record('result_download_request');
    });
    by('share').addEventListener('click',async()=>{
      const url=new URL(publicLink());
      url.searchParams.set('via','share');
      url.searchParams.set('exercise','1');
      url.hash='worksheet';
      if(await copy(url.href,say('已复制练习链接，未附带输入内容','Exercise link copied without your entries')))record('exercise_link_copied');
    });
    function resetPreview(){
      clearError(request);by('preview').hidden=true;by('text').value='';
    }
    function draft(){
      const time=by('time').selectedOptions[0].textContent.trim();
      by('text').value=[
        say('Andy 你好，我想咨询','Hi Andy, I’d like to discuss ')+text(config.subject)+' · '+label(),
        say('希望解决的问题','My goal')+' — '+by('goal').value.trim(),
        say('希望开始的时间','Preferred start')+' — '+time,
        say('想先确认适合的服务、交付内容、时间与费用。','Could we confirm the scope, deliverables, timing and fees?'),
        say('练习来源','Exercise')+' · '+one('link[rel="canonical"]').href
      ].join('\n');
      by('text').scrollTop=0;
    }
    request.addEventListener('input',resetPreview);
    request.addEventListener('submit',e=>{
      e.preventDefault();resetPreview();
      if(by('goal').value.trim().length<4)
        return error(request,by('goal'),say('请用一句话写下希望解决的问题。','Describe the specific problem in one sentence.'));
      if(!by('time').value)
        return error(request,by('time'),say('请选择希望开始的时间。','Choose a preferred start time.'));
      draft();by('preview').hidden=false;by('text').focus();by('text').setSelectionRange(0,0);by('text').scrollTop=0;record('brief_ready');
    });
    by('copy-request').addEventListener('click',async()=>{
      if(await copy(by('text').value,say('摘要已复制，尚未发送','Request copied, not sent')))record('brief_copied');
    });
    by('copy-id').addEventListener('click',async()=>{
      if(await copy('AIPMAndy',say('微信号已复制','WeChat ID copied')))record('contact_copy');
    });
    by('offer').addEventListener('click',()=>record('service_open'));
    by('service').addEventListener('toggle',()=>{if(by('service').open)record('consult_interest')});
    one('[data-language]').addEventListener('click',refresh);
    new MutationObserver(()=>{if(current!==position)refresh();}).observe(start,{attributes:true,attributeFilter:['data-step']});
    refresh();record('visit');
    if(source==='share')record('share_open');
  }
  installWorksheet({
  "code": "CITATION / AUDIT",
  "title": [
    "多少条回答真的有依据？",
    "How many answers cite the right source?"
  ],
  "operation": "rate",
  "form": [
    [
      "有效回答数",
      "Eligible answers"
    ],
    [
      "其中自有链接支持原文的回答数",
      "Answers supported by a link to your site"
    ]
  ],
  "example": [
    "12",
    "3"
  ],
  "subject": [
    "AI 搜索引用核验",
    "AI citation review"
  ],
  "ask": [
    "例如，哪些产品事实适合先补原文",
    "Which product claim needs a source first?"
  ],
  "steps": [
    [
      "只有品牌名时记为提及。保存回答，别把它计入有效引用。",
      "Log a mention without a supporting URL separately."
    ],
    [
      "保留原始问法、日期、证据段落和链接，换一天用同题复测。",
      "Keep the question, date, passage and URL. Repeat it on another day."
    ],
    [
      "找到被误读的句子，补齐适用条件和日期，再复测。",
      "Add the missing scope and date to the misunderstood claim, then retest."
    ]
  ],
  "sections": null
});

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
    if(!parent || parent.closest('#worksheet,.deck,.deck-mast,#author-links,#deck-toast,#deck-copy,script,style,textarea,pre,code,dialog')) return;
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
