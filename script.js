const hero = document.getElementById("hero");
const titleButton = document.getElementById("title-button");
const heroHomeButton = document.getElementById("hero-home-button");
const topBanners = document.getElementById("top-banners");
const homeView = document.getElementById("home-view");
const trainView = document.getElementById("train-view");
const readView = document.getElementById("read-view");
const writeView = document.getElementById("write-view");
const statsView = document.getElementById("stats-view");
const vocabView = document.getElementById("vocab-view");
const timeView = document.getElementById("time-view");
const kataView = document.getElementById("kata-view");
const hiraView = document.getElementById("hira-view");
const homeButton = document.getElementById("home-button");
const trainButton = document.getElementById("train-button");
const readButton = document.getElementById("read-button");
const writeButton = document.getElementById("write-button");
const masteryCounterFill = document.getElementById("mastery-counter-fill");
const masteryCounterCurrent = document.getElementById("mastery-counter-current");
const masteryCounterTotal = document.getElementById("mastery-counter-total");
const masteryCounterTotalInline = document.getElementById("mastery-counter-total-inline");
const wordMasteryFill = document.getElementById("word-mastery-fill");
const wordMasteryCurrent = document.getElementById("word-mastery-current");
const wordMasteryTotal = document.getElementById("word-mastery-total");
const wordMasteryTotalInline = document.getElementById("word-mastery-total-inline");
const PAGE_SAFE_PADDING = 20;
const STREAK_STORAGE_KEY = "noboru-streaks-v1";
const STATS_STORAGE_KEY = "noboru-stats-v1";
const VOCAB_PROGRESS_KEY = "noboru-vocab-progress-v1";
const TIME_PROGRESS_KEY = "noboru-time-progress-v1";

let appData = null;
let trainState = null;
let kataQuizState = null;
let hiraQuizState = null;
let writeState = null;
let readSessionState = null;
let vocabQuizState = null;
let timeQuizState = null;
let progressStatus = { easy: 0, hard: 0, kanjiEasy: {} };
let flashcardMetadataMap = new Map();
let streakData = { daily: {} };
let statsData = null;
let vocabProgress = { correctByWord: {}, attempts: 0, correct: 0 };
let timeProgress = { correctByWord: {}, attempts: 0, correct: 0 };

const PROGRESS_STORAGE_KEY = "noboru-progress-status-v1";

