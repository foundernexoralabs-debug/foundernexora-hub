// @polsia:user-owned — Chinese (Simplified). Machine-drafted from en.ts; not yet reviewed by a
// native speaker.
import type { PagesMessages } from './en';

export const pages: PagesMessages = {
  product: {
    metaTitle: 'Renor AI——一个工作空间，从目标到经过验证的结果',
    metaDescription:
      'FounderLab 出品的 Renor AI 是一个集聊天、代码、网站、笔记和任务于一体的工作空间。它构建应用和网站，并对照你的要求进行检查。',
    badge: 'FounderLab 出品的 Renor · 预览中',
    heroBefore: '一个工作空间，从目标到',
    heroAccent: '经过验证的结果。',
    heroAfter: '',
    heroLede:
      'Renor 是你用于构建、管理和成长的智能工作空间。聊天、Code AI、Website Builder、项目、笔记和任务协同如一：Renor 理解目标，完成你允许的工作，检查结果，并随时准备好让你接着做。',
    becomeTester: '成为测试者',
    freeNote: '预览期间免费开始。无需绑卡，暂无付费方案。',
    inventedExample: 'Harbour Lane Bikes 是为测试而虚构的示例，并非客户。',
    whoEyebrow: '适合谁',
    whoTitle: '适合热爱创造、并想持续创造的人。',
    whoLede:
      'Renor 适合那些从一段对话开始、最终变成真实成果的工作：一个答案、一个应用、一个网站，或一份你会反复回看的计划。',
    audiences: [
      {
        title: '创始人与独立开发者',
        text: '从想法到可运行的应用或网站，并把计划、成果和笔记放在一起。',
      },
      {
        title: '小型企业',
        text: '用你真实的价格和营业时间写成的网站、日常工作的工具，以及可以核实的答案。',
      },
      {
        title: '创作者与学习者',
        text: '附带来源的研究、从长视频中剪出的短片，以及边写边讲解的代码。',
      },
    ],
    howEyebrow: '如何运作',
    howTitle: '每个目标都走同一个循环，关键的事由你做主。',
    howLede:
      '无论是提问、规划发布还是构建应用，工作都会经过同样的五个步骤。需要你点头的步骤会等待你的批准。',
    featuresEyebrow: 'Renor 的全部功能',
    featuresTitle: '哪些已经可用，哪些在预览，哪些即将推出。',
    featuresLede:
      '每项功能都标注了在应用中核实过的真实状态。“计划中”表示尚未构建，我们会如实说明。',
    featuresLink: '逐个分区查看全部功能',
    limitsEyebrow: '已知限制',
    limitsTitle: '它目前还做不到的事。',
    limitsLede: '直说出来，方便你判断今天可以依赖什么。',
    limits: {
      chat: '回答取决于你连接的服务商。默认提供的免费模型能很好地处理文件和工具，但在高难度推理上还达不到最强助手的水平。',
      code: '已在中小型应用上得到验证，尚未在大型多功能项目上验证。Python 仅支持标准库。发布目前只支持 GitHub Pages。',
      builder:
        '图片需要你自己添加：没有图库。导出为 ZIP 下载；尚未设置发布到公共地址。发布前请检查每个细节：仍可能混入少量虚构的措辞。',
      'project-office':
        '截止日期和记忆功能仍在日常使用中验证，11 月 30 日新增的笔记与任务操作也是如此。后台任务需要一台已配对且开机的 Mac。',
    },
    testersEyebrow: '测试者',
    testersTitle: '抢先参与，塑造 Renor。',
    testersLede: '测试者会在 Renor 的新功能面向所有人之前抢先试用，并告诉我们哪些好用、哪些不好用。',
    testerPoints: [
      '创始人会阅读每一份申请，并通过邮件回复。',
      '无需付费：Renor 在预览期间免费。',
      '想马上开始？网页预览版向所有人开放。',
    ],
    testerForm: '告诉我们你想构建什么',
    openPreview: '打开网页预览版',
  },
  plans: {
    metaTitle: 'Renor 方案——Free、Lifetime 和 Managed AI',
    metaDescription:
      'Renor AI 方案：聊天、实时通话、你自己的密钥和本地模型对所有人免费。Lifetime 一次性 £149，尚未开售。',
    eyebrow: 'Renor 方案',
    title: '对所有人免费。为更繁重的工作一次付费。',
    lede: '聊天、实时通话、你自己的密钥和本地模型对所有人免费。Lifetime 解锁更繁重的工作，无需续费，也没有月账单。使用你自己密钥的 AI 由你的服务商计费，绝不由 Renor 收取。',
    signUp: '免费注册',
    signUpNote: '打开 Renor，在那里创建你的免费账号。',
    nothingToBuy: '目前没有任何可购买的内容，也不需要银行卡。',
    stateOpen: '现已开放',
    stateNotOnSale: '尚未开售',
    statePaused: '已暂停',
    freeTitle: '对所有人免费，永远如此',
    freeIncludes: [
      '聊天、对话和实时通话',
      '你自己的 API 密钥',
      '本地模型，例如 Ollama 或 LM Studio',
    ],
    freeNote: '当回答来自你自己的密钥或本地模型时，不消耗任何积分。',
    lifetimeForWho: '适合大量构建、希望一次付清的人。',
    lifetimeHeadline: '一次付款，无需续费。解锁更繁重的工作。',
    lifetimeSummary:
      '不受每周限制的 Code AI 和 Website Builder、更多项目、在你的 Mac 上运行的后台任务，以及并行工作的智能体。',
    oneTime: '一次性 {price}',
    lifetimeLine:
      'Lifetime 价格为 £149，一次付清。目前尚未开售：在结账流程经过端到端验证之前，无法购买任何内容。',
    refund: '付款后 14 天内，从付款账号提出申请，即可获得全额退款。',
    updates: 'Lifetime 所解锁功能的更新均包含在内，无需额外付费。',
    notPaysTitle: 'Lifetime 不包含的内容',
    notPays: [
      '使用你自己密钥的 AI：由你的服务商直接向你收费。',
      '超出 Free 已有每周额度的 Renor 托管 AI。',
      '由 Renor 支付的云计算、托管或存储。',
    ],
    managedHeading: 'Renor Managed AI · 未来的订阅，已暂停',
    managedSummary:
      'Pro、Plus 和 Max 是未来的月度订阅，用于托管访问 Renor 的托管 AI，并提供清晰的每周额度。它们保留已批准的价格和计划中的额度，目前已暂停：周期性计费已关闭。',
    tiers: {
      pro: '适合经常创作的创作者和开发者。',
      plus: '适合每天构建、解决更难的问题。',
      max: '适合高强度、多项目的工作。',
    },
    perMonth: '每月',
    pausedNotice:
      '月度方案 Pro、Plus 和 Max 已暂停，优先推出 Free 和 Lifetime。结账尚未上线，因此无法购买，也不会产生任何费用。',
    allowancesNote: '额度为计划值，并非最终：积分费率会在开放计费前公布。',
    fullPage: '额度、限制与常见问题：完整方案页面',
    billingLink: '账单与退款',
  },
  about: {
    metaTitle: '关于 FounderLab',
    metaDescription:
      'FounderLab 是一家科技公司，打造 Renor 和实用的 AI 原生工具，并如实标注所做一切的状态。',
    aboutKicker: '关于',
    aboutTitle: '一家宁愿证明、也不轻易承诺的小型科技公司。',
    aboutLede:
      'FounderLab 打造 Renor——为创造者设计的 AI 工作空间，以及一小批相关项目。我们发布的一切都会清楚说明哪些今天可用、哪些还不行。',
    whatKicker: '我们做什么',
    whatTitle: '一家公司，几个专注的项目。',
    whatParagraphs: [
      'Renor 是旗舰产品：聊天、编程、网站构建和项目记忆集于一个工作空间，结果可以核实。围绕它的有 Plugin Store（存放我们制作的数字套件），以及 Zero to Proof（我们公开构建的地方）。',
      '我们还处在早期。Renor 处于预览阶段，Plugin Store 的首批产品尚未开售，我们也如实说明。你可以在 GitHub 上关注本网站的每一次公开更改。',
    ],
    seeProjects: '查看全部项目',
    publicCode: 'GitHub 上的公开代码',
    quote: '我们发布的一切都会清楚说明哪些今天可用、哪些还不行。',
    howKicker: '我们如何工作',
    howTitle: '我们所交付的一切背后的规则。',
    howLede:
      '在内部，我们称为 Company OS 的工程系统让任务可追责、改动可审查、知识可长期保存。它是我们自己的工具，不是对外销售的产品。',
    principles: [
      { title: '先有证据，再说“完成”', text: '工作经过测试和检查才算数，而不是写完就算。' },
      { title: '如实的状态', text: '每个产品和功能都会说明它是已上线、预览、实验性还是计划中。' },
      {
        title: '小而可审查的改动',
        text: '我们以连贯、可审查、可回滚的步骤改进，而不是冒险重写。',
      },
      {
        title: '你的成果始终属于你',
        text: '限制是为了保护服务，绝不会把你挡在自己创造的成果之外。',
      },
    ],
  },
};
