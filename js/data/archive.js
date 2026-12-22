/**
 * Archive series. Drop a matching .webp at each item.src and the gallery
 * picks it up with no code change. Missing files render a COMING SOON card.
 *
 * Character cuts: assets/archive/{seriesId}/{characterId}.webp
 * Room cuts: assets/archive/30k_room/{id}.webp (label + unlockBy live here)
 *
 * Optional copy:
 * - series.description: short series blurb under the title
 * - item.subtitle: short title or arcana on the card and in the lightbox
 * - item.desc: longer character note, lightbox only
 */

import { CHARACTER_ORDER, CHARACTERS } from "./characters.js";

export const ARCHIVE_FILTERS = ["ALL", "30K", "50K", "100K", "POSTER", "BABY"];

const SCHOOL_COPY = {
  slooz: {
    subtitle: "STATIC IN THE SLEEP",
    desc: "출석 일수는 매번 간당간당하고, 사실 살아 있는지도 불확실한 3학년 문도원. 보건실 커튼을 걷으면 항상 우유팩을 옆에 두고 자고 있다. 깨우면 눈만 떴다가 다시 잠든다…",
  },
  kayo: {
    subtitle: "땡땡이의 황금비",
    desc: "종례마다 귀신같이 매점과 오락실로 사라지는 3학년 강들. 막대사탕 하나 물고 1학년부터 3학년까지 다 휘어잡고 다니는데, 정작 야자 시간엔 어디로 증발하는지 아무도 모른다.",
  },
  jaeone: {
    subtitle: "선도부의 무게중심",
    desc: "빨간 완장을 찬 3학년 원재인 선도부장. 칼각 잡힌 교복만큼이나 깐깐해 보이지만, 그건 선도부 교사 눈치 탓이고 막상 걸린 애들한테도 \"뭘 멍 때려, 빨리 들어가.\" 정도로 끝내 준다. 진짜 빡칠 때는 따로 있는 모양이다.",
  },
  janedoe: {
    subtitle: "개싸움 유발자",
    desc: "반창고 마를 날이 없는 2학년 박경진. 시비 거는 타교생들이며 같은 학교 학생들이며 전부 주먹질하고 다니는 행동대장인데, 정작 교문 앞에서 복장 불량으로 잡히는 걸 제일 싫어한다.",
  },
  lilsoda: {
    subtitle: "옥상 철조망은 계이름",
    desc: "교복 위에 남의 것처럼 큰 검은 후드를 뒤집어쓴 2학년 문가람. 이어폰을 꽂고 \"학교 다 불타버렸으면…\" 하고 중얼거리지만, 정작 불은 안 지르고 조용히 노트에 음계나 적고 있다.",
  },
  nafi: {
    subtitle: "모델 Is 테크놀로지",
    desc: "집안 빽 하나 없이 하이틴 잡지 모델로 뜬 3학년 신나희. 방송실 마이크 앞에선 완벽한 모범생 아나운서인데, 문 닫고 혼자 있을 때면 피곤한 얼굴로 코디 공부를 하고 있는 모양이다.",
  },
  error: {
    subtitle: "404 프레시맨",
    desc: "1학년 주제에 키가 제일 커서 3학년 선배들한테도 얕보이지 않는 장해주. 컴퓨터실 구석에서 간식을 뜯어먹다 자주 들키곤 하는데, 학교 전산망을 뚫어 야자 명단을 지웠다는 소문이 있다. 혹시…?",
  },
};