const KATA_WORD_BANK = {
  1: [
    { jp: "アイス", en: "ice cream" }, { jp: "カメラ", en: "camera" }, { jp: "ホテル", en: "hotel" },
    { jp: "バス", en: "bus" }, { jp: "テスト", en: "test" }, { jp: "ノート", en: "notebook" },
    { jp: "コーヒー", en: "coffee" }, { jp: "パン", en: "bread" }, { jp: "テレビ", en: "television" },
    { jp: "トイレ", en: "toilet" }, { jp: "ドア", en: "door" }, { jp: "ペン", en: "pen" }
  ],
  2: [
    { jp: "コンピューター", en: "computer" }, { jp: "スケジュール", en: "schedule" }, { jp: "レストラン", en: "restaurant" },
    { jp: "クリスマス", en: "Christmas" }, { jp: "アニメーション", en: "animation" }, { jp: "ミュージック", en: "music" },
    { jp: "デパート", en: "department store" }, { jp: "フルーツ", en: "fruit" }, { jp: "ニュース", en: "news" },
    { jp: "スポーツ", en: "sports" }, { jp: "カレンダー", en: "calendar" }, { jp: "バレンタイン", en: "Valentine's Day" }
  ],
  3: [
    { jp: "コミュニケーション", en: "communication" }, { jp: "インフラストラクチャー", en: "infrastructure" }, { jp: "インターナショナル", en: "international" },
    { jp: "トランスフォーメーション", en: "transformation" }, { jp: "コンフィギュレーション", en: "configuration" }, { jp: "リハビリテーション", en: "rehabilitation" },
    { jp: "パーソナライゼーション", en: "personalization" }, { jp: "インフォメーション", en: "information" }, { jp: "マニュファクチャリング", en: "manufacturing" },
    { jp: "デモンストレーション", en: "demonstration" }, { jp: "アプリケーション", en: "application" }, { jp: "オーガニゼーション", en: "organization" }
  ]
};
const HIRA_WORD_BANK = Object.fromEntries(
  Object.entries(KATA_WORD_BANK).map(([level, words]) => [
    level,
    words.map((word) => ({ ...word, jp: katakanaToHiragana(word.jp) }))
  ])
);
const READ_SENTENCE_POOL = [
  {
    jp: "今日は学校へ行きます。",
    en: "Today I go to school."
  },
  {
    jp: "私は日本語を勉強します。",
    en: "I study Japanese."
  },
  {
    jp: "朝ご飯を食べて、水を飲みます。",
    en: "I eat breakfast and drink water."
  },
  {
    jp: "友だちと駅で会います。",
    en: "I meet my friend at the station."
  },
  {
    jp: "家で本を読みます。",
    en: "I read a book at home."
  },
  {
    jp: "毎日、公園を散歩します。",
    en: "I take a walk in the park every day."
  },
  {
    jp: "昨日は雨でした。",
    en: "Yesterday it was rainy."
  },
  {
    jp: "来週、友だちの家へ行きます。",
    en: "Next week I will go to my friend's house."
  },
  {
    jp: "先生の話を聞きます。",
    en: "I listen to the teacher's talk."
  },
  {
    jp: "土曜日に買い物をします。",
    en: "I go shopping on Saturday."
  },
  {
    jp: "今晩、家族と晩ご飯を食べます。",
    en: "Tonight I eat dinner with my family."
  },
  {
    jp: "日曜日は家で休みます。",
    en: "On Sunday I rest at home."
  }
];
const WRITE_SENTENCE_BANK = {
  1: [
    "わたしはがくせいです。",
    "きょうはいいてんきです。",
    "あしたはやすみです。",
    "ほんをよみます。",
    "ともだちとごはんをたべます。"
  ],
  2: [
    "きのう、えきのちかくでともだちにあいました。",
    "まいあさ、コーヒーをのんでからべんきょうします。",
    "しゅうまつはかぞくとこうえんへいきます。",
    "こんばん、いえでえいがをみるよていです。",
    "このみせのりょうりはやすくておいしいです。"
  ],
  3: [
    "しごとのあとでとしょかんにいって、にほんごのぶんぽうをふくしゅうしました。",
    "あめがふっていたので、でんしゃでかえってからいえでゆっくりほんをよみました。",
    "せんせいにしつもんしたあと、ノートにたいせつなことをまとめました。",
    "やすみのひはともだちとまちをさんぽして、あたらしいみせをさがします。",
    "あしたのしけんのために、きょうのよるははやくねることにしました。"
  ]
};
const STORY_KANJI_READING_MAP = {
  今: "いま", 日: "ひ", 学: "がっ", 校: "こう", 後: "あと", 駅: "えき", 近: "ちか", 図: "と", 書: "しょ", 館: "かん", 行: "い",
  友: "とも", 新: "あたら", 本: "ほん", 読: "よ", 静: "しず", 場: "ば", 所: "しょ", 語: "ご", 勉: "べん", 強: "きょう",
  帰: "かえ", 店: "みせ", 温: "あたた", 飲: "の", 物: "もの", 買: "か", 家: "いえ", 少: "すこ", 休: "やす",
  夜: "よる", 明: "あした", 予: "よ", 定: "てい", 早: "はや", 寝: "ね",
  朝: "あさ", 飯: "はん", 前: "まえ", 短: "みじか", 散: "さん", 歩: "ぽ", 空: "くう", 気: "き", 吸: "す", 分: "きぶん", 整: "ととの",
  昼: "ひる", 先: "せん", 生: "せい", 質: "しつ", 問: "もん", 文: "ぶん", 法: "ぽう", 確: "かく", 認: "にん",
  週: "しゅう", 末: "まつ", 族: "ぞく", 公: "こう", 園: "えん", 写: "しゃ", 真: "しん", 撮: "と", 話: "はな", 過: "す",
  雨: "あめ", 窓: "まど", 音: "おと", 聞: "き", 茶: "ちゃ",
  見: "み", 緒: "しょ", 料: "りょう", 食: "た",
  電: "でん", 車: "しゃ", 中: "なか", 楽: "がく", 到: "とう", 着: "ちゃく", 単: "たん", 直: "なお",
  仕: "し", 事: "ごと", 運: "うん", 動: "どう", 体: "からだ", 持: "きも",
  映: "えい", 画: "が"
};
const STORY_TERM_READING_MAP = {
  今日: "きょう",
  一緒: "いっしょ",
  単語: "たんご",
  気持: "きも",
  私: "わたし",
  日本語: "にほんご",
  朝: "あさ",
  飯: "はん",
  会: "あ",
  毎日: "まいにち",
  昨日: "きのう",
  来週: "らいしゅう",
  先生: "せんせい",
  土曜日: "どようび",
  今晩: "こんばん",
  晩: "ばん",
  日曜日: "にちようび"
};
const VOCAB_CATEGORIES = {
  verbs: { title: "Verbs", icon: "🏃", words: [
    { en: "to go", jp: "行く", furi: "いく" }, { en: "to come", jp: "来る", furi: "くる" },
    { en: "to eat", jp: "食べる", furi: "たべる" }, { en: "to drink", jp: "飲む", furi: "のむ" },
    { en: "to see", jp: "見る", furi: "みる" }, { en: "to read", jp: "読む", furi: "よむ" },
    { en: "to write", jp: "書く", furi: "かく" }, { en: "to listen", jp: "聞く", furi: "きく" },
    { en: "to speak", jp: "話す", furi: "はなす" }, { en: "to sleep", jp: "寝る", furi: "ねる" },
    { en: "to wake up", jp: "起きる", furi: "おきる" }, { en: "to buy", jp: "買う", furi: "かう" },
    { en: "to meet", jp: "会う", furi: "あう" }, { en: "to wait", jp: "待つ", furi: "まつ" },
    { en: "to study", jp: "勉強する", furi: "べんきょうする" }, { en: "to work", jp: "働く", furi: "はたらく" },
    { en: "to return home", jp: "帰る", furi: "かえる" }, { en: "to enter", jp: "入る", furi: "はいる" },
    { en: "to leave", jp: "出る", furi: "でる" }, { en: "to start", jp: "始める", furi: "はじめる" },
    { en: "to finish", jp: "終わる", furi: "おわる" }, { en: "to rest", jp: "休む", furi: "やすむ" }
  ]},
  objects: { title: "Objects", icon: "📦", words: [
    { en: "book", jp: "本", furi: "ほん" }, { en: "pen", jp: "ペン", furi: "ぺん" },
    { en: "bag", jp: "かばん", furi: "かばん" }, { en: "phone", jp: "電話", furi: "でんわ" },
    { en: "clock", jp: "時計", furi: "とけい" }, { en: "chair", jp: "いす", furi: "いす" },
    { en: "desk", jp: "机", furi: "つくえ" }, { en: "door", jp: "ドア", furi: "どあ" },
    { en: "window", jp: "窓", furi: "まど" }, { en: "key", jp: "鍵", furi: "かぎ" },
    { en: "umbrella", jp: "傘", furi: "かさ" }, { en: "map", jp: "地図", furi: "ちず" },
    { en: "wallet", jp: "財布", furi: "さいふ" }, { en: "camera", jp: "カメラ", furi: "かめら" },
    { en: "newspaper", jp: "新聞", furi: "しんぶん" }, { en: "notebook", jp: "ノート", furi: "のーと" },
    { en: "school", jp: "学校", furi: "がっこう" }, { en: "company", jp: "会社", furi: "かいしゃ" },
    { en: "station gate", jp: "改札", furi: "かいさつ" }, { en: "entrance", jp: "入口", furi: "いりぐち" },
    { en: "exit", jp: "出口", furi: "でぐち" }, { en: "classroom", jp: "教室", furi: "きょうしつ" }
  ]},
  colors: { title: "Colors", icon: "🎨", words: [
    { en: "red", jp: "赤", furi: "あか" }, { en: "blue", jp: "青", furi: "あお" },
    { en: "yellow", jp: "黄色", furi: "きいろ" }, { en: "green", jp: "緑", furi: "みどり" },
    { en: "white", jp: "白", furi: "しろ" }, { en: "black", jp: "黒", furi: "くろ" },
    { en: "brown", jp: "茶色", furi: "ちゃいろ" }, { en: "purple", jp: "紫", furi: "むらさき" },
    { en: "pink", jp: "ピンク", furi: "ぴんく" }, { en: "orange", jp: "オレンジ", furi: "おれんじ" },
    { en: "gray", jp: "灰色", furi: "はいいろ" }, { en: "gold", jp: "金色", furi: "きんいろ" },
    { en: "silver", jp: "銀色", furi: "ぎんいろ" }, { en: "light blue", jp: "水色", furi: "みずいろ" }
  ]},
  animals: { title: "Animals", icon: "🐾", words: [
    { en: "dog", jp: "犬", furi: "いぬ" }, { en: "cat", jp: "猫", furi: "ねこ" },
    { en: "bird", jp: "鳥", furi: "とり" }, { en: "fish", jp: "魚", furi: "さかな" },
    { en: "horse", jp: "馬", furi: "うま" }, { en: "cow", jp: "牛", furi: "うし" },
    { en: "pig", jp: "豚", furi: "ぶた" }, { en: "rabbit", jp: "うさぎ", furi: "うさぎ" },
    { en: "monkey", jp: "猿", furi: "さる" }, { en: "elephant", jp: "象", furi: "ぞう" },
    { en: "mouse", jp: "ねずみ", furi: "ねずみ" }, { en: "tiger", jp: "虎", furi: "とら" },
    { en: "lion", jp: "ライオン", furi: "らいおん" }, { en: "bear", jp: "熊", furi: "くま" }
  ]},
  body: { title: "Body Parts", icon: "🫀", words: [
    { en: "head", jp: "頭", furi: "あたま" }, { en: "face", jp: "顔", furi: "かお" },
    { en: "eye", jp: "目", furi: "め" }, { en: "ear", jp: "耳", furi: "みみ" },
    { en: "nose", jp: "鼻", furi: "はな" }, { en: "mouth", jp: "口", furi: "くち" },
    { en: "hand", jp: "手", furi: "て" }, { en: "foot", jp: "足", furi: "あし" },
    { en: "stomach", jp: "お腹", furi: "おなか" }, { en: "back", jp: "背中", furi: "せなか" },
    { en: "hair", jp: "髪", furi: "かみ" }, { en: "tooth", jp: "歯", furi: "は" },
    { en: "neck", jp: "首", furi: "くび" }, { en: "shoulder", jp: "肩", furi: "かた" }
  ]},
  vehicles: { title: "Vehicles", icon: "🚗", words: [
    { en: "car", jp: "車", furi: "くるま" }, { en: "train", jp: "電車", furi: "でんしゃ" },
    { en: "bus", jp: "バス", furi: "ばす" }, { en: "airplane", jp: "飛行機", furi: "ひこうき" },
    { en: "bicycle", jp: "自転車", furi: "じてんしゃ" }, { en: "taxi", jp: "タクシー", furi: "たくしー" },
    { en: "ship", jp: "船", furi: "ふね" }, { en: "motorbike", jp: "バイク", furi: "ばいく" },
    { en: "subway", jp: "地下鉄", furi: "ちかてつ" }, { en: "station", jp: "駅", furi: "えき" },
    { en: "traffic light", jp: "信号", furi: "しんごう" }, { en: "road", jp: "道", furi: "みち" },
    { en: "crosswalk", jp: "横断歩道", furi: "おうだんほどう" }, { en: "parking lot", jp: "駐車場", furi: "ちゅうしゃじょう" }
  ]},
  foods: { title: "Foods", icon: "🍱", words: [
    { en: "rice", jp: "ご飯", furi: "ごはん" }, { en: "bread", jp: "パン", furi: "ぱん" },
    { en: "egg", jp: "卵", furi: "たまご" }, { en: "meat", jp: "肉", furi: "にく" },
    { en: "fish", jp: "魚", furi: "さかな" }, { en: "vegetable", jp: "野菜", furi: "やさい" },
    { en: "fruit", jp: "果物", furi: "くだもの" }, { en: "water", jp: "水", furi: "みず" },
    { en: "tea", jp: "お茶", furi: "おちゃ" }, { en: "coffee", jp: "コーヒー", furi: "こーひー" },
    { en: "milk", jp: "牛乳", furi: "ぎゅうにゅう" }, { en: "juice", jp: "ジュース", furi: "じゅーす" },
    { en: "soup", jp: "スープ", furi: "すーぷ" }, { en: "noodles", jp: "うどん", furi: "うどん" },
    { en: "lunch box", jp: "弁当", furi: "べんとう" }, { en: "breakfast", jp: "朝ご飯", furi: "あさごはん" },
    { en: "lunch", jp: "昼ご飯", furi: "ひるごはん" }, { en: "dinner", jp: "晩ご飯", furi: "ばんごはん" },
    { en: "Japanese food", jp: "和食", furi: "わしょく" }, { en: "break time snack", jp: "お菓子", furi: "おかし" }
  ]},
  emotions: { title: "Emotions", icon: "🙂", words: [
    { en: "happy", jp: "うれしい", furi: "うれしい" }, { en: "sad", jp: "悲しい", furi: "かなしい" },
    { en: "angry", jp: "怒る", furi: "おこる" }, { en: "fun", jp: "楽しい", furi: "たのしい" },
    { en: "scared", jp: "こわい", furi: "こわい" }, { en: "tired", jp: "疲れた", furi: "つかれた" },
    { en: "calm", jp: "落ち着く", furi: "おちつく" }, { en: "excited", jp: "わくわくする", furi: "わくわくする" },
    { en: "worried", jp: "心配", furi: "しんぱい" }, { en: "surprised", jp: "びっくり", furi: "びっくり" },
    { en: "lonely", jp: "さびしい", furi: "さびしい" }, { en: "sleepy", jp: "眠い", furi: "ねむい" },
    { en: "busy", jp: "忙しい", furi: "いそがしい" }, { en: "relieved", jp: "安心", furi: "あんしん" }
  ]},
  adjectives: { title: "Adjectives", icon: "✨", words: [
    { en: "big", jp: "大きい", furi: "おおきい" }, { en: "small", jp: "小さい", furi: "ちいさい" },
    { en: "new", jp: "新しい", furi: "あたらしい" }, { en: "old", jp: "古い", furi: "ふるい" },
    { en: "good", jp: "いい", furi: "いい" }, { en: "bad", jp: "悪い", furi: "わるい" },
    { en: "hot", jp: "暑い", furi: "あつい" }, { en: "cold", jp: "寒い", furi: "さむい" },
    { en: "easy", jp: "やさしい", furi: "やさしい" }, { en: "difficult", jp: "難しい", furi: "むずかしい" },
    { en: "fast", jp: "速い", furi: "はやい" }, { en: "slow", jp: "遅い", furi: "おそい" },
    { en: "expensive", jp: "高い", furi: "たかい" }, { en: "cheap", jp: "安い", furi: "やすい" },
    { en: "near", jp: "近い", furi: "ちかい" }, { en: "far", jp: "遠い", furi: "とおい" },
    { en: "strong", jp: "強い", furi: "つよい" }, { en: "weak", jp: "弱い", furi: "よわい" },
    { en: "bright", jp: "明るい", furi: "あかるい" }, { en: "dark", jp: "暗い", furi: "くらい" }
  ]}
};
const TIME_CATEGORIES = {
  weeks: { title: "Weeks", icon: "📅", words: [
    { en: "monday", jp: "月曜日", furi: "げつようび" }, { en: "tuesday", jp: "火曜日", furi: "かようび" },
    { en: "wednesday", jp: "水曜日", furi: "すいようび" }, { en: "thursday", jp: "木曜日", furi: "もくようび" },
    { en: "friday", jp: "金曜日", furi: "きんようび" }, { en: "saturday", jp: "土曜日", furi: "どようび" },
    { en: "sunday", jp: "日曜日", furi: "にちようび" },
    { en: "weekday", jp: "平日", furi: "へいじつ" }, { en: "weekend", jp: "週末", furi: "しゅうまつ" },
    { en: "every monday", jp: "毎週月曜日", furi: "まいしゅうげつようび" }, { en: "every tuesday", jp: "毎週火曜日", furi: "まいしゅうかようび" },
    { en: "every wednesday", jp: "毎週水曜日", furi: "まいしゅうすいようび" }, { en: "every thursday", jp: "毎週木曜日", furi: "まいしゅうもくようび" },
    { en: "every friday", jp: "毎週金曜日", furi: "まいしゅうきんようび" }, { en: "every saturday", jp: "毎週土曜日", furi: "まいしゅうどようび" },
    { en: "every sunday", jp: "毎週日曜日", furi: "まいしゅうにちようび" },
    { en: "next monday", jp: "次の月曜日", furi: "つぎのげつようび" }, { en: "next tuesday", jp: "次の火曜日", furi: "つぎのかようび" },
    { en: "next wednesday", jp: "次の水曜日", furi: "つぎのすいようび" }, { en: "next thursday", jp: "次の木曜日", furi: "つぎのもくようび" },
    { en: "next friday", jp: "次の金曜日", furi: "つぎのきんようび" }, { en: "next saturday", jp: "次の土曜日", furi: "つぎのどようび" },
    { en: "next sunday", jp: "次の日曜日", furi: "つぎのにちようび" },
    { en: "last monday", jp: "先週の月曜日", furi: "せんしゅうのげつようび" }, { en: "last tuesday", jp: "先週の火曜日", furi: "せんしゅうのかようび" },
    { en: "last wednesday", jp: "先週の水曜日", furi: "せんしゅうのすいようび" }, { en: "last thursday", jp: "先週の木曜日", furi: "せんしゅうのもくようび" },
    { en: "last friday", jp: "先週の金曜日", furi: "せんしゅうのきんようび" }, { en: "last saturday", jp: "先週の土曜日", furi: "せんしゅうのどようび" },
    { en: "last sunday", jp: "先週の日曜日", furi: "せんしゅうのにちようび" }
  ]},
  year: { title: "Year", icon: "🗓️", words: [
    { en: "january", jp: "一月", furi: "いちがつ" }, { en: "february", jp: "二月", furi: "にがつ" },
    { en: "march", jp: "三月", furi: "さんがつ" }, { en: "april", jp: "四月", furi: "しがつ" },
    { en: "may", jp: "五月", furi: "ごがつ" }, { en: "june", jp: "六月", furi: "ろくがつ" },
    { en: "july", jp: "七月", furi: "しちがつ" }, { en: "august", jp: "八月", furi: "はちがつ" },
    { en: "september", jp: "九月", furi: "くがつ" }, { en: "october", jp: "十月", furi: "じゅうがつ" },
    { en: "november", jp: "十一月", furi: "じゅういちがつ" }, { en: "december", jp: "十二月", furi: "じゅうにがつ" },
    { en: "spring", jp: "春", furi: "はる" }, { en: "summer", jp: "夏", furi: "なつ" },
    { en: "autumn", jp: "秋", furi: "あき" }, { en: "winter", jp: "冬", furi: "ふゆ" },
    { en: "year", jp: "年", furi: "とし" }, { en: "month", jp: "月", furi: "つき" },
    { en: "every month", jp: "毎月", furi: "まいつき" }, { en: "every year", jp: "毎年", furi: "まいとし" },
    { en: "new year", jp: "お正月", furi: "おしょうがつ" }, { en: "birthday month", jp: "誕生月", furi: "たんじょうづき" },
    { en: "school year", jp: "年度", furi: "ねんど" }, { en: "monthly", jp: "月ごと", furi: "つきごと" }
  ]},
  days: { title: "Days", icon: "📍", words: [
    { en: "1st day", jp: "一日", furi: "ついたち" }, { en: "2nd day", jp: "二日", furi: "ふつか" },
    { en: "3rd day", jp: "三日", furi: "みっか" }, { en: "4th day", jp: "四日", furi: "よっか" },
    { en: "5th day", jp: "五日", furi: "いつか" }, { en: "6th day", jp: "六日", furi: "むいか" },
    { en: "7th day", jp: "七日", furi: "なのか" }, { en: "8th day", jp: "八日", furi: "ようか" },
    { en: "9th day", jp: "九日", furi: "ここのか" }, { en: "10th day", jp: "十日", furi: "とおか" },
    { en: "11th day", jp: "十一日", furi: "じゅういちにち" }, { en: "12th day", jp: "十二日", furi: "じゅうににち" },
    { en: "13th day", jp: "十三日", furi: "じゅうさんにち" }, { en: "14th day", jp: "十四日", furi: "じゅうよっか" },
    { en: "15th day", jp: "十五日", furi: "じゅうごにち" }, { en: "16th day", jp: "十六日", furi: "じゅうろくにち" },
    { en: "17th day", jp: "十七日", furi: "じゅうななにち" }, { en: "18th day", jp: "十八日", furi: "じゅうはちにち" },
    { en: "19th day", jp: "十九日", furi: "じゅうくにち" }, { en: "20th day", jp: "二十日", furi: "はつか" },
    { en: "21st day", jp: "二十一日", furi: "にじゅういちにち" }, { en: "22nd day", jp: "二十二日", furi: "にじゅうににち" },
    { en: "23rd day", jp: "二十三日", furi: "にじゅうさんにち" }, { en: "24th day", jp: "二十四日", furi: "にじゅうよっか" },
    { en: "25th day", jp: "二十五日", furi: "にじゅうごにち" }, { en: "26th day", jp: "二十六日", furi: "にじゅうろくにち" },
    { en: "27th day", jp: "二十七日", furi: "にじゅうななにち" }, { en: "28th day", jp: "二十八日", furi: "にじゅうはちにち" },
    { en: "29th day", jp: "二十九日", furi: "にじゅうくにち" }, { en: "30th day", jp: "三十日", furi: "さんじゅうにち" },
    { en: "31st day", jp: "三十一日", furi: "さんじゅういちにち" },
    { en: "first day of month", jp: "月初め", furi: "つきはじめ" }, { en: "middle of month", jp: "月半ば", furi: "つきなかば" },
    { en: "end of month", jp: "月末", furi: "げつまつ" }, { en: "day", jp: "日", furi: "ひ" },
    { en: "number of days", jp: "日数", furi: "にっすう" }, { en: "date", jp: "日付", furi: "ひづけ" },
    { en: "daily", jp: "日々", furi: "ひび" }, { en: "all day", jp: "一日中", furi: "いちにちじゅう" }
  ]},
  time: { title: "Time", icon: "⏰", words: [
    { en: "6:00 AM", jp: "午前六時", furi: "ごぜんろくじ" }, { en: "7:30 AM", jp: "午前七時半", furi: "ごぜんしちじはん" },
    { en: "8:00 AM", jp: "午前八時", furi: "ごぜんはちじ" }, { en: "9:00 AM", jp: "午前九時", furi: "ごぜんくじ" },
    { en: "12:00 PM", jp: "正午", furi: "しょうご" }, { en: "1:00 PM", jp: "午後一時", furi: "ごごいちじ" },
    { en: "3:15 PM", jp: "午後三時十五分", furi: "ごごさんじじゅうごふん" }, { en: "5:00 PM", jp: "午後五時", furi: "ごごごじ" },
    { en: "7:00 PM", jp: "午後七時", furi: "ごごしちじ" }, { en: "10:00 PM", jp: "午後十時", furi: "ごごじゅうじ" },
    { en: "1:00 AM", jp: "午前一時", furi: "ごぜんいちじ" }, { en: "2:00 AM", jp: "午前二時", furi: "ごぜんにじ" },
    { en: "3:00 AM", jp: "午前三時", furi: "ごぜんさんじ" }, { en: "4:00 AM", jp: "午前四時", furi: "ごぜんよじ" },
    { en: "5:00 AM", jp: "午前五時", furi: "ごぜんごじ" }, { en: "10:00 AM", jp: "午前十時", furi: "ごぜんじゅうじ" },
    { en: "11:00 AM", jp: "午前十一時", furi: "ごぜんじゅういちじ" }, { en: "2:00 PM", jp: "午後二時", furi: "ごごにじ" },
    { en: "4:00 PM", jp: "午後四時", furi: "ごごよじ" }, { en: "6:00 PM", jp: "午後六時", furi: "ごごろくじ" },
    { en: "8:00 PM", jp: "午後八時", furi: "ごごはちじ" }, { en: "9:00 PM", jp: "午後九時", furi: "ごごくじ" },
    { en: "11:00 PM", jp: "午後十一時", furi: "ごごじゅういちじ" }, { en: "midnight", jp: "午前零時", furi: "ごぜんれいじ" },
    { en: "half past", jp: "半", furi: "はん" }, { en: "quarter past", jp: "十五分", furi: "じゅうごふん" },
    { en: "quarter to", jp: "四十五分", furi: "よんじゅうごふん" }, { en: "o'clock", jp: "時", furi: "じ" },
    { en: "minute", jp: "分", furi: "ふん" }, { en: "second", jp: "秒", furi: "びょう" },
    { en: "morning AM", jp: "午前", furi: "ごぜん" }, { en: "afternoon PM", jp: "午後", furi: "ごご" },
    { en: "what time", jp: "何時", furi: "なんじ" }, { en: "at 7 o'clock", jp: "七時に", furi: "しちじに" },
    { en: "from 8 to 5", jp: "八時から五時まで", furi: "はちじからごじまで" }, { en: "about 3 o'clock", jp: "三時ごろ", furi: "さんじごろ" }
  ]},
  expressions: { title: "Time Expressions", icon: "🧭", words: [
    { en: "today", jp: "今日", furi: "きょう" }, { en: "yesterday", jp: "昨日", furi: "きのう" },
    { en: "tomorrow", jp: "明日", furi: "あした" }, { en: "this week", jp: "今週", furi: "こんしゅう" },
    { en: "last week", jp: "先週", furi: "せんしゅう" }, { en: "next week", jp: "来週", furi: "らいしゅう" },
    { en: "this month", jp: "今月", furi: "こんげつ" }, { en: "last month", jp: "先月", furi: "せんげつ" },
    { en: "next month", jp: "来月", furi: "らいげつ" }, { en: "this year", jp: "今年", furi: "ことし" },
    { en: "last year", jp: "去年", furi: "きょねん" }, { en: "next year", jp: "来年", furi: "らいねん" },
    { en: "morning", jp: "朝", furi: "あさ" }, { en: "this morning", jp: "今朝", furi: "けさ" },
    { en: "evening", jp: "夕方", furi: "ゆうがた" }, { en: "night", jp: "夜", furi: "よる" },
    { en: "tonight", jp: "今夜", furi: "こんや" }, { en: "noon", jp: "昼", furi: "ひる" },
    { en: "daily", jp: "毎日", furi: "まいにち" }, { en: "every morning", jp: "毎朝", furi: "まいあさ" },
    { en: "every night", jp: "毎晩", furi: "まいばん" }, { en: "every week", jp: "毎週", furi: "まいしゅう" },
    { en: "every year", jp: "毎年", furi: "まいとし" }, { en: "now", jp: "今", furi: "いま" },
    { en: "soon", jp: "もうすぐ", furi: "もうすぐ" }, { en: "already", jp: "もう", furi: "もう" },
    { en: "still", jp: "まだ", furi: "まだ" }, { en: "before", jp: "前", furi: "まえ" },
    { en: "after", jp: "後", furi: "あと" }, { en: "earlier", jp: "さっき", furi: "さっき" },
    { en: "later", jp: "あとで", furi: "あとで" }, { en: "sometimes", jp: "時々", furi: "ときどき" },
    { en: "always", jp: "いつも", furi: "いつも" }, { en: "often", jp: "よく", furi: "よく" },
    { en: "not often", jp: "あまり", furi: "あまり" }, { en: "first", jp: "最初に", furi: "さいしょに" },
    { en: "last", jp: "最後に", furi: "さいごに" }, { en: "from now", jp: "これから", furi: "これから" },
    { en: "until now", jp: "今まで", furi: "いままで" }, { en: "for one hour", jp: "一時間", furi: "いちじかん" },
    { en: "for two hours", jp: "二時間", furi: "にじかん" }, { en: "for one week", jp: "一週間", furi: "いっしゅうかん" },
    { en: "for one month", jp: "一か月", furi: "いっかげつ" }, { en: "for one year", jp: "一年", furi: "いちねん" },
    { en: "day before yesterday", jp: "一昨日", furi: "おととい" }, { en: "day after tomorrow", jp: "明後日", furi: "あさって" },
    { en: "last night", jp: "昨夜", furi: "さくや" }, { en: "tomorrow morning", jp: "明日の朝", furi: "あしたのあさ" }
  ]}
};

