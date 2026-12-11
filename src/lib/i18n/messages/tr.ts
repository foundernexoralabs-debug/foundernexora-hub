// @polsia:user-owned — Turkish. Machine-drafted from en.ts; not yet reviewed by a native speaker.
import type { ChromeMessages, HomeMessages } from './en';

export const chrome: ChromeMessages = {
  skipToContent: 'İçeriğe geç',
  homeLabel: 'Renor ana sayfa',
  openMenu: 'Menüyü aç',
  newTab: '(yeni sekmede açılır)',
  more: 'Daha fazla',
  language: 'Dil',
  scope:
    'Ana sayfa, ürün, planlar, hakkında sayfası ve menüler çevrildi. Diğer sayfalar şimdilik İngilizce.',
  englishOnly: 'Bu sayfa yalnızca İngilizce. Başka bir dil, çevrilmiş ana sayfayı açar.',
  footerBlurb:
    'FounderLab; sohbet, kod, web siteleri ve projeler için yapay zekâ çalışma alanı Renor’u, Renor Plugin Store’u ve herkesin önünde inşa ettiğimiz Zero to Proof’u geliştiriyor. Her ürün gerçek durumunu gösterir.',
  followAndShop: 'Takip et ve alışveriş yap',
  inPreview: 'Renor önizleme aşamasında.',
  byCompany: 'FounderLab tarafından',
  email: 'E-posta',
  nav: {
    Home: 'Ana sayfa',
    Capabilities: 'Özellikler',
    Integrations: 'Entegrasyonlar',
    'What’s new': 'Yenilikler',
    Plans: 'Planlar',
    'Launch kit': 'Lansman kiti',
    'Shop on Renor Labs': 'Renor Labs’tan satın al',
    Projects: 'Projeler',
    About: 'Hakkımızda',
    Contact: 'İletişim',
    'Open Renor': 'Renor’u aç',
    'Become a tester': 'Test kullanıcısı ol',
    'Film storyboard': 'Film senaryo taslağı',
    'Open the app': 'Uygulamayı aç',
    'How buying works': 'Satın alma nasıl işler',
    'Renor Labs shop': 'Renor Labs mağazası',
    Privacy: 'Gizlilik',
    Terms: 'Koşullar',
    'Billing and refunds': 'Faturalandırma ve iadeler',
    Accessibility: 'Erişilebilirlik',
    Plugins: 'Eklentiler',
    Company: 'Şirket',
    Legal: 'Yasal',
  },
};

