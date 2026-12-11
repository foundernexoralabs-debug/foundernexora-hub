// @polsia:user-owned — Chinese (Simplified). Machine-drafted from en.ts; not yet reviewed by a
// native speaker.
import type { ChromeMessages, HomeMessages } from './en';

export const chrome: ChromeMessages = {
  skipToContent: '跳到正文',
  homeLabel: 'Renor 首页',
  openMenu: '打开菜单',
  newTab: '（在新标签页中打开）',
  more: '更多',
  language: '语言',
  scope: '首页、产品、方案、关于页面和菜单已翻译，其他页面暂时为英文。',
  englishOnly: '此页面只有英文版。选择其他语言会打开该语言的首页。',
  footerBlurb:
    'FounderLab 打造了 Renor——用于聊天、编程、网站和项目的 AI 工作空间，还有 Renor Plugin Store 和 Zero to Proof（我们的公开构建记录）。每个产品都显示其真实状态。',
  followAndShop: '关注与选购',
  inPreview: 'Renor 目前处于预览阶段。',
  byCompany: '出品方 FounderLab',
  email: '邮箱',
  nav: {
    Home: '首页',
    Capabilities: '功能',
    Integrations: '集成',
    'What’s new': '新功能',
    Plans: '方案',
    'Launch kit': '发布素材包',
    'Shop on Renor Labs': '在 Renor Labs 选购',
    Projects: '项目',
    About: '关于我们',
    Contact: '联系我们',
    'Open Renor': '打开 Renor',
    'Become a tester': '成为测试者',
    'Film storyboard': '影片分镜',
    'Open the app': '打开应用',
    'How buying works': '购买方式',
    'Renor Labs shop': 'Renor Labs 商店',
    Privacy: '隐私',
    Terms: '条款',
    'Billing and refunds': '账单与退款',
    Accessibility: '无障碍',
    Plugins: '插件',
    Company: '公司',
    Legal: '法律信息',
  },
};

export const home: HomeMessages = {
  metaTitle: 'FounderLab 出品的 Renor——用于构建、管理和成长的智能工作空间',
  metaDescription:
    'Renor 是 FounderLab 打造的 AI 工作空间。告诉它你想完成什么：它会规划工作，在任何重要操作前先征求你的同意，检查结果，并在你的电脑和手机上随时待命。',
  heroBefore: '',
  heroAccent: '用于构建、管理和成长的',
  heroAfter: '智能工作空间。',
  heroLede:
    '告诉 Renor 你想完成什么。它会规划工作，在任何重要操作前先征求你的同意，检查结果，并在你的电脑和手机上随时待命。',
  openRenor: '打开 Renor',
  seeHow: '看看它如何工作',
  startNote: '免费开始，直接在浏览器中使用。Renor 目前处于预览阶段。',
  statusLink: '每项功能的状态',
  inEnglish: '英文',
  stageCaption: '电脑和手机上的仪表盘，同一个账号。',
  screensNote: '截图中的应用界面为英文。',
  loopEyebrow: '一个互联的工作空间',
  loopTitle: '不是一堆工具，而是一个把工作做到底的工作空间。',
  loopLede:
    '无论由 Renor 的哪个部分来完成，每个目标都经过同样的五个步骤。需要你点头的步骤，会在任何设备上等待你的批准。',
  loop: {
    understand: {
      title: '理解目标',
      text: '你用自己的话说出想要什么。Renor 会判断这是一个问题、一项计划、一次构建，还是一处修改。',
    },
    coordinate: {
      title: '协调工作',
      text: '聊天、Code AI、Website Builder、笔记和任务都属于同一个工作空间，由最合适的部分接手下一步。',
    },
    execute: {
      title: '在你的授权下行动',
      text: '它会完成你要求的工作。需要你点头的步骤，会先等待你的批准。',
    },
    verify: {
      title: '验证结果',
      text: '构建的成果在被称为完成之前都会经过检查；检查失败时会指明是哪一项，修复只需一次点击。',
    },
    continue: {
      title: '保持连续',
      text: '项目、笔记和任务都保存在你的账号中，你可以在任何设备上从中断的地方继续。',
    },
  },
  workEyebrow: '它如今能做什么',
  workTitle: '成果，展示在真实的界面上。',
  workLede: '每张截图均于 {date} 截取自 {host}（{release}）。',
  workflows: {
    'build-app': {
      label: '构建应用',
      title: '描述一个应用，得到一个能运行的应用，问题都会被点名。',
      text: 'Code AI 编写文件，在实时预览中运行，并对照你的要求检查结果。某项检查失败时，它会说明是哪一项以及原因。',
    },
    website: {
      label: '创建网站',
      title: '用你自己的真实信息写成的网站，提出要求就能改进。',
      text: 'Website Builder 会把你真实的服务、价格和营业时间变成响应式网站，检查每个版块，并接受用简单语言提出的修改。',
    },
    workspace: {
      label: '项目、笔记、任务',
      title: '你的工作集中在一起，并从中断处继续。',
      text: '你创建的每个网站和应用都会带着真实状态进入“项目”，与你的笔记和任务放在一起。',
    },
    continuity: {
      label: '从桌面到手机',
      title: '在桌前写下，在手机上行动。',
      text: 'Renor 在你电脑和手机的浏览器中运行，登录同一个账号。',
    },
    approvals: {
      label: '审批',
      title: '先问再做。',
      text: '当某个请求会保存、发送、发布、删除或花钱时，Renor 会停下来问你。在你同意之前，什么都不会发生。',
    },
  },
  status: { live: '已上线', preview: '预览', planned: '计划中' },
  ctaEyebrow: '从这里开始',
  ctaTitle: '交给 Renor 一个目标。',
  ctaAccent: '预览期间免费。',
  ctaLede:
    '在电脑或手机的浏览器中打开 Renor，或者成为测试者，抢先体验新功能。每项功能都会显示状态，让你清楚哪些已经就绪。',
  becomeTester: '成为测试者',
  machineNote: '本页由机器从英文翻译，尚未经过母语人士审校。产品名称保持原样。',
};
