export const strings = {
  work: ["work", "काम"],
  info: ["info", "मेरे बारे में"],
  intro: ["hi, i work on ml systems, mid-training and post-training.", "हाय, मैं ML सिस्टम्स, मिड-ट्रेनिंग और पोस्ट-ट्रेनिंग पर काम करता हूँ।"],
  at: ["at ", ""],
  labWork: [" i work on ", " में "],
  study: [". i also study math at ", " पर काम करता हूँ। साथ में "],
  research: [" and research online learning theory with ", " में मैथ पढ़ता हूँ और "],
  researchEnd: [".", " के साथ ऑनलाइन लर्निंग थ्योरी पर रिसर्च करता हूँ।"],
  location: ["i live in the bay area, usually on the go.", "रहता हूँ बे एरिया में, अक्सर सफ़र में होता हूँ।"],
  next: ["next:", "आगे क्या:"],
  secret: ["nice try. soon.", "इतनी जल्दी? थोड़ा रुको।"],
  soon: ["to be announced", "जल्द बताऊँगा"],
  papers: ["papers", "पेपर्स"],
  speed: ["the first three authors contributed equally. the paper reports a 273× end-to-end speedup for Wan2.1-14B on an RTX 5090.", "पहले तीनों ऑथर्स का बराबर योगदान था। पेपर के हिसाब से RTX 5090 पर Wan2.1-14B से वीडियो बनाना शुरू से अंत तक 273 गुना तेज़ हुआ।"],
  preprint: ["preprint", "प्रीप्रिंट"],
  openreview: ["openreview", "openreview"],
  solo: ["sole author. proves a conjecture of fernández et al.", "ये पेपर मैंने अकेले लिखा। इसमें Fernández और उनकी टीम का एक conjecture प्रूव किया।"],
  code: ["code", "कोड"],
  writing: ["writing", "ब्लॉग"],
  credits: ["with will lin and hao zhang at hao ai lab.", "hao ai lab में Will Lin और Hao Zhang के साथ।"],
  labPosts: ["lab posts", "लैब की पोस्ट्स"],
  allLabPosts: ["all lab posts", "लैब की सारी पोस्ट्स"],
  fastvideo: ["attention kernels, 4-bit training and serving, so large video models run on one gpu or a mac.", "अटेंशन कर्नेल, 4-बिट ट्रेनिंग और सर्विंग पर काम किया, ताकि बड़े वीडियो मॉडल एक ही GPU या Mac पर चलें।"],
  dreamverse: ["contributor. ai filmmaking on your own gpus.", "अपने GPU पर AI से फ़िल्में बनाने वाला टूल। मैंने भी इसमें हाथ बँटाया।"],
  background: ["background", "अब तक"],
  away: ["away from the keyboard", "कीबोर्ड से दूर"],
  madrid: ["real madrid", "रियल मैड्रिड"],
  ronaldo: ["ronaldo", "रोनाल्डो"],
  aprilia: ["aprilia", "Aprilia"],
  racing: ["f1", "F1"],
  cricket: ["cricket", "क्रिकेट"],
  ping: ["ping pong", "पिंग पोंग"],
  cars: ["cars", "गाड़ियाँ"],
  photos: ["photography", "फ़ोटो खींचना"],
  books: ["books", "किताबें"],
  curve: ["a straight line curls into a circle and grows into a snake kolam as you scroll", "स्क्रॉल करो तो एक सीधी लाइन पहले सर्कल बनाती है, फिर स्नेक कोलम।"],
  still: ["a snake kolam drawn in one continuous loop", "एक ही लाइन से बना स्नेक कोलम"],
  light: ["light", "लाइट"],
  dark: ["dark", "डार्क"],
  gita: ["gita", "गीता"],
  shake: ["shake the marigold", "गेंदे को हिलाओ"],
  home: ["home", "होम"],
  missing: ["this page does not exist.", "ये पेज नहीं मिला।"],
  gallery: ["photos", "फ़ोटो"],
  untitled: ["untitled photo", "बिना नाम की फ़ोटो"],
  viewer: ["photo viewer", "फ़ोटो देखो"],
  previous: ["previous photo", "पिछली फ़ोटो"],
  nextPhoto: ["next photo", "अगली फ़ोटो"],
  close: ["close", "बंद करो"],
  placeholder: ["placeholder", "सैंपल"],
  caption: ["place, year", "जगह, साल"],
  showAll: ["show all", "सब दिखाओ"],
  contents: ["contents", "इस पोस्ट में"],
  minutes: ["min read", "मिनट"],
  draft: ["draft", "ड्राफ़्ट"],
  mine: ["my own", "मेरी पोस्ट्स"],
  lab: ["with hao ai lab", "hao ai lab के साथ"],
} as const;

export const topics: Record<string, string> = {
  quantization: "क्वांटाइज़ेशन",
  distillation: "डिस्टिलेशन",
  agents: "एजेंट",
  "local ai": "लोकल एआई",
  guide: "गाइड",
  maths: "मैथ",
};

export type Label = keyof typeof strings;

