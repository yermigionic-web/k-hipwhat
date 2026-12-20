/** SL00Z dialogue tree, choices, and present reactions. */

const DRINK_OTHER = new Set([
  "item_water",
  "item_ice_water",
  "item_honey_tea",
  "item_blue_soda",
  "item_dopamine_set",
]);

const CAFFEINE = new Set(["item_americano", "item_espresso", "item_energy"]);

export const sloozScript = {
  id: "slooz",
  start(state) {
    if (state.resolved.slooz) return "after";
    if (state.flags.sloozMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "\"...어. {USER}.\"" },
        { text: "\"나 안 올라가면 안 돼? 조명 눈부셔. 피곤해.\"" },
        { text: "\"배고픈데 움직이기 귀찮아. ...집에 갈까.\"", next: null, flag: "sloozMet" },
      ],
    },
    repeat: {
      speaker: "slooz",
      standing: "trouble",
      lines: [{ text: "\"...안대 있어? 나 10분만 더 누워 있을래.\"", next: null }],
    },
    cereal_dry: {
      speaker: "slooz",
      standing: "trouble",
      lines: [{ text: "\"...우유는. 목 막혀.\"", next: null }],
    },
    milk_only: {
      speaker: "slooz",
      standing: "default",
      lines: [{ text: "\"나 애 아니야. 이것만 왜 마셔.\"", next: null }],
    },
    caffeine: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "\"치워.\"" },
        { text: "\"그거 마시면 손 떨려서 아무것도 못 만져.\"", next: null },
      ],
    },
    sweet_drink: {
      speaker: "slooz",
      standing: "default",
      lines: [{ text: "\"... 단 거 귀찮아.\"", next: null }],
    },
    cereal_ok: {
      speaker: "slooz",
      standing: "flustered",
      lines: [
        { text: "\"...진짜 가져왔네.\"" },
        { text: "그릇을 받아 들고 느리게 숟가락을 뜬다.", standing: "resolved" },
        { text: "\"응. 딱 안 눅눅해. 고마워.\"", standing: "resolved" },
        { text: "\"사운드 체크는 아까 끝냈어. 엔지니어가 로우엔드 좀 깎아놨길래 다시 올려뒀고.\"", standing: "default" },
        { text: "\"...이 정도면 됐지.\"", standing: "default", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "slooz",
      standing: "default",
      lines: [],
      choices: [
        { text: "\"다 먹었으면 이제 일어나. 무대 올라가야지.\"", next: "choice_a" },
        { text: "\"난 다른 애들도 수습하러 가봐야 돼.\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "slooz",
      standing: "resolved",
      lines: [
        { text: "\"알았어. 잔소리 재인 언니 닮아가네.\"" },
        { text: "그릇을 내려놓고 느리게 일어나며, 네 옷자락 끝을 잠깐 만지작거린다.", standing: "soft" },
        { text: "\"무대 끝나면 딴 데 새지 말고 여기 있어.\"", standing: "soft" },
        { text: "\"...번거로우니까.\"", standing: "soft", next: "sign_ask", flag: "sloozSoft" },
      ],
    },
    choice_b: {
      speaker: "slooz",
      standing: "flustered",
      lines: [
        { text: "\"...벌써?\"" },
        { text: "일어나려는 네 소매 끝을 툭 붙잡는다.", standing: "soft" },
        { text: "\"가지 마. ...이 소파 좋은데.\"", standing: "soft" },
        { text: "\"3분만. 그다음엔 나도 바로 나갈게.\"", standing: "soft", next: "sign_ask", effect: "minus3" },
      ],
    },
    sign_ask: {
      speaker: "slooz",
      standing: "resolved",
      lines: [
        { text: "\"아, 패스 줘 봐.\"" },
        { text: "\"여기다 쓰면 돼?\"", next: null, effect: "playSloozSign" },
      ],
    },
    sign_after: {
      speaker: "slooz",
      standing: "default",
      lines: [
        { text: "\"됐어.\"" },
        { text: "\"...나 먼저 스테이지 쪽으로 가 있을게. {USER}.\"", next: null, effect: "resolveSlooz" },
      ],
    },
    after: {
      speaker: "slooz",
      standing: "resolved",
      lines: [
        { text: "\"아직 안 갔어?\"" },
        { text: "\"나도 곧 나갈 거야. 시리얼 덕에 좀 살겠다.\"", next: null },
      ],
    },
    cd_ok: {
      speaker: "slooz",
      standing: "default",
      lines: [
        { text: "\"아, 그거.\"" },
        { text: "\"정솔비가 대기실로 보냈더라.\"" },
        { text: "\"요즘 아이돌 가사 쓰더니 취향 이상해졌어.\"", standing: "resolved" },
        { text: "\"새로 데뷔하는, 뭐라더라. 그런 건데.\"", standing: "resolved" },
        { text: "\"...마카롱은 네가 먹어.\"", standing: "resolved", next: null, effect: "sloozCdEgg" },
      ],
    },
    cassette: {
      speaker: "slooz",
      standing: "flustered",
      lines: [
        { text: "\"...이걸 어디서 주웠어?\"" },
        { text: "\"옛날에 쓰던 거지. 지금 들으면 믹싱 개판이라 못 들어주겠던데.\"", standing: "default" },
        { text: "\"...버리진 마. 나 줘.\"", standing: "default", next: null, effect: "sloozTakeCassette" },
      ],
    },
    bizcard: {
      speaker: "slooz",
      standing: "default",
      lines: [
        { text: "\"...찬란 언니 거야.\"" },
        { text: "\"일본 가서 스피커 판다더니, 진짜 명함까지 주더라. 신기하네.\"", next: null },
      ],
    },
    wrong: {
      speaker: "slooz",
      standing: "trouble",
      lines: [{ text: "지금 원하는 건 이게 아닌 눈치다.", next: null }],
    },
  },
  present(itemId, state) {
    if (itemId === "item_cereal") {
      if (state.resolved.slooz) return "after";
      return "cereal_ok";
    }
    if (itemId === "item_cereal_dry") return "cereal_dry";
    if (itemId === "item_milk") return "milk_only";
    if (CAFFEINE.has(itemId)) return "caffeine";
    if (DRINK_OTHER.has(itemId)) return "sweet_drink";
    if (itemId === "item_idol_cd") return "cd_ok";
    if (itemId === "item_cassette") return "cassette";
    if (itemId === "item_bizcard") return "bizcard";
    return "wrong";
  },
};

export function comingSoonScript(character) {
  return {
    id: character.id,
    start() {
      return "soon";
    },
    nodes: {
      soon: {
        speaker: character.id,
        standing: "trouble",
        lines: [
          { text: `${character.nameKo}의 백스테이지 사고는 아직 수습 전이야.` },
          { text: "COMING SOON. 다음 업데이트에서 만나.", next: null },
        ],
      },
    },
    present() {
      return "soon";
    },
  };
}
