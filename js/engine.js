import { CHARACTERS, CHARACTER_ORDER, ARCHIVE_SETS, standingSrc } from "./data/characters.js";
import { getItem, findRecipe } from "./data/items.js";
import { ROOMS, MAP_ROOMS, EGG_IDS, getRoom } from "./data/rooms.js";
import { sloozScript, comingSoonScript } from "./data/scripts/slooz.js";

const SAVE_KEY = "khip_backstage_v1";
const NICK_KEY = "khip_nickname";
const SHOWTIME_START = 30 * 60 * 1000;
const OPENING_CUTS = [
  "[SHOWTIME - 00:30] 수많은 사랑을 받고 있는 래퍼들의 합동 스테이지, 관객석은 이미 꽉 차 있다.",
  "수많은 팬들이 부르고 기다리는 SL00Z, KAY KAYO, JAE-ONE, Jane Doe, Lil Soda, NAFI, 그리고 Young ERROR까지 전부 이곳에 모여 있! 는데…",
  "정작 무대에 올라갈 래퍼 7명이 아직도 준비를 안 끝냈다…?! 소파에 녹아내린 놈, 복도에서 멱살 잡기 10초 전인 놈, 커튼 뒤에 숨은 놈, USB 던져두고 딴짓하는 놈까지.",
  "K-TRACE의 유일하게 성실한 매니저 {USER}, 오늘도 극한직업 출근 완료!",
  "당 충전이든 쫄?이든 수단과 방법을 가리지 말고, 30분 안에 7명 전원 무대 위로 끌어올리자.",
];

const $ = (id) => document.getElementById(id);

