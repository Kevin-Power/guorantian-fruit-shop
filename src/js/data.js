// ===== 當季設定：換季只要改這裡 =====
// SEASON.key：'persimmon'（冬季・梨山甜柿）、'pear'（秋季・梨山甘露梨）或 'peach'（夏季・梨山上海蜜水蜜桃）
// 換季：改 key，並把該季商品的 inStock 改回 true（各頁文案另需更新）
const SEASON = {
  key: 'persimmon',
  fruit: '甜柿',
  fullName: '梨山富有甜柿',
  emoji: '🧡',
  // 網頁上用的小圖示（純文字訊息如 LINE 通知仍用 emoji）
  icon: 'src/img/persimmon-icon.svg',
  // 下單成功頁的出貨說明
  shipNote: '我們核對後依訂單順序陸續出貨，出貨當天提供黑貓宅配單號'
};

// 本季是否完售：true = 停收新訂單（匯款回報與對帳照常運作）
const SOLD_OUT = false;

// ===== 運費（同一配送地址單筆訂單，依產季設定）=====
// freeFrom：滿幾盒免運；freeEvery：幾的倍數免運（餘數盒數依 tiers 計費）
const SHIPPING_RULES = {
  // 甜柿：同一地址 3 的倍數（3、6、9、12…盒）免運，其餘每盒 100 元
  persimmon: {
    label: '運費',
    freeEvery: 3,
    tiers: [
      { upTo: 1, fee: 100 },
      { upTo: 2, fee: 200 }
    ]
  },
  // 甘露梨：1～2盒 150 元、同一地址 3 盒以上免運
  pear: {
    label: '運費',
    freeFrom: 3,
    tiers: [
      { upTo: 2, fee: 150 }
    ]
  },
  // 水蜜桃：全程冷鏈，1～2盒 300、3～5盒 380、6 的倍數免運
  peach: {
    label: '冷鏈運費',
    freeEvery: 6,
    tiers: [
      { upTo: 2, fee: 300 },
      { upTo: 5, fee: 380 }
    ]
  }
};

const SHIPPING = SHIPPING_RULES[SEASON.key];

