/* One example post, written as a linear block stream. This is the shape the pagination engine eats.

   contentMode 决定系统能不能动这些字：
     "editable"  文案由系统一起产出 —— readme 的 CONTENT FUNDAMENTALS 全套生效
                 （无 emoji、封面 ≤14 字、结尾两行封顶、中英之间留半角空格……）。
     "verbatim"  用户给的定稿 —— 系统只做分页、排版、缩放媒体，
                 **不得增删改任何文字 / 标点 / emoji / 顺序**，也不得顺手润色。
                 装不下是排版要解决的问题，不是改字的理由；真要改，先问。 */
window.YORU_POST = {
  variant: "lab",
  contentMode: "editable",
  kicker: "VIBE CODING",
  issue: "二〇二六年八月 · 第四期",
  cover: { column: "VIBE CODING", date: "2026.08", issueNumber: "04", title: "把提示词写成模块", subtitle: "四十遍之后留下来的写法。", tags: ["工作流", "Claude Code"], aside: "第四十遍才定下来" },
  blocks: [
    { t: "heading", level: 1, text: "为什么单条提示词撑不住" },
    { t: "lede", text: "三个月里我把这套流程跑了四十多遍，下面是留下来的部分。" },
    { t: "body", text: "一开始我把所有要求都堆在一条提示词里。第十一次改需求时，我连该动哪一句都找不到了。" },
    { t: "callout", kind: "warn", title: "先说清楚", text: "先让 Claude Code 读到这次改动。它要是看不到文件，就把改动前后的两段代码直接贴给它。" },
    { t: "heading", level: 2, text: "拆成三层" },
    { t: "steps", start: 1, items: [
      { title: "触发条件", body: "什么时候该用这个模块。写死，不要写“视情况”。" },
      { title: "执行步骤", body: "按顺序列出来，每一步只做一件事。" },
      { title: "失败兜底", body: "做不到的时候要回什么。缺这层，Agent 就开始自由发挥。" }
    ]},
    { t: "code", filename: ".claude/skills/review/SKILL.md", lang: "md", code: "---\nname: review\ndescription: 审查当前代码改动，先列出风险\n---\n\n1. 先读 diff，不要读整个文件\n2. 先说风险，再说风格\n3. 拿不准就问，不要猜" },
    { t: "heading", level: 2, text: "写完之后怎么验" },
    { t: "body", text: "挑一段你知道哪里有错的代码，分别用原来的提示词和新模块审一遍。看它能不能指出同一个问题。" },
    { t: "prompt", model: "Claude Code", text: "你是我的代码审查搭子。只看 diff，先说风险，再说风格。拿不准的地方直接问我，不要猜。" },
    { t: "heading", level: 2, text: "先试一个边界条件" },
    { t: "code", filename: "cart.js", lang: "diff", code: "- const free = total >= 99\n+ const free = total > 99" },
    { t: "body", text: "假设满 99 元包邮。少了一个等号，购物车正好 99 元的那个人，就会多付一笔运费。" },
    { t: "compare", highlight: 2, columns: ["", "单条提示词", "模块化"], rows: [
      ["改需求", "整条重写", "改一层"], ["复用", "复制粘贴", "直接引用"], ["排错", "看不出哪句错", "定位到层"]
    ], caption: "同一个任务，四十次之后的体感差异。" },
    { t: "heading", level: 2, text: "下一轮，换一道题" },
    { t: "body", text: "把规则换成满 199 元包邮，代码也改成 total >= 199。再让它检查一遍。要是还在报漏写等号，就看看提示词里有没有把上道题的答案也写进去。" },
    { t: "prompt", model: "Claude Code", text: "分别算一遍 198 元、199 元、200 元这三笔订单。把应该收运费的订单和代码实际收费的订单列出来，看看哪一笔对不上。" },
    { t: "refs", items: [
      { title: "Claude Code 文档", source: "Anthropic", url: "code.claude.com/docs/en/skills" },
      { title: "Agent Skills 规范", source: "Agent Skills", url: "agentskills.io/specification" }
    ]}
  ],
  end: { headline: "下期讲怎么让它自己写测试", lines: ["模块模板在评论区", "有问题直接问，我都看"] }
};
