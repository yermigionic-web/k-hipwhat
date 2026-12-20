/** Main-stage backside ending. Character portraits use the current standing art until stage finals are added. */

export const PREQUEL_EGG_IDS = ["m8bnot", "mrseve", "jarymane", "lilkelly"];

export function prequelEggCount(state) {
  return PREQUEL_EGG_IDS.filter((id) => state.eggs?.[id]).length;
}

function say(characterId, standing, text, extra = {}) {
  return { characterId, standing, text: `"${text}"`, ...extra };
}

function narrate(text, extra = {}) {
  return { speaker: "내레이션", hideStanding: true, text, ...extra };
}

export function buildEndingScript(state) {
  const hidden = prequelEggCount(state) === 4;
  const afterRelay = hidden ? "hidden_jaeone" : "cue";

  return {
    id: "ending",
    start() {
      return "intro";
    },
    nodes: {
      intro: {
        hidePresent: true,
        lines: [
          narrate("[SHOWTIME - 00:02] 두꺼운 암막 커튼 너머로 관객석의 함성이 바닥까지 울린다."),
          narrate("30분 전까지만 해도 아수라장이었던 백스테이지가 거짓말처럼 고요해졌다."),
          narrate("무대 계단 아래, 인이어와 마이크를 챙긴 7명이 나란히―", {
            effect: "endingStageFlash",
            next: "jaeone",
          }),
        ],
      },
      jaeone: {
        hidePresent: true,
        lines: [
          say("jaeone", "resolved", "전원 인이어 체크 끝났냐? 정각 2분 전이다."),
          say("jaeone", "resolved", "…{USER}, 진짜 30분 안에 이 인간들 다 끌어모았네. 수고 많았다.", { next: "kayo" }),
        ],
      },
      kayo: {
        hidePresent: true,
        lines: [
          say("kayo", "resolved", "이야, 우리 매니저 능력 미쳤는데?"),
          say("kayo", "resolved", "아까까지만 해도 오늘 공연 펑크 나는 줄 알았잖아~ 끝나고 뒤풀이 1차는 내가 쏠게요.", {
            next: "janedoe",
          }),
        ],
      },
      janedoe: {
        hidePresent: true,
        lines: [
          say("janedoe", "resolved", "말 길게 하지 마, 지금 아드레날린 돌아서 못 참겠거든."),
          say("janedoe", "resolved", "기념 무대고 뭐고 씹, 관객석 고막 다 날려버리고 올게."),
          say("janedoe", "soft", "… 보고 있어, {USER}.", { next: "error" }),
        ],
      },
      error: {
        hidePresent: true,
        lines: [
          { characterId: "error", standing: "resolved", text: "헤드폰을 목에서 밀어올리는 채로 웃는다." },
          say("error", "resolved", "엔지니어님한테 3번 비트 드랍 볼륨 키워달라고 했죠."),
          say("error", "soft", "{USER} 언니, 오늘 끝나고 도망가면 안 돼요."),
          say("error", "soft", "작업실 와서 얘기하는 거예용.", { next: "lilsoda" }),
        ],
      },
      lilsoda: {
        hidePresent: true,
        lines: [
          say("lilsoda", "resolved", "…밖에 존나, 귀 터지게 시끄러."),
          say("lilsoda", "resolved", "어차피 올라가긴 할 거야, 근데 나 무대 서 있는 동안 딴 데 보지 마."),
          say("lilsoda", "soft", "자리 비우면 그땐… 진짜 내려와서 잡으러 갈 거야.", { next: "nafi" }),
        ],
      },
      nafi: {
        hidePresent: true,
        lines: [
          {
            characterId: "nafi",
            standing: "resolved",
            text: "무대 쪽 카메라 조명을 확인한 뒤, 네 쪽을 향해 짧게 웃는다.",
          },
          say("nafi", "resolved", "세팅 완벽해."),
          say("nafi", "resolved", "걱정시켜서 미안. 이제부터는 프로 모드야."),
          say("nafi", "soft", "무대 끝나고 나면 아까 한 약속, 잊지 말고.", { next: "slooz" }),
        ],
      },
      slooz: {
        hidePresent: true,
        lines: [
          say("slooz", "resolved", "…올라갔다 올게."),
          say("slooz", "soft", "피곤하니까 끝나면 바로 만나. 시리얼 하나 더 필요해.", { next: afterRelay }),
        ],
      },
      hidden_jaeone: {
        hidePresent: true,
        lines: [
          say("jaeone", "soft", "…그러고 보니 오늘 옛날 생각 좀 나네."),
          say("jaeone", "soft", "솔비 앨범에 미카엘라 사장님 화환까지.", { next: "hidden_kayo" }),
        ],
      },
      hidden_kayo: {
        hidePresent: true,
        lines: [
          say("kayo", "soft", "미세스 이브 님이랑 찬란 씨는 왜 빼요?"),
          say("kayo", "soft", "다들 각자 갈 길 갔어도, 결국 오늘 여기까지 다 이어져 있긴 하네."),
          say("kayo", "soft", "…뭐, 그 시절보다 지금이 훨씬 재미있지."),
          say("kayo", "soft", "{USER}도 있고.", { next: "cue" }),
        ],
      },
      cue: {
        hidePresent: true,
        lines: [
          { speaker: "무대 감독", hideStanding: true, text: "\"스탠바이!\"" },
          { speaker: "무대 감독", hideStanding: true, text: "\"5, 4, 3, 2, 1—\"" },
          { speaker: "무대 감독", hideStanding: true, text: "\"큐!\"", effect: "endingClimax" },
        ],
      },
    },
    present() {
      return null;
    },
  };
}