const UNIV_COPY = {
  slooz: {
    subtitle: "철학과 · 만년 휴학",
    desc: "1교시 출석률 0%를 자랑하며 과방 소파에 붙어 사는 문도원 선배님. 맨날 휴학계를 품고 다니는데, 시험만 보면 기괴하게 과탑 라인을 띄워서 교수님도 이제는 포기한 듯하다.",
  },
  kayo: {
    subtitle: "광고홍보학과 · 과대 (당연함)",
    desc: "밤샘 공모전 회의에서도 입담 하나로 분위기를 다 휘어잡는 강들 선배님. 뒤풀이 1차는 무조건 주도하지만, 정작 2차 갈 때쯤 되면 계산만 깔끔하게 해두고 어딘가로 사라져 있다.",
  },
  jaeone: {
    subtitle: "경영학과 · 저승사자",
    desc: "학생회장 겸 조별과제 실무 끝판왕, 원재인 선배님. 프리라이더의 이름을 통보하며 PPT에서 빼버리는 냉정함을 가졌지만, 할 일만 제때 해오면 의외로 잘 챙겨주는 모양이다.",
  },
  janedoe: {
    subtitle: "체육교육과 · 실기 만점",
    desc: "실기는 압도적 만점인데 학과 사무실 호출도 1등인 박경진 동기. 꼰대 선배랑 대판 싸우고 와서도 생수병만 벌컥벌컥 들이켠다. 에타에서 남들이 자기 얘기하는 걸 끔찍하게 싫어한다.",
  },
  lilsoda: {
    subtitle: "시각디자인과 · 야작실 붙박이",
    desc: "늘어난 후드를 뒤집어쓰고 야작실 파티션 구석에 처박혀 사는 문가람 동기. 에너지 드링크를 옆에 두고 밤새 교수님을 저주하며 과제를 하는데, 저주가 녹은 과제는 항상 뛰어난 퀄리티다.",
  },
  nafi: {
    subtitle: "연극영화학과 · 홍보대사",
    desc: "학점 4.5로 학교 홍보대사까지 싹쓸이한 신나희 선배님. 캠퍼스에선 완벽한 셀럽 선배로 통하지만, 회식 자리에서 볼 수 없는 이유는 아마 밤마다 연습실 거울 앞에서 멍하니 서 있는 탓이다.",
  },
  error: {
    subtitle: "컴퓨터공학과 · 천재 과탑",
    desc: "강의실 맨 뒷줄에 삐딱하게 앉아 오류 없이 코딩 과제를 끝내는 장해주 후배. 한 번 작업하기까지는 오래 걸려도 절대로 안정성이 떨어지지 않아, 남은 시간엔 이어폰을 낀 채 게임을 한다.",
  },
};

const BABY_COPY = {
  slooz: {
    subtitle: "낮잠 시간이 필요해",
    desc: "90년대 후반, 유치원 낮잠 시간이 끝나도 혼자 이불 속에서 안 나오는 아기 도원. 우유랑 시리얼을 쥐여주면 그제야 눈을 뜬다.",
  },
  kayo: {
    subtitle: "놀이터 대빵",
    desc: "90년대 후반, 동네 놀이터 정글짐 꼭대기를 점령하고 있던 아기 카요. 이때부터 이미 친구들을 끌어모으는 기질이 남달랐던 모양이다.",
  },
  jaeone: {
    subtitle: "어른스럽지는 못해도",
    desc: "90년대 중반, 장난감 정리 시간을 칼같이 지키던 아기원재인. 하지만 '힙합'이라는 뚜렷한 꿈이 생기기 전까지는, 아기다운 행동을 일삼고는 했다.",
  },
  janedoe: {
    subtitle: "반창고가 필요해",
    desc: "00년대 초반, 하루가 멀다 하고 모래밭에서 구르고 들어오던 아기 박경진. 누가 자기 장난감 건드리면 일단 주먹부터 쥐고 봤다는데, 과연… 하지만 지금에 비하면 매우 유순했다.",
  },
  lilsoda: {
    subtitle: "구석탱이 크레파스",
    desc: "00년대 후반, 시끄러운 생일 파티를 싫어해서 혼자 구석에서 그림을 그리던 아기 소다. 쭈쭈바를 줄 때는 활짝 웃는다. 곧 다시 부끄러워져 숨어버리지만.",
  },
  nafi: {
    subtitle: "크면 가수가 되고 싶어요",
    desc: "00년대 초반, 사진기만 들이대면 자동으로 포즈를 잡던 아기 나희. 떡잎부터 여러 가지를 열심히 하려고 했지만, 늘 포동한 뺨에 아이같은 생기가 돌았다.",
  },
  error: {
    subtitle: "몸이 길어진다",
    desc: "10년대 초반, 또래보다 머리 하나는 더 커서 초등학생으로 오해받던 아기 장해주. 과자 한 봉지와 닌텐도를 주면 얌전해지지만, 뺏으면 바로 방에 틀어박힌다거나 난리가 났다.",
  },
};