function setMode(mode) {
  const isHome = mode === "home";
  const isTrain = mode === "train";
  const isRead = mode === "read";
  const isWrite = mode === "write";
  const isVocab = mode === "vocab";
  const isTime = mode === "time";
  const isStats = mode === "stats";
  const isKata = mode === "kata";
  const isHira = mode === "hira";
  document.body.classList.toggle("mode-home", isHome);
  document.body.classList.toggle("mode-train", isTrain);
  document.body.classList.toggle("mode-read", isRead);
  document.body.classList.toggle("mode-write", isWrite);
  document.body.classList.toggle("mode-vocab", isVocab);
  document.body.classList.toggle("mode-time", isTime);
  document.body.classList.toggle("mode-stats", isStats);
  document.body.classList.toggle("mode-kata", isKata);
  document.body.classList.toggle("mode-hira", isHira);
  homeButton?.classList.toggle("is-active", isHome);
  trainButton?.classList.toggle("is-active", isTrain);
  readButton?.classList.toggle("is-active", isRead);
  writeButton?.classList.toggle("is-active", isWrite);
  homeView.classList.toggle("is-visible", isHome);
  homeView.classList.toggle("is-ready", isHome);
  trainView.classList.toggle("is-visible", isTrain);
  trainView.classList.toggle("is-ready", isTrain);
  readView.classList.toggle("is-visible", isRead);
  readView.classList.toggle("is-ready", isRead);
  writeView.classList.toggle("is-visible", isWrite);
  writeView.classList.toggle("is-ready", isWrite);
  vocabView.classList.toggle("is-visible", isVocab);
  vocabView.classList.toggle("is-ready", isVocab);
  timeView.classList.toggle("is-visible", isTime);
  timeView.classList.toggle("is-ready", isTime);
  statsView.classList.toggle("is-visible", isStats);
  statsView.classList.toggle("is-ready", isStats);
  kataView.classList.toggle("is-visible", isKata);
  kataView.classList.toggle("is-ready", isKata);
  hiraView.classList.toggle("is-visible", isHira);
  hiraView.classList.toggle("is-ready", isHira);
  if (isStats) renderStatsView();
  if (isVocab) renderVocabView();
  if (isTime) renderTimeView();
}

function shuffle(array) {
  const clone = [...array];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function getDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function loadStreakData() {
  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return { daily: {} };
    const parsed = JSON.parse(raw);
    return {
      daily: parsed?.daily && typeof parsed.daily === "object" ? parsed.daily : {}
    };
  } catch {
    return { daily: {} };
  }
}

function saveStreakData() {
  window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streakData));
}

function createDefaultStatsData() {
  return {
    train: { deckStarts: 0, cardsRated: 0, easy: 0, hard: 0, good: 0 },
    read: { storiesGenerated: 0, ratingsTotal: 0, easy: 0, hard: 0, good: 0 },
    write: { generated: 0, completed: 0 },
    kata: { setsStarted: 0, setsCompleted: 0, skips: 0, wordsCorrect: 0 },
    hira: { setsStarted: 0, setsCompleted: 0, skips: 0, wordsCorrect: 0 },
    vocab: { attempts: 0, correct: 0 },
    time: { attempts: 0, correct: 0 }
  };
}

function loadStatsData() {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return createDefaultStatsData();
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultStatsData(),
      ...parsed,
      train: { ...createDefaultStatsData().train, ...(parsed?.train || {}) },
      read: { ...createDefaultStatsData().read, ...(parsed?.read || {}) },
      write: { ...createDefaultStatsData().write, ...(parsed?.write || {}) },
      kata: { ...createDefaultStatsData().kata, ...(parsed?.kata || {}) },
      hira: { ...createDefaultStatsData().hira, ...(parsed?.hira || {}) },
      vocab: { ...createDefaultStatsData().vocab, ...(parsed?.vocab || {}) },
      time: { ...createDefaultStatsData().time, ...(parsed?.time || {}) }
    };
  } catch {
    return createDefaultStatsData();
  }
}

function saveStatsData() {
  window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(statsData));
}

function incrementStat(module, key, amount = 1) {
  if (!statsData || !statsData[module] || typeof statsData[module][key] !== "number") return;
  statsData[module][key] += amount;
  saveStatsData();
}

function loadVocabProgress() {
  try {
    const raw = window.localStorage.getItem(VOCAB_PROGRESS_KEY);
    if (!raw) return { correctByWord: {}, attempts: 0, correct: 0 };
    const parsed = JSON.parse(raw);
    return {
      correctByWord: parsed?.correctByWord && typeof parsed.correctByWord === "object" ? parsed.correctByWord : {},
      attempts: Number(parsed?.attempts) || 0,
      correct: Number(parsed?.correct) || 0
    };
  } catch {
    return { correctByWord: {}, attempts: 0, correct: 0 };
  }
}

function saveVocabProgress() {
  window.localStorage.setItem(VOCAB_PROGRESS_KEY, JSON.stringify(vocabProgress));
  renderTopMasteryCounter();
}

function loadTimeProgress() {
  try {
    const raw = window.localStorage.getItem(TIME_PROGRESS_KEY);
    if (!raw) return { correctByWord: {}, attempts: 0, correct: 0 };
    const parsed = JSON.parse(raw);
    return {
      correctByWord: parsed?.correctByWord && typeof parsed.correctByWord === "object" ? parsed.correctByWord : {},
      attempts: Number(parsed?.attempts) || 0,
      correct: Number(parsed?.correct) || 0
    };
  } catch {
    return { correctByWord: {}, attempts: 0, correct: 0 };
  }
}

function saveTimeProgress() {
  window.localStorage.setItem(TIME_PROGRESS_KEY, JSON.stringify(timeProgress));
  renderTopMasteryCounter();
}

function getVocabWordId(categoryId, word) {
  return `${categoryId}:${word.en}`;
}

function getCategoryMasteredCount(categoryId) {
  const category = VOCAB_CATEGORIES[categoryId];
  if (!category) return 0;
  return category.words.filter((word) => (vocabProgress.correctByWord[getVocabWordId(categoryId, word)] || 0) >= 20).length;
}

function getTimeWordId(categoryId, word) {
  return `${categoryId}:${word.en}`;
}

function getTimeCategoryMasteredCount(categoryId) {
  const category = TIME_CATEGORIES[categoryId];
  if (!category) return 0;
  return category.words.filter((word) => (timeProgress.correctByWord[getTimeWordId(categoryId, word)] || 0) >= 20).length;
}

function recordDailyAttempt(mode) {
  if (!["train", "read", "write"].includes(mode)) return;
  const key = getDateKey();
  if (!streakData.daily[key]) {
    streakData.daily[key] = { train: 0, read: 0, write: 0 };
  }
  streakData.daily[key][mode] = (streakData.daily[key][mode] || 0) + 1;
  saveStreakData();
}