export type BackgroundEntry = {
  title: string;
  href?: string;
  date?: string;
  detail: string;
  hi: [string, string | undefined, string];
};

export const university = {
  title: "san josé state university",
  href: "https://www.sjsu.edu/",
  roles: [
    {
      title: "bachelor’s in mathematics",
      href: "https://www.sjsu.edu/math/",
      date: "2022 – may 2027",
      detail: "coursework included real analysis, optimization and graph theory.",
      hi: ["मैथ में बैचलर्स", "2022 – मई 2027", "रियल एनालिसिस, ऑप्टिमाइज़ेशन और ग्राफ़ थ्योरी पढ़ी।"],
    },
    {
      title: "data analyst intern, career center",
      href: "https://careercenter.sjsu.edu/",
      date: "feb 2025 – may 2026",
      detail: "built survey pipelines, job placement models and dashboards.",
      hi: ["डेटा एनालिस्ट इंटर्न, करियर सेंटर", "फ़रवरी 2025 – मई 2026", "सर्वे की डेटा पाइपलाइन, प्लेसमेंट मॉडल और डैशबोर्ड बनाए।"],
    },
    {
      title: "research assistant (data), environmental studies",
      href: "https://www.sjsu.edu/envs/",
      date: "mar – oct 2025",
      detail: "analyzed photos and maps for dr. costanza rampini’s trash assessment study.",
      hi: ["रिसर्च असिस्टेंट (डेटा), एनवायरनमेंटल स्टडीज़", "मार्च – अक्टूबर 2025", "डॉ. Costanza Rampini के साथ फ़ोटो और मैप डेटा से कचरे का अंदाज़ा लगाया।"],
    },
    {
      title: "software and strategy in vehicle dynamics, spartan racing",
      href: "https://www.sjsuformulasae.com/",
      date: "may 2024 – aug 2025",
      detail: "used formula sae car telemetry to predict tire slip ratio.",
      hi: ["व्हीकल डायनैमिक्स में सॉफ़्टवेयर और स्ट्रैटेजी, Spartan Racing", "मई 2024 – अगस्त 2025", "Formula SAE कार के सेंसर डेटा से प्रेडिक्ट किया कि टायर कितना स्लिप करेंगे।"],
    },
  ] satisfies BackgroundEntry[],
  campusJobs: [
    {
      title: "interlibrary loan student assistant, mlk library",
      short: ["interlibrary loan, mlk library", "इंटरलाइब्रेरी लोन, MLK लाइब्रेरी"],
      href: "https://library.sjsu.edu/borrowing-requesting/borrow-other-libraries",
      date: "apr 2023 – feb 2024",
      detail: "handled interlibrary loans at king library.",
      hi: ["इंटरलाइब्रेरी लोन स्टूडेंट असिस्टेंट, MLK लाइब्रेरी", "अप्रैल 2023 – फ़रवरी 2024", "दूसरी लाइब्रेरी से किताबें मँगाने और भेजने में मदद की।"],
    },
    {
      title: "student ambassador (campus tours)",
      short: ["student ambassador", "स्टूडेंट एम्बैसडर"],
      href: "https://www.sjsu.edu/soar/",
      detail: "led campus tours and answered visitors’ questions about student life.",
      hi: ["स्टूडेंट एम्बैसडर (कैंपस टूर)", undefined, "लोगों को कैंपस घुमाया और कॉलेज लाइफ़ से जुड़े सवालों के जवाब दिए।"],
    },
    {
      title: "orientation leader",
      href: "https://www.sjsu.edu/newspartans/",
      detail: "introduced new students to campus during orientation.",
      hi: ["ओरिएंटेशन लीडर", undefined, "ओरिएंटेशन के दौरान नए स्टूडेंट्स को कैंपस से परिचित कराया।"],
    },
    {
      title: "spartan spark leader",
      href: "https://www.sjsu.edu/newspartans/",
      detail: "mentored first-year students.",
      hi: ["Spartan Spark लीडर", undefined, "फ़र्स्ट ईयर के स्टूडेंट्स की मदद की।"],
    },
  ] satisfies (BackgroundEntry & { href: string; short?: [string, string] })[],
};

export const background: BackgroundEntry[] = [
  {
    href: "https://www.boardwalktech.com",
    title: "member of technical staff, boardwalktech",
    date: "aug 2025 – dec 2026",
    detail: "built retrieval pipelines, deployed embedding models and parsed enterprise documents.",
    hi: ["मेंबर ऑफ़ टेक्निकल स्टाफ़, Boardwalktech", "अगस्त 2025 – दिसंबर 2026", "कंपनियों के डॉक्यूमेंट्स पार्स किए, सर्च पाइपलाइन बनाईं और एम्बेडिंग मॉडल डिप्लॉय किए।"],
  },
  {
    title: "software and data intern, ul solutions",
    date: "may – aug 2025",
    detail: "automated checks on wireless test data with python.",
    hi: ["सॉफ़्टवेयर और डेटा इंटर्न, UL Solutions", "मई – अगस्त 2025", "वायरलेस टेस्ट का डेटा चेक करने के लिए Python स्क्रिप्ट लिखीं।"],
  },
];