export const home: HomeMessages = {
  metaTitle: 'FounderLab’den Renor: inşa etmek, yönetmek ve büyümek için akıllı çalışma alanınız',
  metaDescription:
    'Renor, FounderLab’in yapay zekâ çalışma alanıdır. Ne yapılmasını istediğinizi söyleyin: işi planlar, önemli her adımdan önce sorar, sonucu kontrol eder ve bilgisayarınızda ve telefonunuzda hazır tutar.',
  heroBefore: '',
  heroAccent: 'İnşa etmek, yönetmek ve büyümek için',
  heroAfter: ' akıllı çalışma alanınız.',
  heroLede:
    'Renor’a ne yapılmasını istediğinizi söyleyin. İşi planlar, önemli her adımdan önce sorar, sonucu kontrol eder ve bilgisayarınızda ve telefonunuzda hazır tutar.',
  openRenor: 'Renor’u aç',
  seeHow: 'Nasıl çalıştığını gör',
  startNote: 'Başlamak ücretsiz, tarayıcınızda. Renor önizleme aşamasında.',
  statusLink: 'Her özelliğin durumu',
  inEnglish: 'İngilizce',
  stageCaption: 'Bilgisayarda ve telefonda Dashboard, tek hesap.',
  screensNote: 'Ekranlar uygulamayı İngilizce gösteriyor.',
  loopEyebrow: 'Tek, bağlantılı bir çalışma alanı',
  loopTitle: 'Bir araçlar yığını değil. İşi sonuna kadar götüren tek bir çalışma alanı.',
  loopLede:
    'Her hedef, işi Renor’un hangi bölümü yaparsa yapsın aynı beş adımdan geçer. Onayınızı gerektiren adımlar, hangi cihazda olursanız olun onayınızı bekler.',
  loop: {
    understand: {
      title: 'Hedefi anlar',
      text: 'Ne istediğinizi kendi sözlerinizle söylersiniz. Renor bunun bir soru mu, bir plan mı, bir yapım işi mi yoksa bir değişiklik mi olduğunu anlar.',
    },
    coordinate: {
      title: 'İşi koordine eder',
      text: 'Sohbet, Code AI, Website Builder, Notlar ve Görevler tek bir çalışma alanının parçalarıdır; bir sonraki adımı doğru parça atar.',
    },
    execute: {
      title: 'Sizin yetkinizle hareket eder',
      text: 'İstediğiniz işi yapar. Onayınızı gerektiren adımlar önce onayınızı bekler.',
    },
    verify: {
      title: 'Sonucu doğrular',
      text: 'Yapılan iş, bitti denmeden önce kontrol edilir; başarısız olan kontrol adıyla belirtilir ve düzeltme bir tık uzaktadır.',
    },
    continue: {
      title: 'Sürekliliği korur',
      text: 'Projeler, notlar ve görevler hesabınızda kalır; işe hangi cihazda olursanız olun kaldığınız yerden devam edersiniz.',
    },
  },
  workEyebrow: 'Bugün neler yapıyor',
  workTitle: 'Gerçek ekranlarda gösterilen sonuçlar.',
  workLede: 'Her biri {date} tarihinde {host} ({release}) üzerinden kaydedildi.',
  workflows: {
    'build-app': {
      label: 'Uygulama oluştur',
      title: 'Bir uygulama tarif edin. Çalışan, sorunları adıyla belirtilmiş bir uygulama alın.',
      text: 'Code AI dosyaları yazar, canlı önizlemede çalıştırır ve sonucu isteğinizle karşılaştırır. Bir kontrol başarısız olursa hangisi olduğunu ve nedenini söyler.',
    },
    website: {
      label: 'Web sitesi oluştur',
      title: 'Kendi bilgilerinizden yazılan, istedikçe gelişen bir web sitesi.',
      text: 'Website Builder gerçek hizmetlerinizi, fiyatlarınızı ve çalışma saatlerinizi duyarlı bir siteye dönüştürür, her bölümü kontrol eder ve sade bir dille istenen değişiklikleri yapar.',
    },
    workspace: {
      label: 'Projeler, notlar, görevler',
      title: 'İşiniz bir arada kalır ve kaldığı yerden devam eder.',
      text: 'Oluşturduğunuz her site ve uygulama, gerçek durumuyla notlarınızın ve görevlerinizin yanında Projeler’e gelir.',
    },
    continuity: {
      label: 'Masadan telefona',
      title: 'Masada yazın. Telefonunuzdan harekete geçin.',
      text: 'Renor, aynı hesapla oturum açmış olarak bilgisayarınızın ve telefonunuzun tarayıcısında çalışır.',
    },
    approvals: {
      label: 'Onaylar',
      title: 'Harekete geçmeden önce sorar.',
      text: 'Bir istek bir şeyi kaydedecek, gönderecek, yayımlayacak, silecek ya da para harcayacaksa Renor durur ve sorar. Siz evet demeden hiçbir şey olmaz.',
    },
  },
  status: { live: 'Canlı', preview: 'Önizleme', planned: 'Planlandı' },
  ctaEyebrow: 'Buradan başlayın',
  ctaTitle: 'Renor’a bir hedef verin.',
  ctaAccent: 'Önizleme süresince ücretsiz.',
  ctaLede:
    'Renor’u bilgisayarınızın ya da telefonunuzun tarayıcısında açın veya test kullanıcısı olup yeni bölümleri ilk siz deneyin. Her özellik durumunu gösterir, böylece neyin hazır olduğunu bilirsiniz.',
  becomeTester: 'Test kullanıcısı ol',
  machineNote:
    'Bu sayfa İngilizceden makine çevirisiyle çevrildi ve henüz anadili Türkçe olan biri tarafından gözden geçirilmedi. Ürün adları olduğu gibi bırakıldı.',
};
