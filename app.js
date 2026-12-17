(() => {
  "use strict";

  // ===== Constants & Data =====
  const HANDS = {
    rock: { id: "rock", name: "グー", emoji: "✊", beats: "scissors" },
    scissors: { id: "scissors", name: "チョキ", emoji: "✌️", beats: "paper" },
    paper: { id: "paper", name: "パー", emoji: "🖐️", beats: "rock" },
  };

  const HAND_KEYS = ["rock", "scissors", "paper"];

  const RANDOM_PLAYER_PROMPTS = [
    "太陽のコアを圧縮した超高温の拳で、相手の概念ごと焼き尽くす！",
    "絶対零度の冷気を纏い、相手の動きも時間もすべて凍結させる",
    "ブラックホールを手のひらに宿し、あらゆる攻撃を無限の彼方へ吸い込む",
    "お母さんの「そろそろ寝なさい」という圧倒的な優しさと説得力で包み込む",
    "時空の法則をハッキングして、相手の攻撃が当たる前に結果を書き換える",
    "100万年修行した伝説の猫パンチ級のスピードで一瞬で決着をつける",
    "どんな能力も「まあいっか」と受け流す究極のメンタルバリア",
    "宇宙の始まりビッグバンの衝撃をそのまま指先に込めた一撃",
  ];

  const AI_OPPONENT_SENTENCES = {
    rock: [
      "銀河系ひとつ分の質量を凝縮した、星砕きのメテオ・ナックル！",
      "ダイヤモンドより硬い意志と物理法則を無視する超重力パンチ！",
      "地球のマントルから直接エネルギーを汲み上げた灼熱マグマの鉄拳！",
      "一切の迷いを捨て、ただ純粋な筋力だけで概念を粉砕するグー！",
    ],
    scissors: [
      "光速を超えて因果律すら断ち切る、次元刀・絶影のチョキ！",
      "絶対零度の氷刃で、相手の必殺技の定義ごと真っ二つに切り裂く！",
      "あらゆる防御プログラムを0.001秒で貫通する量子レーザーシザーズ！",
      "運命の赤い糸も宇宙の境界線もまとめてチョキンと切るハサミ！",
    ],
    paper: [
      "すべてを飲み込み無に還す、事象の地平線・ブラックホール掌底！",
      "相手の怒りも殺意もふんわり包み込んでお昼寝させる究極の子守唄パー！",
      "無限の空間を展開し、どんな一撃も永遠に届かなくする虚無の障壁！",
      "世界のルールブックを白紙に書き換えてしまう、創世の白い紙！",
    ],
  };

  const CONCEPT_RULES = [
    {
      id: "cosmic",
      label: "宇宙・次元系",
      keywords: ["宇宙", "銀河", "ブラックホール", "次元", "時空", "ビッグバン", "星", "神", "無限", "因果", "量子", "創世"],
      powerBonus: 18,
      beats: ["fire", "ice", "speed", "defense"],
    },
    {
      id: "nullify",
      label: "無効・虚無系",
      keywords: ["無効", "吸収", "反射", "封印", "消滅", "虚無", "概念", "白紙", "ルール", "ハッキング", "書き換"],
      powerBonus: 17,
      beats: ["cosmic", "fire", "defense"],
    },
    {
      id: "heart",
      label: "愛・精神系",
      keywords: ["愛", "優しさ", "絆", "希望", "お母さん", "笑顔", "奇跡", "勇気", "子守唄", "説得", "まあいっか", "メンタル"],
      powerBonus: 16,
      beats: ["nullify", "defense", "cosmic"],
    },
    {
      id: "fire",
      label: "灼熱・爆発系",
      keywords: ["太陽", "炎", "火", "マグマ", "爆発", "灼熱", "レーザー", "熱", "高温", "焼き"],
      powerBonus: 14,
      beats: ["ice", "heart"],
    },
    {
      id: "ice",
      label: "氷結・絶対零度系",
      keywords: ["氷", "絶対零度", "吹雪", "凍結", "霜", "冷気", "凍"],
      powerBonus: 14,
      beats: ["speed", "nullify"],
    },
    {
      id: "speed",
      label: "超速・閃光系",
      keywords: ["光速", "音速", "閃光", "電光", "一瞬", "雷", "スピード", "0.001"],
      powerBonus: 13,
      beats: ["fire", "heart"],
    },
    {
      id: "defense",
      label: "絶対防御・剛強系",
      keywords: ["鉄壁", "絶対防御", "バリア", "盾", "不壊", "ダイヤモンド", "硬", "重力", "筋力"],
      powerBonus: 13,
      beats: ["speed", "ice"],
    },
  ];

  // ===== Storage Keys =====
  const STORAGE_STATS_KEY = "alkimet_janken_stats_v1";
  const STORAGE_SETTINGS_KEY = "alkimet_janken_settings_v1";

  // ===== App State =====
  let selectedHand = null;
  let playMode = "solo"; // "solo" | "online"
  let stats = loadStats();
  let settings = loadSettings();

  // Online P2P State
  const PEER_PREFIX = "alkimet-janken-";
  let peer = null;
  let conn = null;
  let isHost = false;
  let currentRoomId = "";
  let oppName = "対戦相手";
  let myOnlineMove = null;
  let oppOnlineMove = null;
  let isResolvingOnline = false;

  // ===== DOM Elements =====
  const handCards = document.querySelectorAll(".hand-card");
  const playerTextEl = document.getElementById("playerText");
  const charCountEl = document.getElementById("charCount");
  const randomPromptBtn = document.getElementById("randomPromptBtn");
  const tagChips = document.querySelectorAll(".tag-chip");
  const battleBtn = document.getElementById("battleBtn");

  const winCountEl = document.getElementById("winCount");
  const loseCountEl = document.getElementById("loseCount");
  const drawCountEl = document.getElementById("drawCount");
  const streakCountEl = document.getElementById("streakCount");

  const resultSection = document.getElementById("resultSection");
  const verdictBanner = document.getElementById("verdictBanner");
  const verdictBadge = document.getElementById("verdictBadge");
  const verdictTitle = document.getElementById("verdictTitle");

  const playerSideCard = document.getElementById("playerSideCard");
  const aiSideCard = document.getElementById("aiSideCard");
  const resPlayerEmoji = document.getElementById("resPlayerEmoji");
  const resPlayerHand = document.getElementById("resPlayerHand");
  const resPlayerText = document.getElementById("resPlayerText");
  const resPlayerPowerBar = document.getElementById("resPlayerPowerBar");
  const resPlayerPowerVal = document.getElementById("resPlayerPowerVal");

  const resAiEmoji = document.getElementById("resAiEmoji");
  const resAiHand = document.getElementById("resAiHand");
  const resAiText = document.getElementById("resAiText");
  const resAiPowerBar = document.getElementById("resAiPowerBar");
  const resAiPowerVal = document.getElementById("resAiPowerVal");

  const storyBox = document.getElementById("storyBox");
  const storyTimeline = document.getElementById("storyTimeline");
  const judgeSourceTag = document.getElementById("judgeSourceTag");
  const judgeReason = document.getElementById("judgeReason");
  const judgeHighlight = document.getElementById("judgeHighlight");
  const nextRoundBtn = document.getElementById("nextRoundBtn");

  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundIcon = document.getElementById("soundIcon");
  const historyBtn = document.getElementById("historyBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const judgeModeBadge = document.getElementById("judgeModeBadge");

  const settingsModal = document.getElementById("settingsModal");
  const historyModal = document.getElementById("historyModal");
  const historyList = document.getElementById("historyList");
  const judgeModeRadios = document.querySelectorAll('input[name="judgeMode"]');
  const geminiConfigBox = document.getElementById("geminiConfigBox");
  const apiKeyInput = document.getElementById("apiKeyInput");
  const modelSelect = document.getElementById("modelSelect");
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  const resetStatsBtn = document.getElementById("resetStatsBtn");

  const loadingOverlay = document.getElementById("loadingOverlay");
  const loadingText = document.getElementById("loadingText");

  // Online DOM Elements
  const soloModeBtn = document.getElementById("soloModeBtn");
  const onlineModeBtn = document.getElementById("onlineModeBtn");
  const onlineLobbyPanel = document.getElementById("onlineLobbyPanel");
  const connectionStatusEl = document.getElementById("connectionStatus");
  const lobbySetup = document.getElementById("lobbySetup");
  const connectedBar = document.getElementById("connectedBar");
  const playerNameInput = document.getElementById("playerNameInput");
  const createRoomBtn = document.getElementById("createRoomBtn");
  const hostRoomInfo = document.getElementById("hostRoomInfo");
  const displayRoomId = document.getElementById("displayRoomId");
  const copyRoomIdBtn = document.getElementById("copyRoomIdBtn");
  const copyInviteUrlBtn = document.getElementById("copyInviteUrlBtn");
  const joinRoomInput = document.getElementById("joinRoomInput");
  const joinRoomBtn = document.getElementById("joinRoomBtn");
  const onlineYouLabel = document.getElementById("onlineYouLabel");
  const onlineOppLabel = document.getElementById("onlineOppLabel");
  const onlineStatusText = document.getElementById("onlineStatusText");
  const leaveRoomBtn = document.getElementById("leaveRoomBtn");
  const aiRoleLabel = aiSideCard.querySelector(".fighter-role");

  // ===== Web Audio Sound Effects =====
  let audioCtx = null;

  function playTone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
    if (!settings.soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + delay);
      osc.stop(audioCtx.currentTime + delay + duration);
    } catch {
      // Ignore audio errors on restricted environments
    }
  }

  function playResultSound(outcome) {
    if (outcome === "win") {
      playTone(523.25, 0.14, "triangle", 0.1, 0);
      playTone(659.25, 0.14, "triangle", 0.1, 0.1);
      playTone(783.99, 0.25, "triangle", 0.12, 0.2);
    } else if (outcome === "lose") {
      playTone(349.23, 0.18, "sawtooth", 0.06, 0);
      playTone(261.63, 0.3, "sawtooth", 0.06, 0.15);
    } else {
      playTone(440, 0.15, "sine", 0.08, 0);
      playTone(440, 0.15, "sine", 0.08, 0.18);
    }
  }

  // ===== Persistence Helpers =====
  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_STATS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          wins: Number(parsed.wins) || 0,
          loses: Number(parsed.loses) || 0,
          draws: Number(parsed.draws) || 0,
          streak: Number(parsed.streak) || 0,
          history: Array.isArray(parsed.history) ? parsed.history : [],
        };
      }
    } catch {
      // fallback
    }
    return { wins: 0, loses: 0, draws: 0, streak: 0, history: [] };
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
    } catch {
      // ignore quota errors
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          judgeMode: parsed.judgeMode === "gemini" ? "gemini" : "local",
          apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
          model: typeof parsed.model === "string" ? parsed.model : "gemini-2.5-flash",
          soundEnabled: parsed.soundEnabled !== false,
        };
      }
    } catch {
      // fallback
    }
    return {
      judgeMode: "local",
      apiKey: "",
      model: "gemini-2.5-flash",
      soundEnabled: true,
    };
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }

  // ===== UI Sync =====
  function renderScoreboard() {
    winCountEl.textContent = stats.wins;
    loseCountEl.textContent = stats.loses;
    drawCountEl.textContent = stats.draws;
    streakCountEl.textContent = `${stats.streak}🔥`;
  }

  function renderHeaderSettings() {
    soundIcon.textContent = settings.soundEnabled ? "🔊" : "🔇";
    if (settings.judgeMode === "gemini" && settings.apiKey.trim()) {
      judgeModeBadge.textContent = "Gemini AI";
      judgeModeBadge.classList.add("gemini-active");
    } else {
      judgeModeBadge.textContent = "ローカルAI";
      judgeModeBadge.classList.remove("gemini-active");
    }
  }

  function updateCharCount() {
    charCountEl.textContent = `${playerTextEl.value.length} / 140`;
  }

  function openModal(modal) {
    modal.classList.remove("hidden");
  }

  function closeModal(modal) {
    modal.classList.add("hidden");
  }

  function renderHistory() {
    if (!stats.history.length) {
      historyList.innerHTML = '<p class="empty-msg">まだバトル履歴がありません。</p>';
      return;
    }

    historyList.innerHTML = stats.history
      .slice(0, 20)
      .map((item) => {
        const badgeLabel =
          item.outcome === "win" ? "WIN" : item.outcome === "lose" ? "LOSE" : "DRAW";
        return `
          <div class="history-item">
            <div class="history-top">
              <span class="history-badge ${item.outcome}">${badgeLabel}</span>
              <span>${item.time} / ${item.source}</span>
            </div>
            <div class="history-matchup">
              <strong>あなた:</strong> ${HANDS[item.playerHand].emoji} ${HANDS[item.playerHand].name}「${escapeHtml(item.playerText)}」<br/>
              <strong>相手:</strong> ${HANDS[item.aiHand].emoji} ${HANDS[item.aiHand].name}「${escapeHtml(item.aiText)}」
            </div>
            <div class="history-reason">${escapeHtml(item.reason)}</div>
            ${Array.isArray(item.story) && item.story.length ? `
              <details class="history-story">
                <summary>📖 勝敗までのストーリーを見る</summary>
                <div class="history-story-body">
                  ${item.story.map((s) => `<div><strong>${escapeHtml(s.phase)}:</strong> ${escapeHtml(s.text)}</div>`).join("")}
                </div>
              </details>
            ` : ""}
          </div>
        `;
      })
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ===== Local AI Judge Engine =====
  function analyzeConcepts(text) {
    const matched = [];
    for (const rule of CONCEPT_RULES) {
      if (rule.keywords.some((kw) => text.includes(kw))) {
        matched.push(rule);
      }
    }
    return matched;
  }

  function computeBasePower(text, concepts) {
    const len = text.trim().length;
    const lengthScore = Math.min(26, Math.floor(len * 0.45));
    const conceptBonus = concepts.reduce((sum, c) => sum + c.powerBonus, 0);
    const passionBonus = (text.match(/[！!？?🔥⚡✨★☆]/g) || []).length * 3;
    const randomFactor = Math.floor(Math.random() * 14);
    return Math.min(99, Math.max(25, 36 + lengthScore + Math.min(34, conceptBonus) + Math.min(10, passionBonus) + randomFactor));
  }

  const HAND_ACTION_FLAVOR = {
    rock: ["剛の拳を固く握りしめ", "大地を揺るがす構えから拳を突き出し"],
    scissors: ["鋭い二指を閃かせ", "空間を切り裂くように刃の構えをとり"],
    paper: ["大きく掌を天にかざし", "すべてを飲み込むように大きく手を開き"],
  };

  const CONCEPT_SCENE_FLAVOR = {
    cosmic: "星々と時空が歪み、次元そのものが震えるような気配が辺りを包む",
    nullify: "あらゆる法則を無に還す静寂の波動が静かに、しかし確実に広がっていく",
    heart: "温かな光と揺るぎない想いが戦場を満たし、見る者の心まで揺さぶる",
    fire: "灼熱の業火が空気を焦がし、凄まじい熱量が周囲を圧倒する",
    ice: "絶対零度の冷気が瞬く間に広がり、空気さえ凍りつくような緊張が走る",
    speed: "目にも留まらぬ閃光が軌跡を描き、刹那の攻防が幕を開ける",
    defense: "何ものも寄せ付けない揺るがぬオーラが立ち昇り、重厚な壁を築く",
    none: "純粋な気迫と闘志が渦巻き、真っ向勝負の火花が散る",
  };

  function pickFlavor(list, seedText) {
    let hash = 0;
    for (let i = 0; i < seedText.length; i += 1) {
      hash = (hash * 31 + seedText.charCodeAt(i)) % 997;
    }
    return list[hash % list.length];
  }

  function buildLocalBattleStory({
    playerHand,
    playerText,
    aiHand,
    aiText,
    pConcepts,
    aConcepts,
    jankenState,
    outcome,
    pLabel,
    aLabel,
    conceptCounterMsg,
  }) {
    const pHandName = HANDS[playerHand].name;
    const aHandName = HANDS[aiHand].name;
    const pAction = pickFlavor(HAND_ACTION_FLAVOR[playerHand], playerText);
    const aAction = pickFlavor(HAND_ACTION_FLAVOR[aiHand], aiText);

    const pMainConcept = pConcepts[0]?.id || "none";
    const aMainConcept = aConcepts[0]?.id || "none";
    const pEffect = CONCEPT_SCENE_FLAVOR[pMainConcept];
    const aEffect = CONCEPT_SCENE_FLAVOR[aMainConcept];

    // 第1幕：開戦
    const act1 = `決戦の火蓋が切られた！${pLabel}は${pHandName}を選び、${pAction}「${playerText}」を解き放つ。${pEffect}。対する${aLabel}も一歩も引かず、${aHandName}を繰り出し${aAction}「${aiText}」を発動し、戦場の緊張は一気に最高潮へ達した！`;

    // 第2幕：激突
    let act2 = "";
    if (outcome === "win") {
      if (jankenState === "disadvantage") {
        act2 = `両者の力が正面から激突する！本来のジャンケン相性では${aLabel}の${aHandName}が優位に立ち、${aEffect}。しかし${pLabel}の「${playerText}」が放つ異常なまでの概念の奔流が、相性の壁を内側から食い破り始めた！${conceptCounterMsg ? `さらに${conceptCounterMsg}` : "押し返されるはずの一撃が、逆に相手の理を飲み込んでいく！"}`;
      } else if (jankenState === "advantage") {
        act2 = `両者の技が激しく交錯する！${pLabel}の${pHandName}はジャンケン相性でも${aHandName}を捉えており、そこへ「${playerText}」の圧倒的な威力が乗算されていく。${conceptCounterMsg || `${aLabel}も「${aiText}」で応戦するが、勢いの差がじわじわと戦局を傾けていく。`}`;
      } else {
        act2 = `同じ${pHandName}同士の真っ向勝負！${pEffect}中、${aLabel}の「${aiText}」も激しく抵抗を見せる。拮抗した力のぶつかり合いの中で、${conceptCounterMsg || `${pLabel}の「${playerText}」が放つ説得力と熱量がわずかに主導権を握り始めた！`}`;
      }
    } else if (outcome === "lose") {
      if (jankenState === "advantage") {
        act2 = `両者の力が激突！本来なら${pLabel}の${pHandName}が${aHandName}に対して有利なはずだった。だが${aLabel}の「${aiText}」が発動した瞬間、${aEffect}。${conceptCounterMsg || `常識を覆す概念の圧力が${pLabel}の有利を押し潰し、戦況は一気に逆転へと傾く！`}`;
      } else if (jankenState === "disadvantage") {
        act2 = `両者の技が真っ向から衝突する！${aLabel}の${aHandName}は相性で有利なうえ、「${aiText}」の力が戦場を支配し始めた。${conceptCounterMsg || `${pLabel}の「${playerText}」も意地を見せるが、相手の重厚な圧力に押され始める。`}`;
      } else {
        act2 = `同じ${pHandName}同士、一歩も譲らぬ激突！互いに技と概念をぶつけ合う一進一退の攻防が続いたが、${conceptCounterMsg || `${aLabel}の「${aiText}」が放つ鋭い気迫が、わずかに${pLabel}の守りを上回り始めた！`}`;
      }
    } else {
      act2 = `両者の全力が戦場の中央で激突！${pLabel}の「${playerText}」と${aLabel}の「${aiText}」が互いに譲らず絡み合い、閃光と轟音が空間を埋め尽くす。${conceptCounterMsg || "片方が押し込めばもう片方が押し返す、まさに互角の死闘が繰り広げられた！"}`;
    }

    // 第3幕：決着
    let act3 = "";
    if (outcome === "win") {
      act3 = `そして訪れる決着の瞬間——！${pLabel}の「${playerText}」が最後の閃きとともに炸裂し、${aLabel}の「${aiText}」を完全に突破した！光が収まった戦場に立つのは${pLabel}。見事な一撃で勝利を掴み取った！`;
    } else if (outcome === "lose") {
      act3 = `そして迎えたクライマックス——！${aLabel}の「${aiText}」が圧倒的な存在感を放ちながら${pLabel}の一撃を打ち破る！衝撃の余波が静まった瞬間、軍配は${aLabel}へと上がった。`;
    } else {
      act3 = `限界まで高まった両者のエネルギーが同時に弾け、光の渦となって完全に相殺された！息を呑む静寂のあと、残ったのは互いへの敬意のみ。この勝負、完全なる引き分けに終わった！`;
    }

    return [
      { phase: "第1幕・開戦", text: act1 },
      { phase: "第2幕・激突", text: act2 },
      { phase: "第3幕・決着", text: act3 },
    ];
  }

  function judgeBattleLocal(playerHand, playerText, fixedAiHand = null, fixedAiText = null, pLabel = "あなた", aLabel = "AI相手") {
    const aiHand = fixedAiHand || HAND_KEYS[Math.floor(Math.random() * HAND_KEYS.length)];
    const aiPool = AI_OPPONENT_SENTENCES[aiHand];
    const aiText = fixedAiText || aiPool[Math.floor(Math.random() * aiPool.length)];

    const pConcepts = analyzeConcepts(playerText);
    const aConcepts = analyzeConcepts(aiText);

    let pPower = computeBasePower(playerText, pConcepts);
    let aPower = computeBasePower(aiText, aConcepts);

    // Traditional Janken Advantage
    let jankenState = "draw";
    if (HANDS[playerHand].beats === aiHand) {
      jankenState = "advantage";
      pPower = Math.min(100, pPower + 16);
    } else if (HANDS[aiHand].beats === playerHand) {
      jankenState = "disadvantage";
      aPower = Math.min(100, aPower + 16);
    }

    // Concept Matchup Bonus
    let conceptCounterMsg = "";
    for (const pc of pConcepts) {
      for (const ac of aConcepts) {
        if (pc.beats.includes(ac.id)) {
          pPower = Math.min(100, pPower + 14);
          conceptCounterMsg = `${pLabel}の【${pc.label}】が${aLabel}の【${ac.label}】に対して概念相性で有利に働いた！`;
        } else if (ac.beats.includes(pc.id)) {
          aPower = Math.min(100, aPower + 14);
          conceptCounterMsg = `${aLabel}の【${ac.label}】が${pLabel}の【${pc.label}】の概念を封じ込めた！`;
        }
      }
    }

    // Determine Outcome
    let outcome = "draw";
    if (pPower - aPower >= 4) {
      outcome = "win";
    } else if (aPower - pPower >= 4) {
      outcome = "lose";
    } else {
      outcome = "draw";
    }

    // Build Judge Commentary
    const pHandName = HANDS[playerHand].name;
    const aHandName = HANDS[aiHand].name;
    let reason = "";
    let highlight = "";

    if (outcome === "win") {
      if (jankenState === "disadvantage") {
        highlight = "🔥 概念逆転（ジャイアントキリング）！";
        reason = `本来のジャンケン相性では${aHandName}が${pHandName}に有利だったが、${pLabel}の「${playerText}」という圧倒的な概念設定が相性を覆した！${conceptCounterMsg || "文章の熱量と説得力が相手の攻撃を完全に上回り、見事な逆転勝利！"}`;
      } else if (jankenState === "advantage") {
        highlight = "⚡ 王道＆概念の完全勝利！";
        reason = `${pHandName}は${aHandName}にジャンケン相性で有利なうえ、${pLabel}の「${playerText}」(${pPower})が${aLabel}の「${aiText}」(${aPower})を圧倒！${conceptCounterMsg || "手と文章が見事に噛み合った文句なしの勝利だ！"}`;
      } else {
        highlight = "✨ あいこからの概念決着！";
        reason = `互いに${pHandName}同士の対決となったが、${pLabel}の「${playerText}」が持つ概念の完成度が${aLabel}の「${aiText}」を上回った！${conceptCounterMsg || "同手対決を文章力で制した見事な一撃！"}`;
      }
    } else if (outcome === "lose") {
      if (jankenState === "advantage") {
        highlight = "💥 まさかの概念逆転勝利！";
        reason = `ジャンケン相性では${pHandName}が有利だったものの、${aLabel}の「${aiText}」という凄まじい概念パワー(${aPower})が相性を覆して勝利した！${conceptCounterMsg || "圧倒的な設定の説得力が勝負を決めた！"}`;
      } else if (jankenState === "disadvantage") {
        highlight = "🛡️ 相性と概念の壁！";
        reason = `${aHandName}は${pHandName}に有利であり、さらに${aLabel}の「${aiText}」(${aPower})が強烈に作用した。${conceptCounterMsg || `${aLabel}が一枚上手の展開で勝利を収めた！`}`;
      } else {
        highlight = "⚔️ 紙一重の概念決着！";
        reason = `同じ${pHandName}同士のぶつかり合いは、${aLabel}の「${aiText}」(${aPower})がわずかに上回る結果に。${conceptCounterMsg || "まさに紙一重の勝負だった！"}`;
      }
    } else {
      highlight = "⚖️ 究極の互角・ドロー！";
      reason = `${pLabel}の${pHandName}「${playerText}」(${pPower})と、${aLabel}の${aHandName}「${aiText}」(${aPower})が激しく衝突し、エネルギーが完全に相殺された！${conceptCounterMsg || "どちらも一歩も譲らない名勝負！"}`;
    }

    const story = buildLocalBattleStory({
      playerHand,
      playerText,
      aiHand,
      aiText,
      pConcepts,
      aConcepts,
      jankenState,
      outcome,
      pLabel,
      aLabel,
      conceptCounterMsg,
    });

    return {
      aiHand,
      aiText,
      playerPower: pPower,
      aiPower: aPower,
      outcome,
      reason,
      highlight,
      story,
      source: "ローカルAI審判",
    };
  }

  // ===== Gemini API Judge =====
  async function judgeBattleGemini(playerHand, playerText, fixedAiHand = null, fixedAiText = null, pLabel = "あなた", aLabel = "AI対戦相手") {
    const apiKey = settings.apiKey.trim();
    const model = settings.model || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const isPvp = Boolean(fixedAiHand && fixedAiText);
    const prompt = isPvp
      ? `
あなたは「アルキメットジャンケン」の公平かつユーモアと迫力のあるAI審判です。
2人のプレイヤーがジャンケンの手と、それに付け加えた自由な文章（必殺技や概念）を出しました。

【${pLabel}の選択】
- 手: ${HANDS[playerHand].name} (${playerHand})
- 文章: "${playerText}"

【${aLabel}の選択】
- 手: ${HANDS[fixedAiHand].name} (${fixedAiHand})
- 文章: "${fixedAiText}"

【あなたのタスク】
1. 通常のジャンケン相性（グーはチョキに勝ち、チョキはパーに勝ち、パーはグーに勝つ）を基本としつつも、付け加えられた文章の概念・相性・説得力・面白さによって「概念逆転」や「引き分け」も柔軟に判定してください。
2. outcomeは「${pLabel}」から見た勝敗 ("win" | "lose" | "draw") としてください。
3. 両者の手と文章の設定を活かして、開戦から激突、勝敗の決着までのドラマチックな3幕構成のバトルストーリー (story) を作成してください。
4. 以下のJSONスキーマに厳密に従って出力してください。

{
  "outcome": "win" | "lose" | "draw",
  "playerPower": 1〜100の整数,
  "aiPower": 1〜100の整数,
  "highlight": "短い見出し（例：🔥 概念逆転勝利！ / ⚡ 完全相性勝ち！）",
  "reason": "なぜその勝敗になったかの楽しくて納得感のある判定コメント（日本語・80〜140文字程度）",
  "story": [
    { "phase": "第1幕・開戦", "text": "両者が手と文章（技・概念）を放つ導入シーン（60〜110文字程度）" },
    { "phase": "第2幕・激突", "text": "両者の概念や相性がぶつかり合い戦況が動くシーン（60〜110文字程度）" },
    { "phase": "第3幕・決着", "text": "勝敗が決まるクライマックスのシーン（60〜110文字程度）" }
  ]
}
`.trim()
      : `
あなたは「アルキメットジャンケン」の公平かつユーモアと迫力のあるAI審判です。
プレイヤーはジャンケンの手と、それに付け加えた自由な文章（必殺技や概念）を出しました。

【プレイヤーの選択】
- 手: ${HANDS[playerHand].name} (${playerHand})
- 文章: "${playerText}"

【あなたのタスク】
1. AI対戦相手の手 ("rock", "scissors", "paper" のいずれか) と、中二病・ユーモア・SF・ファンタジー等の面白い日本語の文章 (aiText, 20〜60文字程度) を1つ作成してください。
2. 通常のジャンケン相性（グーはチョキに勝ち、チョキはパーに勝ち、パーはグーに勝つ）を基本としつつも、付け加えられた文章の概念・相性・説得力・面白さによって「概念逆転」や「引き分け」も柔軟に判定してください。
3. 両者の手と文章の設定を活かして、開戦から激突、勝敗の決着までのドラマチックな3幕構成のバトルストーリー (story) を作成してください。
4. 以下のJSONスキーマに厳密に従って出力してください。

{
  "aiHand": "rock" | "scissors" | "paper",
  "aiText": "AI対戦相手の文章",
  "outcome": "win" | "lose" | "draw",
  "playerPower": 1〜100の整数,
  "aiPower": 1〜100の整数,
  "highlight": "短い見出し（例：🔥 概念逆転勝利！ / ⚡ 完全相性勝ち！）",
  "reason": "なぜその勝敗になったかの楽しくて納得感のある判定コメント（日本語・80〜140文字程度）",
  "story": [
    { "phase": "第1幕・開戦", "text": "両者が手と文章（技・概念）を放つ導入シーン（60〜110文字程度）" },
    { "phase": "第2幕・激突", "text": "両者の概念や相性がぶつかり合い戦況が動くシーン（60〜110文字程度）" },
    { "phase": "第3幕・決着", "text": "勝敗が決まるクライマックスのシーン（60〜110文字程度）" }
  ]
}
`.trim();

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.9,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini APIエラー (${response.status}): ${errText.slice(0, 140)}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Gemini APIから有効な応答が得られませんでした。");
    }

    const parsed = JSON.parse(rawText);
    const validHand = isPvp ? fixedAiHand : (HAND_KEYS.includes(parsed.aiHand) ? parsed.aiHand : "rock");
    const validOutcome = ["win", "lose", "draw"].includes(parsed.outcome) ? parsed.outcome : "draw";
    const resolvedAiText = isPvp ? fixedAiText : String(parsed.aiText || AI_OPPONENT_SENTENCES[validHand][0]);

    let normalizedStory = [];
    if (Array.isArray(parsed.story) && parsed.story.length > 0) {
      normalizedStory = parsed.story
        .filter((s) => s && typeof s.text === "string" && s.text.trim())
        .map((s, idx) => ({
          phase: String(s.phase || `第${idx + 1}幕`),
          text: String(s.text).trim(),
        }));
    }
    if (normalizedStory.length === 0) {
      normalizedStory = buildLocalBattleStory({
        playerHand,
        playerText,
        aiHand: validHand,
        aiText: resolvedAiText,
        pConcepts: analyzeConcepts(playerText),
        aConcepts: analyzeConcepts(resolvedAiText),
        jankenState: HANDS[playerHand].beats === validHand ? "advantage" : HANDS[validHand].beats === playerHand ? "disadvantage" : "draw",
        outcome: validOutcome,
        pLabel,
        aLabel,
        conceptCounterMsg: "",
      });
    }

    return {
      aiHand: validHand,
      aiText: resolvedAiText,
      outcome: validOutcome,
      playerPower: Math.min(100, Math.max(10, Number(parsed.playerPower) || 70)),
      aiPower: Math.min(100, Math.max(10, Number(parsed.aiPower) || 70)),
      highlight: String(parsed.highlight || "⚖️ Gemini AI ジャッジ"),
      reason: String(parsed.reason || "両者の概念が激しくぶつかり合った！"),
      story: normalizedStory,
      source: `Gemini (${model})`,
    };
  }

  // ===== Battle Execution =====
  async function startBattle() {
    if (!selectedHand) {
      alert("STEP 1で「グー」「チョキ」「パー」のいずれかを選んでください！");
      return;
    }

    const playerText = playerTextEl.value.trim();
    if (!playerText) {
      alert("STEP 2で手につけ加える文章を入力してください！（「🎲 ランダム生成」も使えます）");
      playerTextEl.focus();
      return;
    }

    if (playMode === "online") {
      submitOnlineMove(selectedHand, playerText);
      return;
    }

    playTone(480, 0.1, "triangle", 0.08, 0);
    battleBtn.disabled = true;
    loadingOverlay.classList.remove("hidden");

    const useGemini = settings.judgeMode === "gemini" && settings.apiKey.trim().length > 0;
    loadingText.textContent = useGemini
      ? "ジャンケン…ポン！ Gemini AI審判が概念を解析中..."
      : "ジャンケン…ポン！ AI審判が判定中...";

    let result;
    try {
      if (useGemini) {
        result = await judgeBattleGemini(selectedHand, playerText);
      } else {
        await new Promise((r) => setTimeout(r, 480));
        result = judgeBattleLocal(selectedHand, playerText);
      }
    } catch (err) {
      console.error(err);
      alert(`Gemini APIでの判定に失敗したため、ローカルAI審判で判定します。\n(${err.message})`);
      result = judgeBattleLocal(selectedHand, playerText);
    } finally {
      loadingOverlay.classList.add("hidden");
      battleBtn.disabled = false;
    }

    applyBattleResult(selectedHand, playerText, result, "AI対戦相手");
  }

  function applyBattleResult(playerHand, playerText, result, opponentLabel = "AI対戦相手") {
    // Update stats
    if (result.outcome === "win") {
      stats.wins += 1;
      stats.streak += 1;
    } else if (result.outcome === "lose") {
      stats.loses += 1;
      stats.streak = 0;
    } else {
      stats.draws += 1;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
    stats.history.unshift({
      outcome: result.outcome,
      playerHand,
      playerText,
      aiHand: result.aiHand,
      aiText: result.aiText,
      reason: result.reason,
      story: Array.isArray(result.story) ? result.story : [],
      source: result.source,
      time: timeStr,
    });
    if (stats.history.length > 30) {
      stats.history = stats.history.slice(0, 30);
    }
    saveStats();
    renderScoreboard();

    // Render Result Panel
    aiRoleLabel.textContent = playMode === "online" ? `OPPONENT (${opponentLabel})` : "OPPONENT (AI対戦相手)";
    verdictBanner.className = `verdict-banner ${result.outcome}`;
    if (result.outcome === "win") {
      verdictBadge.textContent = "VICTORY";
      verdictTitle.textContent = "🎉 あなたの勝ち！";
    } else if (result.outcome === "lose") {
      verdictBadge.textContent = "DEFEAT";
      verdictTitle.textContent = `💥 ${opponentLabel}の勝ち…`;
    } else {
      verdictBadge.textContent = "DRAW";
      verdictTitle.textContent = "🤝 引き分け（ドロー）";
    }

    playerSideCard.classList.toggle("winner-glow", result.outcome === "win");
    aiSideCard.classList.toggle("winner-glow", result.outcome === "lose");

    resPlayerEmoji.textContent = HANDS[playerHand].emoji;
    resPlayerHand.textContent = HANDS[playerHand].name;
    resPlayerText.textContent = playerText;
    resPlayerPowerVal.textContent = result.playerPower;

    resAiEmoji.textContent = HANDS[result.aiHand].emoji;
    resAiHand.textContent = HANDS[result.aiHand].name;
    resAiText.textContent = result.aiText;
    resAiPowerVal.textContent = result.aiPower;

    // Animate bars
    resPlayerPowerBar.style.width = "0%";
    resAiPowerBar.style.width = "0%";
    requestAnimationFrame(() => {
      resPlayerPowerBar.style.width = `${result.playerPower}%`;
      resAiPowerBar.style.width = `${result.aiPower}%`;
    });

    // Render Battle Story
    const storyList = Array.isArray(result.story) ? result.story : [];
    if (storyList.length > 0) {
      storyBox.classList.remove("hidden");
      storyTimeline.innerHTML = storyList
        .map((step, idx) => {
          const isClimax = idx === storyList.length - 1;
          const delayMs = idx * 220;
          return `
            <div class="story-step${isClimax ? " phase-climax" : ""}" style="animation-delay: ${delayMs}ms">
              <span class="story-step-phase">${escapeHtml(step.phase || `第${idx + 1}幕`)}</span>
              <p class="story-step-text">${escapeHtml(step.text)}</p>
            </div>
          `;
        })
        .join("");
    } else {
      storyBox.classList.add("hidden");
      storyTimeline.innerHTML = "";
    }

    judgeSourceTag.textContent = result.source;
    judgeReason.textContent = result.reason;
    judgeHighlight.textContent = result.highlight;

    resultSection.classList.remove("hidden");
    playResultSound(result.outcome);
    resultSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ===== Online P2P Multiplayer (PeerJS) =====
  function getMyName() {
    return (playerNameInput.value || "").trim() || "プレイヤー";
  }

  function generateRoomCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `AK-${num}`;
  }

  function setPlayMode(mode) {
    playMode = mode;
    soloModeBtn.classList.toggle("active", mode === "solo");
    onlineModeBtn.classList.toggle("active", mode === "online");
    onlineLobbyPanel.classList.toggle("hidden", mode !== "online");
    resultSection.classList.add("hidden");
    updateBattleButtonState();
  }

  function updateBattleButtonState() {
    const btnText = battleBtn.querySelector(".battle-btn-text");
    if (playMode === "solo") {
      battleBtn.disabled = false;
      btnText.textContent = "⚔️ ジャンケン・バトル開始！";
      return;
    }
    if (!conn || !conn.open) {
      battleBtn.disabled = true;
      btnText.textContent = "🌐 友達と接続するとバトルできます";
      return;
    }
    if (myOnlineMove) {
      battleBtn.disabled = true;
      btnText.textContent = "⏳ 相手の準備完了を待っています...";
      return;
    }
    battleBtn.disabled = false;
    btnText.textContent = "⚔️ 準備完了！（手を送信）";
  }

  function setConnectionUI(state, statusLabel) {
    connectionStatusEl.className = `conn-badge ${state}`;
    connectionStatusEl.textContent = statusLabel;
    const isConnected = state === "online";
    lobbySetup.classList.toggle("hidden", isConnected);
    connectedBar.classList.toggle("hidden", !isConnected);
    updateBattleButtonState();
  }

  function resetOnlineRoundState() {
    myOnlineMove = null;
    oppOnlineMove = null;
    isResolvingOnline = false;
    onlineStatusText.textContent = "手と文章を選んで「準備完了」を押してください";
    updateBattleButtonState();
  }

  function cleanupPeer() {
    if (conn) {
      try { conn.close(); } catch {}
      conn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch {}
      peer = null;
    }
    isHost = false;
    currentRoomId = "";
    oppName = "対戦相手";
    myOnlineMove = null;
    oppOnlineMove = null;
    isResolvingOnline = false;
    hostRoomInfo.classList.add("hidden");
    createRoomBtn.disabled = false;
    joinRoomBtn.disabled = false;
    setConnectionUI("offline", "未接続");
  }

  function setupConnectionHandlers(connection) {
    conn = connection;
    conn.on("open", () => {
      setConnectionUI("online", "接続済み");
      onlineYouLabel.textContent = `${getMyName()} (あなた)`;
      onlineOppLabel.textContent = "接続中...";
      resetOnlineRoundState();
      conn.send({ type: "hello", name: getMyName() });
      playTone(660, 0.12, "triangle", 0.08, 0);
    });

    conn.on("data", async (data) => {
      if (!data || typeof data !== "object") return;

      if (data.type === "hello") {
        oppName = String(data.name || "対戦相手").slice(0, 16);
        onlineOppLabel.textContent = oppName;
      } else if (data.type === "ready_notice") {
        if (!myOnlineMove) {
          onlineStatusText.textContent = `⚡ ${oppName}が準備完了！あなたの入力を待っています`;
        }
      } else if (data.type === "submit_move" && isHost) {
        oppOnlineMove = { hand: data.hand, text: data.text };
        if (myOnlineMove && oppOnlineMove && !isResolvingOnline) {
          await resolveOnlineRoundAsHost();
        } else if (!myOnlineMove) {
          onlineStatusText.textContent = `⚡ ${oppName}が準備完了！あなたの入力を待っています`;
        }
      } else if (data.type === "round_result" && !isHost) {
        loadingOverlay.classList.add("hidden");
        const r = data.result;
        const guestOutcome = r.outcome === "win" ? "lose" : r.outcome === "lose" ? "win" : "draw";
        const guestResult = {
          aiHand: data.hostMove.hand,
          aiText: data.hostMove.text,
          playerPower: r.aiPower,
          aiPower: r.playerPower,
          outcome: guestOutcome,
          reason: r.reason,
          highlight: r.highlight,
          story: Array.isArray(r.story) ? r.story : [],
          source: r.source,
        };
        applyBattleResult(data.guestMove.hand, data.guestMove.text, guestResult, oppName);
        resetOnlineRoundState();
      }
    });

    conn.on("close", () => {
      alert("対戦相手との接続が切れました。");
      cleanupPeer();
    });

    conn.on("error", (err) => {
      console.error("Connection error:", err);
      alert("通信エラーが発生しました。");
      cleanupPeer();
    });
  }

  function createOnlineRoom() {
    if (typeof Peer === "undefined") {
      alert("PeerJSライブラリの読み込みに失敗しました。インターネット接続を確認してください。");
      return;
    }
    cleanupPeer();
    isHost = true;
    currentRoomId = generateRoomCode();
    createRoomBtn.disabled = true;
    setConnectionUI("waiting", "待機中...");

    peer = new Peer(PEER_PREFIX + currentRoomId);
    peer.on("open", () => {
      displayRoomId.textContent = currentRoomId;
      hostRoomInfo.classList.remove("hidden");
    });

    peer.on("connection", (incomingConn) => {
      if (conn && conn.open) {
        incomingConn.close();
        return;
      }
      setupConnectionHandlers(incomingConn);
    });

    peer.on("error", (err) => {
      console.error("Peer error:", err);
      alert(`ルーム作成エラー: ${err.type || err.message}`);
      cleanupPeer();
    });
  }

  function joinOnlineRoom() {
    if (typeof Peer === "undefined") {
      alert("PeerJSライブラリの読み込みに失敗しました。インターネット接続を確認してください。");
      return;
    }
    const rawCode = joinRoomInput.value.trim().toUpperCase();
    if (!rawCode) {
      alert("友達のルームIDを入力してください（例：AK-1234）");
      joinRoomInput.focus();
      return;
    }

    cleanupPeer();
    isHost = false;
    currentRoomId = rawCode;
    joinRoomBtn.disabled = true;
    setConnectionUI("waiting", "接続中...");

    peer = new Peer();
    peer.on("open", () => {
      const targetConn = peer.connect(PEER_PREFIX + rawCode, { reliable: true });
      setupConnectionHandlers(targetConn);
    });

    peer.on("error", (err) => {
      console.error("Join error:", err);
      alert(`部屋「${rawCode}」に接続できませんでした。ルームIDを確認してください。`);
      cleanupPeer();
    });
  }

  function submitOnlineMove(hand, text) {
    if (!conn || !conn.open) {
      alert("対戦相手と接続されていません。");
      return;
    }
    playTone(520, 0.1, "triangle", 0.08, 0);
    myOnlineMove = { hand, text };
    updateBattleButtonState();

    if (isHost) {
      if (oppOnlineMove && !isResolvingOnline) {
        resolveOnlineRoundAsHost();
      } else {
        onlineStatusText.textContent = `⏳ 送信完了！${oppName}の入力を待っています...`;
        conn.send({ type: "ready_notice" });
      }
    } else {
      onlineStatusText.textContent = `⏳ 送信完了！${oppName}の判定を待っています...`;
      conn.send({ type: "submit_move", hand, text });
      if (oppOnlineMove) {
        loadingText.textContent = "両者の手が揃いました！AI審判が判定中...";
        loadingOverlay.classList.remove("hidden");
      }
    }
  }

  async function resolveOnlineRoundAsHost() {
    if (isResolvingOnline || !myOnlineMove || !oppOnlineMove) return;
    isResolvingOnline = true;
    loadingOverlay.classList.remove("hidden");
    const useGemini = settings.judgeMode === "gemini" && settings.apiKey.trim().length > 0;
    loadingText.textContent = useGemini
      ? "両者の手が揃いました！ Gemini AI審判が判定中..."
      : "両者の手が揃いました！ AI審判が判定中...";

    const myName = getMyName();
    let result;
    try {
      if (useGemini) {
        result = await judgeBattleGemini(
          myOnlineMove.hand,
          myOnlineMove.text,
          oppOnlineMove.hand,
          oppOnlineMove.text,
          myName,
          oppName
        );
      } else {
        await new Promise((r) => setTimeout(r, 450));
        result = judgeBattleLocal(
          myOnlineMove.hand,
          myOnlineMove.text,
          oppOnlineMove.hand,
          oppOnlineMove.text,
          myName,
          oppName
        );
      }
    } catch (err) {
      console.error(err);
      result = judgeBattleLocal(
        myOnlineMove.hand,
        myOnlineMove.text,
        oppOnlineMove.hand,
        oppOnlineMove.text,
        myName,
        oppName
      );
    } finally {
      loadingOverlay.classList.add("hidden");
    }

    if (conn && conn.open) {
      conn.send({
        type: "round_result",
        hostMove: myOnlineMove,
        guestMove: oppOnlineMove,
        result,
      });
    }

    applyBattleResult(myOnlineMove.hand, myOnlineMove.text, result, oppName);
    resetOnlineRoundState();
  }

  // ===== Event Listeners =====
  soloModeBtn.addEventListener("click", () => setPlayMode("solo"));
  onlineModeBtn.addEventListener("click", () => setPlayMode("online"));
  createRoomBtn.addEventListener("click", createOnlineRoom);
  joinRoomBtn.addEventListener("click", joinOnlineRoom);
  leaveRoomBtn.addEventListener("click", cleanupPeer);

  copyRoomIdBtn.addEventListener("click", async () => {
    if (!currentRoomId) return;
    try {
      await navigator.clipboard.writeText(currentRoomId);
      copyRoomIdBtn.textContent = "コピー済み!";
      setTimeout(() => { copyRoomIdBtn.textContent = "コピー"; }, 1500);
    } catch {
      alert(`ルームID: ${currentRoomId}`);
    }
  });

  copyInviteUrlBtn.addEventListener("click", async () => {
    if (!currentRoomId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("room", currentRoomId);
    try {
      await navigator.clipboard.writeText(url.toString());
      copyInviteUrlBtn.textContent = "✅ 招待URLをコピーしました！";
      setTimeout(() => { copyInviteUrlBtn.textContent = "🔗 招待URLをコピー"; }, 1800);
    } catch {
      alert(`招待URL: ${url.toString()}`);
    }
  });

  playerNameInput.addEventListener("input", () => {
    if (conn && conn.open) {
      onlineYouLabel.textContent = `${getMyName()} (あなた)`;
      conn.send({ type: "hello", name: getMyName() });
    }
  });

  // ===== Event Listeners =====
  handCards.forEach((card) => {
    card.addEventListener("click", () => {
      playTone(620, 0.06, "sine", 0.05);
      handCards.forEach((c) => {
        c.classList.remove("selected");
        c.setAttribute("aria-pressed", "false");
      });
      card.classList.add("selected");
      card.setAttribute("aria-pressed", "true");
      selectedHand = card.dataset.hand;
    });
  });

  playerTextEl.addEventListener("input", updateCharCount);

  randomPromptBtn.addEventListener("click", () => {
    playTone(540, 0.07, "triangle", 0.05);
    const pick = RANDOM_PLAYER_PROMPTS[Math.floor(Math.random() * RANDOM_PLAYER_PROMPTS.length)];
    playerTextEl.value = pick;
    updateCharCount();
  });

  tagChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      playTone(580, 0.05, "sine", 0.04);
      const insertText = chip.dataset.insert;
      const current = playerTextEl.value;
      const next = current ? `${current} ${insertText}` : insertText;
      playerTextEl.value = next.slice(0, 140);
      updateCharCount();
      playerTextEl.focus();
    });
  });

  battleBtn.addEventListener("click", startBattle);

  nextRoundBtn.addEventListener("click", () => {
    resultSection.classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  soundToggleBtn.addEventListener("click", () => {
    settings.soundEnabled = !settings.soundEnabled;
    saveSettings();
    renderHeaderSettings();
    if (settings.soundEnabled) playTone(660, 0.08, "sine", 0.06);
  });

  historyBtn.addEventListener("click", () => {
    renderHistory();
    openModal(historyModal);
  });

  settingsBtn.addEventListener("click", () => {
    judgeModeRadios.forEach((r) => {
      r.checked = r.value === settings.judgeMode;
    });
    apiKeyInput.value = settings.apiKey;
    modelSelect.value = settings.model;
    geminiConfigBox.classList.toggle("hidden", settings.judgeMode !== "gemini");
    openModal(settingsModal);
  });

  judgeModeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      geminiConfigBox.classList.toggle("hidden", radio.value !== "gemini");
    });
  });

  saveSettingsBtn.addEventListener("click", () => {
    const selectedMode = document.querySelector('input[name="judgeMode"]:checked')?.value || "local";
    if (selectedMode === "gemini" && !apiKeyInput.value.trim()) {
      alert("Gemini API 審判を使う場合は、APIキーを入力してください。");
      apiKeyInput.focus();
      return;
    }
    settings.judgeMode = selectedMode;
    settings.apiKey = apiKeyInput.value.trim();
    settings.model = modelSelect.value;
    saveSettings();
    renderHeaderSettings();
    closeModal(settingsModal);
  });

  resetStatsBtn.addEventListener("click", () => {
    if (!confirm("戦績とバトル履歴をすべてリセットしますか？")) return;
    stats = { wins: 0, loses: 0, draws: 0, streak: 0, history: [] };
    saveStats();
    renderScoreboard();
    renderHistory();
  });

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetId = el.getAttribute("data-close");
      const target = document.getElementById(targetId);
      if (target) closeModal(target);
    });
  });

  // ===== Initialize =====
  renderScoreboard();
  renderHeaderSettings();
  updateCharCount();

  // Auto-open online mode if ?room=... is present
  const urlRoom = new URLSearchParams(window.location.search).get("room");
  if (urlRoom) {
    setPlayMode("online");
    joinRoomInput.value = urlRoom.trim().toUpperCase();
  }
})();