function getStreakWidgetStats() {
  const today = new Date();
  const heatmapDays = [];
  const monthMarkers = [];
  const heatmapRange = 140;
  let weeklyTotal = 0;
  let maxDaily = 0;
  for (let i = heatmapRange - 1; i >= 0; i -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const key = getDateKey(day);
    const counts = streakData.daily[key] || { train: 0, read: 0, write: 0 };
    const total = (counts.train || 0) + (counts.read || 0) + (counts.write || 0);
    if (i < 7) weeklyTotal += total;
    maxDaily = Math.max(maxDaily, total);
    const idx = heatmapDays.length;
    if (day.getDate() === 1 || idx === 0) {
      monthMarkers.push({
        idx,
        label: day.toLocaleDateString("en-US", { month: "short" })
      });
    }
    heatmapDays.push({ key, total });
  }

  let streak = 0;
  const cursor = new Date(today);
  while (true) {
    const key = getDateKey(cursor);
    const counts = streakData.daily[key] || { train: 0, read: 0, write: 0 };
    const total = (counts.train || 0) + (counts.read || 0) + (counts.write || 0);
    if (total <= 0) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const todayCounts = streakData.daily[getDateKey()] || { train: 0, read: 0, write: 0 };
  const todayTotal = (todayCounts.train || 0) + (todayCounts.read || 0) + (todayCounts.write || 0);
  const dailyGoal = 12;
  const progressPercent = Math.min(100, Math.round((todayTotal / dailyGoal) * 100));
  return { heatmapDays, monthMarkers, maxDaily, streak, weeklyTotal, todayCounts, todayTotal, dailyGoal, progressPercent };
}

function katakanaToHiragana(text) {
  return text.replace(/[\u30a1-\u30f6]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60)
  );
}

function buildFallbackFlashcards(levelsData, existingFlashcards) {
  const output = { levels: {} };
  const existingMap = new Map();
  Object.values(existingFlashcards.levels || {}).forEach((arr) => {
    arr.forEach((card) => existingMap.set(card.kanji, card));
  });

  Object.entries(levelsData.levels || {}).forEach(([level, chars]) => {
    output.levels[level] = chars.map((kanji) => {
      if (existingMap.has(kanji)) return existingMap.get(kanji);
      return {
        kanji,
        meaning: "kanji",
        onyomi: [],
        kunyomi: [],
        examples: [{ jp: kanji, en: "kanji" }],
        vocabExamples: []
      };
    });
  });
  return output;
}

function getKanaPronunciationMap() {
  return {
    ア: "a", イ: "i", ウ: "u", エ: "e", オ: "o",
    カ: "ka", キ: "ki", ク: "ku", ケ: "ke", コ: "ko",
    サ: "sa", シ: "shi", ス: "su", セ: "se", ソ: "so",
    タ: "ta", チ: "chi", ツ: "tsu", テ: "te", ト: "to",
    ナ: "na", ニ: "ni", ヌ: "nu", ネ: "ne", ノ: "no",
    ハ: "ha", ヒ: "hi", フ: "fu", ヘ: "he", ホ: "ho",
    マ: "ma", ミ: "mi", ム: "mu", メ: "me", モ: "mo",
    ヤ: "ya", ユ: "yu", ヨ: "yo",
    ラ: "ra", リ: "ri", ル: "ru", レ: "re", ロ: "ro",
    ワ: "wa", ヲ: "wo", ン: "n",
    あ: "a", い: "i", う: "u", え: "e", お: "o",
    か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
    さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
    た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
    な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
    は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
    ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
    や: "ya", ゆ: "yu", よ: "yo",
    ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
    わ: "wa", を: "wo", ん: "n"
  };
}

function loadProgressStatus() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { easy: 0, hard: 0, kanjiEasy: {} };
    const parsed = JSON.parse(raw);
    return {
      easy: Number(parsed?.easy) || 0,
      hard: Number(parsed?.hard) || 0,
      kanjiEasy: parsed?.kanjiEasy && typeof parsed.kanjiEasy === "object" ? parsed.kanjiEasy : {}
    };
  } catch {
    return { easy: 0, hard: 0, kanjiEasy: {} };
  }
}

function saveProgressStatus() {
  window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progressStatus));
  renderTopMasteryCounter();
}

function getKanjiEasyCount(kanji) {
  return Number(progressStatus.kanjiEasy?.[kanji]) || 0;
}

function getKanjiProgressColor(kanji) {
  const count = Math.min(getKanjiEasyCount(kanji), 20);
  if (count <= 0) return "#bcbcbc";
  const ratio = count / 20;
  const start = { r: 188, g: 188, b: 188 };
  const end = { r: 198, g: 255, b: 51 };
  const mix = (s, e) => Math.round(s + (e - s) * ratio);
  return `rgb(${mix(start.r, end.r)}, ${mix(start.g, end.g)}, ${mix(start.b, end.b)})`;
}

function renderTopMasteryCounter() {
  if (!masteryCounterFill || !masteryCounterCurrent || !masteryCounterTotal || !masteryCounterTotalInline) return;
  const allKanji = Object.values(appData?.levels?.levels || {}).flat();
  const total = allKanji.length;
  const mastered = allKanji.filter((kanji) => getKanjiEasyCount(kanji) >= 20).length;
  const percent = total ? Math.round((mastered / total) * 100) : 0;
  masteryCounterFill.style.width = `${percent}%`;
  masteryCounterCurrent.textContent = String(mastered);
  masteryCounterTotal.textContent = String(total);
  masteryCounterTotalInline.textContent = String(total);

  if (!wordMasteryFill || !wordMasteryCurrent || !wordMasteryTotal || !wordMasteryTotalInline) return;
  const vocabWords = Object.entries(VOCAB_CATEGORIES).flatMap(([categoryId, category]) =>
    category.words.map((word) => ({ categoryId, word }))
  );
  const timeWords = Object.entries(TIME_CATEGORIES).flatMap(([categoryId, category]) =>
    category.words.map((word) => ({ categoryId, word }))
  );
  const totalWords = vocabWords.length + timeWords.length;
  const masteredVocab = vocabWords.filter(({ categoryId, word }) =>
    (vocabProgress.correctByWord[getVocabWordId(categoryId, word)] || 0) >= 20
  ).length;
  const masteredTime = timeWords.filter(({ categoryId, word }) =>
    (timeProgress.correctByWord[getTimeWordId(categoryId, word)] || 0) >= 20
  ).length;
  const masteredWords = masteredVocab + masteredTime;
  const wordsPercent = totalWords ? Math.round((masteredWords / totalWords) * 100) : 0;
  wordMasteryFill.style.width = `${wordsPercent}%`;
  wordMasteryCurrent.textContent = String(masteredWords);
  wordMasteryTotal.textContent = String(totalWords);
  wordMasteryTotalInline.textContent = String(totalWords);
}

function buildVocabExample(card) {
  const base = (card.examples || []).find((example) => (example.jp || "").includes(card.kanji))
    || (card.examples || [])[0];
  if (base) {
    return {
      jp: base.jp,
      en: base.en || `${card.meaning || "kanji"} phrase`
    };
  }
  return {
    jp: `${card.kanji}です`,
    en: `${card.meaning || "kanji"}`
  };
}

function buildQuizSetDifferentFromPrevious(bank, previousWords = [], count = 10) {
  const previousSignature = previousWords.map((w) => w.jp).join("|");
  if (!bank || !bank.length) return [];
  let attempts = 0;
  let next = [];
  do {
    next = shuffle(bank).slice(0, Math.min(count, bank.length));
    attempts += 1;
  } while (attempts < 12 && next.map((w) => w.jp).join("|") === previousSignature);
  return next;
}

function positionTooltipWithinViewport(card) {
  const tooltip = card.querySelector(".kanji-tooltip");
  if (!tooltip) return;
  const cardRect = card.getBoundingClientRect();
  const tooltipWidth = tooltip.offsetWidth;
  const idealLeft = cardRect.left + cardRect.width / 2 - tooltipWidth / 2;
  const minLeft = PAGE_SAFE_PADDING;
  const maxLeft = window.innerWidth - PAGE_SAFE_PADDING - tooltipWidth;
  const clampedLeft = Math.min(Math.max(idealLeft, minLeft), maxLeft);
  tooltip.style.setProperty("--tooltip-shift", `${clampedLeft - idealLeft}px`);
}

function createTooltip(cardData) {
  const tooltip = document.createElement("div");
  tooltip.className = "kanji-tooltip";
  if (!cardData) {
    tooltip.textContent = "No metadata yet.";
    return tooltip;
  }
  const onyomi = (cardData.onyomi || []).join(", ") || "-";
  const kunyomi = (cardData.kunyomi || []).join(", ") || "-";
  const examplesText = (cardData.examples || [])
    .slice(0, 3)
    .map((example) => `${example.jp} (${example.en})`)
    .join(" | ");
  tooltip.innerHTML = `
    <strong>${cardData.meaning || "kanji"}</strong>
    <span>On: ${onyomi}</span>
    <span>Kun: ${kunyomi}</span>
    <span>Ex: ${examplesText || "-"}</span>
  `;
  return tooltip;
}

function renderHomeView() {
  const levels = appData.levels.levels || {};
  const allKanji = Object.values(levels).flat();
  const cappedTotal = allKanji.reduce(
    (sum, kanji) => sum + Math.min(getKanjiEasyCount(kanji), 20),
    0
  );
  const progressRatio = allKanji.length ? cappedTotal / (allKanji.length * 20) : 0;
  const progressPercent = Math.round(progressRatio * 100);
  const streakStats = getStreakWidgetStats();
  const flameTierClass = streakStats.streak >= 12
    ? "is-elite"
    : streakStats.streak >= 7
      ? "is-hot"
      : "";

  homeView.innerHTML = `
    <div class="home-rain-layer" aria-hidden="true">
      ${Array.from({ length: 12 }, (_, i) => `
        <span class="rain-drop drop-${i + 1}"></span>
        <span class="rain-ripple ripple-${i + 1}"></span>
      `).join("")}
      ${Array.from({ length: 8 }, (_, i) => `
        <span class="leaf-fall leaf-${i + 1}"></span>
        <span class="leaf-ripple leafripple-${i + 1}"></span>
      `).join("")}
    </div>
    <section class="panel home-tools-panel">
      <p class="home-explore-title">Explore</p>
      <div class="home-mode-grid">
        <button type="button" id="home-open-train" class="home-mode-card">
          <span class="home-mode-icon"><img src="./ASSETS/train-icon.svg" alt="" /></span>
          <strong>Train</strong>
          <small>Flashcard review with progress tracking.</small>
        </button>
        <button type="button" id="home-open-read" class="home-mode-card">
          <span class="home-mode-icon"><img src="./ASSETS/read-icon.svg" alt="" /></span>
          <strong>Read</strong>
          <small>Generate stories with furigana support.</small>
        </button>
        <button type="button" id="kata-open-button" class="home-mode-card">
          <span class="home-mode-icon">ア</span>
          <strong>Katakana</strong>
          <small>Kana grid and typing quiz practice.</small>
        </button>
        <button type="button" id="hira-open-button" class="home-mode-card">
          <span class="home-mode-icon">あ</span>
          <strong>Hiragana</strong>
          <small>Learn basic kana reading and typing.</small>
        </button>
        <button type="button" id="home-open-write" class="home-mode-card">
          <span class="home-mode-icon"><img src="./ASSETS/write-icon.svg" alt="" /></span>
          <strong>Write</strong>
          <small>Type N5 sentences and build speed.</small>
        </button>
        <button type="button" id="home-open-stats" class="home-mode-card">
          <span class="home-mode-icon"><img src="./ASSETS/stats-icon.svg" alt="" /></span>
          <strong>Stats</strong>
          <small>Track streaks, heatmaps, and quiz progress.</small>
        </button>
        <button type="button" id="home-open-vocab" class="home-mode-card">
          <span class="home-mode-icon"><img src="./ASSETS/vocabulary-icon.svg" alt="" /></span>
          <strong>Vocabulary</strong>
          <small>Pick the correct Japanese/furigana word from 4 options.</small>
        </button>
        <button type="button" id="home-open-time" class="home-mode-card">
          <span class="home-mode-icon"><img src="./ASSETS/time-icon.svg" alt="" /></span>
          <strong>Time</strong>
          <small>Guess the correct time, weekday, and date expressions.</small>
        </button>
      </div>
    </section>
    <section class="panel home-global-progress-panel">
      <div class="global-progress-wrap" aria-label="Overall progress">
        <p class="global-progress-label">Global Progress</p>
        <div class="global-progress-track">
          <span class="global-progress-fill" style="width: ${progressPercent}%"></span>
        </div>
        <div class="global-progress-scale">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>
    </section>
    <section class="panel streak-widget-panel">
      <div class="streak-widget-top">
        <div class="streak-widget-title-wrap">
          <span class="streak-flame ${flameTierClass}" aria-hidden="true">
            <span class="streak-flame-glow"></span>
            <span class="streak-flame-outer"></span>
            <span class="streak-flame-inner"></span>
          </span>
          <span class="streak-widget-title">Streak</span>
          <strong class="streak-widget-days">${streakStats.streak} days</strong>
        </div>
        <span class="streak-widget-total">${streakStats.weeklyTotal} wk attempts</span>
      </div>
      <div class="streak-heatmap-months">
        ${streakStats.monthMarkers
          .map((m) => `<span style="grid-column:${m.idx + 1};">${m.label}</span>`)
          .join("")}
      </div>
      <div class="streak-heatmap-grid">
        ${streakStats.heatmapDays
          .map((item) => {
            const level = streakStats.maxDaily <= 0
              ? 0
              : Math.min(4, Math.ceil((item.total / streakStats.maxDaily) * 4));
            return `<span class="streak-cell lvl-${level}" title="${item.key}: ${item.total} attempts"></span>`;
          })
          .join("")}
      </div>
      <div class="streak-modes-row">
        <span>Train ${streakStats.todayCounts.train || 0}</span>
        <span>Read ${streakStats.todayCounts.read || 0}</span>
        <span>Write ${streakStats.todayCounts.write || 0}</span>
      </div>
      <div class="streak-progress-row">
        <strong>${streakStats.todayTotal}/${streakStats.dailyGoal}</strong>
        <small>${streakStats.progressPercent}%</small>
      </div>
      <div class="streak-progress-track">
        <span class="streak-progress-fill" style="width:${streakStats.progressPercent}%"></span>
      </div>
    </section>
  `;
  Object.keys(levels)
    .sort((a, b) => Number(a) - Number(b))
    .forEach((level) => {
      const section = document.createElement("section");
      section.className = "level-section";
      section.innerHTML = `<h2 class="level-title">LEVEL ${level}</h2>`;
      const grid = document.createElement("div");
      grid.className = "kanji-grid";

      levels[level].forEach((kanji) => {
        const card = document.createElement("div");
        card.className = "kanji-card";
        card.setAttribute("tabindex", "0");
        const easyCount = Math.min(getKanjiEasyCount(kanji), 20);
        const progressPercent = Math.round((easyCount / 20) * 100);
        const symbol = document.createElement("span");
        symbol.className = "kanji-symbol";
        symbol.textContent = kanji;
        symbol.classList.add("progress-colored");
        symbol.style.color = getKanjiProgressColor(kanji);
        const miniProgress = document.createElement("div");
        miniProgress.className = "kanji-mini-progress-track";
        miniProgress.innerHTML = `<span class="kanji-mini-progress-fill" style="width: ${progressPercent}%;"></span>`;
        const tooltip = createTooltip(flashcardMetadataMap.get(kanji));
        card.append(symbol, miniProgress, tooltip);
        card.addEventListener("mouseenter", () => positionTooltipWithinViewport(card));
        card.addEventListener("focus", () => positionTooltipWithinViewport(card));
        grid.appendChild(card);
      });

      section.appendChild(grid);
      homeView.appendChild(section);
    });

  homeView.querySelector("#home-open-train").addEventListener("click", () => setMode("train"));
  homeView.querySelector("#home-open-read").addEventListener("click", () => setMode("read"));
  homeView.querySelector("#home-open-write").addEventListener("click", () => setMode("write"));
  homeView.querySelector("#home-open-stats").addEventListener("click", () => setMode("stats"));
  homeView.querySelector("#home-open-vocab").addEventListener("click", () => setMode("vocab"));
  homeView.querySelector("#home-open-time").addEventListener("click", () => setMode("time"));
  homeView.querySelector("#kata-open-button").addEventListener("click", () => setMode("kata"));
  homeView.querySelector("#hira-open-button").addEventListener("click", () => setMode("hira"));
}

