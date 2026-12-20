/** Jane Doe hallway dialogue, two-step resolve, and prequel present reactions. */

const HOT = new Set(["item_honey_tea", "item_americano", "item_espresso"]);
const FIZZ = new Set(["item_blue_soda", "item_energy", "item_dopamine_set"]);

function janeStep(state) {
  return state.flags.janedoeStep || 0;
}

export const janedoeScript = {
  id: "janedoe",
  start(state) {
    if (state.resolved.janedoe) return "after";
    if (janeStep(state) >= 2) return "resolve_choice";
    if (janeStep(state) >= 1) return "repeat_search";
    if (state.flags.janedoeMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [
        { text: "\"아, 진짜 씨발!\"", standing: "trouble" },
        { text: "\"야, {USER}. 방금 지나간 저 외부 스태프 새끼 아냐?\"", standing: "trouble" },
        { text: "주먹을 꽉 쥐고 복도 끝을 노려본다.", standing: "trouble" },
        { text: "\"곧 나락 간다~ 니 어쩌니 멋대로 지껄이고 튀네?\"", standing: "trouble" },
        { text: "\"공연은 씹, 지금 중요한 게 아니라고.\"", standing: "trouble" },
        { text: "\"쫓아가서 턱주가리 한 대만 치고 올 테니까 말리지 마.\"", standing: "trouble" },
        { text: "\"아, 열 받아!\"", standing: "default" },
        { text: "\"공연 같은 거 저딴 새끼 보라고 하나, 속 타서 말도 안 나오네.\"", standing: "default", flag: "janedoeMet" },
      ],
    },
    repeat: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [
        { text: "\"속 좀 식히기 전까지는 공연이고 지랄이고 없어.\"", standing: "trouble" },
        { text: "\"한 번만 더 말 걸어 봐, 복도 문짝 하나 부순다.\"", standing: "trouble" },
      ],
    },
    water: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [{ text: "\"장난하냐? 지금 뚜껑 열리기 직전인데 미지근한 수돗물을 들이밀어?\"", standing: "trouble" }],
    },
    ice: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [
        { text: "\"나더러 얼음만 씹어 먹으라고?\"", standing: "trouble" },
        { text: "\"됐어 꺼져 꺼져.\"", standing: "trouble" },
      ],
    },
    hot: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [{ text: "\"야, 불난 집에 기름 붓냐?\"", standing: "trouble" }],
    },
    fizz: {
      speaker: "janedoe",
      standing: "default",
      lines: [{ text: "\"무대 올라가기 전에 탄산 먹으면 랩 퀄리티에 문제 생겨.\"", standing: "default" }],
    },
    inear_early: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [
        { text: "\"어, 내 인이어네?\"", standing: "trouble" },
        { text: "\"근데 지금 인이어가 중요한 게 아니라고.\"", standing: "trouble" },
      ],
    },
    wrong: {
      speaker: "janedoe",
      standing: "trouble",
      lines: [{ text: "\"그거 지금 받을 생각 없어.\"", standing: "trouble" }],
    },
    ice_water: {
      speaker: "janedoe",
      standing: "default",
      lines: [
        { text: "병을 낚아채듯 받아 단숨에 반 병을 들이켠다.", standing: "default" },
        { text: "\"크으…\"", standing: "default" },
        { text: "\"아, 이제 좀 숨통 트이네.\"", standing: "default" },
        { text: "숨을 고르며 옷 주머니를 뒤적이다가…", standing: "flustered" },
        { text: "미간을 찌푸린다.", standing: "flustered" },
        { text: "\"…어? 잠깐.\"", standing: "flustered" },
        { text: "\"아까 저 새끼랑 부딪혔을 때 떨어졌나. 내 커스텀 인이어 어디 갔어?\"", standing: "flustered" },
        { text: "\"야, {USER}. 내 인이어 못 봤냐?\"", standing: "trouble" },
        { text: "\"이 복도 어딘가에 떨어졌을 텐데. 그거 없으면 비트 안 들려서 못 올라가.\"", standing: "trouble" },
      ],
    },
    repeat_search: {
      speaker: "janedoe",
      standing: "default",
      lines: [{ text: "\"아이 씨 진짜 어디 갔지. 선물받은 건데.\"", standing: "default" }],
    },
    inear_ok: {
      speaker: "janedoe",
      standing: "resolved",
      lines: [
        { text: "\"오, 멀쩡하네. 역시 너밖에 없다.\"", standing: "resolved" },
        { text: "\"아까 그 새끼 때문에 빡친 거 오늘 무대에서 마이크로 다 찢어버려야지.\"", standing: "resolved", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "janedoe",
      standing: "resolved",
      lines: [],
      choices: [
        { text: "\"성질 좀 죽여. 무대 올라가기도 전에 퇴장당할 뻔했잖아.\"", next: "choice_a" },
        { text: "\"그 빡침 그대로 100K 무대 다 부숴버리고 와.\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "janedoe",
      standing: "flustered",
      lines: [
        { text: "\"아, 안 때렸잖아!\"", standing: "flustered" },
        { text: "\"참았으면 칭찬을 해야지 잔소리를 해.\"", standing: "flustered" },
        { text: "시선을 피하며 투박하게 중얼거린다.", standing: "soft" },
        { text: "\"…뭐, 네가 말려줘서 참은 거긴 하지.\"", standing: "soft" },
        { text: "\"다음에 나 또 돌아버릴 것 같으면 제일 먼저 뛰어와라. 알았지?\"", standing: "soft", next: "sign_ask" },
      ],
    },
    choice_b: {
      speaker: "janedoe",
      standing: "resolved",
      lines: [
        { text: "\"크, 역시 말이 통하네.\"", standing: "resolved" },
        { text: "\"오늘 딴 래퍼 관객들 다 뺏어버리고 올게.\"", standing: "resolved" },
        { text: "\"무대 밑에서 딴 데 보지 말고 나한테도 관심 좀 가져라, {USER}.\"", standing: "soft" },
        { text: "\"끝내주게 하고 내려올 테니까.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    sign_ask: {
      speaker: "janedoe",
      standing: "resolved",
      lines: [
        { text: "\"야, 패스 이리 내놔.\"", standing: "resolved" },
        { text: "\"제―일 크게 갈겨줄게.\"", standing: "resolved", effect: "playSign" },
      ],
    },
    sign_after: {
      speaker: "janedoe",
      standing: "resolved",
      lines: [
        { text: "\"됐지?\"", standing: "resolved" },
        { text: "\"아, 몸 풀렸다. 먼저 백사이드로 가 있을게.\"", standing: "resolved" },
        { text: "\"너도 빨리 정리하고 와.\"", standing: "resolved", effect: "resolveJaneDoe" },
      ],
    },
    after: {
      speaker: "janedoe",
      standing: "resolved",
      lines: [
        { text: "\"체크 끝.\"", standing: "resolved" },
        { text: "\"이제 아무도 안 건드릴 거니까 걱정 말고 딴 놈들 잡으러 가.\"", standing: "resolved" },
      ],
    },
    ribbon: {
      speaker: "janedoe",
      standing: "default",
      lines: [
        { text: "\"뭐야, 저 복도 구석에 있는 눈뽕 화환에서 떼온 거야?\"", standing: "default" },
        { text: "\"릴 켈리 대표님이라던가.\"", standing: "resolved" },
        { text: "\"옛날에 사장님이랑 케이 카요 키운 전설의 사장님.\"", standing: "resolved" },
        { text: "\"리스펙은 하지만, 화환 센스 보니까 성깔 보통 아니실 것 같던데.\"", standing: "resolved" },
        { text: "\"언젠가 한 번 뵙고 싶네.\"", standing: "resolved", effect: "janedoeRibbonEgg" },
      ],
    },
    cassette: {
      speaker: "janedoe",
      standing: "flustered",
      lines: [
        { text: "\"어, 이거 그 레거시 테이프 아니야?\"", standing: "flustered" },
        { text: "\"어릴 때 사운드클라우드 찢어지게 들었는데! 씨바, 실물은 처음 보네.\"", standing: "flustered" },
        { text: "\"근데 뭐, 이거 재인 언니나 슬로즈 씨한테 보여주면 기절하겠다.\"", standing: "default" },
        { text: "\"나 말고 그쪽에 먼저 갖다 줘.\"", standing: "default" },
      ],
    },
    bizcard: {
      speaker: "janedoe",
      standing: "default",
      lines: [
        { text: "\"김찬란…?\"", standing: "default" },
        { text: "\"아, 갑자기 잠적한 그 EASY MESS? 일본 가서 음향 회사 다닌대?\"", standing: "default" },
        { text: "\"의외로 되게 건실하게 사시네. 난 그런 장해주같은 장르 관심 없어.\"", standing: "default" },
      ],
    },
    idol_cd: {
      speaker: "janedoe",
      standing: "default",
      lines: [
        { text: "\"웬 앨범? 난 이런 핑크핑크한 거 취향 아닌데.\"", standing: "default" },
        { text: "\"…어, 작사가 메비낫?\"", standing: "default" },
        { text: "\"어쩌라고? 돈 잘 버시겠네. 근데 난 노선 바꾸는 짓 싫어.\"", standing: "default" },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_gold_ribbon") return "ribbon";
    if (itemId === "item_cassette") return "cassette";
    if (itemId === "item_bizcard") return "bizcard";
    if (itemId === "item_idol_cd") return "idol_cd";
    if (state.resolved.janedoe) return "after";
    if (itemId === "item_ice_water" && janeStep(state) < 1) return "ice_water";
    if (itemId === "item_inear" && janeStep(state) >= 1) return "inear_ok";
    if (itemId === "item_inear") return "inear_early";
    if (itemId === "item_water") return "water";
    if (itemId === "item_ice") return "ice";
    if (HOT.has(itemId)) return "hot";
    if (FIZZ.has(itemId)) return "fizz";
    return "wrong";
  },
};