const TAROT_COPY = {
  error: { subtitle: "0. 광대" },
  nafi: { subtitle: "III. 여황제" },
  jaeone: { subtitle: "IV. 황제" },
  slooz: { subtitle: "IX. 은둔자" },
  janedoe: { subtitle: "XVI. 탑" },
  kayo: { subtitle: "XIX. 태양" },
  lilsoda: { subtitle: "XVIII. 달" },
};

const GAME_COPY = {
  slooz: { subtitle: "취권/와식 은둔 고수" },
  kayo: { subtitle: "무패의 카포에라 챔피언" },
  jaeone: { subtitle: "정통 극진가라테 보스" },
  janedoe: { subtitle: "광폭화 난타 브롤러" },
  lilsoda: { subtitle: "다크스토커즈 히트맨" },
  nafi: { subtitle: "골든 와이어의 히든 캐릭터" },
  error: { subtitle: "글리치 트릭스터" },
};

const JOSEON_COPY = {
  slooz: {
    subtitle: "국무당 · 문도원",
    desc: "신당 깊숙한 곳의 무기력한 국무당. 재앙이 닥치지 않는 한 잠만 자고 있다.",
  },
  kayo: {
    subtitle: "일패 기방 행수 · 강들",
    desc: "정보와 연회를 전부 한 손에 쥔 일패 기방 행수. 술자리의 분위기만 띄우고 항상 어딘가로 사라진다… (대식 소문이 있다)",
  },
  jaeone: {
    subtitle: "수석 상궁 · 원재인",
    desc: "내명부의 실권자, 수석 상궁. 항상 마음 속에는 자신의 권력에 대한 체면이 있지만, 이런 조선이라면 쉽지 않을 것 같다.",
  },
  janedoe: {
    subtitle: "호위무사 · 박경진",
    desc: "피 냄새를 이고 다니는 호위무사. 누구를 지키는 것일까? 하지만 본인의 '아가씨'에 대해 항상 욕하고 다니면서도 노출시키지 않는다.",
  },
  lilsoda: {
    subtitle: "내의원 의녀 · 문가람",
    desc: "내의원 의녀라고는 하지만, 이상하게 저주와 독류에 매우 능통하다. 누군가의 밥에 독을 타야 한다면 찾아가자.",
  },
  nafi: {
    subtitle: "최고 권력 후궁 · 신나희",
    desc: "현 조선의 최고 권력 후궁이자 완벽주의자. 슬하에 자식은 없지만, 궁녀들의 사기를 증진시키는 얼굴 덕분일까? 궁녀들과 사이가 좋은 듯하다.",
  },
  error: {
    subtitle: "관상감 생도 · 장해주",
    desc: "예법을 다 무시하고 살지만 관상감의 생도로서는 천재. 요즈음 탐관오리들을 처벌하고 다닌다는 도사가 있다는데, 혹시…?",
  },
};

