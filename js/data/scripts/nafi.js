/** NAFI powder-room dialogue, espresso resolve, and prequel present reactions. */

const ENERGY = new Set(["item_energy", "item_dopamine_set"]);
const CEREAL = new Set(["item_cereal", "item_cereal_dry"]);

export const nafiScript = {
  id: "nafi",
  start(state) {
    if (state.resolved.nafi) return "after";
    if (state.flags.nafiReady) return "resolve_choice";
    if (state.flags.nafiMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "nafi",
      standing: "default",
      lines: [
        { text: "\"어, {USER} 매니저님. 혹시 지금 뒤에 메이킹 카메라 돌고 있나요?\"", standing: "default" },
        { text: "거울을 보던 시선을 돌려 {USER} 너머를 본다.", standing: "default" },
        { text: "\"…아니네.\"", standing: "default" },
        { text: "\"다행이다. 방금 드라마 촬영장 막판 컷 찍고 바로 넘어온 거야.\"", standing: "trouble" },
        { text: "\"인터뷰할 얼굴 유지할 기력이 없거든.\"", standing: "trouble" },
        { text: "\"오늘 이벤트성 무대라 기사도 꽤 뜰 텐데, 여기서 흐트러진 꼴 보이면 또 '배우병 걸렸네, 힙합 아니네' 소리 나오겠지.\"", standing: "trouble" },
        { text: "\"…굳이 증명할 생각은 없어. 이미 오래 했는데.\"", standing: "trouble" },
        { text: "\"다만 컨디션을 내 컨트롤 기준 밖에 두는 게 거슬릴 뿐이야.\"", standing: "trouble" },
        { text: "\"{USER}, 미안한데 바에서 에스프레소 한 잔만 가져다줄래?\"", standing: "default" },
        { text: "\"물 탄 거 말고, 원액으로. 붓기 올라오면 안 돼서.\"", standing: "default", flag: "nafiMet" },
      ],
    },
    repeat: {
      speaker: "nafi",
      standing: "trouble",
      lines: [
        { text: "\"화장대 소품 각이 자꾸 틀어지네…\"", standing: "trouble" },
        { text: "\"아직이야? 빨리 리셋하고 올라가야 해서.\"", standing: "trouble" },
      ],
    },
    americano: {
      speaker: "nafi",
      standing: "default",
      lines: [
        { text: "\"아메리카노는 재인 씨 취향인 걸로 알아.\"", standing: "default" },
        { text: "\"나는 무대 직전에 수분 많이 들어가면 얼굴 부어서 안 마셔.\"", standing: "default" },
      ],
    },
    soda: {
      speaker: "nafi",
      standing: "trouble",
      lines: [
        { text: "\"…{USER}.\"", standing: "trouble" },
        { text: "\"지금 내 의상이 테일러드 수트인데, 그 형광 파란색 탄산을 마시라고 주는 건 아니지?\"", standing: "trouble" },
        { text: "\"그 색, 익숙한데. 그런 머리색 있지 않나?\"", standing: "trouble" },
      ],
    },
    energy: {
      speaker: "nafi",
      standing: "trouble",
      lines: [
        { text: "\"당분 덩어리잖아.\"", standing: "trouble" },
        { text: "\"그거 먹고 무대 올라가면 목에 가래 껴서 톤 망가져. 치워 줄래?\"", standing: "trouble" },
      ],
    },
    honey: {
      speaker: "nafi",
      standing: "default",
      lines: [
        { text: "\"성대엔 좋겠지만 지금은 목이 아니라 정신을 깨워야 해서.\"", standing: "default" },
        { text: "\"깔끔하게 쓴 걸로 부탁해.\"", standing: "default" },
      ],
    },
    cereal: {
      speaker: "nafi",
      standing: "default",
      lines: [
        { text: "\"촬영 때문에 18시간째 공복 유지 중이야.\"", standing: "default" },
        { text: "\"지금 탄수화물 넣으면 핏 망가지거든.\"", standing: "default" },
      ],
    },
    wrong: {
      speaker: "nafi",
      standing: "trouble",
      lines: [
        { text: "\"지금 나한테 필요한 건 말이야.\"", standing: "trouble" },
        { text: "\"그게 아닌 것 같은데.\"", standing: "trouble" },
      ],
    },
    espresso_ok: {
      speaker: "nafi",
      standing: "resolved",
      lines: [
        { text: "데미타세 잔을 받아 들고 흐트러짐 없이 한 번에 비운다.", standing: "resolved" },
        { text: "\"…이거, 딱 좋다. 온도도 안 식었고.\"", standing: "resolved" },
        { text: "\"덕분에 리셋 끝났어. 표정, 발성, 동선 전부 잘 되는 것 같아.\"", standing: "default" },
        { text: "\"이제 카메라 열 대가 붙어도 문제없어.\"", standing: "default", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "nafi",
      standing: "default",
      lines: [],
      choices: [
        { text: "\"잠깐이라도 눈 좀 붙이지 그랬어. 너무 무리하는 거 아니야?\"", next: "choice_a" },
        { text: "\"완벽하게 세팅 끝났네. 그럼 이제 '래퍼 NAFI' 보러 갈까.\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "nafi",
      standing: "flustered",
      lines: [
        { text: "\"…아, 미안.\"", standing: "flustered" },
        { text: "\"내가 위로를 잘 못 받아서.\"", standing: "flustered" },
        { text: "잠깐 시선을 내렸다가, 어깨의 힘을 풀었다.", standing: "soft" },
        { text: "\"…아무튼 신경 써줘서 고마워.\"", standing: "soft" },
        { text: "\"다른 사람들 앞에선 절대 못 꺾이지만, 네 앞에서는 잠깐 숨 돌려도 될 것 같네.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    choice_b: {
      speaker: "nafi",
      standing: "flustered",
      lines: [
        { text: "\"…그 호칭, 네가 부르니까 묘하게 기분 이상하네.\"", standing: "flustered" },
        { text: "가면을 살짝 내린 씁쓸하면서도 부드러운 미소를 짓는다.", standing: "soft" },
        { text: "\"너한테까지 멀쩡한 척해야 돼?\"", standing: "soft" },
        { text: "\"…아니, 됐어. 오늘 무대 끝나고 나면 그때는 NAFI도 배우 나희도 말고, 그냥 신나희로 잠깐 얘기하자.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    sign_ask: {
      speaker: "nafi",
      standing: "resolved",
      lines: [
        { text: "\"패스 이리 줘.\"", standing: "resolved" },
        { text: "\"각 맞춰서 깔끔하게 적어줄게.\"", standing: "resolved", effect: "playSign" },
      ],
    },
    sign_after: {
      speaker: "nafi",
      standing: "resolved",
      lines: [
        { text: "\"완료. 자, 그럼 나는 먼저 백사이드로 이동할게.\"", standing: "resolved" },
        { text: "\"무대 조명 떨어질 때 제일 잘 보이는 자리 잡아 둬, {USER}.\"", standing: "resolved", effect: "resolveNafi" },
      ],
    },
    after: {
      speaker: "nafi",
      standing: "resolved",
      lines: [
        { text: "\"세팅 완벽해. 인이어 볼륨만 체크하고 바로 나갈 거니까,\"", standing: "resolved" },
        { text: "\"남은 인원들 마무리 잘해 둬.\"", standing: "resolved" },
      ],
    },
    ribbon: {
      speaker: "nafi",
      standing: "resolved",
      lines: [
        { text: "\"미카엘라 대표님 화환 리본이네.\"", standing: "resolved" },
        { text: "\"예전에 업계 행사에서 몇 번 인사 나눈 적 있어. 추진력 하나는 이 바닥에서 따라갈 사람이 없으시지.\"", standing: "resolved" },
      ],
    },
    idol_cd: {
      speaker: "nafi",
      standing: "default",
      lines: [
        { text: "\"어, 정솔비 작사가님 참여한 앨범이잖아.\"", standing: "default" },
        { text: "\"마침 다음 내 솔로 싱글에 작사 의뢰 넣으려고 NAFI OFFICE 쪽에서 컨택 중이었는데. 인연이 묘하네.\"", standing: "default" },
      ],
    },
    bizcard: {
      speaker: "nafi",
      standing: "default",
      lines: [
        { text: "\"김찬란…\"", standing: "default" },
        { text: "\"아, 예전에 씬에서 활동하다 일본으로 넘어간 그 프로듀서 맞지?\"", standing: "default" },
        { text: "\"프로 오디오 마케팅 쪽이면 나중에 우리 작업실 장비 세팅할 때 연락해 봐야겠네.\"", standing: "default" },
      ],
    },
    cassette: {
      speaker: "nafi",
      standing: "flustered",
      lines: [
        { text: "\"이걸 아직도 보관하고 있는 사람이 있네.\"", standing: "flustered" },
        { text: "\"나도 신인 때 저 크루 라이브 보러 홍대 지하실 몇 번 갔었거든.\"", standing: "flustered" },
        { text: "\"…지금이랑은 완전히 다른 시절이지?\"", standing: "flustered" },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_gold_ribbon") return "ribbon";
    if (itemId === "item_idol_cd") return "idol_cd";
    if (itemId === "item_bizcard") return "bizcard";
    if (itemId === "item_cassette") return "cassette";
    if (state.resolved.nafi) return "after";
    if (itemId === "item_espresso" && !state.flags.nafiReady) return "espresso_ok";
    if (itemId === "item_americano") return "americano";
    if (itemId === "item_blue_soda") return "soda";
    if (ENERGY.has(itemId)) return "energy";
    if (itemId === "item_honey_tea") return "honey";
    if (CEREAL.has(itemId)) return "cereal";
    return "wrong";
  },
};
