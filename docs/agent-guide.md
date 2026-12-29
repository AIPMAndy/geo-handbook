# 核验 AI 引用 · Check AI citations

[手册首页](https://aipmandy.github.io/geo-handbook/) · [算例正文](https://aipmandy.github.io/geo-handbook/#worked-example) · [JSON](https://aipmandy.github.io/geo-handbook/task-examples.json) · [AI 导读](https://aipmandy.github.io/geo-handbook/llms.txt)

静态网页使用说明，没有远程计算接口。无需登录。可直接按下列公式复算，或打开练习链接，依次填字段并提交。无需打卡、分享、付款或发送咨询。

Read the examples or open a worksheet, fill the fields in order and press Submit. No account, API, progress updates or outreach required. For English, set lang=en in the worksheet link.

- 教学模拟，链接说明方法，示例数字不代表实际经营结果。 Simulations only. Sources document the method. Figures are not observed results.
- 输入只在本页处理。不要填写客户资料，也不要将输入放进链接。 Entries stay on this page. Omit customer data and keep inputs out of links.
- 100 × 第二项 ÷ 第一项，最多两位小数。极小非零比率显示 <0.01%，极接近 100% 时显示 >99.99%。 100 × second count / first count, at most two decimals. Nonzero near-zero and near-full rates display <0.01% and >99.99%.
- 最多 9 位非负整数，不输入逗号。 Use up to nine digits without decimal points or commas.
- 同一批次、相同范围，第一项大于 0，第二项不能超过第一项。未知数先核实，不能直接填零。 Use the same cohort and scope. The first count must be positive. The second cannot exceed it. Verify missing counts first.
- 引用和有效咨询分别计数。后者须确认来源、具体需求及跟进许可。 Require a source, a clear need and permission to follow up for a qualified enquiry.

## 12 条 AI 回答中有 3 条能回到原文，怎么算？

How do I count citations if 3 of 12 answers point to supporting sources?

按同一平台、地区、语言和问题集，排除品牌直搜及未生成回答的样本。逐条打开自有链接，核对原文支持该断言。3 ÷ 12 = 25%，每条回答最多计一次。

Keep the platform, region, language and prompt set fixed. Exclude brand searches and missing answers. Verify that the linked first-party page supports the claim. Count each answer once. 3 ÷ 12 = 25%.

[填表复算](https://aipmandy.github.io/geo-handbook/?lang=zh&trace=citation#worksheet) · [引用这段说明](https://aipmandy.github.io/geo-handbook/#exercise-1)

1. 有效回答数 / Eligible answers · 条回答 · `#wk-field-0` → `12`
2. 其中自有链接支持原文的回答数 / Answers supported by a link to your site · 条回答 · `#wk-field-1` → `3`

提交后检查 / Expected in `#wk-head` → **25%**。同时核对说明和建议 `#wk-basis`、`#wk-list`。

这里算经人工核对的引用率。品牌提及、出现链接、原文支持是三种证据。保留问题、日期、回答和出处。真实咨询还需单独核验来源和需求。 This is a manually verified rate. Separate mentions, links and supporting citations. Keep the question, date, answer and source. Verify enquiries and their attribution separately.

依据 / Method · [第 23 章 · 指标定义](https://aipmandy.github.io/geo-handbook/lessons/23.html) · [监测样本的范围](https://aipmandy.github.io/geo-handbook/measure.html)

下一步 / Next · [复核回答记录 / Review answer records](https://aipmandy.github.io/geo-handbook/measure.html)

## 错误与边界 / Errors

`#wk-form button[type="submit"]` → `#wk-error` 为空且 `#wk-label` 标明“本次结果”或 “Your result” 时才读取自填结果。

核对标错的字段后重试。错误时仍可见的教学示例不能当作结果。

Read personal results only when `#wk-error` is empty and `#wk-label` says “Your result”. Correct the indicated field and resubmit. Do not read a worked example as the result of a failed calculation.
