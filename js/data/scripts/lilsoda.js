/** Lil Soda dressing-room dialogue, blue soda resolve, and prequel present reactions. */

const COFFEE = new Set(["item_americano", "item_espresso"]);
const ENERGY = new Set(["item_energy", "item_dopamine_set"]);
const CEREAL = new Set(["item_cereal", "item_cereal_dry"]);
const WATER = new Set(["item_water", "item_ice_water"]);

export const lilsodaScript = {
  id: "lilsoda",
  start(state) {
    if (state.resolved.lilsoda) return "after";
    if (state.flags.lilsodaReady) return "resolve_choice";
    if (state.flags.lilsodaMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"…아, 뭐야. 이제 왔어?\"", standing: "trouble" },
        { text: "\"라운지에서 다른 애들이랑 히히덕거리느라 나 잊어먹은 줄 알았는데.\"", standing: "trouble" },
        { text: "피팅 커튼 뒤 구석에 쪼그려 앉아 스마트폰 화면만 뚫어져라 보고 있다.", standing: "trouble" },
        { text: "\"밖에 사람 소리… うざい。 클럽도 아닌데 백스테이지가 이렇게 시끄러워?\"", standing: "trouble" },
        { text: "\"몰라. 무서워서 나가기 싫어.\"", standing: "trouble" },
        { text: "\"…약기운 때문인지 입안이 다 텁텁해.\"", standing: "default" },
        { text: "\"바에 있는 음료수 하나 갖다 주면 안 돼?\"", standing: "default" },
        { text: "\"차갑고 단 거 아니면 안 넘어가. 내가 나가면 또 힙합 꼰대들이랑 눈 마주치잖아.\"", standing: "default", flag: "lilsodaMet" },
      ],
    },
    repeat: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"내가 우울한 노래 한다고 맨날 울고 사는 줄 아는 새끼들.\"", standing: "trouble" },
        { text: "\"시끄러운 게 싫은 거거든. …아무것도 모르는 주제에.\"", standing: "trouble" },
        { text: "그 이후 계속해서 중얼거리고 있다.", standing: "trouble" },
      ],
    },
    coffee: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"카페인 먹으면 손 떨리고 속 울렁거려.\"", standing: "trouble" },
        { text: "\"너, 너 나 무대 위에서 토하라고 일부러 이러는 거지.\"", standing: "trouble" },
      ],
    },
    energy: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"이거 영에러 거잖아. 걔랑은 엄청 친하게 지내나 보네.\"", standing: "default" },
        { text: "\"…아, 아니야. 아무것도. 걔한테나 갖다 줘.\"", standing: "default" },
      ],
    },
    cereal: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"도원 언니 챙겨주고 오는 길인가 봐.\"", standing: "trouble" },
        { text: "\"좋겠다, 다들 너한테 이쁨받아서.\"", standing: "trouble" },
        { text: "\"치워, 입맛 없어.\"", standing: "trouble" },
      ],
    },
    water: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"맹물 싫어.\"", standing: "default" },
        { text: "\"입에 쓴 약 맛 그대로 올라오잖아. 내가 좋아하는 거 몰라?\"", standing: "default" },
      ],
    },
    honey: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"따뜻하고 끈적한 거 진짜 키모이해.\"", standing: "trouble" },
        { text: "\"치워 줘.\"", standing: "trouble" },
      ],
    },
    wrong: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"… 지금 나 놀리는 거야?\"", standing: "default" },
        { text: "\"최악이네.\"", standing: "default" },
      ],
    },
    soda_ok: {
      speaker: "lilsoda",
      standing: "flustered",
      lines: [
        { text: "\"…어, 진짜 챙겨 왔어?\"", standing: "flustered" },
        { text: "\"어차피 내 건 맨 마지막에 대충 던져줄 줄 알았는데. 나 그런 정도잖아.\"", standing: "flustered" },
        { text: "컵을 받아 들고 빨대로 천천히 들이켠다.", standing: "default" },
        { text: "\"…달다. 이제 좀 덜 어지럽네.\"", standing: "default" },
        { text: "커튼 뒤에서 꼼지락대며 일어난다.", standing: "resolved" },
        { text: "\"어차피, 어차피 올라가도 '릴 소다 팬은 힙합 팬 아니다' 이 지랄할 꼰대들 천지겠지.\"", standing: "resolved" },
        { text: "\"아, 진짜 짜증나…\"", standing: "resolved" },
        { text: "\"뭐, 네가 여기까지 와서 이러니까 일단 올라가긴 할게.\"", standing: "resolved", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "lilsoda",
      standing: "resolved",
      lines: [],
      choices: [
        { text: "\"꼰대들 신경 끄고 빨리 나와. 관객석에 네 팬들 제일 많아.\"", next: "choice_a" },
        { text: "\"다른 애들보다 너부터 챙겨야지. 이제 무대 쪽으로 가자.\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "lilsoda",
      standing: "flustered",
      lines: [
        { text: "\"…저기, 그런 거 일부러 확인하고 온 거야?\"", standing: "flustered" },
        { text: "시선을 피하며 빨대 끝만 깨문다.", standing: "soft" },
        { text: "\"그 사람들, 내 가사 제대로 듣기나 할까. 그냥 분위기나 보러 온 거지.\"", standing: "soft" },
        { text: "\"…아무튼 올라갈 거니까 나 버리고 딴 데 가지 마.\"", standing: "soft" },
        { text: "\"나 혼자 두지 마.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    choice_b: {
      speaker: "lilsoda",
      standing: "flustered",
      lines: [
        { text: "\"…거짓말. 아까 라운지 들렀다 온 거 다 알거든?\"", standing: "flustered" },
        { text: "\"아, 몰라. 나도 이렇게 구는 거 싫다고.\"", standing: "flustered" },
        { text: "\"어쩔 수 없잖아. 네가, 네가 먼저.\"", standing: "flustered" },
        { text: "\"무대 밑에 딱 붙어 있어.\"", standing: "soft" },
        { text: "\"딴 놈이랑 웃으면서 말 섞는 거 보이면 오늘 공연 다 엎고 집에 갈 거니까 알아서 해.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    sign_ask: {
      speaker: "lilsoda",
      standing: "resolved",
      lines: [
        { text: "\"패스 이리 줘 봐.\"", standing: "resolved" },
        { text: "\"어차피 다른 애들 사인 다 받고 내 건 구석에 쳐박아둘 거지.\"", standing: "resolved", effect: "playSign" },
      ],
    },
    sign_after: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"…됐어. 나 먼저 갈게.\"", standing: "default" },
        { text: "\"카톡 보내면 1 바로 사라지게 읽어. 안 읽으면 진짜 안 올라가.\"", standing: "default", effect: "resolveLilsoda" },
      ],
    },
    after: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"왜 또 왔어. 할 일 없어? 잉여.\"", standing: "default" },
        { text: "\"…아니, 가라는 건 아닌데. 몰라. 나보다 중요한 거 있잖아.\"", standing: "default" },
      ],
    },
    idol_cd: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"아, 그 사람.\"", standing: "default" },
        { text: "\"엄청 음습하고 다크한 거 도와주면서도 결국 주류 씬으로 잘 팔려갔지.\"", standing: "default" },
        { text: "\"…솔직히 좀 부럽긴 해. 나랑 다르게 멘탈 멀쩡해 보이잖아.\"", standing: "default" },
      ],
    },
    cassette: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"뭐야, 이 낡은 테이프.\"", standing: "trouble" },
        { text: "\"국힙 꼰대들이 맨날 빨아대는 그 시절 거네.\"", standing: "trouble" },
        { text: "\"난 이런 붐뱁 감성 진짜 무리야. 먼지 냄새나.\"", standing: "trouble" },
      ],
    },
    bizcard: {
      speaker: "lilsoda",
      standing: "default",
      lines: [
        { text: "\"일본 음향 회사? 도쿄 쪽인가.\"", standing: "default" },
        { text: "\"좋겠다, 이 바닥 뜨고 도망쳐서. 나도 그냥 시모키타자와 같은 데 처박혀서 살고 싶네.\"", standing: "default" },
      ],
    },
    ribbon: {
      speaker: "lilsoda",
      standing: "trouble",
      lines: [
        { text: "\"우와, 진짜 반짝거려.\"", standing: "trouble" },
        { text: "\"저런 거 보면 눈 아파. 치워 줘.\"", standing: "trouble" },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_idol_cd") return "idol_cd";
    if (itemId === "item_cassette") return "cassette";
    if (itemId === "item_bizcard") return "bizcard";
    if (itemId === "item_gold_ribbon") return "ribbon";
    if (state.resolved.lilsoda) return "after";
    if (itemId === "item_blue_soda" && !state.flags.lilsodaReady) return "soda_ok";
    if (COFFEE.has(itemId)) return "coffee";
    if (ENERGY.has(itemId)) return "energy";
    if (CEREAL.has(itemId)) return "cereal";
    if (WATER.has(itemId)) return "water";
    if (itemId === "item_honey_tea") return "honey";
    return "wrong";
  },
};
