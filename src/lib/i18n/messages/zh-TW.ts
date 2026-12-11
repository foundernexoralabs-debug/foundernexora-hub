// @polsia:user-owned — Chinese (Traditional, Taiwan). Machine-drafted from en.ts; not yet
// reviewed by a native speaker.
import type { ChromeMessages, HomeMessages } from './en';

export const chrome: ChromeMessages = {
  skipToContent: '跳到主要內容',
  homeLabel: 'Renor 首頁',
  openMenu: '開啟選單',
  newTab: '（在新分頁中開啟）',
  more: '更多',
  language: '語言',
  scope: '首頁、產品、方案、關於頁面與選單已翻譯，其他頁面目前仍為英文。',
  englishOnly: '此頁面只有英文版。選擇其他語言會開啟該語言的首頁。',
  footerBlurb:
    'FounderLab 打造了 Renor——用於聊天、程式、網站與專案的 AI 工作空間，還有 Renor Plugin Store 與 Zero to Proof（我們的公開打造紀錄）。每項產品都顯示其真實狀態。',
  followAndShop: '追蹤與選購',
  inPreview: 'Renor 目前處於預覽階段。',
  byCompany: '由 FounderLab 打造',
  email: '電子郵件',
  nav: {
    Home: '首頁',
    Capabilities: '功能',
    Integrations: '整合',
    'What’s new': '最新消息',
    Plans: '方案',
    'Launch kit': '發表素材包',
    'Shop on Renor Labs': '在 Renor Labs 選購',
    Projects: '專案',
    About: '關於我們',
    Contact: '聯絡我們',
    'Open Renor': '開啟 Renor',
    'Become a tester': '成為測試者',
    'Film storyboard': '影片分鏡',
    'Open the app': '開啟應用程式',
    'How buying works': '購買方式',
    'Renor Labs shop': 'Renor Labs 商店',
    Privacy: '隱私權',
    Terms: '條款',
    'Billing and refunds': '帳務與退款',
    Accessibility: '無障礙',
    Plugins: '外掛',
    Company: '公司',
    Legal: '法律資訊',
  },
};

export const home: HomeMessages = {
  metaTitle: 'FounderLab 的 Renor——用於打造、管理與成長的智慧工作空間',
  metaDescription:
    'Renor 是 FounderLab 打造的 AI 工作空間。告訴它你想完成什麼：它會規劃工作，在任何重要動作前先徵求你的同意，檢查結果，並在你的電腦與手機上隨時待命。',
  heroBefore: '',
  heroAccent: '用於打造、管理與成長的',
  heroAfter: '智慧工作空間。',
  heroLede:
    '告訴 Renor 你想完成什麼。它會規劃工作，在任何重要動作前先徵求你的同意，檢查結果，並在你的電腦與手機上隨時待命。',
  openRenor: '開啟 Renor',
  seeHow: '看看它如何運作',
  startNote: '免費開始，直接在瀏覽器中使用。Renor 目前處於預覽階段。',
  statusLink: '每項功能的狀態',
  inEnglish: '英文',
  stageCaption: '電腦與手機上的儀表板，同一個帳號。',
  screensNote: '截圖中的應用程式介面為英文。',
  loopEyebrow: '一個互聯的工作空間',
  loopTitle: '不是一堆工具，而是一個把工作做到完的工作空間。',
  loopLede:
    '無論由 Renor 的哪個部分負責，每個目標都經過同樣的五個步驟。需要你點頭的步驟，會在任何裝置上等待你的核准。',
  loop: {
    understand: {
      title: '理解目標',
      text: '你用自己的話說出想要什麼。Renor 會判斷這是一個問題、一份計畫、一次打造，還是一項修改。',
    },
    coordinate: {
      title: '協調工作',
      text: '聊天、Code AI、Website Builder、筆記與任務都屬於同一個工作空間，由最合適的部分接手下一步。',
    },
    execute: {
      title: '在你的授權下行動',
      text: '它會完成你要求的工作。需要你點頭的步驟，會先等待你的核准。',
    },
    verify: {
      title: '驗證結果',
      text: '打造的成果在被稱為完成之前都會經過檢查；檢查失敗時會指出是哪一項，修正只需點一下。',
    },
    continue: {
      title: '保持連續',
      text: '專案、筆記與任務都保存在你的帳號中，你可以在任何裝置上從中斷的地方繼續。',
    },
  },
  workEyebrow: '它現在能做什麼',
  workTitle: '成果，呈現在真實的畫面上。',
  workLede: '每張截圖皆於 {date} 擷取自 {host}（{release}）。',
  workflows: {
    'build-app': {
      label: '打造應用程式',
      title: '描述一個應用程式，得到一個能執行的版本，問題都會被點名。',
      text: 'Code AI 撰寫檔案，在即時預覽中執行，並對照你的要求檢查結果。某項檢查失敗時，它會說明是哪一項以及原因。',
    },
    website: {
      label: '建立網站',
      title: '用你自己的真實資訊寫成的網站，提出要求就能改進。',
      text: 'Website Builder 會把你真實的服務、價格與營業時間變成響應式網站，檢查每個區塊，並接受用簡單語言提出的修改。',
    },
    workspace: {
      label: '專案、筆記、任務',
      title: '你的工作集中在一起，並從中斷處繼續。',
      text: '你建立的每個網站與應用程式都會帶著真實狀態進入「專案」，與你的筆記和任務放在一起。',
    },
    continuity: {
      label: '從桌前到手機',
      title: '在桌前寫下，在手機上行動。',
      text: 'Renor 在你電腦與手機的瀏覽器中執行，登入同一個帳號。',
    },
    approvals: {
      label: '核准',
      title: '先問再做。',
      text: '當某個請求會儲存、傳送、發布、刪除或花錢時，Renor 會停下來問你。在你同意之前，什麼都不會發生。',
    },
  },
  status: { live: '已上線', preview: '預覽', planned: '規劃中' },
  ctaEyebrow: '從這裡開始',
  ctaTitle: '交給 Renor 一個目標。',
  ctaAccent: '預覽期間免費。',
  ctaLede:
    '在電腦或手機的瀏覽器中開啟 Renor，或成為測試者，搶先體驗新功能。每項功能都會顯示狀態，讓你清楚哪些已經就緒。',
  becomeTester: '成為測試者',
  machineNote: '本頁由機器從英文翻譯，尚未經過母語人士審閱。產品名稱保持原樣。',
};