function renderStatsView() {
  const streakStats = getStreakWidgetStats();
  const allKanji = Object.values(appData.levels.levels || {}).flat();
  const masteredKanji = allKanji.filter((kanji) => getKanjiEasyCount(kanji) >= 20).length;
  const trainTotal = statsData.train.cardsRated || 0;
  const trainPositive = (statsData.train.easy || 0) + (statsData.train.good || 0);
  const trainAccuracy = trainTotal ? Math.round((trainPositive / trainTotal) * 100) : 0;
  const writeAccuracy = statsData.write.generated
    ? Math.round((statsData.write.completed / statsData.write.generated) * 100)
    : 0;
  const readTotal = statsData.read.ratingsTotal || 0;
  const readPositive = (statsData.read.easy || 0) + (statsData.read.good || 0);
  const readMomentum = readTotal ? Math.round((readPositive / readTotal) * 100) : 0;
  const vocabAccuracy = statsData.vocab.attempts
    ? Math.round((statsData.vocab.correct / statsData.vocab.attempts) * 100)
    : 0;
  const timeAccuracy = statsData.time.attempts
    ? Math.round((statsData.time.correct / statsData.time.attempts) * 100)
    : 0;
  const kanaSets = (statsData.kata.setsCompleted || 0) + (statsData.hira.setsCompleted || 0);
  const todayCounts = streakStats.todayCounts;

  statsView.innerHTML = `
    <section class="panel stats-overview-panel">
      <h2>Stats Dashboard</h2>
      <div class="stats-overview-grid">
        <article class="stats-metric-card"><p>Current Streak</p><strong>${streakStats.streak} days</strong></article>
        <article class="stats-metric-card"><p>Mastered Kanji</p><strong>${masteredKanji}/${allKanji.length}</strong></article>
        <article class="stats-metric-card"><p>Train Accuracy</p><strong>${trainAccuracy}%</strong></article>
        <article class="stats-metric-card"><p>Write Accuracy</p><strong>${writeAccuracy}%</strong></article>
        <article class="stats-metric-card"><p>Vocabulary Accuracy</p><strong>${vocabAccuracy}%</strong></article>
        <article class="stats-metric-card"><p>Time Accuracy</p><strong>${timeAccuracy}%</strong></article>
      </div>
    </section>
    <section class="panel stats-heatmap-panel">
      <h2>Daily Activity</h2>
      <div class="streak-heatmap-months">
        ${streakStats.monthMarkers.map((m) => `<span style="grid-column:${m.idx + 1};">${m.label}</span>`).join("")}
      </div>
      <div class="streak-heatmap-grid">
        ${streakStats.heatmapDays.map((item) => {
          const level = streakStats.maxDaily <= 0 ? 0 : Math.min(4, Math.ceil((item.total / streakStats.maxDaily) * 4));
          return `<span class="streak-cell lvl-${level}" title="${item.key}: ${item.total}"></span>`;
        }).join("")}
      </div>
      <div class="stats-mini-row">
        <span>Today Train ${todayCounts.train || 0}</span>
        <span>Read ${todayCounts.read || 0}</span>
        <span>Write ${todayCounts.write || 0}</span>
      </div>
    </section>
    <section class="panel stats-progress-panel">
      <h2>Progress Bars</h2>
      <div class="stats-progress-item">
        <div><strong>Global Kanji Progress</strong><small>${Math.round((masteredKanji / Math.max(allKanji.length, 1)) * 100)}%</small></div>
        <div class="stats-bar-track"><span style="width:${Math.round((masteredKanji / Math.max(allKanji.length, 1)) * 100)}%"></span></div>
      </div>
      <div class="stats-progress-item">
        <div><strong>Train Deck Starts</strong><small>${statsData.train.deckStarts}</small></div>
        <div class="stats-bar-track"><span style="width:${Math.min(100, statsData.train.deckStarts * 4)}%"></span></div>
      </div>
      <div class="stats-progress-item">
        <div><strong>Read Stories Generated</strong><small>${statsData.read.storiesGenerated}</small></div>
        <div class="stats-bar-track"><span style="width:${Math.min(100, statsData.read.storiesGenerated * 5)}%"></span></div>
      </div>
      <div class="stats-progress-item">
        <div><strong>Kana Quiz Sets Completed</strong><small>${kanaSets}</small></div>
        <div class="stats-bar-track"><span style="width:${Math.min(100, kanaSets * 5)}%"></span></div>
      </div>
      <div class="stats-progress-item">
        <div><strong>Vocabulary Mastery Attempts</strong><small>${vocabProgress.attempts}</small></div>
        <div class="stats-bar-track"><span style="width:${Math.min(100, vocabProgress.attempts * 2)}%"></span></div>
      </div>
      <div class="stats-progress-item">
        <div><strong>Time Mastery Attempts</strong><small>${timeProgress.attempts}</small></div>
        <div class="stats-bar-track"><span style="width:${Math.min(100, timeProgress.attempts * 2)}%"></span></div>
      </div>
    </section>
    <section class="panel stats-advanced-panel">
      <h2>Performance Rings</h2>
      <div class="stats-rings-grid">
        <article class="stats-ring-card">
          <div class="stats-ring" style="--ring:${trainAccuracy}%"><span>${trainAccuracy}%</span></div>
          <p>Train Accuracy</p>
        </article>
        <article class="stats-ring-card">
          <div class="stats-ring" style="--ring:${readMomentum}%"><span>${readMomentum}%</span></div>
          <p>Read Momentum</p>
        </article>
        <article class="stats-ring-card">
          <div class="stats-ring" style="--ring:${writeAccuracy}%"><span>${writeAccuracy}%</span></div>
          <p>Write Precision</p>
        </article>
      </div>
      <div class="stats-read-breakdown">
        <span>Read: Easy ${statsData.read.easy || 0}</span>
        <span>Good ${statsData.read.good || 0}</span>
        <span>Hard ${statsData.read.hard || 0}</span>
      </div>
    </section>
  `;
}

function renderVocabView() {
  if (!vocabQuizState) {
    vocabQuizState = {
      selected: new Set(),
      current: null,
      options: [],
      deckQueue: [],
      initialDeckSize: 0,
      solvedCount: 0,
      locked: false
    };
  }
  const categories = Object.entries(VOCAB_CATEGORIES);
  vocabView.innerHTML = `
    <section class="panel">
      <h2>Vocabulary Quiz</h2>
      <p>Select categories, then run a 12-word deck. Wrong answers go back into the deck.</p>
      <div class="vocab-category-grid" id="vocab-category-grid">
        ${categories.map(([id, category]) => {
          const mastered = getCategoryMasteredCount(id);
          return `
            <button type="button" class="vocab-category-card ${vocabQuizState.selected.has(id) ? "is-selected" : ""}" data-category="${id}">
              <span class="vocab-category-icon">${category.icon}</span>
              <strong>${category.title}</strong>
              <small>${category.words.length} words · ${mastered} mastered</small>
            </button>
          `;
        }).join("")}
      </div>
      <div class="story-controls">
        <button type="button" class="primary-btn" id="vocab-generate-button">Start 12-Word Deck</button>
      </div>
      <section class="vocab-quiz-stage">
        <div class="vocab-words-left-row">
          <strong>Words Left: <span id="vocab-words-left">${vocabQuizState.deckQueue.length || 0}</span></strong>
          <div class="deck-progress-dots vocab-progress-dots" id="vocab-progress-dots" aria-label="Vocabulary deck progress"></div>
        </div>
        <div class="vocab-en-panel">
          <p class="vocab-en-instruction" id="vocab-en-instruction">SELECT CATEGORIES AND PRESS START 12-WORD DECK.</p>
          <p class="vocab-en-prompt" id="vocab-en-prompt"></p>
        </div>
        <div class="vocab-options-grid" id="vocab-options-grid"></div>
        <p class="kata-quiz-hint" id="vocab-hint"></p>
      </section>
    </section>
  `;

  const categoryGrid = vocabView.querySelector("#vocab-category-grid");
  const generateButton = vocabView.querySelector("#vocab-generate-button");
  const instruction = vocabView.querySelector("#vocab-en-instruction");
  const prompt = vocabView.querySelector("#vocab-en-prompt");
  const optionsGrid = vocabView.querySelector("#vocab-options-grid");
  const hint = vocabView.querySelector("#vocab-hint");
  const wordsLeft = vocabView.querySelector("#vocab-words-left");
  const progressDots = vocabView.querySelector("#vocab-progress-dots");

  const getSelectedPool = () => {
    const pool = [];
    [...vocabQuizState.selected].forEach((id) => {
      (VOCAB_CATEGORIES[id]?.words || []).forEach((word) => pool.push({ ...word, categoryId: id }));
    });
    return pool;
  };

  const renderDeckProgress = () => {
    progressDots.innerHTML = "";
    for (let i = 0; i < (vocabQuizState.initialDeckSize || 0); i += 1) {
      const dot = document.createElement("span");
      dot.className = `deck-dot ${i < vocabQuizState.solvedCount ? "is-done" : ""}`;
      progressDots.appendChild(dot);
    }
    wordsLeft.textContent = String(vocabQuizState.deckQueue.length || 0);
  };

  const buildDeck = (pool, size = 12) => {
    const shuffled = shuffle(pool);
    if (shuffled.length >= size) return shuffled.slice(0, size);
    const deck = [...shuffled];
    while (deck.length < size && pool.length) {
      deck.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return deck;
  };

  const drawNextQuestion = () => {
    if (!vocabQuizState.deckQueue.length) {
      vocabQuizState.current = null;
      vocabQuizState.options = [];
      instruction.textContent = "DECK COMPLETE. PRESS START 12-WORD DECK TO PLAY AGAIN.";
      prompt.textContent = "Deck complete! Start another 12-word deck.";
      optionsGrid.innerHTML = "";
      hint.textContent = "Great work.";
      hint.classList.remove("is-wrong");
      hint.classList.add("is-correct");
      renderDeckProgress();
      return;
    }

    const pool = getSelectedPool();
    const current = vocabQuizState.deckQueue.shift();
    const distractors = pool.filter((w) => !(w.jp === current.jp && w.furi === current.furi));
    const fallbackPool = distractors.length >= 3
      ? distractors
      : Object.values(VOCAB_CATEGORIES).flatMap((category) => category.words).filter((w) => !(w.jp === current.jp && w.furi === current.furi));
    vocabQuizState.current = current;
    vocabQuizState.options = shuffle([current, ...shuffle(fallbackPool).slice(0, 3)]);
    vocabQuizState.locked = false;
    instruction.textContent = "GUESS THE ENGLISH WORD BELOW:";
    prompt.textContent = current.en.toUpperCase();
    hint.textContent = "Choose the correct Japanese word.";
    hint.classList.remove("is-correct", "is-wrong");
    renderDeckProgress();
    renderOptions();
  };

  const renderOptions = () => {
    optionsGrid.innerHTML = "";
    (vocabQuizState.options || []).forEach((option) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vocab-option-btn";
      btn.innerHTML = `<strong>${option.jp}</strong><small>${option.furi || ""}</small>`;
      btn.addEventListener("click", () => {
        if (!vocabQuizState.current || vocabQuizState.locked) return;
        vocabQuizState.locked = true;
        const isCorrect = option.jp === vocabQuizState.current.jp && option.furi === vocabQuizState.current.furi;
        vocabProgress.attempts += 1;
        incrementStat("vocab", "attempts");
        if (isCorrect) {
          vocabProgress.correct += 1;
          incrementStat("vocab", "correct");
          const wordId = getVocabWordId(vocabQuizState.current.categoryId, vocabQuizState.current);
          vocabProgress.correctByWord[wordId] = (vocabProgress.correctByWord[wordId] || 0) + 1;
          vocabQuizState.solvedCount += 1;
          hint.textContent = "Correct!";
          hint.classList.add("is-correct");
          hint.classList.remove("is-wrong");
          btn.classList.add("is-correct");
        } else {
          vocabQuizState.deckQueue.push(vocabQuizState.current);
          hint.textContent = "Not quite. Correct answer highlighted.";
          hint.classList.add("is-wrong");
          hint.classList.remove("is-correct");
          btn.classList.add("is-wrong");
          [...optionsGrid.querySelectorAll(".vocab-option-btn")].forEach((node) => {
            if (node.querySelector("strong")?.textContent === vocabQuizState.current.jp) {
              node.classList.add("is-correct-text");
            }
          });
        }
        saveVocabProgress();
        saveStatsData();
        renderDeckProgress();
        setTimeout(() => {
          drawNextQuestion();
        }, 520);
      });
      optionsGrid.appendChild(btn);
    });
  };

  const startDeck = () => {
    const pool = getSelectedPool();
    if (!pool.length) {
      instruction.textContent = "SELECT CATEGORIES AND PRESS START 12-WORD DECK.";
      prompt.textContent = "Select at least one category.";
      optionsGrid.innerHTML = "";
      hint.textContent = "";
      return;
    }
    vocabQuizState.deckQueue = buildDeck(pool, 12);
    vocabQuizState.initialDeckSize = vocabQuizState.deckQueue.length;
    vocabQuizState.solvedCount = 0;
    drawNextQuestion();
  };

  categoryGrid.querySelectorAll("[data-category]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.category;
      if (!id) return;
      if (vocabQuizState.selected.has(id)) vocabQuizState.selected.delete(id);
      else vocabQuizState.selected.add(id);
      vocabQuizState.deckQueue = [];
      vocabQuizState.initialDeckSize = 0;
      vocabQuizState.solvedCount = 0;
      vocabQuizState.current = null;
      vocabQuizState.options = [];
      renderVocabView();
    });
  });

  generateButton.addEventListener("click", startDeck);
  renderDeckProgress();
}

