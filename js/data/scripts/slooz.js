/** SL00Z dialogue tree, choices, and present reactions. */

export const sloozScript = {
  id: "slooz",
  start(state) {
    if (state.resolved.slooz) {
      if (state.flags.sloozSoft) return "after_soft";
      return "after";
    }
    if (state.flags.sloozHeardRequest) return "nudge";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "……안 가. 피곤해." },
        { text: "무대? 나중에. 지금은 소파가 이긴 거야." },
        { text: "배고파. 시리얼이나 가져와.", next: "intro_choice" },
      ],
    },
    intro_choice: {
      speaker: "slooz",
      standing: "trouble",
      lines: [{ text: "왜. 설마 빈손으로 온 거야?" }],
      choices: [
        { text: "시리얼 구하러 갈게.", next: "go_find", flag: "sloozHeardRequest" },
        { text: "무대 늦겠어, 일어나.", next: "refuse" },
      ],
    },
    refuse: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "알아. 그래서 더 안 일어나는 거야." },
        { text: "시리얼. 우유까지 말아서. 그다음에 생각할게.", next: null, flag: "sloozHeardRequest" },
      ],
    },
    go_find: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "케이터링 바. 왼쪽." },
        { text: "시리얼이랑 우유. 따로 가져오면 안 먹어.", next: null },
      ],
    },
    nudge: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "……아직이야?" },
        { text: "시리얼. 우유 말아서. 제시하기로 줘.", next: null },
      ],
    },
    cereal_ok: {
      speaker: "slooz",
      standing: "flustered",
      lines: [
        { text: "……뭐야. 진짜 말아 왔네." },
        { text: "잠깐. 숟가락은. 아, 됐어. 그냥 마실게.", standing: "flustered" },
        { text: "……맛있다. 이런 걸로 일어나기 싫어지는데.", standing: "resolved" },
        { text: "알았어. 갈게. 대신 사인은 해 줄게.", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "slooz",
      standing: "resolved",
      lines: [{ text: "뭐. 할 말 있으면 해. 나 일어나기 전에." }],
      choices: [
        { text: "무대, 네가 있어야 완성이야.", next: "soft_end", flag: "sloozSoft" },
        { text: "다 먹으면 바로 가자.", next: "plain_end" },
      ],
    },
    soft_end: {
      speaker: "slooz",
      standing: "soft",
      lines: [
        { text: "……그런 말, 반칙이잖아." },
        { text: "패스 줘. 여기. 오늘은 도망 안 갈게.", next: null, effect: "resolveSlooz" },
      ],
    },
    plain_end: {
      speaker: "slooz",
      standing: "resolved",
      lines: [
        { text: "알았어. 재촉은 한 번만 받아 줄게." },
        { text: "사인. 패스에 남겨 둘게.", next: null, effect: "resolveSlooz" },
      ],
    },
    cereal_dry: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "마른 시리얼을 왜 줘." },
        { text: "우유. 같이. 말아 와.", next: null },
      ],
    },
    milk_only: {
      speaker: "slooz",
      standing: "flustered",
      lines: [
        { text: "우유만? 나 아기야?" },
        { text: "시리얼이랑 같이. 제발.", next: null },
      ],
    },
    cd_ok: {
      speaker: "slooz",
      standing: "soft",
      lines: [
        { text: "솔비 언니가 보낸 거. 요즘 아이돌 가사 쓰더니 취향 이상해졌어." },
        { text: "그래도 들을 거야. 몰래.", next: null, effect: "sloozCdEgg" },
      ],
    },
    cd_early: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "CD? 지금은 배가 먼저야." },
        { text: "시리얼 먹고 나서 다시 보여 줘.", next: null },
      ],
    },
    wrong: {
      speaker: "slooz",
      standing: "trouble",
      lines: [
        { text: "그건 아니야." },
        { text: "시리얼. 우유 말은 거.", next: null },
      ],
    },
    after: {
      speaker: "slooz",
      standing: "resolved",
      lines: [
        { text: "일어났어. 보이지?" },
        { text: "사인 받았으면 폰 확인해. 아카이브도 열어 뒀어.", next: null },
      ],
    },
    after_soft: {
      speaker: "slooz",
      standing: "soft",
      lines: [
        { text: "……왜 또 봐. 간다고 했잖아." },
        { text: "{USER}, 오늘 고마워. 진짜로.", next: null },
      ],
    },
    after_cd: {
      speaker: "slooz",
      standing: "soft",
      lines: [
        { text: "그 CD, 아직 가지고 있지?" },
        { text: "솔비 언니 취향은 이상해도, 선물은 선물이야.", next: null },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_cereal") {
      if (state.resolved.slooz) return "after";
      return "cereal_ok";
    }
    if (itemId === "item_cereal_dry") return "cereal_dry";
    if (itemId === "item_milk") return "milk_only";
    if (itemId === "item_idol_cd") {
      if (state.eggs.m8bnotPresented) return "after_cd";
      if (state.resolved.slooz) return "cd_ok";
      return "cd_early";
    }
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
