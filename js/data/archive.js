/**
 * Archive series. Drop a matching .webp at each item.src and the gallery
 * picks it up with no code change. Missing files render a COMING SOON card.
 *
 * Character cuts: assets/archive/{seriesId}/{characterId}.webp
 * Room cuts: assets/archive/30k_room/{id}.webp (label + unlockBy live here)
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

function characterItems(seriesId, subtitles = null) {
  return CHARACTER_ORDER.map((id) => ({
    id,
    characterId: id,
    label: CHARACTERS[id].name,
    subtitle: subtitles?.[id] || "",
    src: `./assets/archive/${seriesId}/${id}.webp`,
    unlockBy: [id],
  }));
}

function roomItems() {
  return [
    {
      id: "slooz_lilsoda",
      characterId: "slooz",
      label: "SL00Z · LIL SODA",
      subtitle: "",
      src: "./assets/archive/30k_room/slooz_lilsoda.webp",
      unlockBy: ["slooz", "lilsoda"],
    },
    {
      id: "kayo",
      characterId: "kayo",
      label: CHARACTERS.kayo.name,
      subtitle: "",
      src: "./assets/archive/30k_room/kayo.webp",
      unlockBy: ["kayo"],
    },
    {
      id: "janedoe_jaeone",
      characterId: "janedoe",
      label: "JANE DOE · JAE-ONE",
      subtitle: "",
      src: "./assets/archive/30k_room/janedoe_jaeone.webp",
      unlockBy: ["janedoe", "jaeone"],
    },
    {
      id: "nafi",
      characterId: "nafi",
      label: CHARACTERS.nafi.name,
      subtitle: "",
      src: "./assets/archive/30k_room/nafi.webp",
      unlockBy: ["nafi"],
    },
    {
      id: "error",
      characterId: "error",
      label: CHARACTERS.error.name,
      subtitle: "",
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
    title: "힙합도 LUCK이 필요해!",
    aspect: "poster",
    items: characterItems("50k_tarot"),
  },
  {
    id: "50k_game",
    badge: "50K",
    title: "게임 캐릭터가 되자",
    aspect: "square",
    items: characterItems("50k_game"),
  },
  {
    id: "100k_nun",
    badge: "100K",
    title: "퇴폐쇠락 수녀원",
    aspect: "portrait",
    items: characterItems("100k_nun"),
  },
  {
    id: "100k_joseon",
    badge: "100K",
    title: "퓨전 조선시대!",
    aspect: "landscape",
    items: characterItems("100k_joseon"),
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

export function itemCaption(series, item) {
  const who = item.subtitle ? `${item.label} (${item.subtitle})` : item.label;
  return `[${series.badge}] ${series.title} — ${who}`;
}

export function downloadName(series, item) {
  return `${series.id}_${item.id}.webp`;
}