function josa(word, pair) {
  const [withBatchim, without] = pair.split("/");
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return `${word}${without}`;
  return `${word}${(code - 0xac00) % 28 === 0 ? without : withBatchim}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatTime(ms) {
  const clamped = Math.max(0, ms);
  const total = Math.ceil(clamped / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function defaultState() {
  return {
    nickname: "",
    roomId: "lounge",
    inventory: [],
    picked: {},
    selected: [],
    resolved: {},
    signs: {},
    archive: {},
    music: {},
    eggs: {},
    flags: {},
    log: [],
    showtimeMs: SHOWTIME_START,
    freepass: false,
    started: false,
    seenManual: false,
  };
}

export class GameEngine {
  constructor() {
    this.state = defaultState();
    this.dialogue = null;
    this.phoneTab = "pass";
    this.timerId = null;
    this.typeTimer = null;
    this.fullLine = "";
    this.toastTimer = null;
    this.audio = $("bgm-player");
    this.openingIndex = 0;
    this.openingTimer = null;
    this.openingLine = "";
  }

  boot() {
    const savedNick = localStorage.getItem(NICK_KEY) || "";
    if (savedNick) $("nick-input").value = savedNick;
    if (this.load()) $("btn-continue").classList.remove("hidden");
    this.bind();
    this.renderTitle();
  }

  bind() {
    $("nick-form").addEventListener("submit", (event) => {
      event.preventDefault();
      this.startGame($("nick-input").value, false);
    });
    $("btn-continue").addEventListener("click", () => {
      if (this.load()) this.enterGame();
    });
    $("btn-freepass").addEventListener("click", () => {
      const nick = $("nick-input").value.trim() || localStorage.getItem(NICK_KEY) || "GUEST";
      this.startGame(nick, true);
    });
    $("btn-map-desk").addEventListener("click", () => this.openMap());
    $("btn-map-mob").addEventListener("click", () => this.openMap());
    $("btn-phone-desk").addEventListener("click", () => this.openPhone());
    $("btn-phone-mob").addEventListener("click", () => this.openPhone());
    $("btn-phone-close").addEventListener("click", () => this.closePhone());
    $("btn-manual").addEventListener("click", () => this.openManual());
    $("btn-freepass-hud").addEventListener("click", () => this.enableFreepass());
    $("opening-screen").addEventListener("click", () => this.advanceOpening());
    $("btn-present").addEventListener("click", () => this.togglePresent());
    $("btn-advance").addEventListener("click", () => this.advanceDialogue());
    $("dialogue").addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      this.advanceDialogue();
    });
    $("btn-craft").addEventListener("click", () => this.tryCraft());
    $("btn-craft-ok").addEventListener("click", () => $("craft-modal").classList.add("hidden"));
    $("btn-sign-ok").addEventListener("click", () => {
      $("sign-modal").classList.add("hidden");
      if (this.signContinue) {
        const next = this.signContinue;
        this.signContinue = null;
        if (this.dialogue) {
          this.dialogue.nodeId = next;
          this.showNode();
        }
        return;
      }
      this.openPhone("pass");
    });
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => this.closeModals());
    });
    document.querySelectorAll(".phone-tab").forEach((btn) => {
      btn.addEventListener("click", () => this.openPhone(btn.dataset.tab));
    });
    window.addEventListener("keydown", (event) => this.onKey(event));
    window.addEventListener("resize", () => this.centerScene());
  }

  onKey(event) {
    if (!$("opening-screen").classList.contains("hidden")) {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        this.advanceOpening();
      }
      return;
    }
    if ($("game-screen").classList.contains("hidden")) return;
    if (event.key === "Escape") {
      this.closeModals();
      this.closePhone();
      return;
    }
    if (event.key === "m" || event.key === "M") this.openMap();
    if (event.key === "p" || event.key === "P") this.openPhone();
    if ((event.key === " " || event.key === "Enter") && this.dialogue) {
      event.preventDefault();
      this.advanceDialogue();
    }
  }

  startGame(rawNick, freepass) {
    const nickname = rawNick.trim().slice(0, 12);
    if (!nickname) {
      this.toast("닉네임을 적어 줘.");
      return;
    }
    this.state = defaultState();
    this.state.nickname = nickname;
    this.state.started = true;
    this.state.freepass = Boolean(freepass);
    localStorage.setItem(NICK_KEY, nickname);
    if (freepass) this.applyFreepass();
    this.pushLog(`${nickname} 스태프 패스가 발급됐다.`);
    this.save();
    if (freepass) {
      this.enterGame();
      this.openManual(true);
      return;
    }
    this.playOpening();
  }

  applyFreepass() {
    CHARACTER_ORDER.forEach((id) => {
      this.state.resolved[id] = true;
      this.state.signs[id] = true;
      this.state.archive[id] = true;
      this.state.music[id] = true;
    });
    EGG_IDS.forEach((id) => {
      this.state.eggs[id] = true;
    });
    this.state.flags.sloozHeardRequest = true;
    this.state.flags.sloozSoft = true;
    this.state.flags.m8bnotPresented = true;
    this.state.eggs.m8bnotPresented = true;
    this.pushLog("FREEPASS: 모든 사인, 아카이브, 음악이 해금됐다.");
  }

  enterGame() {
    $("title-screen").classList.add("hidden");
    $("opening-screen").classList.add("hidden");
    $("game-screen").classList.remove("hidden");
    this.renderRoom();
    this.renderInventory();
    this.renderHud();
    this.startTimer();
  }

  playOpening() {
    $("title-screen").classList.add("hidden");
    $("opening-screen").classList.remove("hidden");
    this.openingIndex = 0;
    this.showOpeningCut();
  }

  showOpeningCut() {
    const raw = OPENING_CUTS[this.openingIndex] || "";
    this.openingLine = raw.replaceAll("{USER}", this.state.nickname);
    const el = $("opening-text");
    el.textContent = "";
    clearInterval(this.openingTimer);
    let i = 0;
    this.openingTimer = setInterval(() => {
      i += 1;
      el.textContent = this.openingLine.slice(0, i);
      if (i >= this.openingLine.length) clearInterval(this.openingTimer);
    }, 22);
  }

  advanceOpening() {
    if ($("opening-screen").classList.contains("hidden")) return;
    if ($("opening-text").textContent !== this.openingLine) {
      clearInterval(this.openingTimer);
      $("opening-text").textContent = this.openingLine;
      return;
    }
    if (this.openingIndex < OPENING_CUTS.length - 1) {
      this.openingIndex += 1;
      this.showOpeningCut();
      return;
    }
    this.enterGame();
    this.openManual(true);
  }

  openManual(markSeen = false) {
    $("manual-modal").classList.remove("hidden");
    if (markSeen) {
      this.state.seenManual = true;
      this.save();
    }
  }

  enableFreepass() {
    if (this.state.freepass) {
      this.toast("FREEPASS가 이미 켜져 있다.");
      return;
    }
    this.state.freepass = true;
    this.applyFreepass();
    this.save();
    this.renderRoom();
    this.renderInventory();
    this.renderHud();
    this.toast("FREEPASS ON. 모든 100K 리워드가 개방됐다.");
  }

  resolvedCount() {
    return CHARACTER_ORDER.filter((id) => this.state.resolved[id]).length;
  }

  eggCount() {
    return EGG_IDS.filter((id) => this.state.eggs[id]).length;
  }

  startTimer() {
    clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      if (this.state.freepass) return;
      this.state.showtimeMs = Math.max(0, this.state.showtimeMs - 1000);
      this.renderHud();
    }, 1000);
  }

  renderTitle() {
    $("title-screen").classList.remove("hidden");
  }

  renderHud() {
    const room = getRoom(this.state.roomId);
    $("hud-room").textContent = room.name;
    const stamp = `SHOWTIME ${formatTime(this.state.showtimeMs)}`;
    $("hud-timer").textContent = stamp;
    $("phone-showtime").textContent = stamp;
  }

  renderRoom() {
    const room = getRoom(this.state.roomId);
    $("scene-bg").src = room.bg;
    $("scene-bg").alt = room.name;
    const layer = $("hotspot-layer");
    layer.innerHTML = "";
    room.hotspots.forEach((spot) => {
      if (spot.type === "pickup" && this.state.picked[spot.itemId]) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot";
      btn.style.left = `${spot.x}%`;
      btn.style.top = `${spot.y}%`;
      btn.style.width = `${spot.w}%`;
      btn.style.height = `${spot.h}%`;
      btn.dataset.id = spot.id;
      const label = document.createElement("span");
      label.className = "hotspot-label";
      label.textContent = `▶ ${spot.label}`;
      btn.appendChild(label);

      let src = spot.src;
      if (spot.type === "character") {
        const character = CHARACTERS[spot.characterId];
        const ready = this.state.resolved[character.id];
        src = ready ? character.sd.ready : character.sd.trouble;
      }
      if (spot.type === "goto") {
        btn.classList.add("is-nav");
        const sticker = document.createElement("span");
        sticker.className = "nav-sticker";
        sticker.textContent = `▶ ${spot.label}`;
        btn.appendChild(sticker);
      } else if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = spot.label;
        img.addEventListener("error", () => {
          img.remove();
          btn.classList.add("is-zone");
        });
        btn.appendChild(img);
      } else {
        btn.classList.add("is-zone");
      }
      btn.addEventListener("click", () => this.onHotspot(spot));
      layer.appendChild(btn);
    });
    this.renderHud();
    requestAnimationFrame(() => this.centerScene());
  }

  centerScene() {
    const viewport = $("scene-viewport");
    const world = $("scene-world");
    if (!viewport || !world) return;
    if (window.matchMedia("(max-width: 900px)").matches) {
      const room = getRoom(this.state.roomId);
      const max = Math.max(0, world.scrollWidth - viewport.clientWidth);
      viewport.scrollLeft = Math.max(0, Math.min(max, world.scrollWidth * room.focusX - viewport.clientWidth / 2));
    } else {
      viewport.scrollLeft = 0;
    }
  }

  onHotspot(spot) {
    if (this.dialogue) return;
    if (spot.type === "goto") {
      this.state.roomId = spot.target;
      this.save();
      this.renderRoom();
      return;
    }
    if (spot.type === "pickup") {
      const customPickup = {
        item_cereal_dry: "[마른 시리얼 그릇]을 챙겼다. 우유 없이 먹으면 목이 턱 막힐 것 같다.",
        item_milk: "냉장고 구석에서 [미니 우유 팩]을 꺼냈다.",
      };
      this.giveItem(spot.itemId, Boolean(customPickup[spot.itemId]));
      if (customPickup[spot.itemId]) this.toast(customPickup[spot.itemId]);
      this.state.picked[spot.itemId] = true;
      this.pushLog(customPickup[spot.itemId] || `${josa(getItem(spot.itemId).name, "을/를")} 챙겼다.`);
      this.save();
      this.renderRoom();
      this.renderInventory();
      return;
    }
    if (spot.type === "character") {
      this.startDialogue(spot.characterId);
      return;
    }
    if (spot.type === "jukebox") {
      this.toast(spot.text);
      this.openPhone("music");
      return;
    }
    if (spot.type === "inspect" || spot.type === "egg") {
      this.openInspect(spot);
    }
  }

  openInspect(spot) {
    $("inspect-art").src = spot.inspectSrc || spot.src || "";
    $("inspect-art").classList.toggle("hidden", !(spot.inspectSrc || spot.src));
    let text = spot.text || `${josa(spot.label, "을/를")} 살펴봤다.`;
    if (spot.type === "egg") {
      const first = !this.state.eggs[spot.eggId];
      this.state.eggs[spot.eggId] = true;
      if (spot.giveItem && first) {
        this.giveItem(spot.giveItem, true);
        this.state.picked[spot.giveItem] = true;
      }
      if (first) {
        this.toast(`SECRET 등장! 옛날 씬의 흔적을 발견했다. (${this.eggCount()}/4)`);
      }
      if (spot.log && first) this.pushLog(spot.log);
      if (spot.text) {
        text = spot.text;
      } else if (spot.comingSoon) {
        text = `${spot.label}. 프리퀄 조각은 확인했지만, 해당 캐릭터 루트는 COMING SOON.`;
      } else if (spot.giveItem) {
        text = "분홍 마카롱 상자 안에 아이돌 CD가 들어 있다. CD를 챙겼다.";
      }
      this.save();
      this.renderInventory();
    }
    $("inspect-text").textContent = text;
    $("inspect-modal").classList.remove("hidden");
  }

  giveItem(itemId, silent = false) {
    if (!this.state.inventory.includes(itemId)) this.state.inventory.push(itemId);
    if (!silent) {
      const name = getItem(itemId).name;
      const particle = josa(name, "을/를").slice(name.length);
      this.toast(`GET! [${name}]${particle} 챙겼다.`);
    }
  }

  renderInventory() {
    this.fillInventory($("inventory"), false);
    this.fillInventory($("present-inventory"), true);
    const recipe =
      this.state.selected.length === 2
        ? findRecipe(this.state.selected[0], this.state.selected[1])
        : null;
    $("btn-craft").classList.toggle("hidden", !recipe);
  }

  fillInventory(root, presenting) {
    if (!root) return;
    root.innerHTML = "";
    this.state.inventory.forEach((id) => {
      const item = getItem(id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "inv-slot";
      btn.role = "listitem";
      btn.title = item.name;
      if (!presenting && this.state.selected.includes(id)) btn.classList.add("is-on");
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.name;
      btn.appendChild(img);
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        if (presenting) this.presentItem(id);
        else this.selectItem(id);
      });
      root.appendChild(btn);
    });
    const empties = Math.max(0, 6 - this.state.inventory.length);
    for (let i = 0; i < empties; i += 1) {
      const slot = document.createElement("div");
      slot.className = "inv-slot is-empty";
      root.appendChild(slot);
    }
  }

  selectItem(id) {
    if (this.dialogue?.presenting) {
      this.presentItem(id);
      return;
    }
    const selected = this.state.selected;
    if (selected.includes(id)) {
      this.state.selected = selected.filter((item) => item !== id);
    } else if (selected.length === 0) {
      this.state.selected = [id];
    } else if (selected.length === 1) {
      this.state.selected = [selected[0], id];
      this.tryCraft();
      return;
    } else {
      this.state.selected = [id];
    }
    this.renderInventory();
  }

  tryCraft() {
    if (this.state.selected.length !== 2) return;
    const recipe = findRecipe(this.state.selected[0], this.state.selected[1]);
    if (!recipe) {
      this.toast("이걸 왜 섞으려고 하지?");
      return;
    }
    const itemA = getItem(recipe.inputs[0]).name;
    const itemB = getItem(recipe.inputs[1]).name;
    const result = getItem(recipe.output).name;
    const craftLine =
      recipe.id === "cereal"
        ? recipe.line
        : `조합 성공! [${itemA}] + [${itemB}] → [${result}] 완성.`;
    this.state.inventory = this.state.inventory.filter(
      (id) => id !== recipe.inputs[0] && id !== recipe.inputs[1]
    );
    this.giveItem(recipe.output, true);
    this.state.selected = [];
    this.pushLog(craftLine);
    this.save();
    $("craft-a").src = getItem(recipe.inputs[0]).src;
    $("craft-b").src = getItem(recipe.inputs[1]).src;
    $("craft-out").src = getItem(recipe.output).src;
    $("craft-line").textContent = craftLine;
    this.toast(craftLine);
    $("craft-modal").classList.remove("hidden");
    this.renderInventory();
  }

  scriptFor(characterId) {
    if (characterId === "slooz") return sloozScript;
    return comingSoonScript(CHARACTERS[characterId]);
  }

  startDialogue(characterId) {
    const script = this.scriptFor(characterId);
    const nodeId = script.start(this.state);
    this.dialogue = {
      characterId,
      script,
      nodeId,
      lineIndex: 0,
      presenting: false,
    };
    $("game-screen").classList.add("is-talking");
    $("dialogue").classList.remove("hidden");
    $("standing-layer").classList.remove("hidden");
    $("deck-explore").classList.remove("hidden");
    $("deck-talk").classList.add("hidden");
    this.showNode();
  }

  currentNode() {
    return this.dialogue.script.nodes[this.dialogue.nodeId];
  }

  showNode() {
    const node = this.currentNode();
    const character = CHARACTERS[this.dialogue.characterId];
    $("name-tag").textContent = character.name;
    $("name-tag").style.borderBottomColor = character.accent;
    this.setStanding(node.standing || "default");
    this.dialogue.lineIndex = 0;
    $("choice-list").innerHTML = "";
    if (!node.lines?.length && node.choices?.length) {
      $("dialogue-text").textContent = "";
      this.fullLine = "";
      this.renderChoices(node.choices);
      return;
    }
    this.showLine();
  }

  setStanding(pose) {
    const character = CHARACTERS[this.dialogue.characterId];
    const src = standingSrc(character, pose);
    const img = $("standing-art");
    img.src = src;
    img.alt = character.name;
    img.onerror = () => {
      img.src = character.sd.trouble;
    };
  }

  fillText(text) {
    return text.replaceAll("{USER}", this.state.nickname);
  }

  showLine() {
    const node = this.currentNode();
    const line = node.lines[this.dialogue.lineIndex];
    if (line.standing) this.setStanding(line.standing);
    this.fullLine = this.fillText(line.text);
    this.typeLine(this.fullLine);
  }

  typeLine(text) {
    clearInterval(this.typeTimer);
    const el = $("dialogue-text");
    el.textContent = "";
    let i = 0;
    this.typeTimer = setInterval(() => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(this.typeTimer);
    }, 18);
  }

  lineDone() {
    return $("dialogue-text").textContent === this.fullLine;
  }

  advanceDialogue() {
    if (!this.dialogue) return;
    if (!this.lineDone()) {
      clearInterval(this.typeTimer);
      $("dialogue-text").textContent = this.fullLine;
      return;
    }
    const node = this.currentNode();
    if (!node.lines.length) return;
    if (this.dialogue.lineIndex < node.lines.length - 1) {
      this.dialogue.lineIndex += 1;
      this.showLine();
      return;
    }
    const last = node.lines[node.lines.length - 1];
    if (last.flag) this.state.flags[last.flag] = true;
    if (node.choices?.length) {
      this.renderChoices(node.choices);
      return;
    }
    if (last.effect) this.runEffect(last.effect);
    if (last.effect === "playSloozSign") {
      this.save();
      return;
    }
    if (last.next) {
      this.dialogue.nodeId = last.next;
      this.showNode();
      this.save();
      return;
    }
    this.endDialogue();
  }

  renderChoices(choices) {
    const root = $("choice-list");
    root.innerHTML = "";
    choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choice.text;
      btn.addEventListener("click", () => {
        if (choice.flag) this.state.flags[choice.flag] = true;
        this.dialogue.nodeId = choice.next;
        this.showNode();
        this.save();
      });
      root.appendChild(btn);
    });
  }

  togglePresent() {
    if (!this.dialogue) return;
    this.dialogue.presenting = !this.dialogue.presenting;
    $("btn-present").textContent = this.dialogue.presenting
      ? "아이템을 골라 줘"
      : "제시하기 / PRESENT";
    $("present-tray").classList.toggle("hidden", !this.dialogue.presenting);
    this.renderInventory();
    if (this.dialogue.presenting) this.toast("제시할 아이템을 눌러.");
  }

  presentItem(itemId) {
    const next = this.dialogue.script.present(itemId, this.state);
    if (!next || !this.dialogue.script.nodes[next]) {
      this.toast("지금 원하는 건 이게 아닌 눈치다.");
      return;
    }
    this.dialogue.presenting = false;
    $("btn-present").textContent = "제시하기 / PRESENT";
    $("present-tray").classList.add("hidden");
    if (itemId === "item_cereal" && this.dialogue.characterId === "slooz") {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_cereal");
      this.renderInventory();
    }
    this.dialogue.nodeId = next;
    this.showNode();
  }

  runEffect(effect) {
    if (effect === "minus3") {
      this.state.showtimeMs = Math.max(0, this.state.showtimeMs - 3 * 60 * 1000);
      this.renderHud();
    }
    if (effect === "playSloozSign") {
      this.signContinue = "sign_after";
      this.playSign(CHARACTERS.slooz);
    }
    if (effect === "resolveSlooz") this.resolveCharacter("slooz", { skipSign: true });
    if (effect === "sloozCdEgg") {
      if (!this.state.eggs.m8bnotPresented) {
        this.state.eggs.m8bnotPresented = true;
        this.pushLog("프리퀄 이스터에그 발견! 1/4");
        this.toast("프리퀄 이스터에그 발견! 1/4");
      }
    }
    if (effect === "sloozTakeCassette") {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_cassette");
      this.renderInventory();
    }
    this.save();
  }

  resolveCharacter(id, options = {}) {
    if (this.state.resolved[id]) return;
    this.state.resolved[id] = true;
    this.state.signs[id] = true;
    this.state.archive[id] = true;
    this.state.music[id] = true;
    this.state.showtimeMs = Math.max(0, this.state.showtimeMs - 4 * 60 * 1000);
    const character = CHARACTERS[id];
    this.pushLog(`${character.name} 수습 완료. 사인 획득, SHOWTIME 4분 단축.`);
    this.renderRoom();
    this.renderHud();
    this.toast(`STAGE READY! — ${character.name} 수습 완료 (SHOWTIME -4분)`);
    if (this.resolvedCount() === CHARACTER_ORDER.length) {
      setTimeout(() => {
        this.toast("ALL CLEAR! 전원 대기 완료. 메인 스테이지 백사이드로 이동하세요.");
      }, 2500);
    }
    if (!options.skipSign) this.playSign(character);
  }

  playSign(character) {
    $("sign-title").textContent = character.name;
    const svg = $("sign-svg");
    svg.innerHTML = character.signPaths
      .map((d) => `<path d="${d}"></path>`)
      .join("");
    $("sign-modal").classList.remove("hidden");
    svg.querySelectorAll("path").forEach((path, index) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      path.style.transition = `stroke-dashoffset 0.7s ${index * 0.12}s ease`;
      requestAnimationFrame(() => {
        path.style.strokeDashoffset = "0";
      });
    });
  }

  endDialogue() {
    this.dialogue = null;
    $("dialogue").classList.add("hidden");
    $("standing-layer").classList.add("hidden");
    $("deck-talk").classList.add("hidden");
    $("game-screen").classList.remove("is-talking");
    this.state.selected = [];
    $("choice-list").innerHTML = "";
    $("present-tray").classList.add("hidden");
    this.save();
    this.renderRoom();
  }

  openMap() {
    const grid = $("map-grid");
    grid.innerHTML = "";
    MAP_ROOMS.forEach((room) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-tile";
      if (this.state.roomId === room.id || (this.state.roomId === "bar" && room.id === "lounge")) {
        btn.classList.add("is-here");
      }
      btn.textContent = `${room.short} · ${room.name}`;
      btn.addEventListener("click", () => {
        if (room.id === "stage" && this.resolvedCount() < CHARACTER_ORDER.length) {
          this.toast(`아직 무대에 올리지 못한 래퍼가 남아 있다. (${this.resolvedCount()}/7 완료)`);
          return;
        }
        this.state.roomId = room.id;
        this.closeModals();
        this.save();
        this.renderRoom();
      });
      grid.appendChild(btn);
    });
    $("map-modal").classList.remove("hidden");
  }

  openPhone(tab = this.phoneTab) {
    this.phoneTab = tab;
    document.querySelectorAll(".phone-tab").forEach((btn) => {
      btn.classList.toggle("is-on", btn.dataset.tab === tab);
    });
    $("phone-overlay").classList.remove("hidden");
    this.renderPhone();
  }

  closePhone() {
    $("phone-overlay").classList.add("hidden");
  }

  renderPhone() {
    const body = $("phone-body");
    if (this.phoneTab === "pass") body.innerHTML = this.passHtml();
    if (this.phoneTab === "music") body.innerHTML = this.musicHtml();
    if (this.phoneTab === "archive") body.innerHTML = this.archiveHtml();
    if (this.phoneTab === "log") body.innerHTML = this.logHtml();
    body.querySelector("#btn-save-pass")?.addEventListener("click", () => this.downloadPass());
    body.querySelectorAll("[data-play]").forEach((btn) => {
      btn.addEventListener("click", () => this.playTrack(btn.dataset.play));
    });
  }

  passHtml() {
    const signs = CHARACTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      if (!this.state.signs[id]) {
        return `<div class="sign-slot">${escapeHtml(character.name)} — 미획득</div>`;
      }
      const paths = character.signPaths.map((d) => `<path d="${d}" fill="none" stroke="#FF4F9A" stroke-width="3"></path>`).join("");
      return `<div class="sign-slot">${escapeHtml(character.name)}<svg viewBox="0 0 230 80">${paths}</svg></div>`;
    }).join("");
    return `
      <div class="vip-pass">
        <h3>ALL-ACCESS VIP PASS</h3>
        <p>STAFF ${escapeHtml(this.state.nickname)}</p>
        <p>100K BACKSTAGE · SHOWTIME CREW</p>
        ${signs}
      </div>
      <button id="btn-save-pass" class="btn btn-pink" type="button" style="width:100%;margin-top:10px;">
        패스 PNG 저장
      </button>
    `;
  }

  musicHtml() {
    return `<div class="music-list">${CHARACTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      const open = this.state.music[id];
      return `<div class="music-row ${open ? "" : "is-lock"}">
        <strong>${escapeHtml(character.name)}</strong>
        <div>${open ? escapeHtml(character.music.title) : "LOCKED"}</div>
        ${open ? `<button class="btn btn-ink" data-play="${id}" type="button">PLAY</button>` : ""}
      </div>`;
    }).join("")}</div>`;
  }

  archiveHtml() {
    return `<div class="archive-grid">${CHARACTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      const open = this.state.archive[id];
      const portrait = character.standing.resolved || character.sd.ready;
      const thumbs = open
        ? `<div class="archive-thumb archive-portrait"><img src="${portrait}" alt="${escapeHtml(character.name)}" /></div>
           <div class="archive-sets">${ARCHIVE_SETS.map((set) => `<span>${set.label}</span>`).join("")}</div>`
        : `<div class="archive-thumb">LOCK</div>`;
      return `<article class="archive-card ${open ? "" : "is-lock"}">
        <strong>${escapeHtml(character.name)} / ${escapeHtml(character.nameKo)}</strong>
        <p>${open ? escapeHtml(character.archiveNote) : "수습 후 해금"}</p>
        <div class="archive-grid">${thumbs}</div>
      </article>`;
    }).join("")}</div>`;
  }

  logHtml() {
    const found = EGG_IDS.filter((id) => this.state.eggs[id]).length;
    const rows = this.state.log
      .slice()
      .reverse()
      .map((line) => `<div class="log-row">${escapeHtml(line)}</div>`)
      .join("");
    return `<p>EASTER EGG ${found}/4</p><div class="log-list">${rows || "<div class='log-row'>아직 기록 없음</div>"}</div>`;
  }

  playTrack(id) {
    const character = CHARACTERS[id];
    if (!this.state.music[id]) return;
    this.audio.src = character.music.src;
    this.audio.play().catch(() => this.toast("음악을 재생할 수 없어. 화면을 한 번 눌러 줘."));
  }

  async downloadPass() {
    const canvas = $("pass-canvas");
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#F6F6F2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0E0E11";
    ctx.fillRect(40, 40, canvas.width - 80, canvas.height - 80);
    ctx.fillStyle = "#FF4F9A";
    ctx.font = "700 54px sans-serif";
    ctx.fillText("ALL-ACCESS VIP PASS", 80, 130);
    ctx.fillStyle = "#F6F6F2";
    ctx.font = "36px sans-serif";
    ctx.fillText(`STAFF  ${this.state.nickname}`, 80, 190);
    ctx.fillText("100K BACKSTAGE CREW", 80, 240);

    const signed = CHARACTER_ORDER.filter((id) => this.state.signs[id]);
    signed.forEach((id, index) => {
      const character = CHARACTERS[id];
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 80 + col * 640;
      const y = 300 + row * 120;
      ctx.fillStyle = "#FF82BC";
      ctx.font = "24px sans-serif";
      ctx.fillText(character.name, x, y);
      ctx.strokeStyle = "#FF4F9A";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      character.signPaths.forEach((d) => {
        const path = new Path2D(d);
        ctx.save();
        ctx.translate(x, y + 10);
        ctx.scale(1.6, 1.1);
        ctx.stroke(path);
        ctx.restore();
      });
    });

    const link = document.createElement("a");
    link.download = `vip-pass-${this.state.nickname}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    this.toast("VIP 패스를 저장했어.");
  }

  closeModals() {
    ["map-modal", "inspect-modal", "craft-modal", "sign-modal", "manual-modal"].forEach((id) => {
      $(id).classList.add("hidden");
    });
  }

  pushLog(line) {
    this.state.log.push(line);
  }

  toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.remove("hidden");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  save() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed?.started || !parsed.nickname) return false;
      this.state = { ...defaultState(), ...parsed };
      return true;
    } catch {
      return false;
    }
  }
}
