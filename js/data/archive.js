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

const SCHOOL_SUBTITLES = {
  jaeone: "선도부장",
  nafi: "재단 이사장 딸",
  kayo: "땡땡이 선배",
  janedoe: "학교 짱",
  slooz: "보건실 지박령",
  lilsoda: "옥상 은둔형",
  error: "수업 째는 문제아",
};

const UNIV_SUBTITLES = {
  jaeone: "경영학과",
  nafi: "연극영화학과",
  kayo: "광고홍보학과",
  janedoe: "체육교육과",
  slooz: "철학과",
  lilsoda: "시각디자인과",
  error: "컴퓨터공학과",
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
    title: "세기말―!! 불량 여고",
    aspect: "portrait",
    items: characterItems("100k_school", SCHOOL_SUBTITLES),
  },
  {
    id: "100k_univ",
    badge: "100K",
    title: "대학교 어때?",
    aspect: "portrait",
    items: characterItems("100k_univ", UNIV_SUBTITLES),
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
    aspect: "square",
    items: characterItems("baby"),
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