function renderTimeView() {
  if (!timeQuizState) {
    timeQuizState = {
      selected: new Set(),
      current: null,
      options: [],
      deckQueue: [],
      initialDeckSize: 0,
      solvedCount: 0,
      locked: false
    };
  }
  const categories = Object.entries(TIME_CATEGORIES);
  timeView.innerHTML = `
    <section class="panel">
      <h2>Time Quiz</h2>
      <p>Select categories, then run a 12-word deck. Wrong answers go back into the deck.</p>
      <div class="vocab-category-grid" id="time-category-grid">
        ${categories.map(([id, category]) => {
          const mastered = getTimeCategoryMasteredCount(id);
          return `
            <button type="button" class="vocab-category-card ${timeQuizState.selected.has(id) ? "is-selected" : ""}" data-category="${id}">
              <span class="vocab-category-icon">${category.icon}</span>
              <strong>${category.title}</strong>
              <small>${category.words.length} words · ${mastered} mastered</small>
            </button>
          `;
        }).join("")}
      </div>
      <div class="story-controls">
        <button type="button" class="primary-btn" id="time-generate-button">Start 12-Word Deck</button>
      </div>
      <section class="vocab-quiz-stage">
        <div class="vocab-words-left-row">
          <strong>Words Left: <span id="time-words-left">${timeQuizState.deckQueue.length || 0}</span></strong>
          <div class="deck-progress-dots vocab-progress-dots" id="time-progress-dots" aria-label="Time deck progress"></div>
        </div>
        <div class="vocab-en-panel">
          <p class="vocab-en-instruction" id="time-en-instruction">SELECT CATEGORIES AND PRESS START 12-WORD DECK.</p>
          <p class="vocab-en-prompt" id="time-en-prompt"></p>
        </div>
        <div class="vocab-options-grid" id="time-options-grid"></div>
        <p class="kata-quiz-hint" id="time-hint"></p>
      </section>
    </section>
  `;

  const categoryGrid = timeView.querySelector("#time-category-grid");
  const generateButton = timeView.querySelector("#time-generate-button");
  const instruction = timeView.querySelector("#time-en-instruction");
  const prompt = timeView.querySelector("#time-en-prompt");
  const optionsGrid = timeView.querySelector("#time-options-grid");
  const hint = timeView.querySelector("#time-hint");
  const wordsLeft = timeView.querySelector("#time-words-left");
  const progressDots = timeView.querySelector("#time-progress-dots");

  const getSelectedPool = () => {
    const pool = [];
    [...timeQuizState.selected].forEach((id) => {
      (TIME_CATEGORIES[id]?.words || []).forEach((word) => pool.push({ ...word, categoryId: id }));
    });
    return pool;
  };

  const renderDeckProgress = () => {
    progressDots.innerHTML = "";
    for (let i = 0; i < (timeQuizState.initialDeckSize || 0); i += 1) {
      const dot = document.createElement("span");
      dot.className = `deck-dot ${i < timeQuizState.solvedCount ? "is-done" : ""}`;
      progressDots.appendChild(dot);
    }
    wordsLeft.textContent = String(timeQuizState.deckQueue.length || 0);
  };

  const buildDeck = (pool, size = 12) => {
    const shuffled = shuffle(pool);
    if (shuffled.length >= size) return shuffled.slice(0, size);
    const deck = [...shuffled];
    while (deck.length < size && pool.length) {
      deck.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return deck;
  };

  const drawNextQuestion = () => {
    if (!timeQuizState.deckQueue.length) {
      timeQuizState.current = null;
      timeQuizState.options = [];
      instruction.textContent = "DECK COMPLETE. PRESS START 12-WORD DECK TO PLAY AGAIN.";
      prompt.textContent = "Great work!";
      optionsGrid.innerHTML = "";
      hint.textContent = "Time deck complete.";
      hint.classList.remove("is-wrong");
      hint.classList.add("is-correct");
      renderDeckProgress();
      return;
    }

    const pool = getSelectedPool();
    const current = timeQuizState.deckQueue.shift();
    const distractors = pool.filter((w) => !(w.jp === current.jp && w.furi === current.furi));
    const fallbackPool = distractors.length >= 3
      ? distractors
      : Object.values(TIME_CATEGORIES).flatMap((category) => category.words).filter((w) => !(w.jp === current.jp && w.furi === current.furi));
    timeQuizState.current = current;
    timeQuizState.options = shuffle([current, ...shuffle(fallbackPool).slice(0, 3)]);
    timeQuizState.locked = false;
    instruction.textContent = "GUESS THE ENGLISH LABEL BELOW:";
    prompt.textContent = current.en.toUpperCase();
    hint.textContent = "Choose the correct Japanese word.";
    hint.classList.remove("is-correct", "is-wrong");
    renderDeckProgress();
    renderOptions();
  };

  const renderOptions = () => {
    optionsGrid.innerHTML = "";
    (timeQuizState.options || []).forEach((option) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vocab-option-btn";
      btn.innerHTML = `<strong>${option.jp}</strong><small>${option.furi || ""}</small>`;
      btn.addEventListener("click", () => {
        if (!timeQuizState.current || timeQuizState.locked) return;
        timeQuizState.locked = true;
        const isCorrect = option.jp === timeQuizState.current.jp && option.furi === timeQuizState.current.furi;
        timeProgress.attempts += 1;
        incrementStat("time", "attempts");
        if (isCorrect) {
          timeProgress.correct += 1;
          incrementStat("time", "correct");
          const wordId = getTimeWordId(timeQuizState.current.categoryId, timeQuizState.current);
          timeProgress.correctByWord[wordId] = (timeProgress.correctByWord[wordId] || 0) + 1;
          timeQuizState.solvedCount += 1;
          hint.textContent = "Correct!";
          hint.classList.add("is-correct");
          hint.classList.remove("is-wrong");
          btn.classList.add("is-correct");
        } else {
          timeQuizState.deckQueue.push(timeQuizState.current);
          hint.textContent = "Not quite. Correct answer highlighted.";
          hint.classList.add("is-wrong");
          hint.classList.remove("is-correct");
          btn.classList.add("is-wrong");
          [...optionsGrid.querySelectorAll(".vocab-option-btn")].forEach((node) => {
            if (node.querySelector("strong")?.textContent === timeQuizState.current.jp) {
              node.classList.add("is-correct-text");
            }
          });
        }
        saveTimeProgress();
        saveStatsData();
        renderDeckProgress();
        setTimeout(() => {
          drawNextQuestion();
        }, 520);
      });
      optionsGrid.appendChild(btn);
    });
  };

  const startDeck = () => {
    const pool = getSelectedPool();
    if (!pool.length) {
      instruction.textContent = "SELECT CATEGORIES AND PRESS START 12-WORD DECK.";
      prompt.textContent = "Select at least one category.";
      optionsGrid.innerHTML = "";
      hint.textContent = "";
      return;
    }
    timeQuizState.deckQueue = buildDeck(pool, 12);
    timeQuizState.initialDeckSize = timeQuizState.deckQueue.length;
    timeQuizState.solvedCount = 0;
    drawNextQuestion();
  };

  categoryGrid.querySelectorAll("[data-category]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.category;
      if (!id) return;
      if (timeQuizState.selected.has(id)) timeQuizState.selected.delete(id);
      else timeQuizState.selected.add(id);
      timeQuizState.deckQueue = [];
      timeQuizState.initialDeckSize = 0;
      timeQuizState.solvedCount = 0;
      timeQuizState.current = null;
      timeQuizState.options = [];
      renderTimeView();
    });
  });

  generateButton.addEventListener("click", startDeck);
  renderDeckProgress();
}

function getCardBackMarkup(card) {
  const vocabFurigana = card.vocabFurigana || toFuriganaHtml(card.vocabExample?.jp || "", flashcardMetadataMap);
  const examples = (card.examples || [])
    .slice(0, 3)
    .map((example) => `
      <li>
        <strong>${toFuriganaHtml(example.jp || "-", flashcardMetadataMap)}</strong>
        <span>${example.en || "-"}</span>
      </li>
    `)
    .join("");
  return `
    <h3>${card.kanji} · ${card.meaning || "kanji"}</h3>
    <p><strong>Vocab (furigana):</strong> ${vocabFurigana || "-"}</p>
    <p><strong>Vocab translation:</strong> ${card.vocabExample?.en || "-"}</p>
    <p><strong>Onyomi:</strong> ${(card.onyomi || []).join(", ") || "-"}</p>
    <p><strong>Kunyomi:</strong> ${(card.kunyomi || []).join(", ") || "-"}</p>
    <ul>${examples}</ul>
  `;
}

function renderDeckCard() {
  const cardContainer = trainView.querySelector("#deck-card");
  const deckSize = trainView.querySelector("#deck-size");
  const progressDots = trainView.querySelector("#deck-progress-dots");
  const emptyState = trainView.querySelector("#deck-empty");
  const revealButton = trainView.querySelector("#reveal-button");
  const ratingButtons = trainView.querySelectorAll("[data-rating]");

  const renderProgressDots = () => {
    if (!progressDots || !trainState) return;
    progressDots.innerHTML = "";
    for (let i = 0; i < trainState.initialSize; i += 1) {
      const dot = document.createElement("span");
      dot.className = `deck-dot ${i < trainState.easyCleared ? "is-done" : ""}`;
      progressDots.appendChild(dot);
    }
  };

  if (!trainState || !trainState.queue.length) {
    cardContainer.innerHTML = "";
    deckSize.textContent = "0";
    emptyState.hidden = false;
    revealButton.disabled = true;
    ratingButtons.forEach((b) => (b.disabled = true));
    renderProgressDots();
    return;
  }

  const current = trainState.queue[0];
  const cardFaceMarkup = trainState.revealed
    ? `<section class="flashcard-face flashcard-back">${getCardBackMarkup(current)}</section>`
    : `<section class="flashcard-face flashcard-front">
        <span class="flashcard-main-kanji">${current.kanji}</span>
      </section>`;

  cardContainer.innerHTML = `
    <article class="flashcard">
      <div class="flashcard-inner">
        ${cardFaceMarkup}
      </div>
    </article>
  `;
  const remaining = String(trainState.queue.length);
  deckSize.textContent = remaining;
  renderProgressDots();
  emptyState.hidden = true;
  revealButton.disabled = trainState.revealed;
  ratingButtons.forEach((b) => (b.disabled = !trainState.revealed));
}