// ===== 商品資料（依產季分組）=====
// spec/size/badge/flag/limited/note 給首頁卡片與價目表使用；price 為 null 代表價格確認中
const PRODUCT_LINES = {
  // 冬季：梨山富有甜柿（2026：通勝果園報價，現貨）
  persimmon: [
    {
      id: 41,
      spec: "12粒裝",
      size: "7A・每顆約6～7兩",
      badge: "🏠 自家吃首選",
      img: "src/img/persimmon-box.svg",
      photo: "src/img/photo-persimmon-hand.jpg",
      name: "梨山甜柿 12粒裝",
      emoji: "🧡",
      price: 700,
      unit: "盒（12粒，7A・每顆約6～7兩）",
      category: "甜柿",
      origin: "台中梨山",
      description: "7A 規格，每顆約6～7兩，一盒12顆分量十足，全家天天都有得吃。富有甜柿不用脫澀，削皮就能吃，口感清脆、甜度高。",
      tags: ["自家吃", "梨山產地", "現貨"],
      inStock: true
    },
    {
      id: 42,
      spec: "10粒裝",
      size: "8A・每顆約7～8兩",
      badge: "😋 分量剛好",
      img: "src/img/persimmon-pair.svg",
      photo: "src/img/photo-persimmon-10box.jpg",
      name: "梨山甜柿 10粒裝",
      emoji: "🧡",
      price: 800,
      unit: "盒（10粒，8A・每顆約7～8兩）",
      category: "甜柿",
      origin: "台中梨山",
      description: "8A 規格，每顆約7～8兩，比12粒裝大一號，自家吃、分送親友都剛剛好。",
      tags: ["分量剛好", "梨山產地", "現貨"],
      inStock: true
    },
    {
      id: 43,
      spec: "10大裝",
      size: "9A・每顆約8～9兩",
      badge: "✨ 大果",
      img: "src/img/persimmon-pair.svg",
      photo: "src/img/photo-persimmon-10box.jpg",
      name: "梨山甜柿 10大裝",
      emoji: "🧡",
      price: 900,
      unit: "盒（10粒，9A・每顆約8～9兩）",
      category: "甜柿",
      origin: "台中梨山",
      description: "9A 規格，每顆約8～9兩，顆顆飽滿，一盒10顆排得滿滿的。",
      tags: ["大果", "梨山產地", "現貨"],
      inStock: true
    },
    {
      id: 44,
      spec: "8粒裝",
      size: "10A・每顆約9～10兩",
      badge: "🎁 送禮首選",
      img: "src/img/persimmon-sparkle.svg",
      photo: "src/img/photo-persimmon-8box.jpg",
      name: "梨山甜柿 8粒裝",
      emoji: "🧡",
      price: 1000,
      unit: "盒（8粒，10A・每顆約9～10兩）",
      category: "甜柿",
      origin: "台中梨山",
      description: "10A 規格，每顆約9～10兩，果形端正、色澤橘紅，送禮大方又有面子。",
      tags: ["送禮首選", "梨山產地", "現貨"],
      inStock: true
    },
    {
      id: 45,
      spec: "8大裝",
      size: "11A・每顆10兩以上",
      badge: "👑 頂級限量",
      limited: true,
      note: "數量限定・售完為止",
      img: "src/img/persimmon-crown.svg",
      photo: "src/img/photo-persimmon-8box.jpg",
      name: "梨山甜柿 8大裝",
      emoji: "🧡",
      price: 1100,
      unit: "盒（8粒，11A・每顆10兩以上）",
      category: "甜柿",
      origin: "台中梨山",
      description: "11A 頂級規格，每顆10兩以上，數量限定。放在掌心沉甸甸，是甜柿裡的天花板。※ 數量限定，售完為止。",
      tags: ["限量", "頂級", "現貨"],
      inStock: true
    }
  ],

  // 秋季：梨山甘露梨（2026 產季已結束）
  pear: [
    // 2026 梨山甘露梨禮盒：售價 = 通勝果園報價 + 100；10 月上旬起陸續採收，採預購
    {
      id: 31,
      spec: "10粒裝",
      size: "每顆約10～12兩",
      badge: "🏠 自家吃首選",
      img: "src/img/pear-box.svg",
      photo: "src/img/photo-pear-hand.jpg",
      name: "梨山甘露梨 10粒裝",
      emoji: "🍐",
      price: 800,
      unit: "盒（10粒，每顆約10～12兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約10～12兩（約375～450公克），一盒10顆分量十足，全家天天都有得吃。梨山高山甘露梨，果肉細緻、清甜多汁，冰過更爽口。",
      tags: ["自家吃", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 32,
      spec: "8粒裝",
      size: "每顆約12～14兩",
      badge: "🍐 分量剛好",
      img: "src/img/pear-pair.svg",
      photo: "src/img/photo-pear-8box.jpg",
      name: "梨山甘露梨 8粒裝",
      emoji: "🍐",
      price: 900,
      unit: "盒（8粒，每顆約12～14兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約12～14兩，比10粒裝大一號，自家吃、分送親友都剛剛好。咬下清脆多汁、甜而不膩。",
      tags: ["分量剛好", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 33,
      spec: "8大裝",
      size: "每顆約14～16兩",
      badge: "✨ 將近1台斤",
      img: "src/img/pear-pair.svg",
      photo: "src/img/photo-pear-8box.jpg",
      name: "梨山甘露梨 8大裝",
      emoji: "🍐",
      price: 1000,
      unit: "盒（8粒，每顆約14～16兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約14～16兩，將近1台斤，顆顆飽滿，一刀切下汁水直流。",
      tags: ["大果", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 34,
      spec: "8特裝",
      size: "每顆約16～18兩",
      badge: "✨ 1台斤以上",
      img: "src/img/pear-pair.svg",
      photo: "src/img/photo-pear-8box.jpg",
      name: "梨山甘露梨 8特裝",
      emoji: "🍐",
      price: 1100,
      unit: "盒（8粒，每顆約16～18兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約16～18兩，超過1台斤的大果，8顆排滿一盒，打開就是滿滿的份量感。",
      tags: ["大果", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 35,
      spec: "6粒裝",
      size: "每顆約18～20兩",
      badge: "🎁 送禮首選",
      img: "src/img/pear-sparkle.svg",
      photo: "src/img/photo-pear-6box.jpg",
      name: "梨山甘露梨 6粒裝",
      emoji: "🍐",
      price: 1100,
      unit: "盒（6粒，每顆約18～20兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約18～20兩，大果禮盒的入門款，6顆整齊排好，送禮大方又實在。",
      tags: ["送禮首選", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 36,
      spec: "6大裝",
      size: "每顆約20～22兩",
      badge: "🎁 大果禮盒",
      img: "src/img/pear-sparkle.svg",
      photo: "src/img/photo-pear-6box.jpg",
      name: "梨山甘露梨 6大裝",
      emoji: "🍐",
      price: 1300,
      unit: "盒（6粒，每顆約20～22兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約20～22兩，果形端正飽滿，禮盒打開就是滿滿的誠意。",
      tags: ["送禮", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 37,
      spec: "5粒裝",
      size: "每顆約22～24兩",
      badge: "👑 一手握不住",
      img: "src/img/pear-crown.svg",
      photo: "src/img/photo-pear-hand.jpg",
      name: "梨山甘露梨 5粒裝",
      emoji: "🍐",
      price: 1400,
      unit: "盒（5粒，每顆約22～24兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約22～24兩，一手快要握不住的大果，秋天送禮最有面子。",
      tags: ["特大果", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 38,
      spec: "5大裝",
      size: "每顆約24～26兩",
      badge: "👑 將近1公斤",
      img: "src/img/pear-crown.svg",
      photo: "src/img/photo-pear-hand.jpg",
      name: "梨山甘露梨 5大裝",
      emoji: "🍐",
      price: 1500,
      unit: "盒（5粒，每顆約24～26兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約24～26兩，將近1公斤的特大果，放在掌心沉甸甸。",
      tags: ["特大果", "梨山產地", "預購中"],
      inStock: false
    },
    {
      id: 39,
      spec: "5特裝",
      size: "每顆約26～28兩",
      badge: "👑 頂級特大果",
      img: "src/img/pear-crown.svg",
      photo: "src/img/photo-pear-hand.jpg",
      name: "梨山甘露梨 5特裝",
      emoji: "🍐",
      price: 1600,
      unit: "盒（5粒，每顆約26～28兩）",
      category: "甘露梨",
      origin: "台中梨山",
      description: "每顆約26～28兩（約1公斤），全系列最大的頂級規格，是甘露梨裡的天花板。",
      tags: ["頂級", "約1公斤", "預購中"],
      inStock: false
    }
  ],

  // 夏季：梨山上海蜜水蜜桃（2026 已完售，明年夏天沿用）
  peach:   [
    {
      id: 13,
      spec: "8粒裝",
      size: "約5～6兩",
      badge: "🏠 自家吃首選",
      photo: "src/img/photo-8box.jpg",
      img: "src/img/sticker-box.png",
      name: "梨山上海蜜水蜜桃 8粒裝",
      emoji: "🍑",
      price: 750,
      unit: "盒（8粒，每顆約5～6兩）",
      category: "水蜜桃",
      season: "7月上旬-8月上旬",
      origin: "台中梨山",
      sugar: "14-18°Brix",
      description: "品種「上海蜜」。生長於海拔2000公尺的梨山果園，草生栽培、山泉水灌溉，每一顆都親手套袋呵護。果皮薄如紙、咬下甜汁溢出、果肉柔嫩入口即化，8粒裝自家吃剛剛好。一年只有短短三週，錯過再等一年。",
      tags: ["當季", "高山限定", "全程冷鏈"],
      rating: 5.0,
      reviews: 312,
      inStock: false
    },
    {
      id: 21,
      spec: "6粒裝",
      size: "約6～7兩",
      badge: "🔥 回購 No.1",
      flag: "最多人買",
      photo: "src/img/photo-6box.jpg",
      img: "src/img/sticker-pair.png",
      name: "梨山上海蜜水蜜桃 6粒裝",
      emoji: "🍑",
      price: 850,
      unit: "盒（6粒，每顆約6～7兩）",
      category: "水蜜桃",
      season: "7月上旬-8月上旬",
      origin: "台中梨山",
      sugar: "14-18°Brix",
      description: "每顆約6～7兩，比8粒裝更大更飽滿。天還沒亮就上山巡園，只挑熟度剛剛好的那幾顆採下山。一手快握不住的份量，咬下去蜜汁順著指縫流，是老客人回購率最高的規格。",
      tags: ["熱銷", "高山限定", "全程冷鏈"],
      rating: 5.0,
      reviews: 286,
      inStock: false
    },
    {
      id: 22,
      spec: "5粒裝",
      size: "約7～8兩",
      badge: "🎁 送禮首選",
      photo: "src/img/photo-5box.jpg",
      img: "src/img/sticker-sparkle.png",
      name: "梨山上海蜜水蜜桃 5粒裝",
      emoji: "🍑",
      price: 950,
      unit: "盒（5粒，每顆約7～8兩）",
      category: "水蜜桃",
      season: "7月上旬-8月上旬",
      origin: "台中梨山",
      sugar: "14-18°Brix",
      description: "每顆約7～8兩的大果，全園裡長得最好的那一批。果形圓潤、香氣濃郁，打開盒蓋整個房間都是水蜜桃香，送禮大方有面子。好桃子，自己會說話。",
      tags: ["送禮首選", "高山限定", "全程冷鏈"],
      rating: 5.0,
      reviews: 194,
      inStock: false
    },
    {
      id: 23,
      spec: "5大裝",
      size: "8兩以上・限量",
      badge: "👑 頂級限量",
      limited: true,
      note: "限量預訂・依採收供貨",
      photo: "src/img/photo-5big.jpg",
      img: "src/img/sticker-crown.png",
      name: "梨山上海蜜水蜜桃 5大裝",
      emoji: "🍑",
      price: 1100,
      unit: "盒（5粒，每顆8兩以上）",
      category: "水蜜桃",
      season: "7月上旬-8月上旬",
      origin: "台中梨山",
      sugar: "14-18°Brix",
      description: "每顆8兩以上的頂級大果，數量稀少，一棵樹採不出幾顆，是全園一顆一顆親手挑選出來的驕傲。放在掌心沉甸甸，是水蜜桃裡的天花板。※ 8兩以上為限量規格，可接受預訂，依採收狀況供貨，不保證一定有貨，敬請見諒。",
      tags: ["限量", "可預訂", "頂級"],
      rating: 5.0,
      reviews: 87,
      inStock: false
    }
  ]
};

const fruitsData = PRODUCT_LINES[SEASON.key];

// ===== 水果知識庫（依產季分組）=====
const KNOWLEDGE = {
  persimmon: [
    {
      id: 201,
      fruit: "甜柿",
      emoji: "🧡",
      icon: "src/img/persimmon-sparkle.svg",
      title: "怎麼挑最好吃的甜柿",
      category: "挑選技巧",
      content: "好的甜柿看三件事：果皮橘紅有光澤、果形飽滿端正、頂上的萼片完整沒有脫落。同樣大小，拿起來越沉的越多汁。富有甜柿是「甜柿」品種，不需要脫澀，熟了就能直接吃。",
      tips: ["果皮橘紅、有光澤", "萼片完整、果皮沒有碰傷", "同樣大小，越沉的越多汁"]
    },
    {
      id: 202,
      fruit: "甜柿",
      emoji: "❄️",
      title: "甜柿怎麼保存",
      category: "保存方法",
      content: "收到就能吃。喜歡清脆口感的，用塑膠袋包好放冰箱冷藏，可以保持脆度、減少水分流失；喜歡軟一點的，放室溫幾天，果肉會慢慢變軟變甜。",
      tips: ["喜歡脆的：包好冷藏", "喜歡軟的：室溫放幾天", "吃之前再清洗"]
    },
    {
      id: 203,
      fruit: "甜柿",
      emoji: "🔪",
      title: "甜柿怎麼吃最對味",
      category: "吃法推薦",
      content: "最簡單的吃法：洗淨削皮，像切蘋果一樣切塊，一口咬下清脆又甜。也可以切片拌進沙拉、搭配優格，或冰過再吃，冬天的水果盤一定要有它。",
      tips: ["削皮切塊，脆甜最直接", "切片拌沙拉、配優格", "冰過再吃更清爽"]
    },
    {
      id: 204,
      fruit: "甜柿",
      emoji: "⚖️",
      title: "7A、8A……是什麼意思",
      category: "常見疑問",
      content: "甜柿依單顆大小分級，數字越大、果實越大：7A 每顆約6～7兩，一路到 11A 每顆10兩以上。1台斤 = 16兩 = 600公克，1兩 = 37.5公克。重量為梨山慣例的秤重，可能有些微誤差，有疑問直接告訴我們。",
      tips: ["7A 約6～7兩，11A 10兩以上", "1台斤 = 16兩 = 600公克", "有疑問直接 LINE 我們"]
    },
    {
      id: 205,
      fruit: "甜柿",
      emoji: "🏔️",
      title: "梨山甜柿的產地故事",
      category: "產地故事",
      content: "梨山高海拔、冬天冷涼、日夜溫差大，果實長得慢，甜分有時間慢慢累積。秋冬是甜柿的產季，橘紅色的果實掛滿枝頭，是梨山冬天最溫暖的風景。",
      tips: ["日夜溫差大，甜分慢慢累積", "秋冬限定，一年一收", "賣完就要再等一年"]
    },
    {
      id: 206,
      fruit: "甜柿",
      emoji: "💪",
      title: "甜柿的營養",
      category: "營養知識",
      content: "甜柿富含膳食纖維與維生素 C，橘紅色的果肉也含有胡蘿蔔素。口感清脆、甜度高，是冬天大人小孩都喜歡的水果。",
      tips: ["富含膳食纖維", "含維生素 C 與胡蘿蔔素", "飯後一片，清甜爽口"]
    }
  ],

  pear: [
    {
      id: 101,
      fruit: "甘露梨",
      emoji: "🍐",
      title: "怎麼挑最好吃的甘露梨",
      category: "挑選技巧",
      content: "好梨看三件事：果形飽滿端正、果皮光滑沒有碰傷、同樣大小拿起來越沉的越多汁。水梨不需要追熟，在樹上熟成的甜度就是它最好吃的樣子——所以「熟了才採」比什麼都重要。",
      tips: ["同樣大小，拿起來越沉的越多汁", "果皮光滑完整、沒有碰傷凹陷", "果梗新鮮，代表採收不久"]
    },
    {
      id: 102,
      fruit: "甘露梨",
      emoji: "❄️",
      title: "甘露梨怎麼保存",
      category: "保存方法",
      content: "水梨收到就能吃，不用追熟。吃不完的用報紙或保鮮袋一顆一顆包好，放進冰箱冷藏，可以減少水分流失、保持清脆口感。越新鮮越好吃，建議收到後盡早享用。",
      tips: ["包好再冷藏，避免果皮失水變皺", "冰過再吃，清脆又爽口", "切開後盡快吃完，避免氧化變色"]
    },
    {
      id: 103,
      fruit: "甘露梨",
      emoji: "🔪",
      title: "甘露梨怎麼吃最對味",
      category: "吃法推薦",
      content: "最經典的吃法就是冰過削皮切塊，一口咬下清脆爆汁。秋冬天氣轉涼，也可以加冰糖燉成梨湯，暖暖的甜湯全家都愛。",
      tips: ["冰過削皮切塊，最能吃出清甜", "削好的梨泡一下淡鹽水，比較不會變色", "冰糖燉梨，秋冬的暖心甜湯"]
    },
    {
      id: 104,
      fruit: "甘露梨",
      emoji: "⚖️",
      title: "「斤」和「兩」怎麼換算",
      category: "常見疑問",
      content: "台灣賣水果常用台斤：1台斤 = 16兩 = 600公克。梨山的慣例是連套袋一起秤重，因為拆袋容易傷到果皮；水果從採收到送達也會自然流失一點水分，重量可能有些微誤差。如果誤差超出你能接受的範圍，直接告訴我們，一定給你滿意的處理方式。",
      tips: ["1台斤 = 16兩 = 600公克", "1兩 = 37.5公克", "有疑問直接 LINE 我們，一定給你滿意的答覆"]
    },
    {
      id: 105,
      fruit: "甘露梨",
      emoji: "🏔️",
      title: "梨山，因梨得名",
      category: "產地故事",
      content: "梨山海拔約2000公尺，高山冷涼、日夜溫差大，特別適合溫帶水梨生長，「梨山」這個名字就是因為這裡盛產梨子而來。白天曬飽陽光、夜裡低溫把甜分鎖進果肉，這是高山梨細緻多汁的秘密。",
      tips: ["海拔越高、溫差越大，果肉越細緻", "秋季限定，一年只收一次", "賣完就要再等一年"]
    },
    {
      id: 106,
      fruit: "甘露梨",
      emoji: "💧",
      title: "水梨的營養",
      category: "營養知識",
      content: "水梨水分飽滿、富含膳食纖維，熱量不高，秋天天氣乾燥時來一顆最解渴。冰涼爽脆的口感，是大人小孩都喜歡的飯後水果。",
      tips: ["水分飽滿，秋天解渴首選", "富含膳食纖維", "飯後來一片，清爽不膩口"]
    }
  ],

  peach:   [
    {
      id: 1,
      fruit: "水蜜桃",
      emoji: "🍑",
      title: "怎麼挑最好吃的水蜜桃",
      category: "挑選技巧",
      content: "好的水蜜桃看三個地方：果皮帶著自然的紅暈與細絨毛、湊近有濃郁香氣、輕壓果頂有一點點彈性。梨山上海蜜果皮薄如紙，成熟時香氣會自己飄出來——果園裡的老經驗：用鼻子挑桃子，比用眼睛準。",
      tips: ["輕壓果頂有微微彈性代表熟成剛好", "香氣越濃表示越接近最佳賞味期", "絨毛完整代表沒有過度碰撞搬運"]
    },
    {
      id: 2,
      fruit: "水蜜桃",
      emoji: "🌡️",
      title: "水蜜桃的追熟與保存",
      category: "保存方法",
      content: "收到水蜜桃如果還偏硬，放室溫陰涼處 1-2 天追熟，香氣會越來越濃；摸起來微軟就是最好吃的時候。要冰的話等熟了再冰，冷藏後風味更清甜，但不要超過 3 天——水蜜桃不等人。",
      tips: ["偏硬先常溫追熟，變軟再冷藏", "冷藏前用紙巾包好，避免吸走水分", "食用前 30 分鐘從冰箱取出，甜度香氣最佳"]
    },
    {
      id: 3,
      fruit: "水蜜桃",
      emoji: "⚖️",
      title: "「兩數」是怎麼算的",
      category: "常見疑問",
      content: "梨山的慣例是連套袋一起過選果機秤重，因為拆袋容易傷到嬌嫩的果皮。水蜜桃從採收到送達會自然流失一點水分，重量可能有些微誤差。如果誤差超出你能接受的範圍，直接告訴我們，一定給你滿意的處理方式。",
      tips: ["1兩 = 37.5公克，8兩約300公克", "連袋秤重是保護果實的必要做法", "有疑問直接 LINE 我們，一定給你滿意的答覆"]
    },
    {
      id: 4,
      fruit: "水蜜桃",
      emoji: "❄️",
      title: "全程冷鏈，為什麼重要",
      category: "配送知識",
      content: "水蜜桃是最嬌貴的水果，夏季高溫最容易造成悶熱、軟化與碰傷。我們從採收、包裝到宅配全程冷鏈冷藏，就是要讓桃子離開梨山時是什麼樣子，到你手上還是什麼樣子。",
      tips: ["收到請第一時間開箱檢查", "有任何問題儘速拍照聯繫我們", "配送高峰期請留意簡訊與電話通知"]
    },
    {
      id: 5,
      fruit: "水蜜桃",
      emoji: "💪",
      title: "水蜜桃的營養價值",
      category: "營養知識",
      content: "水蜜桃富含維生素C、鉀離子與膳食纖維，果肉柔軟好消化，是老人小孩都適合的水果。梨山日夜溫差大，果實把糖分慢慢存進去，甜度高卻不膩口，飯後一顆剛剛好。",
      tips: ["果皮營養豐富，洗淨後可連皮吃", "腸胃較弱者建議去皮食用", "冰過的水蜜桃打成冰沙是夏天的享受"]
    },
    {
      id: 6,
      fruit: "水蜜桃",
      emoji: "🏔️",
      title: "梨山上海蜜的產地故事",
      category: "產地故事",
      content: "梨山海拔約2000公尺，日夜溫差15°C以上，白天曬飽太陽、夜裡冷得把糖鎖進果肉——這是上海蜜甜的秘密。我們在這裡用心耕耘，只做一件事：把水蜜桃種好。每一顆套袋、每一次巡園，都是我們的堅持。",
      tips: ["產季只有7月上旬到8月上旬短短三週", "海拔越高、溫差越大，甜度越高", "草生栽培不用除草劑，果園裡蟲鳴鳥叫"]
    }
  ]
};

const fruitKnowledge = KNOWLEDGE[SEASON.key];
