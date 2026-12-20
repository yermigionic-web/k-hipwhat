/** JAE-ONE dialogue tree, choices, present reactions, and the office radio call. */

const SWEET = new Set(["item_honey_tea", "item_blue_soda"]);
const ENERGY = new Set(["item_energy", "item_dopamine_set"]);
const WATER = new Set(["item_water", "item_ice_water"]);

export const jaeoneScript = {
  id: "jaeone",
  start(state) {
    if (state.resolved.jaeone) return "after";
    if (state.flags.jaeoneMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "jaeone",
      standing: "trouble",
      lines: [
        { text: "\"어, {USER}. 마침 잘 왔다.\"", standing: "trouble" },
        { text: "\"음향팀한테 John Wick 인트로 좀 루프해 달라고 전달했지?\"", standing: "trouble" },
        { text: "서류 뭉치를 넘기며 미간을 찌푸린다.", standing: "trouble" },
        { text: "\"공연 30분 전인데 숫자가 하나 안 맞네.\"", standing: "trouble" },
        { text: "\"이거랑 큐시트 수정본만 넘기고 갈 테니까 10분만 기다려.\"", standing: "trouble" },
        { text: "\"아, 가는 길에…\"", standing: "default" },
        { text: "\"됐다, 할 일 해. 내가 나중에 찾아서 내려 먹을게.\"", standing: "default", flag: "jaeoneMet" },
      ],
    },
    repeat: {
      speaker: "jaeone",
      standing: "trouble",
      lines: [{ text: "\"아직 체크 중이야. 하… 머리가 안 깨네.\"", standing: "trouble" }],
    },
    espresso: {
      speaker: "jaeone",
      standing: "default",
      lines: [
        { text: "\"이걸 들고 먹으라고…?\"", standing: "default" },
        { text: "\"네 취향은 귀엽긴 한데, 내가 손이 둔해서 이런 찻잔 못 잡아.\"", standing: "default" },
      ],
    },
    sweet: {
      speaker: "jaeone",
      standing: "trouble",
      lines: [
        { text: "\"당 떨어졌다고 단 거 마시면 오히려 더 졸려.\"", standing: "trouble" },
        { text: "\"너나 먹어라.\"", standing: "trouble" },
      ],
    },
    energy: {
      speaker: "jaeone",
      standing: "trouble",
      lines: [
        { text: "\"내가 영에러냐?\"", standing: "trouble" },
        { text: "\"안 그래도 오늘 무대 전에 꼰대 소리 들었는데…\"", standing: "trouble" },
      ],
    },
    water: {
      speaker: "jaeone",
      standing: "default",
      lines: [{ text: "\"어, 고맙다. 근데 목은 안 말라.\"", standing: "default" }],
    },
    wrong: {
      speaker: "jaeone",
      standing: "default",
      lines: [{ text: "\"그거 지금 내 책상에 둘 물건 아닌 것 같은데.\"", standing: "default" }],
    },
    americano_ok: {
      speaker: "jaeone",
      standing: "default",
      lines: [
        { text: "컵을 받아 들고 한 모금 길게 넘긴다.", standing: "default" },
        { text: "\"…하아. 이제 좀 정신이 드네.\"", standing: "default" },
        { text: "만년필 뚜껑을 닫고 서류 뭉치를 반듯하게 정리해 덮는다.", standing: "resolved" },
        { text: "\"나머지 정산은 공연 끝나고 내가 직접 볼게.\"", standing: "resolved" },
        { text: "\"여기서 더 끌면 진짜 리허설 딜레이되겠다.\"", standing: "resolved", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "jaeone",
      standing: "resolved",
      lines: [],
      choices: [
        { text: "\"서류는 내가 챙겨둘게. JAE-ONE은 무대만 신경 써.\"", next: "choice_a" },
        { text: "\"사장님 모드 끄고, 이제 래퍼로 올라가자.\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "jaeone",
      standing: "flustered",
      lines: [
        { text: "\"…너 요즘 일 처리 깔끔해진 건 아는데, 내 몫까지 떠안지는 마.\"", standing: "flustered" },
        { text: "잠깐 시선을 피했다가 모자 챙을 눌러쓴다.", standing: "soft" },
        { text: "\"그래도 고맙다, {USER}.\"", standing: "soft" },
        { text: "\"이 바닥에서 너만큼 믿고 등 맡길 스태프가 없네.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    choice_b: {
      speaker: "jaeone",
      standing: "flustered",
      lines: [
        { text: "…….", standing: "flustered" },
        { text: "\"말 잘 하네.\"", standing: "flustered" },
        { text: "입꼬리가 살짝 올라간다.", standing: "soft" },
        { text: "\"하긴. 오늘 무대가 무대인데 서류나 붙들고 있을 순 없지.\"", standing: "soft" },
        { text: "\"오랜만에 제대로 뛰어 볼 테니까 지켜봐.\"", standing: "soft" },
        { text: "\"끝나고 애들이랑 뒤풀이 오는 거 잊지 마.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    sign_ask: {
      speaker: "jaeone",
      standing: "resolved",
      lines: [
        { text: "\"패스 줘 봐.\"", standing: "resolved" },
        { text: "\"사인받아야 퇴근할 거 아니야.\"", standing: "resolved", effect: "playSign" },
      ],
    },
    sign_after: {
      speaker: "jaeone",
      standing: "resolved",
      lines: [
        { text: "\"됐다.\"", standing: "resolved" },
        { text: "\"…다른 애들 아직 정신 못 차렸으면 내 이름 팔아서라도 끌어내.\"", standing: "resolved" },
        { text: "\"이따 스테이지에서 보자.\"", standing: "resolved", effect: "resolveJaeone" },
      ],
    },
    after: {
      speaker: "jaeone",
      standing: "resolved",
      lines: [
        { text: "\"난 정리 끝났어.\"", standing: "resolved" },
        { text: "\"인이어 체크하고 바로 올라갈 거니까, 너도 남은 애들 마저 수습해.\"", standing: "resolved" },
      ],
    },
    radio: {
      speaker: "jaeone",
      standing: "trouble",
      hidePresent: true,
      lines: [
        { text: "\"…여보세요? 재인아.\"", speaker: "스피커폰" },
        { text: "\"네가 아까 보낸 메일로 최종 어레인지 끝낸 거 넘겼어.\"", speaker: "스피커폰" },
        { text: "서류에서 눈도 안 떼고 무전기 쪽으로 고개만 튼다.", standing: "trouble", speaker: "JAE-ONE" },
        { text: "\"확인했어.\"", standing: "trouble", speaker: "JAE-ONE" },
        { text: "\"넌 지금 시간이 몇 신데 목이 다 잠겨 있냐. 아직 노래하는 줄 알겠다.\"", standing: "trouble", speaker: "JAE-ONE" },
        { text: "\"우리 아기 와서 잠깐 같이 눈 붙였거든~.\"", speaker: "스피커폰" },
        { text: "\"그보다 기념 무대잖아? 애들 너무 잡지 말고, 너도 서류 그만 보고 그냥 올라가.\"", speaker: "스피커폰" },
        { text: "\"아, 진짜 징그럽게.\"", standing: "default", speaker: "JAE-ONE" },
        { text: "\"다음에는 공동 대표로서 얼굴 비춰, 서이수.\"", standing: "default", speaker: "JAE-ONE" },
        { text: "\"끊는다.\"", standing: "default", speaker: "JAE-ONE", effect: "jaeoneRadioEgg" },
      ],
    },
    ribbon: {
      speaker: "jaeone",
      standing: "default",
      lines: [
        { text: "\"…복도에 그 번쩍거리는 화환 뜯어왔냐.\"", standing: "default" },
        { text: "\"대표님한테 아까 문자 왔더라. '내 새끼들 100K 축하해'라고.\"", standing: "resolved" },
        { text: "\"옛날에 우리 굴릴 땐 그렇게 극성이었으면서, 요샌 아주 1호 팬이셔.\"", standing: "resolved" },
        { text: "\"잠깐. 1호 팬이라는 말, 옮은 것 같은데.\"", standing: "trouble" },
      ],
    },
    cassette: {
      speaker: "jaeone",
      standing: "flustered",
      lines: [
        { text: "\"이건 어디서 찾았어?\"", standing: "flustered" },
        { text: "\"옛날 연습실에 박아뒀던 마스터 데모잖아.\"", standing: "flustered" },
        { text: "\"…밤새면서 벌스 쓰던 때 거네.\"", standing: "soft" },
        { text: "\"낡아서 돌아가지도 않겠지만, 잃어버리지 않게 잘 갖고 있어.\"", standing: "soft" },
      ],
    },
    bizcard: {
      speaker: "jaeone",
      standing: "default",
      lines: [
        { text: "\"카요한테 샘플 보냈다더니 진짜였구나.\"", standing: "default" },
        { text: "\"씬 떠날 땐 그렇게 요란하더니, 거기 가서 자기 밥벌이는 똑 부러지게 하나 보네.\"", standing: "resolved" },
        { text: "\"나쁘지 않아. 잘 살아야지.\"", standing: "resolved" },
      ],
    },
    idol_cd: {
      speaker: "jaeone",
      standing: "default",
      lines: [
        { text: "\"슬로즈한테 보낸 건가?\"", standing: "default" },
        { text: "\"크레딧 보니까 작사 메인으로 올라갔더라. 제일 잘 풀린 케이스지.\"", standing: "default" },
        { text: "\"문가람이랑 협업도 자주 하나 봐.\"", standing: "default" },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_americano") {
      if (state.resolved.jaeone) return "after";
      return "americano_ok";
    }
    if (itemId === "item_espresso") return "espresso";
    if (SWEET.has(itemId)) return "sweet";
    if (ENERGY.has(itemId)) return "energy";
    if (WATER.has(itemId)) return "water";
    if (itemId === "item_gold_ribbon") return "ribbon";
    if (itemId === "item_cassette") return "cassette";
    if (itemId === "item_bizcard") return "bizcard";
    if (itemId === "item_idol_cd") return "idol_cd";
    return "wrong";
  },
};