function buildTrainDeck(levelsSelected, deckSize = 15) {
  const cards = [];
  levelsSelected.forEach((level) => {
    (appData.flashcards.levels[level] || []).forEach((card) => cards.push({ ...card, level }));
  });
  const shuffled = shuffle(cards);
  if (deckSize === "all") return shuffled;
  return shuffled.slice(0, Math.min(Number(deckSize) || 15, shuffled.length));
}

function renderTrainView() {
  trainView.innerHTML = `
    <section class="panel">
      <h2>Train Deck Builder</h2>
      <p>Select one or more levels, then generate your flashcard deck.</p>
      <div class="level-picks" id="level-picks"></div>
      <div class="train-size-select" id="train-size-select" aria-label="Deck size options">
        <button type="button" class="train-size-option" data-deck-size="7">Deck Size - 7 Cards</button>
        <button type="button" class="train-size-option is-selected" data-deck-size="15">Deck Size - 15 Cards</button>
        <button type="button" class="train-size-option" data-deck-size="30">Deck Size - 30 Cards</button>
        <button type="button" class="train-size-option" data-deck-size="all">Deck Size - All Cards</button>
      </div>
      <button type="button" class="primary-btn" id="start-deck-button">Start Deck</button>
      <p class="deck-stat deck-size-stat">Deck size: <strong id="deck-size">0</strong></p>
      <div class="deck-progress-dots" id="deck-progress-dots" aria-label="Deck progress"></div>
      <section class="flashcard-stage"><div id="deck-card"></div><p id="deck-empty" hidden>Deck complete.</p></section>
      <div class="deck-controls">
        <button id="reveal-button" type="button">Reveal</button>
        <button type="button" data-rating="hard" disabled>Hard</button>
        <button type="button" data-rating="good" disabled>Good</button>
        <button type="button" data-rating="easy" disabled>Easy</button>
      </div>
    </section>
  `;

  const levelPicks = trainView.querySelector("#level-picks");
  const selectedLevels = new Set();
  let selectedDeckSize = 15;
  Object.keys(appData.levels.levels).sort((a, b) => Number(a) - Number(b)).forEach((level) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "level-pick";
    button.dataset.level = level;
    button.innerHTML = `<span class="level-pick-badge">L${level}</span><strong>Level ${level}</strong><small>${(appData.flashcards.levels[level] || []).length} cards</small>`;
    button.addEventListener("click", () => {
      if (selectedLevels.has(level)) {
        selectedLevels.delete(level);
        button.classList.remove("is-selected");
      } else {
        selectedLevels.add(level);
        button.classList.add("is-selected");
      }
    });
    levelPicks.appendChild(button);
  });

  trainView.querySelectorAll(".train-size-option").forEach((button) => {
    button.addEventListener("click", () => {
      selectedDeckSize = button.dataset.deckSize === "all" ? "all" : (Number(button.dataset.deckSize) || 15);
      trainView.querySelectorAll(".train-size-option").forEach((b) => b.classList.remove("is-selected"));
      button.classList.add("is-selected");
    });
  });

  trainView.querySelector("#start-deck-button").addEventListener("click", () => {
    const selected = [...selectedLevels];
    const deck = buildTrainDeck(selected, selectedDeckSize);
    trainState = { queue: deck, revealed: false, initialSize: deck.length, easyCleared: 0 };
    recordDailyAttempt("train");
    incrementStat("train", "deckStarts");
    trainView.querySelector("#deck-size").textContent = String(deck.length);
    renderDeckCard();
  });

  trainView.querySelector("#reveal-button").addEventListener("click", () => {
    if (!trainState || !trainState.queue.length) return;
    trainState.revealed = true;
    renderDeckCard();
  });

  trainView.querySelectorAll("[data-rating]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!trainState || !trainState.queue.length || !trainState.revealed) return;
      const current = trainState.queue.shift();
      const rating = button.dataset.rating;
      recordDailyAttempt("train");
      incrementStat("train", "cardsRated");

      if (rating === "easy") {
        trainState.easyCleared += 1;
        progressStatus.easy += 1;
        progressStatus.kanjiEasy[current.kanji] = getKanjiEasyCount(current.kanji) + 1;
        incrementStat("train", "easy");
        saveProgressStatus();
      } else {
        const steps = { hard: 2, good: 5 };
        const idx = Math.min(steps[rating], trainState.queue.length);
        trainState.queue.splice(idx, 0, current);
        if (rating === "good") incrementStat("train", "good");
        if (rating === "hard") {
          progressStatus.hard += 1;
          incrementStat("train", "hard");
          saveProgressStatus();
        }
      }

      trainState.revealed = false;
      renderDeckCard();
    });
  });
}

function getReading(card) {
  if (card.kunyomi && card.kunyomi.length) return card.kunyomi[0];
  if (card.onyomi && card.onyomi.length) return katakanaToHiragana(card.onyomi[0]);
  return "";
}

function getStoryFallbackReading(char) {
  return STORY_KANJI_READING_MAP[char] || "";
}

function toFuriganaHtml(text, map, highlightedKanjiSet = null) {
  const chars = [...text];
  let out = "";
  let i = 0;
  while (i < chars.length) {
    let matchedTerm = "";
    let matchedReading = "";
    for (const [term, reading] of Object.entries(STORY_TERM_READING_MAP)) {
      const len = [...term].length;
      const candidate = chars.slice(i, i + len).join("");
      if (candidate === term && len > matchedTerm.length) {
        matchedTerm = term;
        matchedReading = reading;
      }
    }

    if (matchedTerm) {
      const rubyTerm = `<ruby>${matchedTerm}<rt>${matchedReading}</rt></ruby>`;
      const shouldHighlight = highlightedKanjiSet && [...matchedTerm].some((ch) => highlightedKanjiSet.has(ch));
      out += shouldHighlight ? `<span class="lesson-kanji-highlight">${rubyTerm}</span>` : rubyTerm;
      i += [...matchedTerm].length;
      continue;
    }

    const char = chars[i];
    const card = map.get(char);
    const reading = card ? getReading(card) : getStoryFallbackReading(char);
    if (!reading) {
      out += char;
      i += 1;
      continue;
    }
    const ruby = `<ruby>${char}<rt>${reading}</rt></ruby>`;
    out += highlightedKanjiSet && highlightedKanjiSet.has(char)
      ? `<span class="lesson-kanji-highlight">${ruby}</span>`
      : ruby;
    i += 1;
  }
  return out;
}

function buildReadStory(levelsSelected, map) {
  const selectedKanji = new Set();
  levelsSelected.forEach((level) => {
    (appData.levels.levels[level] || []).forEach((kanji) => selectedKanji.add(kanji));
  });
  if (!selectedKanji.size) return { html: "", size: 0 };

  const picks = shuffle(READ_SENTENCE_POOL).slice(0, 4);
  const html = picks.map((line) => `
    <p class="story-jp-line">${toFuriganaHtml(line.jp, map, selectedKanji)}</p>
    <p class="story-en-line">${line.en}</p>
  `).join("");
  return { html, size: selectedKanji.size };
}

function renderReadView() {
  readView.innerHTML = `
    <section class="panel">
      <h2>Read Story Generator</h2>
      <p>Select levels and generate a simple story with furigana.</p>
      <div class="level-picks" id="read-level-picks"></div>
      <div class="story-controls">
        <button type="button" class="primary-btn" id="generate-story-button">Generate Story</button>
        <button type="button" id="new-story-button">New Story</button>
      </div>
      <p>Kanji pool size: <strong id="story-pool-size">0</strong></p>
      <article class="story-output" id="story-output"><p>Choose levels, then click Generate Story.</p></article>
      <div class="deck-controls read-rating-controls" id="read-rating-controls">
        <button type="button" data-read-rating="hard" disabled>Hard</button>
        <button type="button" data-read-rating="good" disabled>Good</button>
        <button type="button" data-read-rating="easy" disabled>Easy</button>
      </div>
    </section>
  `;

  const map = new Map();
  Object.values(appData.flashcards.levels).forEach((arr) => arr.forEach((c) => map.set(c.kanji, c)));
  const levelPicks = readView.querySelector("#read-level-picks");
  const selectedLevels = new Set();
  Object.keys(appData.levels.levels).sort((a, b) => Number(a) - Number(b)).forEach((level) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "level-pick";
    button.dataset.level = level;
    button.innerHTML = `<span class="level-pick-badge">L${level}</span><strong>Level ${level}</strong><small>${(appData.flashcards.levels[level] || []).length} cards</small>`;
    button.addEventListener("click", () => {
      if (selectedLevels.has(level)) {
        selectedLevels.delete(level);
        button.classList.remove("is-selected");
      } else {
        selectedLevels.add(level);
        button.classList.add("is-selected");
      }
    });
    levelPicks.appendChild(button);
  });

  const renderStoryFromSelection = () => {
    recordDailyAttempt("read");
    incrementStat("read", "storiesGenerated");
    const selected = [...selectedLevels];
    const result = buildReadStory(selected, map);
    readSessionState = {
      selectedLevels: selected,
      hasStory: !!result.html
    };
    readView.querySelector("#story-pool-size").textContent = String(result.size);
    readView.querySelector("#story-output").innerHTML = result.html || "<p>Please select at least one level.</p>";
    readView.querySelectorAll("[data-read-rating]").forEach((btn) => {
      btn.disabled = !result.html;
    });
  };

  readView.querySelector("#generate-story-button").addEventListener("click", renderStoryFromSelection);
  readView.querySelector("#new-story-button").addEventListener("click", renderStoryFromSelection);
  readView.querySelectorAll("[data-read-rating]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!readSessionState?.hasStory || !readSessionState.selectedLevels?.length) return;
      const rating = button.dataset.readRating;
      incrementStat("read", "ratingsTotal");
      if (rating === "easy") incrementStat("read", "easy");
      if (rating === "good") incrementStat("read", "good");
      if (rating === "hard") incrementStat("read", "hard");
      const delta = rating === "easy" ? 1 : rating === "good" ? 1 : -1;
      readSessionState.selectedLevels.forEach((level) => {
        (appData.levels.levels[level] || []).forEach((kanji) => {
          const current = getKanjiEasyCount(kanji);
          progressStatus.kanjiEasy[kanji] = Math.max(0, current + delta);
        });
      });
      saveProgressStatus();
      const storyHint = readView.querySelector("#story-output");
      const existingNote = storyHint.querySelector(".read-rate-note");
      if (existingNote) existingNote.remove();
      storyHint.insertAdjacentHTML("beforeend", `<p class="read-rate-note">Rated: ${rating.toUpperCase()} saved.</p>`);
    });
  });
}

function setupKanaTypeQuiz({
  root,
  wordBank,
  modeKey,
  levelInputName,
  selectors,
  getState,
  setState
}) {
  const levelSelect = root.querySelector(selectors.levelSelect);
  const startButton = root.querySelector(selectors.startButton);
  const stage = root.querySelector(selectors.stage);
  const newWordsButton = root.querySelector(selectors.newWordsButton);
  const skipButton = root.querySelector(selectors.skipButton);
  const prompt = root.querySelector(selectors.prompt);
  const translation = root.querySelector(selectors.translation);
  const input = root.querySelector(selectors.input);
  const indexText = root.querySelector(selectors.indexText);
  const hint = root.querySelector(selectors.hint);

  const getSelectedLevel = () => {
    const checked = root.querySelector(`input[name="${levelInputName}"]:checked`);
    return checked ? Number(checked.value) : null;
  };

  const nextQuizWord = () => {
    const quizState = getState();
    if (!quizState) return;
    if (quizState.index >= quizState.words.length) {
      prompt.textContent = "Great job!";
      translation.textContent = "";
      input.value = "";
      input.disabled = true;
      hint.textContent = "Quiz complete. Select a level and start again.";
      startButton.disabled = false;
      skipButton.disabled = true;
      return;
    }

    const current = quizState.words[quizState.index];
    prompt.textContent = current.jp;
    translation.textContent = current.en;
    indexText.textContent = String(quizState.index + 1);
    input.value = "";
    input.disabled = false;
    skipButton.disabled = false;
    input.focus();
    hint.textContent = "Type exactly as shown to continue.";
  };

  levelSelect.addEventListener("change", () => {
    const hasLevel = !!getSelectedLevel();
    startButton.disabled = !hasLevel;
    newWordsButton.disabled = !hasLevel;
  });

  startButton.addEventListener("click", () => {
    const level = getSelectedLevel();
    if (!level) return;
    const words = buildQuizSetDifferentFromPrevious(wordBank[level], getState()?.words || []);
    setState({ level, words, index: 0, completed: false });
    incrementStat(modeKey, "setsStarted");
    stage.hidden = false;
    startButton.disabled = true;
    newWordsButton.disabled = false;
    skipButton.disabled = false;
    nextQuizWord();
  });

  newWordsButton.addEventListener("click", () => {
    const level = getSelectedLevel();
    if (!level) return;
    const words = buildQuizSetDifferentFromPrevious(wordBank[level], getState()?.words || []);
    setState({ level, words, index: 0, completed: false });
    incrementStat(modeKey, "setsStarted");
    stage.hidden = false;
    startButton.disabled = true;
    skipButton.disabled = false;
    hint.textContent = "New word set generated.";
    nextQuizWord();
  });

  skipButton.addEventListener("click", () => {
    const quizState = getState();
    if (!quizState || quizState.index >= quizState.words.length) return;
    const levelBank = wordBank[quizState.level] || [];
    const currentWord = quizState.words[quizState.index];
    const candidates = levelBank.filter((word) => word.jp !== currentWord.jp);
    if (!candidates.length) return;
    const replacement = candidates[Math.floor(Math.random() * candidates.length)];
    quizState.words[quizState.index] = replacement;
    setState(quizState);
    incrementStat(modeKey, "skips");
    hint.textContent = "Skipped. New word generated.";
    nextQuizWord();
  });

  input.addEventListener("input", () => {
    const quizState = getState();
    if (!quizState || quizState.index >= quizState.words.length) return;
    const expected = quizState.words[quizState.index].jp;
    const typed = input.value.trim();
    if (typed === expected) {
      incrementStat(modeKey, "wordsCorrect");
      prompt.classList.add("is-correct");
      input.classList.add("is-correct");
      hint.textContent = "Correct!";

      window.setTimeout(() => {
        prompt.classList.remove("is-correct");
        input.classList.remove("is-correct");
        quizState.index += 1;
        if (quizState.index >= quizState.words.length && !quizState.completed) {
          quizState.completed = true;
          incrementStat(modeKey, "setsCompleted");
        }
        setState(quizState);
        nextQuizWord();
      }, 260);
    }
  });
}

