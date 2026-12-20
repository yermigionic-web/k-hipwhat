/** Item metadata and crafting recipes. Paths follow uploaded files. */

export const ITEMS = {
  item_cereal_dry: {
    id: "item_cereal_dry",
    name: "마른 시리얼 그릇",
    desc: "바삭한 시리얼. 우유가 있어야 완성된다.",
    src: "./assets/items/item_cereal_dry.webp",
  },
  item_milk: {
    id: "item_milk",
    name: "미니 우유 팩",
    desc: "차가운 흰 우유. 시리얼이랑 세트로 먹어야 제맛.",
    src: "./assets/items/item_milk.webp",
  },
  item_cereal: {
    id: "item_cereal",
    name: "우유 부은 시리얼",
    desc: "슬로즈가 기다리던 한 그릇.",
    src: "./assets/items/item_cereal.webp",
  },
  item_idol_cd: {
    id: "item_idol_cd",
    name: "분홍색 아이돌 앨범",
    desc: "분홍 케이스에 하트 보석이 박힌 앨범. 메비낫 상자에서 나왔다.",
    src: "./assets/items/item_idol_cd.webp",
  },
  item_water: {
    id: "item_water",
    name: "미지근한 생수",
    desc: "카운터 구석에 있던 미지근한 생수. 얼음을 넣으면 마실 만해진다.",
    src: "./assets/items/item_water.webp",
  },
  item_ice: {
    id: "item_ice",
    name: "얼음",
    desc: "금방이라도 녹을 각얼음.",
    src: "./assets/items/item_ice.webp",
  },
  item_ice_water: {
    id: "item_ice_water",
    name: "차가운 얼음물",
    desc: "미지근한 생수에 얼음을 넣은 차가운 얼음물.",
    src: "./assets/items/item_ice_water.webp",
  },
  item_energy: {
    id: "item_energy",
    name: "에너지 드링크",
    desc: "무대 전에 들이켜는 캔.",
    src: "./assets/items/item_energy.webp",
  },
  item_jelly: {
    id: "item_jelly",
    name: "신맛 젤리",
    desc: "새콤달콤한 신맛 젤리.",
    src: "./assets/items/item_jelly.webp",
  },
  item_dopamine_set: {
    id: "item_dopamine_set",
    name: "도파민 콤보",
    desc: "에너지 드링크와 신맛 젤리를 한 세트로 묶었다.",
    src: "./assets/items/item_dopamine_set.webp",
  },
  item_honey_tea: {
    id: "item_honey_tea",
    name: "꿀생강차",
    desc: "보온 포트에서 따른, 달달하고 알싸한 꿀생강차.",
    src: "./assets/items/item_honey_tea.webp",
  },
  item_americano: {
    id: "item_americano",
    name: "블랙 아메리카노",
    desc: "에스프레소 머신에서 갓 뽑은, 잠이 확 깰 만큼 쓴 블랙 아메리카노.",
    src: "./assets/items/item_americano.webp",
  },
  item_espresso: {
    id: "item_espresso",
    name: "에스프레소",
    desc: "샷이 진한 에스프레소.",
    src: "./assets/items/item_espresso.webp",
  },
  item_blue_soda: {
    id: "item_blue_soda",
    name: "블루 소다",
    desc: "형광빛 블루 소다.",
    src: "./assets/items/item_blue_soda.webp",
  },
  item_usb: {
    id: "item_usb",
    name: "비트 USB",
    desc: "형광 스티커가 붙은 USB. 오늘 무대 MR이 들어 있다.",
    src: "./assets/items/item_usb.webp",
  },
  item_inear: {
    id: "item_inear",
    name: "인이어",
    desc: "무대용 인이어 모니터.",
    src: "./assets/items/item_inear.webp",
  },
  item_keycard: {
    id: "item_keycard",
    name: "키카드",
    desc: "백스테이지 출입 키카드.",
    src: "./assets/items/item_keycard.webp",
  },
  item_battery: {
    id: "item_battery",
    name: "배터리",
    desc: "여분 배터리 팩.",
    src: "./assets/items/item_battery.webp",
  },
  item_bizcard: {
    id: "item_bizcard",
    name: "일본 음향기업 명함",
    desc: "마이크 샘플 박스 뚜껑 안쪽에 꽂혀 있던 명함.",
    src: "./assets/items/item_bizcard.webp",
  },
  item_cassette: {
    id: "item_cassette",
    name: "낡은 데모 카세트",
    desc: "장비 랙 틈새에서 나온, 먼지가 쌓인 데모 카세트.",
    src: "./assets/items/item_cassette.webp",
  },
  item_gold_ribbon: {
    id: "item_gold_ribbon",
    name: "화환 리본",
    desc: "복도 화환에서 떨어진 금빛 리본.",
    src: "./assets/items/item_gold_ribbon.webp",
  },
};

export const RECIPES = [
  {
    id: "cereal",
    inputs: ["item_cereal_dry", "item_milk"],
    output: "item_cereal",
    line: "바삭한 시리얼에 우유를 부었다. [우유 부은 시리얼] 완성. 눅눅해지기 전에 갖다 주자.",
  },
  {
    id: "ice_water",
    inputs: ["item_water", "item_ice"],
    output: "item_ice_water",
    line: "미지근한 생수에 얼음을 쏟아부었다. [차가운 얼음물] 완성. 홧병 직전인 머리 식히기에 딱이다.",
  },
  {
    id: "dopamine_set",
    inputs: ["item_energy", "item_jelly"],
    output: "item_dopamine_set",
    line: "에너지 드링크에 젤리까지 세트로 묶었다. [도파민 콤보] 완성. 뇌가 저절로 깨어날 것 같은 조합이다.",
  },
];

export function getItem(id) {
  return ITEMS[id] || null;
}

export function findRecipe(a, b) {
  if (!a || !b || a === b) return null;
  return (
    RECIPES.find((recipe) => {
      const set = new Set(recipe.inputs);
      return set.has(a) && set.has(b);
    }) || null
  );
}
