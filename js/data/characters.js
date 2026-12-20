/**
 * Seven-character roster. Standings exist for SL00Z only in this slice.
 * SVG sign paths are drawn with stroke-dashoffset on the VIP pass.
 */

const SIGN = {
  slooz: [
    "M28 30 C 18 22, 18 40, 30 42 C 44 44, 42 60, 26 58",
    "M52 24 L 52 60 L 74 60",
    "M86 28 C 86 20, 104 20, 104 34 C 104 50, 86 52, 86 40 C 86 20, 104 20, 104 34",
    "M116 28 C 116 20, 134 20, 134 34 C 134 50, 116 52, 116 40 C 116 20, 134 20, 134 34",
    "M146 24 L 176 24 L 146 60 L 178 60",
  ],
  kayo: [
    "M22 22 L 22 62",
    "M22 42 L 46 22",
    "M22 42 L 48 62",
    "M60 62 L 74 22 L 88 62",
    "M66 46 L 82 46",
    "M100 22 L 114 42 L 128 22",
    "M114 42 L 114 62",
    "M142 28 C 142 18, 168 18, 168 42 C 168 66, 142 66, 142 42 C 142 18, 168 18, 168 42",
  ],
  jaeone: [
    "M28 22 L 28 50 C 28 64, 14 64, 14 52",
    "M44 62 L 58 22 L 72 62",
    "M50 46 L 66 46",
    "M84 22 L 84 62",
    "M84 22 L 108 22",
    "M84 42 L 104 42",
    "M84 62 L 108 62",
    "M122 28 C 122 18, 146 18, 146 42 C 146 66, 122 66, 122 42 C 122 18, 146 18, 146 42",
    "M158 62 L 158 22 L 184 62 L 184 22",
    "M196 22 L 196 62",
    "M196 22 L 214 22",
    "M196 42 L 210 42",
    "M196 62 L 214 62",
  ],
  janedoe: [
    "M18 22 L 18 50 C 18 64, 8 64, 8 52",
    "M30 62 L 40 22 L 50 62",
    "M34 46 L 46 46",
    "M58 62 L 58 22 L 76 62 L 76 22",
    "M86 22 L 86 62",
    "M86 22 L 102 22",
    "M86 42 L 100 42",
    "M86 62 L 102 62",
    "M112 22 L 112 62 L 124 62 C 140 62, 140 22, 124 22 L 112 22",
    "M140 28 C 140 18, 156 18, 156 42 C 156 66, 140 66, 140 42 C 140 18, 156 18, 156 42",
    "M166 22 L 166 62",
    "M166 22 L 182 22",
    "M166 42 L 180 42",
    "M166 62 L 182 62",
  ],
  lilsoda: [
    "M12 22 L 12 62 L 30 62",
    "M42 22 L 42 62",
    "M54 22 L 54 62 L 72 62",
    "M104 26 C 104 16, 80 16, 80 30 C 80 42, 104 38, 104 52 C 104 66, 80 66, 80 54",
    "M116 28 C 116 18, 138 18, 138 42 C 138 66, 116 66, 116 42 C 116 18, 138 18, 138 42",
    "M150 22 L 150 62 L 162 62 C 178 62, 178 22, 162 22 L 150 22",
    "M188 62 L 200 22 L 212 62",
    "M192 46 L 208 46",
  ],
  nafi: [
    "M22 62 L 22 22 L 52 62 L 52 22",
    "M66 62 L 80 22 L 94 62",
    "M72 46 L 88 46",
    "M106 22 L 106 62",
    "M106 22 L 130 22",
    "M106 42 L 126 42",
    "M142 22 L 142 62",
  ],
  error: [
    "M10 12 L 18 24 L 26 12",
    "M18 24 L 18 34",
    "M34 16 C 34 10, 48 10, 48 23 C 48 36, 34 36, 34 23 C 34 10, 48 10, 48 23",
    "M56 12 L 56 28 C 56 36, 70 36, 70 28 L 70 12",
    "M78 34 L 78 12 L 94 34 L 94 12",
    "M118 16 C 110 10, 102 16, 104 24 C 106 32, 118 34, 118 26 L 118 22 L 110 22",
    "M14 46 L 14 72",
    "M14 46 L 30 46",
    "M14 59 L 28 59",
    "M14 72 L 30 72",
    "M40 72 L 40 46 L 54 46 C 64 46, 64 58, 54 58 L 40 58",
    "M54 58 L 64 72",
    "M74 72 L 74 46 L 88 46 C 98 46, 98 58, 88 58 L 74 58",
    "M88 58 L 98 72",
    "M108 50 C 108 44, 124 44, 124 59 C 124 74, 108 74, 108 59 C 108 44, 124 44, 124 59",
    "M134 72 L 134 46 L 148 46 C 158 46, 158 58, 148 58 L 134 58",
    "M148 58 L 158 72",
  ],
};