const NUN_COPY = {
  slooz: {
    subtitle: "그 수녀원 종탑의 무기력 은둔자",
    desc: "항상 담배 연기와 힘없는 얼굴을 동반하고 있는 문도원 수녀님. 다가가서 위로해 드리고 싶지만, 딱히 위로받을 만한 일도 없는 것 같다…",
  },
  kayo: {
    subtitle: "고해성사실의 속을 알 수 없는 사제",
    desc: "따지자면 다소 배덕적인 페이스 체인과 함께 고해성사를 들어 주시는 강들 수녀님. 이름과 잘 어울리는 것 같기도 하다. 어떤 죄를 털어놓든 \"괜찮네요~\"로 귀결되는데, 정말 괜찮은 걸까?",
  },
  jaeone: {
    subtitle: "위계질서를 가진 고위 심문관",
    desc: "주로 배교자들을 심문하시지만, 원재인 심문관님은 대다수 \"그래. 잘못한 거 알았으면 됐다. 앞으로 잘해.\" 정도만 남기고 끝내는 듯 하다. 처리하는 담당은 따로 있는 모양이다.",
  },
  janedoe: {
    subtitle: "사람과 악마를 다 잡는 전투형 구마사제",
    desc: "처리하는 담당 등장. 박경진 사제님은 항상 어딘가 거슬리는 듯한 얼굴을 하고 있으나… 일할 때만큼은 몰두해서 해낸다. 재원 심문관님에게 일처리 꼬투리 잡히는 것을 싫어한다.",
  },
  lilsoda: {
    subtitle: "금기를 매번 넘나드는 견습 수녀",
    desc: "어딘가 항상 배교에 가까운 행동을 하고 있지만, 정작 잡혀가 심문된 적은 한 번도 없는 문가람 수녀님. 붉은색 양초를 특별히 좋아하는 건… 아마도 절대 음침한 저주 습관 때문은 아닐 거야.",
  },
  nafi: {
    subtitle: "결벽증 완벽주의 수녀원장님!",
    desc: "이 수녀원의 수녀원장을 위임 중인 신나희 원장님이다. 주로 나피 자매님이라고 격없이 불리는 걸 좋아하시지만, 일할 때에는 다른 사람이 된다. 자신도 어떤 모습이 편한지 잘 모르겠다는 모양.",
  },
  error: {
    subtitle: "성가대의 문제아를 담당 중인 복사",
    desc: "어디서 에어팟을 구해 와다가 항상 착용하고 있는 장해주 복사님이다. 어릴 때부터 이 수녀원의 문화를 학습했지만, 자꾸만 틀을 깨고 나가려 해서 원로들 입장에서는 골치다.",
  },
};

function copyFor(copy, id) {
  const entry = copy?.[id];
  if (!entry) return { subtitle: "", desc: "" };
  if (typeof entry === "string") return { subtitle: entry, desc: "" };
  return { subtitle: entry.subtitle || "", desc: entry.desc || "" };
}

function characterItems(seriesId, copy = null) {
  return CHARACTER_ORDER.map((id) => {
    const { subtitle, desc } = copyFor(copy, id);
    return {
      id,
      characterId: id,
      label: CHARACTERS[id].name,
      subtitle,
      desc,
      src: `./assets/archive/${seriesId}/${id}.webp`,
      unlockBy: [id],
    };
  });
}

function roomItems() {
  return [
    {
      id: "slooz_lilsoda",
      characterId: "slooz",
      label: "SL00Z · LIL SODA",
      subtitle: "",
      desc: "",
      src: "./assets/archive/30k_room/slooz_lilsoda.webp",
      unlockBy: ["slooz", "lilsoda"],
    },
    {
      id: "kayo",
      characterId: "kayo",
      label: CHARACTERS.kayo.name,
      subtitle: "",
      desc: "",
      src: "./assets/archive/30k_room/kayo.webp",
      unlockBy: ["kayo"],
    },
    {
      id: "janedoe_jaeone",
      characterId: "janedoe",
      label: "JANE DOE · JAE-ONE",
      subtitle: "",
      desc: "",
      src: "./assets/archive/30k_room/janedoe_jaeone.webp",
      unlockBy: ["janedoe", "jaeone"],
    },
    {
      id: "nafi",
      characterId: "nafi",
      label: CHARACTERS.nafi.name,
      subtitle: "",
      desc: "",
      src: "./assets/archive/30k_room/nafi.webp",
      unlockBy: ["nafi"],
    },
    {
      id: "error",
      characterId: "error",
      label: CHARACTERS.error.name,
      subtitle: "",
      desc: "",
      src: "./assets/archive/30k_room/error.webp",
      unlockBy: ["error"],
    },
  ];
}

