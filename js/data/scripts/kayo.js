/** KAY KAYO dialogue tree, choices, and present reactions. */

const COLD = new Set(["item_ice_water", "item_blue_soda", "item_ice"]);
const COFFEE = new Set(["item_americano", "item_espresso"]);
const CEREAL = new Set(["item_cereal", "item_cereal_dry"]);

export const kayoScript = {
  id: "kayo",
  start(state) {
    if (state.resolved.kayo) return "after";
    if (state.flags.kayoMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "kayo",
      standing: "default",
      lines: [
        { text: "\"어라, 우리 성실한 매니저 {USER} 님.\"", standing: "default" },
        { text: "\"알죠, 공연 30분 전에 바쁜 건 아티스트뿐만이 아니지.\"", standing: "default" },
        { text: "빈 종이컵을 톡톡 두드리며 능청스럽게 목을 쓸어내린다.", standing: "trouble" },
        { text: "\"아~ 나도 당장 올라가고 싶은데~.\"", standing: "trouble" },
        { text: "\"아까 리허설 때 너무 달렸나 봐요, 목이 살짝 잠기네?\"", standing: "trouble" },
        { text: "\"바에 따뜻한 거 뭐 있던데.\"", standing: "default" },
        { text: "\"한 잔만 갖다 주실래요, 네? 그럼 바로 무대 찢으러 갈게.\"", standing: "default", flag: "kayoMet" },
      ],
    },
    repeat: {
      speaker: "kayo",
      standing: "trouble",
      lines: [
        { text: "\"이것도 못 맞추시면, 다른 애들하고는 싸움 날 걸요.\"", standing: "trouble" },
        { text: "\"자, 얼른.\"", standing: "trouble" },
      ],
    },
    cold: {
      speaker: "kayo",
      standing: "trouble",
      lines: [
        { text: "\"이야, 나 오늘 라이브 망치라고 고사 지내는 건가.\"", standing: "trouble" },
        { text: "\"찬 거 마시면 목 바로 쉬어요. 내가 그렇게 어리진 않거든요.\"", standing: "trouble" },
        { text: "\"{USER} 님도 찬물 많이 마시지 말아요.\"", standing: "trouble" },
      ],
    },
    coffee: {
      speaker: "kayo",
      standing: "default",
      lines: [
        { text: "\"커피는 재인 언니가 좋아할 텐데.\"", standing: "default" },
        { text: "\"저는 카페인 들어가면 목 더 뻑뻑해져요.\"", standing: "default" },
      ],
    },
    cereal: {
      speaker: "kayo",
      standing: "default",
      lines: [
        { text: "\"어우, 그거 우리 도원이 밥 아니야?\"", standing: "default" },
        { text: "\"뺏어 오면 큰일 나요. 걔는 직접 뭐 내놓으라고 할 줄을 몰라서.\"", standing: "default" },
      ],
    },
    water: {
      speaker: "kayo",
      standing: "trouble",
      lines: [
        { text: "\"성의가 너무 없는데, {USER} 님?\"", standing: "trouble" },
        { text: "\"에이, 인심 썼다. 차 중에 찾아 봐요.\"", standing: "trouble" },
      ],
    },
    wrong: {
      speaker: "kayo",
      standing: "default",
      lines: [{ text: "\"센스는 좋은데 지금 제 목에 필요한 건 이게 아니라서~\"", standing: "default" }],
    },
    tea_ok: {
      speaker: "kayo",
      standing: "resolved",
      lines: [
        { text: "머그컵을 받아 들고 한 모금 마신 뒤 만족스럽게 웃는다.", standing: "resolved" },
        { text: "\"오, 온도 너무 좋다.\"", standing: "resolved" },
        { text: "\"역시 {USER} 님밖에 없어.\"", standing: "resolved" },
        { text: "\"사실 아까부터 준비는 다 끝나 있어요.\"", standing: "default" },
        {
          text: "\"뛰어다니는 거 재미있어서 장난친 건데, 그 와중에도 시간 내 줘서 감동이야.\"",
          standing: "default",
          next: "resolve_choice",
        },
      ],
    },
    resolve_choice: {
      speaker: "kayo",
      standing: "default",
      lines: [],
      choices: [
        { text: "\"장난칠 시간에 빨리 무대 쪽으로 가요.\"", next: "choice_a" },
        { text: "\"목 진짜 괜찮은 거 맞아?\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "kayo",
      standing: "flustered",
      lines: [
        { text: "\"칼같으시네.\"", standing: "flustered" },
        { text: "\"아핫, {USER} 씨 놀리는 맛에 산다니까.\"", standing: "flustered" },
        { text: "웃음을 거두고 한 걸음 가까이 다가온다.", standing: "soft" },
        { text: "\"고생 많아요, {USER} 씨.\"", standing: "soft" },
        { text: "\"오늘 끝나고 뒤풀이 때 제일 먼저 나랑 한잔하는 거다? 약속.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    choice_b: {
      speaker: "kayo",
      standing: "flustered",
      lines: [
        { text: "\"...어? 뭐야, 진심으로 걱정한 거죠?\"", standing: "flustered" },
        { text: "살짝 시선을 피했다가 부드럽게 웃는다.", standing: "soft" },
        { text: "\"멀쩡하니까 걱정 마세요~.\"", standing: "soft" },
        {
          text: "\"챙겨주신 거 마셨으니까 오늘 라이브는 무조건 찢죠! 무대 아래서 잘 지켜봐요.\"",
          standing: "soft",
          next: "sign_ask",
        },
      ],
    },
    sign_ask: {
      speaker: "kayo",
      standing: "resolved",
      lines: [
        { text: "\"자, 패스 이리 줘 봐.\"", standing: "resolved" },
        { text: "\"제일 예쁜 자리로 골라서 써 드릴게요.\"", standing: "resolved", effect: "playSign" },
      ],
    },
    sign_after: {
      speaker: "kayo",
      standing: "resolved",
      lines: [
        { text: "\"완료.\"", standing: "resolved" },
        {
          text: "\"앞으로 다른 애들 수습 쉽지 않을 거예요, {USER}. 먼저 올라가 있을게!\"",
          standing: "resolved",
          effect: "resolveKayo",
        },
      ],
    },
    after: {
      speaker: "kayo",
      standing: "resolved",
      lines: [
        { text: "\"준비 끝입니다.\"", standing: "resolved" },
        { text: "\"인이어 체크만 한 번 더 하고 바로 나갈 거예요.\"", standing: "resolved" },
        { text: "\"다른 애들 잡으러 가 봐~\"", standing: "resolved" },
      ],
    },
    bizcard: {
      speaker: "kayo",
      standing: "flustered",
      lines: [
        { text: "\"어, 짐 옆에 있던 거 봤구나?\"", standing: "flustered" },
        { text: "명함을 톡 튕기며 피식 웃는다.", standing: "resolved" },
        { text: "\"재리메인이라고. 알죠? EASY MESS.\"", standing: "resolved" },
        { text: "\"5년이었나, 6년이었나 전쯤에. 크루 터지기 전까지 번 돈 들고 일본으로 갔어요.\"", standing: "resolved" },
        { text: "\"이 회사 마케팅팀 들어갔다나.\"", standing: "resolved" },
        { text: "\"얼마 전에 신제품 마이크 테스트해 보라고 샘플 보내면서 명함까지 끼워 넣었더라.\"", standing: "default" },
        { text: "\"직장인 다 됐어, 진짜.\"", standing: "default", effect: "kayoBizcardEgg" },
      ],
    },
    ribbon: {
      speaker: "kayo",
      standing: "resolved",
      lines: [
        { text: "\"푸흡, 미카엘라 사장님 화환에서 떼온 거예요?\"", standing: "resolved" },
        { text: "\"옛날이나 지금이나 번쩍이는 취향 하나는 진짜 안 변하신다니까.\"", standing: "resolved" },
        { text: "\"그런 점이 감사하지만.\"", standing: "resolved" },
      ],
    },
    cassette: {
      speaker: "kayo",
      standing: "flustered",
      lines: [
        { text: "\"잠깐, {USER}. 그거 어디서 났어요?\"", standing: "flustered" },
        { text: "\"2012년 데모 테이프잖아.\"", standing: "flustered" },
        { text: "\"그때 우리 진짜 패기 하나로 굴렀는데. 지금 들으면 좀 민망하니까 절대 틀지 말고 고이 모셔둬요.\"", standing: "default" },
      ],
    },
    idol_cd: {
      speaker: "kayo",
      standing: "default",
      lines: [
        { text: "\"솔비가 보낸 거네?\"", standing: "default" },
        { text: "\"도원이한테 가끔 이런 거 보내더라. 같이 큰 연년생 동생처럼 느껴지나 봐요.\"", standing: "default" },
        { text: "\"햐, 메비낫이 이런 사랑 얘기를 다 쓰네. 세상 오래 살고 볼 일이야.\"", standing: "default" },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_honey_tea") {
      if (state.resolved.kayo) return "after";
      return "tea_ok";
    }
    if (COLD.has(itemId)) return "cold";
    if (COFFEE.has(itemId)) return "coffee";
    if (CEREAL.has(itemId)) return "cereal";
    if (itemId === "item_water") return "water";
    if (itemId === "item_bizcard") return "bizcard";
    if (itemId === "item_gold_ribbon") return "ribbon";
    if (itemId === "item_cassette") return "cassette";
    if (itemId === "item_idol_cd") return "idol_cd";
    return "wrong";
  },
};