export const CHARACTERS = {
  slooz: {
    id: "slooz",
    name: "SL00Z",
    nameKo: "슬로즈",
    color: "#C8C4BE",
    accent: "#FF4F9A",
    playable: true,
    roomId: "lounge",
    sd: {
      trouble: "./assets/sd/slooz_trouble.webp",
      ready: "./assets/sd/slooz_ready.webp",
    },
    standing: {
      default: "./assets/standing/slooz_default.webp",
      trouble: "./assets/standing/slooz_trouble.webp",
      flustered: "./assets/standing/slooz_flustered.webp",
      resolved: "./assets/standing/slooz_resolved.webp",
      soft: "./assets/standing/slooz_soft.webp",
    },
    music: {
      title: "배기 [Chiptune Remix]",
      src: "./assets/bgm/배기 [Chiptune Remix].mp3",
    },
    archiveNote: "소파에서 안 일어나던 애가, 시리얼 한 그릇에 일어났다.",
    signPaths: SIGN.slooz,
  },
  kayo: {
    id: "kayo",
    name: "KAY KAYO",
    nameKo: "케이카요",
    color: "#FF82BC",
    accent: "#FF4F9A",
    playable: true,
    roomId: "lounge",
    sd: {
      trouble: "./assets/sd/kayo_trouble.webp",
      ready: "./assets/sd/kayo_ready.webp",
    },
    standing: {
      default: "./assets/standing/kayo_default.webp",
      trouble: "./assets/standing/kayo_trouble.webp",
      flustered: "./assets/standing/kayo_flustered.webp",
      resolved: "./assets/standing/kayo_resolved.webp",
      soft: "./assets/standing/kayo_soft.webp",
    },
    music: {
      title: "ODOGWU [Chiptune Remix]",
      src: "./assets/bgm/ODOGWU [Chiptune Remix].mp3",
    },
    archiveNote: "무대 조명이 켜지기 직전, 컵을 든 채 웃고 있다.",
    signPaths: SIGN.kayo,
  },
  jaeone: {
    id: "jaeone",
    name: "JAE-ONE",
    nameKo: "재원",
    color: "#7A9A4A",
    accent: "#C6E07A",
    playable: true,
    roomId: "office",
    sd: {
      trouble: "./assets/sd/jaeone_trouble.webp",
      ready: "./assets/sd/jaeone_ready.webp",
    },
    standing: {
      default: "./assets/standing/jaeone_default.webp",
      trouble: "./assets/standing/jaeone_trouble.webp",
      flustered: "./assets/standing/jaeone_flustered.webp",
      resolved: "./assets/standing/jaeone_resolved.webp",
      soft: "./assets/standing/jaeone_soft.webp",
    },
    music: {
      title: "조장 [Chiptune Remix]",
      src: "./assets/bgm/조장 [Chiptune Remix].mp3",
    },
    archiveNote: "서류 더미 옆에서 모자를 눌러쓴 채 서 있다.",
    signPaths: SIGN.jaeone,
  },
  janedoe: {
    id: "janedoe",
    name: "JANE DOE",
    nameKo: "제인도",
    color: "#FF6A2A",
    accent: "#FF9A62",
    playable: true,
    roomId: "hallway",
    sd: {
      trouble: "./assets/sd/janedoe_trouble.webp",
      ready: "./assets/sd/janedoe_ready.webp",
    },
    standing: {
      default: "./assets/standing/janedoe_default.webp",
      trouble: "./assets/standing/janedoe_trouble.webp",
      flustered: "./assets/standing/janedoe_flustered.webp",
      resolved: "./assets/standing/janedoe_resolved.webp",
      soft: "./assets/standing/janedoe_soft.webp",
    },
    music: {
      title: "개싸움 (Gasoline) [Chiptune Remix]",
      src: "./assets/bgm/개싸움 (Gasoline) [Chiptune Remix].mp3",
    },
    archiveNote: "복도에서 이를 드러내고 서 있다.",
    signPaths: SIGN.janedoe,
  },
  lilsoda: {
    id: "lilsoda",
    name: "LIL SODA",
    nameKo: "릴소다",
    color: "#3D6BFF",
    accent: "#8FB0FF",
    playable: true,
    roomId: "dressing",
    sd: {
      trouble: "./assets/sd/lilsoda_trouble.webp",
      ready: "./assets/sd/lilsoda_ready.webp",
    },
    standing: {
      default: "./assets/standing/lilsoda_default.webp",
      trouble: "./assets/standing/lilsoda_trouble.webp",
      flustered: "./assets/standing/lilsoda_flustered.webp",
      resolved: "./assets/standing/lilsoda_resolved.webp",
      soft: "./assets/standing/lilsoda_soft.webp",
    },
    music: {
      title: "여신공포증 (Fear Of Gaia) [Chiptune Remix]",
      src: "./assets/bgm/여신공포증 (Fear Of Gaia) [Chiptune Remix].mp3",
    },
    archiveNote: "파우더룸 바닥에 주저앉아 무릎을 끌어안고 있다.",
    signPaths: SIGN.lilsoda,
  },
  nafi: {
    id: "nafi",
    name: "NAFI",
    nameKo: "나피",
    color: "#E8C9A0",
    accent: "#F3E0C4",
    playable: true,
    roomId: "dressing",
    sd: {
      trouble: "./assets/sd/nafi_trouble.webp",
      ready: "./assets/sd/nafi_ready.webp",
    },
    standing: {},
    music: {
      title: "Green Light [Chiptune Remix]",
      src: "./assets/bgm/Green Light [Chiptune Remix].mp3",
    },
    archiveNote: "파우더룸 거울 앞에서 앞모습과 뒷모습이 겹친다.",
    signPaths: SIGN.nafi,
  },
  error: {
    id: "error",
    name: "Young ERROR",
    nameKo: "영에러",
    color: "#6DFF8A",
    accent: "#B6FFC6",
    playable: true,
    roomId: "booth",
    sd: {
      trouble: "./assets/sd/error_trouble.webp",
      ready: "./assets/sd/error_ready.webp",
    },
    standing: {},
    music: {
      title: "Cred Pass [Chiptune Remix]",
      src: "./assets/bgm/Cred Pass [Chiptune Remix].mp3",
    },
    archiveNote: "부스 의자에서 헤드폰을 한쪽만 걸친 채 비트를 찍고 있다.",
    signPaths: SIGN.error,
  },
};

export const CHARACTER_ORDER = [
  "slooz",
  "kayo",
  "jaeone",
  "janedoe",
  "lilsoda",
  "nafi",
  "error",
];

export const ARCHIVE_SETS = [
  { id: "album", label: "ALBUM" },
  { id: "nun", label: "NUN" },
  { id: "shrine", label: "SHRINE" },
  { id: "baby", label: "BABY" },
];

export function getCharacter(id) {
  return CHARACTERS[id] || null;
}

export function standingSrc(character, pose) {
  if (!character) return "";
  return (
    character.standing[pose] ||
    character.standing.default ||
    character.sd.trouble ||
    ""
  );
}