export const ARCHIVE_SERIES = [
  {
    id: "30k_noir",
    badge: "30K",
    title: "FILM NOIR",
    aspect: "portrait",
    items: characterItems("30k_noir"),
  },
  {
    id: "30k_room",
    badge: "30K",
    title: "CHIBI MY ROOM",
    aspect: "landscape",
    items: roomItems(),
  },
  {
    id: "50k_tarot",
    badge: "50K",
    title: "국힙에 타로가 필요해",
    description: "국힙에 Luck을 선물하는 래퍼즈 타로 카드!",
    aspect: "poster",
    items: characterItems("50k_tarot", TAROT_COPY),
  },
  {
    id: "50k_game",
    badge: "50K",
    title: "스트리트 머니: 야차룰의 세계",
    description: "90년대 아케이드 게임 속으로 쏙! 들어간 래퍼들을 만나보자.",
    aspect: "square",
    items: characterItems("50k_game", GAME_COPY),
  },
  {
    id: "100k_nun",
    badge: "100K",
    title: "여친은 회개가 필요해!",
    description: "퇴폐 수녀 에디션의 힙여필 어떨까?! 어딘가 위험한 수녀원에 투입",
    aspect: "portrait",
    items: characterItems("100k_nun", NUN_COPY),
  },
  {
    id: "100k_joseon",
    badge: "100K",
    title: "국악은 여친을 필요로 한다",
    description: "사실상 우리나라는 조선부터 힙합을 했다고 볼 수 있다… 상소문을 Drop the Beat하는 퓨전 조선 AU.",
    aspect: "landscape",
    items: characterItems("100k_joseon", JOSEON_COPY),
  },
  {
    id: "100k_school",
    badge: "100K",
    title: "세기말 여고는 선도가 필요해!",
    description: "1999년, 교복 마개조와 담벼락 땡땡이가 국룰이던 시절… 작업실 대신 옥상으로 모이는 세기말 불량 여고 AU.",
    aspect: "portrait",
    items: characterItems("100k_school", SCHOOL_COPY),
  },
  {
    id: "100k_univ",
    badge: "100K",
    title: "대학생은 학점이 필요해",
    description: "만약 래퍼즈가 랩을 안 하고 K-캠퍼스에 떨어졌다면? 조별과제와 야작 지옥 속에서 살아남는 대학생 AU.",
    aspect: "portrait",
    items: characterItems("100k_univ", UNIV_COPY),
  },
  {
    id: "poster",
    badge: "POSTER",
    title: "PROFILE POSTER",
    aspect: "profile",
    items: characterItems("poster"),
  },
  {
    id: "baby",
    badge: "BABY",
    title: "아기래퍼즈",
    description: "이 험악한 래퍼들에게도 볼따구가 말랑하던 시절이 있었다?! 몰래 꽂아둔 7인의 떡잎 시절.",
    aspect: "square",
    items: characterItems("baby", BABY_COPY),
  },
];

export function seriesById(id) {
  return ARCHIVE_SERIES.find((series) => series.id === id) || null;
}

export function seriesForFilter(filter) {
  if (!filter || filter === "ALL") return ARCHIVE_SERIES;
  return ARCHIVE_SERIES.filter((series) => series.badge === filter);
}

export function itemUnlocked(item, isResolved) {
  const keys = item.unlockBy?.length ? item.unlockBy : item.characterId ? [item.characterId] : [];
  return keys.some((id) => isResolved(id));
}

export function unlockHint(item) {
  const keys = item.unlockBy?.length ? item.unlockBy : item.characterId ? [item.characterId] : [];
  const names = keys.map((id) => CHARACTERS[id]?.name).filter(Boolean);
  if (!names.length) return "수습 시 해금";
  if (names.length === 1) return `${names[0]} 수습 시 해금`;
  return `${names.join(" · ")} 중 1명 수습 시 해금`;
}

export function downloadName(series, item) {
  return `${series.id}_${item.id}.webp`;
}