function renderWriteView() {
  writeView.innerHTML = `
    <section class="panel">
      <h2>Write Typing Practice</h2>
      <p>Choose a level, generate a sentence, and type it exactly.</p>
      <div class="kata-level-select" id="write-level-select">
        <label class="level-pick"><input type="radio" name="write-level" value="1" /> <span>Level 1</span></label>
        <label class="level-pick"><input type="radio" name="write-level" value="2" /> <span>Level 2</span></label>
        <label class="level-pick"><input type="radio" name="write-level" value="3" /> <span>Level 3</span></label>
      </div>
      <button type="button" class="primary-btn write-generate-btn" id="write-generate-button" disabled>Generate Sentence</button>
      <div class="kata-quiz-stage" id="write-stage" hidden>
        <div class="kata-word-prompt write-sentence-prompt" id="write-sentence-prompt">---</div>
        <input id="write-input" class="kata-quiz-input" type="text" autocomplete="off" placeholder="Type the full sentence exactly" />
        <p class="kata-quiz-hint" id="write-hint">Type exactly as shown to continue.</p>
      </div>
    </section>
  `;

  const levelSelect = writeView.querySelector("#write-level-select");
  const generateButton = writeView.querySelector("#write-generate-button");
  const stage = writeView.querySelector("#write-stage");
  const prompt = writeView.querySelector("#write-sentence-prompt");
  const input = writeView.querySelector("#write-input");
  const hint = writeView.querySelector("#write-hint");

  const getSelectedLevel = () => {
    const checked = writeView.querySelector('input[name="write-level"]:checked');
    return checked ? Number(checked.value) : null;
  };

  const generateSentence = () => {
    const level = getSelectedLevel();
    if (!level) return;
    const previous = writeState?.sentence || "";
    const options = WRITE_SENTENCE_BANK[level] || [];
    if (!options.length) return;
    let next = options[Math.floor(Math.random() * options.length)];
    let tries = 0;
    while (next === previous && options.length > 1 && tries < 8) {
      next = options[Math.floor(Math.random() * options.length)];
      tries += 1;
    }
    writeState = { level, sentence: next };
    recordDailyAttempt("write");
    incrementStat("write", "generated");
    stage.hidden = false;
    prompt.textContent = next;
    input.value = "";
    input.disabled = false;
    input.focus();
    hint.textContent = "Type exactly as shown to continue.";
    prompt.classList.remove("is-correct");
    input.classList.remove("is-correct");
  };

  const renderWriteProgress = () => {
    if (!writeState?.sentence) return;
    const expectedChars = [...writeState.sentence];
    const typedChars = [...input.value];
    prompt.innerHTML = expectedChars
      .map((char, idx) => {
        const isCorrect = typedChars[idx] === char;
        return `<span class="${isCorrect ? "typed-kana-correct" : ""}">${char}</span>`;
      })
      .join("");
  };

  levelSelect.addEventListener("change", () => {
    generateButton.disabled = !getSelectedLevel();
  });

  generateButton.addEventListener("click", generateSentence);

  input.addEventListener("input", () => {
    if (!writeState?.sentence) return;
    renderWriteProgress();
    if (input.value === writeState.sentence) {
      if (!writeState.completed) {
        writeState.completed = true;
        incrementStat("write", "completed");
      }
      prompt.classList.add("is-correct");
      input.classList.add("is-correct");
      hint.textContent = "Correct! Press Generate Sentence for a new one.";
    } else {
      prompt.classList.remove("is-correct");
      input.classList.remove("is-correct");
      hint.textContent = "Type exactly as shown to continue.";
    }
  });
}

function renderKataView() {
  const pronunciationMap = getKanaPronunciationMap();
  const katakana = [
    "ア", "イ", "ウ", "エ", "オ",
    "カ", "キ", "ク", "ケ", "コ",
    "サ", "シ", "ス", "セ", "ソ",
    "タ", "チ", "ツ", "テ", "ト",
    "ナ", "ニ", "ヌ", "ネ", "ノ",
    "ハ", "ヒ", "フ", "ヘ", "ホ",
    "マ", "ミ", "ム", "メ", "モ",
    "ヤ", "ユ", "ヨ",
    "ラ", "リ", "ル", "レ", "ロ",
    "ワ", "ヲ", "ン"
  ];

  kataView.innerHTML = `
    <section class="panel level-section">
      <h2>Katakana Practice</h2>
      <p>Read each row aloud and trace in your notebook.</p>
      <div class="kanji-grid">
        ${katakana
          .map(
            (kana) =>
              `<div class="kanji-card" tabindex="0">
                <span class="kanji-symbol">${kana}</span>
                <span class="kana-pronunciation">${pronunciationMap[kana] || "-"}</span>
              </div>`
          )
          .join("")}
      </div>
    </section>
    <section class="panel kata-quiz-panel">
      <h2>Type Quiz</h2>
      <p>Select one level to begin. You must type 10 words correctly.</p>
      <div class="kata-level-select" id="kata-level-select">
        <label class="level-pick"><input type="radio" name="kata-quiz-level" value="1" /> <span>Level 1</span></label>
        <label class="level-pick"><input type="radio" name="kata-quiz-level" value="2" /> <span>Level 2</span></label>
        <label class="level-pick"><input type="radio" name="kata-quiz-level" value="3" /> <span>Level 3</span></label>
      </div>
      <div class="kata-quiz-controls">
        <button type="button" class="primary-btn" id="kata-quiz-start" disabled>Start Type Quiz</button>
        <button type="button" id="kata-quiz-new-words" disabled>New Words</button>
        <button type="button" id="kata-quiz-skip" disabled>Skip</button>
      </div>
      <div class="kata-quiz-stage" id="kata-quiz-stage" hidden>
        <p class="deck-stat">Word <strong id="kata-quiz-index">1</strong> / 10</p>
        <div class="kata-word-prompt" id="kata-word-prompt">---</div>
        <p class="kata-word-translation" id="kata-word-translation"></p>
        <input id="kata-quiz-input" class="kata-quiz-input" type="text" autocomplete="off" placeholder="Type in Japanese (katakana)" />
        <p class="kata-quiz-hint" id="kata-quiz-hint">Type exactly as shown to continue.</p>
      </div>
    </section>
  `;

  setupKanaTypeQuiz({
    root: kataView,
    wordBank: KATA_WORD_BANK,
    modeKey: "kata",
    levelInputName: "kata-quiz-level",
    selectors: {
      levelSelect: "#kata-level-select",
      startButton: "#kata-quiz-start",
      stage: "#kata-quiz-stage",
      newWordsButton: "#kata-quiz-new-words",
      skipButton: "#kata-quiz-skip",
      prompt: "#kata-word-prompt",
      translation: "#kata-word-translation",
      input: "#kata-quiz-input",
      indexText: "#kata-quiz-index",
      hint: "#kata-quiz-hint"
    },
    getState: () => kataQuizState,
    setState: (next) => {
      kataQuizState = next;
    }
  });
}

function renderHiraView() {
  const pronunciationMap = getKanaPronunciationMap();
  const hiragana = [
    "あ", "い", "う", "え", "お",
    "か", "き", "く", "け", "こ",
    "さ", "し", "す", "せ", "そ",
    "た", "ち", "つ", "て", "と",
    "な", "に", "ぬ", "ね", "の",
    "は", "ひ", "ふ", "へ", "ほ",
    "ま", "み", "む", "め", "も",
    "や", "ゆ", "よ",
    "ら", "り", "る", "れ", "ろ",
    "わ", "を", "ん"
  ];

  hiraView.innerHTML = `
    <section class="panel level-section">
      <h2>Hiragana Practice</h2>
      <p>Read each row aloud and trace in your notebook.</p>
      <div class="kanji-grid">
        ${hiragana
          .map(
            (kana) =>
              `<div class="kanji-card" tabindex="0">
                <span class="kanji-symbol">${kana}</span>
                <span class="kana-pronunciation">${pronunciationMap[kana] || "-"}</span>
              </div>`
          )
          .join("")}
      </div>
    </section>
    <section class="panel kata-quiz-panel">
      <h2>Type Quiz</h2>
      <p>Select one level to begin. You must type 10 words correctly.</p>
      <div class="kata-level-select" id="hira-quiz-level-select">
        <label class="level-pick"><input type="radio" name="hira-quiz-level" value="1" /> <span>Level 1</span></label>
        <label class="level-pick"><input type="radio" name="hira-quiz-level" value="2" /> <span>Level 2</span></label>
        <label class="level-pick"><input type="radio" name="hira-quiz-level" value="3" /> <span>Level 3</span></label>
      </div>
      <div class="kata-quiz-controls">
        <button type="button" class="primary-btn" id="hira-quiz-start" disabled>Start Type Quiz</button>
        <button type="button" id="hira-quiz-new-words" disabled>New Words</button>
        <button type="button" id="hira-quiz-skip" disabled>Skip</button>
      </div>
      <div class="kata-quiz-stage" id="hira-quiz-stage" hidden>
        <p class="deck-stat">Word <strong id="hira-quiz-index">1</strong> / 10</p>
        <div class="kata-word-prompt" id="hira-word-prompt">---</div>
        <p class="kata-word-translation" id="hira-word-translation"></p>
        <input id="hira-quiz-input" class="kata-quiz-input" type="text" autocomplete="off" placeholder="Type in Japanese (hiragana)" />
        <p class="kata-quiz-hint" id="hira-quiz-hint">Type exactly as shown to continue.</p>
      </div>
    </section>
  `;

  setupKanaTypeQuiz({
    root: hiraView,
    wordBank: HIRA_WORD_BANK,
    modeKey: "hira",
    levelInputName: "hira-quiz-level",
    selectors: {
      levelSelect: "#hira-quiz-level-select",
      startButton: "#hira-quiz-start",
      stage: "#hira-quiz-stage",
      newWordsButton: "#hira-quiz-new-words",
      skipButton: "#hira-quiz-skip",
      prompt: "#hira-word-prompt",
      translation: "#hira-word-translation",
      input: "#hira-quiz-input",
      indexText: "#hira-quiz-index",
      hint: "#hira-quiz-hint"
    },
    getState: () => hiraQuizState,
    setState: (next) => {
      hiraQuizState = next;
    }
  });
}

async function loadData() {
  if (appData) return appData;
  const levels = await fetch("./kanji_levels.json").then((r) => r.json());
  let flashcards = { levels: {} };
  try {
    flashcards = await fetch("./kanji_flashcards.json").then((r) => r.json());
  } catch {
    flashcards = { levels: {} };
  }
  appData = {
    levels,
    flashcards: buildFallbackFlashcards(levels, flashcards)
  };
  flashcardMetadataMap = new Map();
  Object.values(appData.flashcards.levels || {}).forEach((cards) => {
    cards.forEach((card) => flashcardMetadataMap.set(card.kanji, card));
  });
  Object.values(appData.flashcards.levels || {}).forEach((cards) => {
    cards.forEach((card) => {
      if (!card.vocabExample) {
        card.vocabExample = buildVocabExample(card);
      }
      if (!card.vocabExamples) {
        card.vocabExamples = [card.vocabExample];
      }
      card.vocabFurigana = toFuriganaHtml(card.vocabExample.jp || "", flashcardMetadataMap);
    });
  });
  progressStatus = loadProgressStatus();
  streakData = loadStreakData();
  statsData = loadStatsData();
  vocabProgress = loadVocabProgress();
  timeProgress = loadTimeProgress();
  return appData;
}

async function enterAppFromTitle() {
  titleButton.disabled = true;
  if (heroHomeButton) heroHomeButton.disabled = true;
  await loadData();
  renderHomeView();
  renderTrainView();
  renderReadView();
  renderWriteView();
  renderVocabView();
  renderTimeView();
  renderStatsView();
  renderKataView();
  renderHiraView();
  renderTopMasteryCounter();
  hero.classList.add("is-hidden");
  topBanners.classList.add("is-visible");
  setMode("home");
}

titleButton.addEventListener("click", enterAppFromTitle);
if (heroHomeButton) {
  heroHomeButton.addEventListener("click", enterAppFromTitle);
}

homeButton.addEventListener("click", () => setMode("home"));
trainButton?.addEventListener("click", () => setMode("train"));
readButton?.addEventListener("click", () => setMode("read"));
writeButton?.addEventListener("click", () => setMode("write"));
