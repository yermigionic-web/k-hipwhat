/** Young ERROR booth dialogue, dopamine-then-USB resolve, and prequel present reactions. */

function errorStep(state) {
  return state.flags.errorStep || 0;
}

export const errorScript = {
  id: "error",
  start(state) {
    if (state.resolved.error) return "after";
    if (errorStep(state) >= 2) return "resolve_choice";
    if (errorStep(state) >= 1) return "repeat_usb";
    if (state.flags.errorMet) return "repeat";
    return "intro";
  },
  nodes: {
    intro: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "헤드폰 한쪽만 걸친 채 핸드폰으로 베이스를 톡톡 찍고 있다.", standing: "default" },
        { text: "\"어, {USER} 님 오셨네. 아, 맞다. 아까 새벽 보낸 비트 들어봤어요?\"", standing: "default" },
        { text: "\"3번이 진짜 씹사기인데.\"", standing: "default" },
        { text: "\"아, 맞다. 기념 무대요?\"", standing: "trouble" },
        { text: "\"가야죠. 근데 저 지금 당 떨어져서 도파민 바닥났거든요.\"", standing: "trouble" },
        { text: "\"이 상태로 올라가면 텐션 개노잼 되는데.\"", standing: "trouble" },
        { text: "\"바에 괜찮아 보이는 것들 있던데.\"", standing: "default" },
        { text: "\"두 개 같이 갖다주면 바로 하입 할게요.\"", standing: "default" },
        { text: "\"저 원래 단 거 안 먹으면 작업도 무대도 존나 싫고, 안 해요.\"", standing: "default", flag: "errorMet" },
      ],
    },
    repeat: {
      speaker: "error",
      standing: "trouble",
      lines: [
        { text: "\"그냥 에너지 드링크에 젤리만 묶어 오면 되잖아.\"", standing: "trouble" },
        { text: "\"엄청 간단한데.\"", standing: "trouble" },
      ],
    },
    energy: {
      speaker: "error",
      standing: "trouble",
      lines: [
        { text: "\"어, 젤리는요?\"", standing: "trouble" },
        { text: "\"씹을 게 없는데 어떻게 도파민이 차요. 세트 모르나?\"", standing: "trouble" },
        { text: "\"틱톡 좀 봐요.\"", standing: "trouble" },
      ],
    },
    jelly: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"마실 것도 같이요, 언니.\"", standing: "default" },
        { text: "\"기왕이면 차가운 걸로.\"", standing: "default" },
      ],
    },
    coffee: {
      speaker: "error",
      standing: "trouble",
      lines: [
        { text: "\"으, 쓴 거 극혐.\"", standing: "trouble" },
        { text: "\"아재들 마시는 거 저한테 주지 마세요.\"", standing: "trouble" },
      ],
    },
    honey: {
      speaker: "error",
      standing: "trouble",
      lines: [
        { text: "\"와, 냄새부터 한약 같애.\"", standing: "trouble" },
        { text: "\"아, 저 그런 거 존나 싫어서 안 먹을래요.\"", standing: "trouble" },
      ],
    },
    water: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"무맛이잖아요.\"", standing: "default" },
        { text: "\"뇌가 하나도 안 즐거운데 이걸 왜 마셔요?\"", standing: "default" },
      ],
    },
    soda: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"오, 이거 색깔은 좀 힙한데 소다 님 거 아님?\"", standing: "default" },
        { text: "\"뺏어 왔다가 또 인스타에 음습하게 저격당하면 귀찮으니까 패스요.\"", standing: "default" },
      ],
    },
    usb_early: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"내 USB 거기 있었네?\"", standing: "default" },
        { text: "\"일단 갖고 있어요. 나 기력 생기기 전엔 부스에서 한 발짝도 안 나갈 거니까.\"", standing: "default" },
      ],
    },
    wrong: {
      speaker: "error",
      standing: "trouble",
      lines: [
        { text: "\"그건 지금 당길 게 아닌데.\"", standing: "trouble" },
        { text: "\"단 걸로 도파민 좀 채워 줘요.\"", standing: "trouble" },
      ],
    },
    dopamine_ok: {
      speaker: "error",
      standing: "resolved",
      lines: [
        { text: "에너지 드링크 캔을 따서 반쯤 들이켜고 젤리를 입에 털어 넣는다.", standing: "resolved" },
        { text: "\"크, 이거지. 이제야 뇌에 전류 좀 흐르네.\"", standing: "resolved" },
        { text: "\"역시 {USER} 언니네. 일처리 속도 하나는 개빠르다니까.\"", standing: "resolved" },
        { text: "\"…어? 잠깐.\"", standing: "flustered" },
        { text: "\"나 오늘 틀 최종 MR 담은 USB 어디다 던졌지?\"", standing: "flustered" },
        { text: "\"아까 콘솔 옆에 뒀나? 헤드폰 쓰느라 기억이 안 나네.\"", standing: "default" },
        { text: "\"{USER} 님, 부스 안쪽에 형광 스티커 붙은 USB 좀 찾아줘요. 그거 엔지니어한테 넘겨야 올라가지.\"", standing: "default" },
      ],
    },
    repeat_usb: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"바쁘니까 USB 좀 찾아와 봐요.\"", standing: "default" },
        { text: "\"여기 부스 어딘가에 굴러다닐 텐데.\"", standing: "default" },
      ],
    },
    usb_ok: {
      speaker: "error",
      standing: "resolved",
      lines: [
        { text: "USB를 손가락으로 빙글 돌리며 씩 웃는다.", standing: "resolved" },
        { text: "\"됐어. 이제 진짜 세팅 끝났네용.\"", standing: "resolved" },
        { text: "\"오늘 비트 드랍 떨어질 때 관객들 고막 다 터뜨려 버려야지.\"", standing: "resolved", next: "resolve_choice" },
      ],
    },
    resolve_choice: {
      speaker: "error",
      standing: "resolved",
      lines: [],
      choices: [
        { text: "\"됐으니까 이제 딴짓 말고 무대 쪽으로 나가.\"", next: "choice_a" },
        { text: "\"네 Anthem 비트, 꽤 좋더라. 오늘 무대 기대할게.\"", next: "choice_b" },
      ],
    },
    choice_a: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"네~ 잔소리 재원만큼 하시네.\"", standing: "default" },
        { text: "나가려다 말고 부스 문 앞에 길쭉하게 서서 네 앞을 툭 가로막는다.", standing: "soft" },
        { text: "\"가지 마요. 무대 올라가기 전에 언니, 잠깐만 더 여기 있다 가면 안 돼?\"", standing: "soft" },
        { text: "\"어차피 아직 시간 남았잖아.\"", standing: "soft" },
        { text: "당신 입술을 가만히 바라보는 장해주…", standing: "soft", next: "sign_ask" },
      ],
    },
    choice_b: {
      speaker: "error",
      standing: "flustered",
      lines: [
        { text: "\"…어? 진짜 들었어요?\"", standing: "flustered" },
        { text: "\"3번이죠? 내 최애인 거 어떻게 알았지.\"", standing: "flustered" },
        { text: "\"역시 {USER} 님은 귀가 트였어. 오늘 무대 끝나면 작업실 같이 가요.\"", standing: "soft" },
        { text: "\"미공개 비트 더 들려줄 테니까 선별 좀 해줘.\"", standing: "soft" },
        { text: "\"도망가면 진짜 라방에서 부르든 한다.\"", standing: "soft", next: "sign_ask" },
      ],
    },
    sign_ask: {
      speaker: "error",
      standing: "resolved",
      lines: [
        { text: "\"아, 패스 줘 봐요.\"", standing: "resolved" },
        { text: "\"제일 힙하게 긁어줄게.\"", standing: "resolved", effect: "playSign" },
      ],
    },
    sign_after: {
      speaker: "error",
      standing: "resolved",
      lines: [
        { text: "\"완료! 자, 그럼 슈퍼루키 먼저 스테이지 찢으러 갑니다~\"", standing: "resolved" },
        { text: "\"나중에 봐요, {USER}.\"", standing: "resolved", effect: "resolveError" },
      ],
    },
    after: {
      speaker: "error",
      standing: "resolved",
      lines: [
        { text: "\"MR 넘겼고 텐션 풀충전.\"", standing: "resolved" },
        { text: "\"왜, 나랑 더 놀고 싶어서 온 거예요? 아님 남은 사람들 잡으러 가는 길?\"", standing: "resolved" },
      ],
    },
    cassette: {
      speaker: "error",
      standing: "flustered",
      lines: [
        { text: "\"헐, 이거 실물 카세트테이프예요?\"", standing: "flustered" },
        { text: "\"아날로그 감성 미쳤네.\"", standing: "flustered" },
        { text: "\"EASY MESS 몰라요? 그 국힙 박물관 라인업이잖아.\"", standing: "resolved" },
        { text: "\"옛날 사운드 샘플링해서 글리치 트랩으로 찢어놓으면 개맛있겠는데. 재원 님한테 허락받고 리믹스해도 되나?\"", standing: "resolved", effect: "errorCassetteEgg" },
      ],
    },
    bizcard: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"여기 신제품 플러그인 씹사기던데.\"", standing: "default" },
        { text: "\"나한테도 협찬 안 보내주려나. 카요 님한테 연락처 좀 물어봐야겠네.\"", standing: "default" },
      ],
    },
    idol_cd: {
      speaker: "error",
      standing: "default",
      lines: [
        { text: "\"이거 틱톡에서 챌린지 돌던 곡 아니에요? 무슨, 정글 장르랬나.\"", standing: "default" },
        { text: "\"옛날에 힙합 하던 분이 썼다고요?\"", standing: "default" },
        { text: "\"역시 돈은 저쪽에서 버는 게 맞네.\"", standing: "default" },
      ],
    },
    ribbon: {
      speaker: "error",
      standing: "trouble",
      lines: [
        { text: "\"우와, 화환 리본 떼온 거예요?\"", standing: "trouble" },
        { text: "\"완전 옛날 감성, 하하. 무슨 결혼식도 아니고.\"", standing: "trouble" },
      ],
    },
  },
  present(itemId, state) {
    if (itemId === "item_cassette") return "cassette";
    if (itemId === "item_bizcard") return "bizcard";
    if (itemId === "item_idol_cd") return "idol_cd";
    if (itemId === "item_gold_ribbon") return "ribbon";
    if (state.resolved.error) return "after";
    if (itemId === "item_dopamine_set" && errorStep(state) < 1) return "dopamine_ok";
    if (itemId === "item_dopamine_set") return "repeat_usb";
    if (itemId === "item_usb" && errorStep(state) >= 1 && errorStep(state) < 2) return "usb_ok";
    if (itemId === "item_usb") return "usb_early";
    if (itemId === "item_energy") return "energy";
    if (itemId === "item_jelly") return "jelly";
    if (itemId === "item_americano" || itemId === "item_espresso") return "coffee";
    if (itemId === "item_honey_tea") return "honey";
    if (itemId === "item_water" || itemId === "item_ice_water") return "water";
    if (itemId === "item_blue_soda") return "soda";
    return "wrong";
  },
};
