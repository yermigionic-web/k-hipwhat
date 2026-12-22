import { CHARACTERS, CHARACTER_ORDER, standingSrc } from "./data/characters.js";
import {
  ARCHIVE_FILTERS,
  downloadName,
  itemUnlocked,
  seriesById,
  seriesForFilter,
  unlockHint,
} from "./data/archive.js";
import { animateSignature, drawSignature, signatureFor, signaturePathMarkup } from "./data/signatures.js";
import { getItem, findRecipe } from "./data/items.js";
import { ROOMS, MAP_ROOMS, EGG_IDS, getRoom } from "./data/rooms.js";
import { applyHotspotLayout } from "./hotspot-layout.js";
import { sloozScript, comingSoonScript } from "./data/scripts/slooz.js";
import { kayoScript } from "./data/scripts/kayo.js";
import { jaeoneScript } from "./data/scripts/jaeone.js";
import { janedoeScript } from "./data/scripts/janedoe.js";
import { lilsodaScript } from "./data/scripts/lilsoda.js";
import { nafiScript } from "./data/scripts/nafi.js";
import { errorScript } from "./data/scripts/error.js";
import { buildEndingScript } from "./data/scripts/ending.js";
import { HotspotTuner } from "./debug.js";

const SAVE_KEY = "khip_backstage_v1";
const NICK_KEY = "khip_nickname";
const SHOWTIME_START = 30 * 60 * 1000;
const MAIN_BGM = "./assets/bgm/John Wick [Chiptune Remix].mp3";
const FADE_MS = 900;
const OPENING_CUTS = [
  {
    tag: "[SHOWTIME - 00:30]",
    text: "수많은 사랑을 받고 있는 래퍼들의 합동 스테이지, 관객석은 이미 꽉 차 있다.",
    highlights: ["합동 스테이지"],
  },
  {
    tag: "[BACKSTAGE]",
    text: "수많은 팬들이 부르고 기다리는 SL00Z, KAY KAYO, JAE-ONE, Jane Doe, Lil Soda, NAFI, 그리고 Young ERROR까지 전부 이곳에 모여 있! 는데…",
    highlights: ["전부 이곳에"],
  },
  {
    tag: "[TROUBLE ×7]",
    text: "정작 무대에 올라갈 래퍼 7명이 아직도 준비를 안 끝냈다…?! 소파에 녹아내린 놈, 복도에서 멱살 잡기 10초 전인 놈, 커튼 뒤에 숨은 놈, USB 던져두고 딴짓하는 놈까지.",
    highlights: ["준비를 안 끝냈다…?!"],
  },
  {
    tag: "[K-TRACE STAFF]",
    text: "K-TRACE의 유일하게 성실한 매니저 {USER}, 오늘도 극한직업 출근 완료!",
    highlights: ["{USER}"],
  },
  {
    tag: "[MISSION]",
    text: "당 충전이든 쫄?이든 수단과 방법을 가리지 말고, 30분 안에 7명 전원 무대 위로 끌어올리자.",
    highlights: ["30분 안에 7명 전원"],
  },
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

function highlightHtml(text, visible, highlights) {
  const marks = new Array(text.length).fill(false);
  highlights.forEach((word) => {
    if (!word) return;
    let from = text.indexOf(word);
    while (from !== -1) {
      for (let i = from; i < from + word.length; i += 1) marks[i] = true;
      from = text.indexOf(word, from + word.length);
    }
  });
  let html = "";
  let open = false;
  for (let i = 0; i < visible; i += 1) {
    if (marks[i] !== open) {
      html += marks[i] ? '<span class="hl">' : "</span>";
      open = marks[i];
    }
    html += escapeHtml(text[i]);
  }
  if (open) html += "</span>";
  return html;
}

function hashString(value) {
  let h = 2166136261;
  for (const ch of value) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function barcodeBars(seed, count = 46) {
  let h = hashString(seed) || 1;
  const bars = [];
  for (let i = 0; i < count; i += 1) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    h >>>= 0;
    bars.push(1 + (h % 3));
  }
  return bars;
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
    this.archiveFilter = "ALL";
    this.lightbox = null;
    this.archiveTouchX = null;
    this.timerId = null;
    this.typeTimer = null;
    this.fullLine = "";
    this.toastTimer = null;
    this.audio = $("bgm-player");
    this.idleAudio = new Audio();
    this.idleAudio.preload = "none";
    document.body.appendChild(this.idleAudio);
    this.playingId = null;
    this.audioMode = null;
    this.fadeToken = 0;
    const onEnded = (event) => {
      if (event.target === this.audio && this.audioMode === "solo") this.playMainBgm();
    };
    this.audio.addEventListener("ended", onEnded);
    this.idleAudio.addEventListener("ended", onEnded);
    this.openingIndex = 0;
    this.openingTimer = null;
    this.endingActive = false;
    this.endingBusy = false;
    this.openingLine = "";
    this.alphaCache = new Map();
  }

  boot() {
    const savedNick = localStorage.getItem(NICK_KEY) || "";
    if (savedNick) $("nick-input").value = savedNick;
    if (this.load()) $("btn-continue").classList.remove("hidden");
    this.debug = HotspotTuner.enabled() ? new HotspotTuner() : null;
    this.bind();
    this.renderTitle();
  }

  bind() {
    $("nick-form").addEventListener("submit", (event) => {
      event.preventDefault();
      this.startGame($("nick-input").value, false);
    });
    $("btn-continue").addEventListener("click", () => {
      if (!this.load()) return;
      this.playMainBgm();
      this.enterGame();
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
    $("btn-ending-pass").addEventListener("click", () => this.finishEnding("pass"));
    $("btn-ending-stay").addEventListener("click", () => this.finishEnding("stay"));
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
      btn.addEventListener("click", () => {
        const inspectOpen = !$("inspect-modal").classList.contains("hidden");
        this.closeModals();
        if (inspectOpen && btn.dataset.close === "inspect") {
          this.startPendingRadio();
        }
      });
    });
    document.querySelectorAll(".phone-tab").forEach((btn) => {
      btn.addEventListener("click", () => this.openPhone(btn.dataset.tab));
    });
    window.addEventListener("keydown", (event) => this.onKey(event));
    window.addEventListener("resize", () => this.centerScene());
    $("archive-lightbox").addEventListener("click", (event) => {
      if (event.target === $("archive-lightbox") || event.target.closest("[data-lb-close]")) {
        this.closeArchiveLightbox();
      }
    });
    $("archive-lb-prev").addEventListener("click", () => this.stepArchiveLightbox(-1));
    $("archive-lb-next").addEventListener("click", () => this.stepArchiveLightbox(1));
    $("archive-lb-download").addEventListener("click", () => this.downloadArchiveItem());
    $("archive-lightbox").addEventListener(
      "touchstart",
      (event) => {
        this.archiveTouchX = event.changedTouches[0]?.clientX ?? null;
      },
      { passive: true }
    );
    $("archive-lightbox").addEventListener(
      "touchend",
      (event) => {
        if (this.archiveTouchX == null) return;
        const dx = (event.changedTouches[0]?.clientX ?? this.archiveTouchX) - this.archiveTouchX;
        this.archiveTouchX = null;
        if (Math.abs(dx) < 40) return;
        this.stepArchiveLightbox(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );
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
    if (this.lightbox) {
      if (event.key === "Escape") {
        event.preventDefault();
        this.closeArchiveLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.stepArchiveLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        this.stepArchiveLightbox(1);
      }
      return;
    }
    if (event.key === "Escape") {
      const inspectOpen = !$("inspect-modal").classList.contains("hidden");
      this.closeModals();
      this.closePhone();
      if (inspectOpen) {
        this.startPendingRadio();
      }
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
    this.playMainBgm();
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
    const cut = OPENING_CUTS[this.openingIndex];
    const fill = (value) => value.replaceAll("{USER}", this.state.nickname);
    this.openingLine = fill(cut.text);
    this.openingHighlights = cut.highlights.map(fill);
    $("opening-tag").textContent = cut.tag;
    const total = String(OPENING_CUTS.length).padStart(2, "0");
    $("opening-count").textContent = `${String(this.openingIndex + 1).padStart(2, "0")} / ${total}`;
    $("opening-progress").style.width = `${((this.openingIndex + 1) / OPENING_CUTS.length) * 100}%`;
    const el = $("opening-text");
    el.innerHTML = "";
    clearInterval(this.openingTimer);
    let i = 0;
    this.openingTimer = setInterval(() => {
      i += 1;
      el.innerHTML = highlightHtml(this.openingLine, i, this.openingHighlights);
      if (i >= this.openingLine.length) clearInterval(this.openingTimer);
    }, 22);
  }

  advanceOpening() {
    if ($("opening-screen").classList.contains("hidden")) return;
    if ($("opening-text").textContent !== this.openingLine) {
      clearInterval(this.openingTimer);
      $("opening-text").innerHTML = highlightHtml(
        this.openingLine,
        this.openingLine.length,
        this.openingHighlights
      );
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
      if (this.state.freepass || this.endingActive || this.state.flags.endingDone) return;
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
    const time = formatTime(this.state.showtimeMs);
    $("hud-timer-digits").textContent = time;
    $("hud-timer").classList.toggle(
      "is-urgent",
      !this.state.freepass && this.state.showtimeMs <= 5 * 60 * 1000
    );
    $("phone-showtime").textContent = `SHOWTIME ${time}`;
    const done = this.resolvedCount();
    $("hud-crew").innerHTML =
      CHARACTER_ORDER.map((id) => `<i class="${this.state.resolved[id] ? "is-on" : ""}"></i>`).join("") +
      `<b>${done}/${CHARACTER_ORDER.length}</b>`;
    $("btn-freepass-hud").classList.toggle("is-on", Boolean(this.state.freepass));
    $("btn-freepass-hud").querySelector(".hud-freepass-text").textContent = this.state.freepass
      ? "FREEPASS ON"
      : "FREEPASS";
  }

  renderRoom() {
    const room = getRoom(this.state.roomId);
    $("scene-bg").src = room.bg;
    $("scene-bg").alt = room.name;
    $("scene-backdrop").style.backgroundImage = `url("${room.bg}")`;
    const layer = $("hotspot-layer");
    layer.innerHTML = "";
    room.hotspots.forEach((spot) => {
      if (spot.type === "pickup" && this.state.picked[spot.itemId]) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot";
      btn.dataset.id = spot.id;
      const label = document.createElement("span");
      label.className = "hotspot-label";
      label.textContent = spot.label;
      btn.appendChild(label);

      let src = spot.src;
      if (spot.type === "character") {
        btn.classList.add("is-character");
        const character = CHARACTERS[spot.characterId];
        const ready = this.state.resolved[character.id];
        src = ready ? character.sd.ready : character.sd.trouble;
      }
      if (spot.type === "goto") {
        btn.classList.add("is-nav");
        const sticker = document.createElement("span");
        sticker.className = "nav-sticker";
        sticker.textContent = spot.label;
        btn.appendChild(sticker);
      } else if (src) {
        const figure = document.createElement("span");
        figure.className = "hotspot-figure";
        const img = document.createElement("img");
        img.src = src;
        img.alt = spot.label;
        img.addEventListener("error", () => {
          figure.remove();
          btn.classList.add("is-zone");
        });
        figure.appendChild(img);
        btn.appendChild(figure);
      } else {
        btn.classList.add("is-zone");
      }
      applyHotspotLayout(btn, spot);
      if (spot.alphaHit) {
        btn.classList.add("is-alpha");
        btn.addEventListener("pointermove", (event) => {
          btn.classList.toggle("is-hot", this.hitsOpaquePixel(btn, event));
        });
        btn.addEventListener("pointerleave", () => btn.classList.remove("is-hot"));
      }
      btn.addEventListener("click", (event) => {
        if (this.debug?.consumeClick()) return;
        if (spot.alphaHit && event.detail !== 0 && !this.hitsOpaquePixel(btn, event)) {
          this.forwardHotspotClick(btn, event);
          return;
        }
        this.onHotspot(spot);
      });
      layer.appendChild(btn);
    });
    this.debug?.attach(room);
    this.renderHud();
    requestAnimationFrame(() => this.centerScene());
    if (
      room.id === "stage" &&
      this.resolvedCount() === CHARACTER_ORDER.length &&
      !this.state.flags.endingDone &&
      !this.endingActive
    ) {
      this.startEnding();
    }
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

  hitsOpaquePixel(btn, event) {
    const img = btn.querySelector("img");
    if (!img?.naturalWidth || !img.naturalHeight) return true;
    const rect = img.getBoundingClientRect();
    const scale = Math.min(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const left = rect.left + (rect.width - drawW) / 2;
    const top = rect.bottom - drawH;
    if (event.clientX < left || event.clientX > left + drawW || event.clientY < top || event.clientY > top + drawH) {
      return false;
    }
    const px = Math.min(img.naturalWidth - 1, Math.max(0, Math.floor((event.clientX - left) / scale)));
    const py = Math.min(img.naturalHeight - 1, Math.max(0, Math.floor((event.clientY - top) / scale)));
    return this.sampleAlpha(img, px, py) > 24;
  }

  sampleAlpha(img, x, y) {
    let entry = this.alphaCache.get(img.currentSrc || img.src);
    if (!entry || entry.w !== img.naturalWidth || entry.h !== img.naturalHeight) {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      entry = {
        w: canvas.width,
        h: canvas.height,
        data: ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      };
      this.alphaCache.set(img.currentSrc || img.src, entry);
    }
    return entry.data[(y * entry.w + x) * 4 + 3];
  }

  forwardHotspotClick(btn, event) {
    btn.style.pointerEvents = "none";
    const under = document.elementFromPoint(event.clientX, event.clientY);
    btn.style.pointerEvents = "";
    const next = under?.closest?.(".hotspot");
    if (!next || next === btn) return;
    next.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        clientX: event.clientX,
        clientY: event.clientY,
        detail: event.detail,
      })
    );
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
        item_honey_tea:
          "보온 포트에서 김이 모락모락 나는 [꿀생강차]를 머그컵에 따랐다. 달달하고 알싸한 향이 난다.",
        item_americano:
          "에스프레소 머신에서 갓 뽑아낸 진한 [블랙 아메리카노]를 테이크아웃 컵에 담았다. 잠이 확 깰 만큼 쓰다.",
        item_espresso:
          "데미타세 잔에 갓 추출한 진한 [에스프레소]를 챙겼다. 크레마가 짙게 올라와 있다.",
        item_water:
          "카운터 구석에 놓여 있던 [미지근한 생수]를 챙겼다. 제인 도한테 이걸 그대로 줬다간 던질 것 같다.",
        item_ice: "제빙기에서 [얼음]을 가득 퍼 왔다.",
        item_energy:
          "냉장고에서 고카페인 [에너지 드링크] 캔을 챙겼다. 한 모금만 마셔도 심장이 글리치 날 것 같은 비주얼이다.",
        item_jelly: "스낵 바구니에서 새콤달콤한 [신맛 젤리] 봉지를 집었다.",
        item_usb:
          "믹싱 콘솔 옆 케이블 더미 사이에 형광 스티커가 붙은 [비트 USB]가 아무렇게나 던져져 있다. 오늘 무대 MR이 들어 있는 모양이다.",
        item_inear:
          "장비 케이스 옆 바닥에 굴러다니는 흰색 [인이어]를 주웠다. 아까 누군가 성질내다 떨어뜨린 모양이다.",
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
    if (spot.openArchive) {
      this.openArchiveFromObject(spot);
      return;
    }
    if (spot.type === "inspect" || spot.type === "egg") {
      this.openInspect(spot);
    }
  }

  openArchiveFromObject(spot) {
    if (spot.text) this.pushLog(spot.text);
    this.save();
    this.archiveFilter = spot.openArchive;
    this.openPhone("archive");
  }

  openInspect(spot) {
    $("inspect-art").src = spot.inspectSrc || spot.src || "";
    $("inspect-art").classList.toggle("hidden", !(spot.inspectSrc || spot.src));
    let text = spot.text || `${josa(spot.label, "을/를")} 살펴봤다.`;
    if (spot.id === "console") {
      const found =
        this.state.picked.item_cassette || this.state.inventory.includes("item_cassette");
      if (!found) {
        this.giveItem("item_cassette", true);
        this.state.picked.item_cassette = true;
        this.pushLog(spot.text);
        this.toast("콘솔 뒤 장비 랙에서 [낡은 데모 카세트]를 발견했다.");
        $("inspect-art").src = "./assets/items/item_cassette.webp";
        $("inspect-art").classList.remove("hidden");
      } else {
        text = spot.repeatText || spot.text;
      }
      this.save();
      this.renderInventory();
    }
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
      if (spot.radioScene) this.pendingRadio = true;
      if (spot.text) {
        text = !first && spot.repeatText ? spot.repeatText : spot.text;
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
      recipe.line || `조합 성공! [${itemA}] + [${itemB}] → [${result}] 완성.`;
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
    if (characterId === "kayo") return kayoScript;
    if (characterId === "jaeone") return jaeoneScript;
    if (characterId === "janedoe") return janedoeScript;
    if (characterId === "lilsoda") return lilsodaScript;
    if (characterId === "nafi") return nafiScript;
    if (characterId === "error") return errorScript;
    return comingSoonScript(CHARACTERS[characterId]);
  }

  startDialogue(characterId, nodeId) {
    const script = this.scriptFor(characterId);
    nodeId = nodeId || script.start(this.state);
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
    if (this.dialogue.ending) {
      $("btn-present").classList.add("hidden");
      this.dialogue.lineIndex = 0;
      $("choice-list").innerHTML = "";
      $("dialogue").classList.remove("has-choices");
      this.showLine();
      return;
    }
    const character = CHARACTERS[this.dialogue.characterId];
    $("name-tag").textContent = character.name;
    $("name-tag").style.borderBottomColor = character.accent;
    $("btn-present").classList.toggle("hidden", Boolean(node.hidePresent));
    this.setStanding(node.standing || "default");
    this.dialogue.lineIndex = 0;
    $("choice-list").innerHTML = "";
    $("dialogue").classList.remove("has-choices");
    $("btn-present").disabled = false;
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
    const img = $("standing-art");
    if (!character) return;
    img.alt = character.name;
    const src = this.dialogue?.ending
      ? character.standing[pose] || character.standing.resolved || character.sd.ready || character.sd.trouble
      : standingSrc(character, pose);
    img.src = src;
    img.onerror = () => {
      img.src = this.dialogue?.ending ? character.sd.ready || character.sd.trouble : character.sd.trouble;
    };
  }

  fillText(text) {
    return text.replaceAll("{USER}", this.state.nickname);
  }

  showLine() {
    const node = this.currentNode();
    const line = node.lines[this.dialogue.lineIndex];
    if (line.characterId) {
      this.dialogue.characterId = line.characterId;
      const character = CHARACTERS[line.characterId];
      $("name-tag").textContent = character.name;
      $("name-tag").style.borderBottomColor = character.accent;
      if (!this.dialogue.ending) $("standing-layer").classList.remove("hidden");
    }
    if (line.hideStanding || this.dialogue.ending) $("standing-layer").classList.add("hidden");
    if (this.dialogue.ending) this.showEndingArt(line.characterId || null);
    else if (line.standing) this.setStanding(line.standing);
    if (line.speaker) {
      $("name-tag").textContent = line.speaker;
      $("name-tag").style.borderBottomColor = "var(--punk-pink)";
    }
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
    if (!this.dialogue || this.endingBusy) return;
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
    if (last.effect === "playSloozSign" || last.effect === "playSign") {
      this.save();
      return;
    }
    if (last.effect === "endingStageFlash") {
      this.playStageFlash(() => {
        this.dialogue.nodeId = last.next;
        this.showNode();
        this.save();
      });
      return;
    }
    if (last.effect === "endingClimax") {
      this.playEndingClimax();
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
    if (this.dialogue.presenting) this.togglePresent();
    $("dialogue").classList.add("has-choices");
    $("btn-present").disabled = true;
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
    $("btn-present").classList.toggle("is-on", this.dialogue.presenting);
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
    $("btn-present").classList.remove("is-on");
    $("present-tray").classList.add("hidden");
    if (itemId === "item_cereal" && this.dialogue.characterId === "slooz") {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_cereal");
      this.renderInventory();
    }
    if (
      itemId === "item_honey_tea" &&
      this.dialogue.characterId === "kayo" &&
      !this.state.resolved.kayo
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_honey_tea");
      this.renderInventory();
    }
    if (
      itemId === "item_americano" &&
      this.dialogue.characterId === "jaeone" &&
      !this.state.resolved.jaeone
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_americano");
      this.renderInventory();
    }
    if (
      this.dialogue.characterId === "janedoe" &&
      itemId === "item_ice_water" &&
      !this.state.resolved.janedoe &&
      (this.state.flags.janedoeStep || 0) < 1
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_ice_water");
      this.state.flags.janedoeStep = 1;
      this.renderInventory();
    }
    if (
      this.dialogue.characterId === "lilsoda" &&
      itemId === "item_blue_soda" &&
      !this.state.resolved.lilsoda &&
      !this.state.flags.lilsodaReady
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_blue_soda");
      this.state.flags.lilsodaReady = true;
      this.renderInventory();
    }
    if (
      this.dialogue.characterId === "nafi" &&
      itemId === "item_espresso" &&
      !this.state.resolved.nafi &&
      !this.state.flags.nafiReady
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_espresso");
      this.state.flags.nafiReady = true;
      this.renderInventory();
    }
    if (
      this.dialogue.characterId === "janedoe" &&
      itemId === "item_inear" &&
      !this.state.resolved.janedoe &&
      (this.state.flags.janedoeStep || 0) >= 1 &&
      (this.state.flags.janedoeStep || 0) < 2
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_inear");
      this.state.flags.janedoeStep = 2;
      this.renderInventory();
    }
    if (
      this.dialogue.characterId === "error" &&
      itemId === "item_dopamine_set" &&
      !this.state.resolved.error &&
      (this.state.flags.errorStep || 0) < 1
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_dopamine_set");
      this.state.flags.errorStep = 1;
      this.renderInventory();
    }
    if (
      this.dialogue.characterId === "error" &&
      itemId === "item_usb" &&
      !this.state.resolved.error &&
      (this.state.flags.errorStep || 0) >= 1 &&
      (this.state.flags.errorStep || 0) < 2
    ) {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_usb");
      this.state.flags.errorStep = 2;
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
    if (effect === "playSloozSign" || effect === "playSign") {
      this.signContinue = "sign_after";
      this.playSign(CHARACTERS[this.dialogue.characterId]);
    }
    if (effect === "resolveSlooz") this.resolveCharacter("slooz", { skipSign: true });
    if (effect === "resolveKayo") this.resolveCharacter("kayo", { skipSign: true });
    if (effect === "resolveJaeone") this.resolveCharacter("jaeone", { skipSign: true });
    if (effect === "resolveJaneDoe") this.resolveCharacter("janedoe", { skipSign: true });
    if (effect === "resolveLilsoda") this.resolveCharacter("lilsoda", { skipSign: true });
    if (effect === "resolveNafi") this.resolveCharacter("nafi", { skipSign: true });
    if (effect === "resolveError") this.resolveCharacter("error", { skipSign: true });
    if (effect === "errorCassetteEgg") this.notePrequel("easyMessPresented");
    if (effect === "janedoeRibbonEgg") this.notePrequel("lilkellyPresented");
    if (effect === "kayoBizcardEgg") this.notePrequel("jarymanePresented");
    if (effect === "jaeoneRadioEgg") this.notePrequel("mrsevePresented");
    if (effect === "sloozCdEgg") this.notePrequel("m8bnotPresented");
    if (effect === "sloozTakeCassette") {
      this.state.inventory = this.state.inventory.filter((id) => id !== "item_cassette");
      this.renderInventory();
    }
    this.save();
  }

  notePrequel(flag) {
    if (this.state.eggs[flag]) return;
    this.state.eggs[flag] = true;
    const found = [
      "m8bnotPresented",
      "jarymanePresented",
      "mrsevePresented",
      "lilkellyPresented",
      "easyMessPresented",
    ].filter((id) => this.state.eggs[id]).length;
    const line = `프리퀄 이스터에그 발견! ${found}/5`;
    this.pushLog(line);
    this.toast(line);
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
    const signature = signatureFor(character.id);
    $("sign-title").textContent = character.name;
    const svg = $("sign-svg");
    svg.setAttribute("viewBox", signature.viewBox);
    svg.setAttribute("fill", "none");
    svg.innerHTML = `<g>${signaturePathMarkup(character.id)}</g>`;
    $("sign-modal").classList.remove("hidden");
    animateSignature(svg);
  }

  endDialogue() {
    this.dialogue = null;
    $("dialogue").classList.add("hidden");
    $("standing-layer").classList.add("hidden");
    $("deck-talk").classList.add("hidden");
    $("game-screen").classList.remove("is-talking");
    this.state.selected = [];
    $("choice-list").innerHTML = "";
    $("dialogue").classList.remove("has-choices");
    $("btn-present").disabled = false;
    $("btn-present").classList.remove("is-on", "hidden");
    $("present-tray").classList.add("hidden");
    this.save();
    this.renderRoom();
  }

  openMap() {
    if (this.endingActive) {
      this.toast("무대 큐가 떨어지기 전까지는 백사이드에 남아 있어.");
      return;
    }
    const grid = $("map-grid");
    grid.innerHTML = "";
    MAP_ROOMS.forEach((room) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-tile";
      if (this.state.roomId === room.id || (this.state.roomId === "bar" && room.id === "lounge")) {
        btn.classList.add("is-here");
      }
      const full = ROOMS[room.id] || room;
      if (full.bg) btn.style.backgroundImage = `url("${full.bg}")`;
      const locked = room.id === "stage" && this.resolvedCount() < CHARACTER_ORDER.length;
      const flag = btn.classList.contains("is-here")
        ? '<span class="map-flag">HERE</span>'
        : locked
          ? `<span class="map-flag is-lock">LOCK ${this.resolvedCount()}/7</span>`
          : "";
      btn.innerHTML = `${flag}<span class="map-code">${escapeHtml(room.short)}</span><span class="map-name">${escapeHtml(room.name)}</span>`;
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
    if (this.endingActive && !$("ending-card").classList.contains("hidden")) {
      this.toast("엔딩 카드에서 패스를 확인하거나 백스테이지로 돌아가 줘.");
      return;
    }
    if (this.endingActive) {
      this.toast("무대 큐가 떨어지기 전까지는 백사이드에 남아 있어.");
      return;
    }
    this.phoneTab = tab;
    document.querySelectorAll(".phone-tab").forEach((btn) => {
      btn.classList.toggle("is-on", btn.dataset.tab === tab);
    });
    $("phone-overlay").classList.remove("hidden");
    document.body.classList.add("phone-open");
    this.renderPhone();
  }

  closePhone() {
    this.closeArchiveLightbox();
    $("phone-overlay").classList.add("hidden");
    document.body.classList.remove("phone-open");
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
    if (this.phoneTab === "archive") this.bindArchive();
  }

  passSerial() {
    return `KT-100K-${String(hashString(this.state.nickname) % 100000).padStart(5, "0")}`;
  }

  signedCount() {
    return CHARACTER_ORDER.filter((id) => this.state.signs[id]).length;
  }

  passHtml() {
    const slots = CHARACTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      const name = `<span class="lam-slot-name">${escapeHtml(character.name)}</span>`;
      if (!this.state.signs[id]) return `<div class="lam-slot is-lock">${name}</div>`;
      const signature = signatureFor(id);
      return `<div class="lam-slot">${name}<svg viewBox="${signature.viewBox}" fill="none" preserveAspectRatio="xMidYMid meet">${signaturePathMarkup(id)}</svg></div>`;
    }).join("");
    const signed = this.signedCount();
    const holo = `<div class="lam-slot lam-holo"><strong>100K</strong><span>${
      signed === CHARACTER_ORDER.length ? "ALL CLEAR" : "BACKSTAGE"
    }</span></div>`;
    const bars = barcodeBars(this.state.nickname)
      .map((w, i) => `<i style="width:${w}px;${i % 7 === 3 ? "margin-right:2px" : ""}"></i>`)
      .join("");
    return `
      <p class="phone-section-title">STAFF PASS <b>${signed}/${CHARACTER_ORDER.length}</b></p>
      <div class="lam-pass">
        <span class="lam-hole" aria-hidden="true"></span>
        <div class="lam-head">
          <img class="lam-logo" src="./assets/ui/logo_compact.png" alt="힙여필" />
          <div class="lam-info">
            <span class="lam-badge">ALL-ACCESS VIP PASS</span>
            <p class="lam-event">국힙은 여친이 필요해 ♡ 100K BACKSTAGE</p>
            <p class="lam-staff">STAFF : <b>${escapeHtml(this.state.nickname)}</b></p>
          </div>
        </div>
        <div class="lam-code">
          <div class="lam-barcode" aria-hidden="true">${bars}</div>
          <div class="lam-serial">${this.passSerial()}<br />AREA · ALL</div>
        </div>
        <div class="lam-grid">${slots}${holo}</div>
        <div class="lam-foot"><span>SIGNED <b>${signed}/${CHARACTER_ORDER.length}</b></span><span>VALID · SHOWTIME ONLY</span></div>
      </div>
      <button id="btn-save-pass" class="btn btn-pink pass-save" type="button">PNG 저장</button>
    `;
  }

  musicHtml() {
    const open = CHARACTER_ORDER.filter((id) => this.state.music[id]).length;
    return `<p class="phone-section-title">SOLO TRACKS <b>${open}/${CHARACTER_ORDER.length}</b></p>
      <div class="music-list">${CHARACTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      const unlocked = this.state.music[id];
      const playing = this.playingId === id ? "is-playing" : "";
      return `<div class="music-row ${unlocked ? playing : "is-lock"}" data-row="${id}">
        <span class="music-disc" aria-hidden="true"></span>
        <div class="music-meta">
          <strong>${escapeHtml(character.name)}</strong>
          <span>${unlocked ? escapeHtml(character.music.title) : "LOCKED"}</span>
        </div>
        ${unlocked ? `<button class="music-play" data-play="${id}" type="button">${this.playingId === id ? "STOP" : "PLAY"}</button>` : ""}
      </div>`;
    }).join("")}</div>`;
  }

  isArchiveResolved(id) {
    return Boolean(this.state.freepass || this.state.resolved[id] || this.state.archive[id]);
  }

  archiveHtml() {
    const seriesList = seriesForFilter(this.archiveFilter);
    const items = seriesList.flatMap((series) => series.items);
    const open = items.filter((item) => itemUnlocked(item, (id) => this.isArchiveResolved(id))).length;
    const chips = ARCHIVE_FILTERS.map(
      (filter) =>
        `<button class="archive-chip ${this.archiveFilter === filter ? "is-on" : ""}" data-archive-filter="${filter}" type="button">${filter}</button>`
    ).join("");
    const sections = seriesList.map((series) => this.archiveSeriesHtml(series)).join("");
    return `<p class="phone-section-title">ARCHIVE <b>${open}/${items.length}</b></p>
      <div class="archive-filters" role="tablist" aria-label="아카이브 필터">${chips}</div>
      ${sections}`;
  }

  archiveSeriesHtml(series) {
    const tiles = series.items.map((item) => this.archiveTileHtml(series, item)).join("");
    const description = series.description
      ? `<p class="archive-series-desc">${escapeHtml(series.description)}</p>`
      : "";
    return `<section class="archive-series">
      <p class="archive-series-head"><span>${escapeHtml(series.badge)}</span>${escapeHtml(series.title)}</p>
      ${description}
      <div class="archive-grid is-${escapeHtml(series.aspect)}">${tiles}</div>
    </section>`;
  }

  archiveTileHtml(series, item) {
    const unlocked = itemUnlocked(item, (id) => this.isArchiveResolved(id));
    const subtitle = item.subtitle
      ? `<span class="archive-sub">${escapeHtml(item.label)} · ${escapeHtml(item.subtitle)}</span>`
      : "";
    const story = item.desc ? `<span class="archive-story">STORY</span>` : "";
    if (!unlocked) {
      return `<article class="archive-tile is-lock is-${escapeHtml(series.aspect)}">
        <div class="archive-lock">
          <strong>LOCKED</strong>
          <span>${escapeHtml(unlockHint(item))}</span>
        </div>
      </article>`;
    }
    const fallbackSub = item.subtitle
      ? `<span class="archive-fallback-badge">${escapeHtml(item.subtitle)}</span>`
      : "";
    return `<button class="archive-tile is-open is-${escapeHtml(series.aspect)}" type="button" data-series="${escapeHtml(series.id)}" data-item="${escapeHtml(item.id)}">
      <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.label)}" />
      <span class="archive-fallback">
        <span class="archive-fallback-kicker">COMING SOON — IMAGE UPDATING</span>
        <strong>${escapeHtml(item.label)}</strong>
        ${fallbackSub}
      </span>
      ${story}
      ${subtitle}
    </button>`;
  }

  bindArchive() {
    const body = $("phone-body");
    body.querySelectorAll("[data-archive-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.archiveFilter = btn.dataset.archiveFilter;
        this.renderPhone();
      });
    });
    body.querySelector(".archive-chip.is-on")?.scrollIntoView({ inline: "nearest", block: "nearest" });
    body.querySelectorAll(".archive-tile.is-open").forEach((tile) => {
      const img = tile.querySelector("img");
      const markReady = () => {
        tile.classList.add("is-ready");
        tile.classList.remove("is-missing");
      };
      const markMissing = () => {
        tile.classList.add("is-missing");
        tile.classList.remove("is-ready");
        img?.remove();
      };
      if (!img) {
        markMissing();
        return;
      }
      img.addEventListener("load", markReady);
      img.addEventListener("error", markMissing);
      if (img.complete) {
        if (img.naturalWidth > 0) markReady();
        else markMissing();
      }
      tile.addEventListener("click", () => {
        if (!tile.classList.contains("is-ready")) return;
        this.openArchiveLightbox(tile.dataset.series, tile.dataset.item);
      });
    });
  }

  readyArchiveItems(series) {
    return series.items.filter((item) => {
      if (!itemUnlocked(item, (id) => this.isArchiveResolved(id))) return false;
      const tile = $("phone-body").querySelector(
        `.archive-tile[data-series="${series.id}"][data-item="${item.id}"]`
      );
      return Boolean(tile?.classList.contains("is-ready"));
    });
  }

  openArchiveLightbox(seriesId, itemId) {
    const series = seriesById(seriesId);
    if (!series) return;
    const ready = this.readyArchiveItems(series);
    const index = ready.findIndex((item) => item.id === itemId);
    if (index < 0) return;
    this.lightbox = { seriesId, ids: ready.map((item) => item.id), index };
    this.renderArchiveLightbox();
    $("archive-lightbox").classList.remove("hidden");
  }

  renderArchiveLightbox() {
    if (!this.lightbox) return;
    const series = seriesById(this.lightbox.seriesId);
    const item = series?.items.find((entry) => entry.id === this.lightbox.ids[this.lightbox.index]);
    if (!series || !item) {
      this.closeArchiveLightbox();
      return;
    }
    const img = $("archive-lb-img");
    img.src = item.src;
    img.alt = item.label;
    $("archive-lb-series").textContent = `[${series.badge}] ${series.title}`;
    $("archive-lb-name").textContent = item.label;
    const subtitle = $("archive-lb-sub");
    subtitle.textContent = item.subtitle || "";
    subtitle.classList.toggle("hidden", !item.subtitle);
    const desc = $("archive-lb-desc");
    desc.textContent = item.desc || "";
    desc.classList.toggle("hidden", !item.desc);
    $("archive-lightbox").classList.toggle("has-desc", Boolean(item.desc));
    $("archive-lb-download").dataset.filename = downloadName(series, item);
    const many = this.lightbox.ids.length > 1;
    $("archive-lb-prev").classList.toggle("hidden", !many);
    $("archive-lb-next").classList.toggle("hidden", !many);
  }

  stepArchiveLightbox(delta) {
    if (!this.lightbox || this.lightbox.ids.length < 2) return;
    const count = this.lightbox.ids.length;
    this.lightbox.index = (this.lightbox.index + delta + count) % count;
    this.renderArchiveLightbox();
  }

  closeArchiveLightbox() {
    this.lightbox = null;
    $("archive-lightbox")?.classList.add("hidden");
    $("archive-lightbox")?.classList.remove("has-desc");
    const img = $("archive-lb-img");
    if (img) img.removeAttribute("src");
  }

  async downloadArchiveItem() {
    if (!this.lightbox) return;
    const series = seriesById(this.lightbox.seriesId);
    const item = series?.items.find((entry) => entry.id === this.lightbox.ids[this.lightbox.index]);
    if (!series || !item) return;
    try {
      const response = await fetch(item.src);
      if (!response.ok) throw new Error("missing");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadName(series, item);
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      this.toast("이미지를 저장할 수 없어.");
    }
  }

  logHtml() {
    const found = EGG_IDS.filter((id) => this.state.eggs[id]).length;
    const rows = this.state.log
      .slice()
      .reverse()
      .map((line) => `<div class="log-row">${escapeHtml(line)}</div>`)
      .join("");
    return `<p class="phone-section-title">EASTER EGG <b>${found}/4</b></p><div class="log-list">${rows || "<div class='log-row'>아직 기록 없음</div>"}</div>`;
  }

  playTrack(id) {
    if (!this.state.music[id]) return;
    if (this.playingId === id && this.audioMode === "solo") {
      this.playMainBgm();
      return;
    }
    this.switchAudio(CHARACTERS[id].music.src, { mode: "solo", id, loop: false });
  }

  playMainBgm() {
    if (this.audioMode === "main" && !this.audio.paused) return;
    this.switchAudio(MAIN_BGM, { mode: "main", id: null, loop: true });
  }

  fadeVolume(player, to, token) {
    const from = player.volume;
    const started = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        if (token !== this.fadeToken) {
          resolve(false);
          return;
        }
        const t = Math.min(1, (now - started) / FADE_MS);
        player.volume = from + (to - from) * t;
        if (t < 1) requestAnimationFrame(step);
        else resolve(true);
      };
      requestAnimationFrame(step);
    });
  }

  async switchAudio(src, { mode, id, loop }) {
    const token = ++this.fadeToken;
    const outgoing = this.audio;
    const incoming = outgoing === this.idleAudio ? $("bgm-player") : this.idleAudio;
    incoming.pause();
    incoming.src = encodeURI(src);
    incoming.loop = loop;
    incoming.volume = 0;
    this.playingId = id;
    this.audioMode = mode;
    if (this.phoneTab === "music") this.renderPhone();
    const started = incoming.play();
    try {
      await started;
    } catch {
      if (token !== this.fadeToken) return;
      this.playingId = null;
      this.audioMode = null;
      this.toast("음악을 재생할 수 없어. 화면을 한 번 눌러 줘.");
      if (this.phoneTab === "music") this.renderPhone();
      return;
    }
    if (token !== this.fadeToken) {
      incoming.pause();
      return;
    }
    if (!outgoing.paused) {
      const faded = await this.fadeVolume(outgoing, 0, token);
      if (!faded) return;
      outgoing.pause();
    }
    if (token !== this.fadeToken) return;
    this.audio = incoming;
    this.idleAudio = outgoing;
    await this.fadeVolume(incoming, 1, token);
  }

  async downloadPass() {
    const canvas = $("pass-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const DISPLAY = '"Space Grotesk", "Pretendard Variable", sans-serif';
    const BODY = '"Pretendard Variable", Pretendard, sans-serif';
    const MONO = '"JetBrains Mono", monospace';
    await Promise.all([
      document.fonts?.load(`700 40px ${DISPLAY}`),
      document.fonts?.load(`700 40px ${BODY}`),
      document.fonts?.load(`800 40px ${MONO}`),
    ]).catch(() => {});
    const logo = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = "./assets/ui/logo_compact.png";
    });

    const round = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    };

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0E0E11";
    ctx.fillRect(0, 0, W, H);

    const card = { x: 70, y: 70, w: W - 140, h: H - 140 };
    const grad = ctx.createLinearGradient(card.x, card.y, card.x + card.w, card.y + card.h);
    grad.addColorStop(0, "#1D1D26");
    grad.addColorStop(0.62, "#0E0E11");
    round(card.x, card.y, card.w, card.h, 44);
    ctx.fillStyle = grad;
    ctx.fill();
    const glow = ctx.createRadialGradient(card.x + card.w * 0.85, card.y + 80, 0, card.x + card.w * 0.85, card.y + 80, 420);
    glow.addColorStop(0, "rgba(255,79,154,0.28)");
    glow.addColorStop(1, "rgba(255,79,154,0)");
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#34343F";
    ctx.stroke();

    round(W / 2 - 90, card.y + 30, 180, 32, 16);
    ctx.fillStyle = "#050507";
    ctx.fill();
    ctx.strokeStyle = "#34343F";
    ctx.stroke();

    const pad = card.x + 50;
    const headY = card.y + 110;
    round(pad, headY, 150, 150, 26);
    ctx.fillStyle = "#F6F6F2";
    ctx.fill();
    if (logo) ctx.drawImage(logo, pad + 8, headY + 8, 134, 134);

    const infoX = pad + 180;
    ctx.fillStyle = "#FF4F9A";
    ctx.fillRect(infoX, headY + 6, 380, 46);
    ctx.fillStyle = "#0E0E11";
    ctx.font = `700 26px ${DISPLAY}`;
    ctx.textBaseline = "middle";
    ctx.fillText("ALL-ACCESS VIP PASS", infoX + 14, headY + 30);
    ctx.fillStyle = "#F6F6F2";
    ctx.font = `700 30px ${BODY}`;
    ctx.fillText("국힙은 여친이 필요해 ♡ 100K", infoX, headY + 88);
    ctx.fillStyle = "#A0A0AA";
    ctx.font = `800 26px ${MONO}`;
    ctx.fillText("STAFF : ", infoX, headY + 132);
    ctx.fillStyle = "#F6F6F2";
    ctx.fillText(this.state.nickname, infoX + ctx.measureText("STAFF : ").width, headY + 132);

    const codeY = headY + 190;
    round(pad, codeY, card.w - 100, 120, 14);
    ctx.fillStyle = "#F6F6F2";
    ctx.fill();
    let bx = pad + 24;
    const barLimit = pad + card.w - 124 - 250;
    ctx.fillStyle = "#0E0E11";
    barcodeBars(this.state.nickname, 80).forEach((w, i) => {
      if (bx + w * 3 > barLimit) return;
      ctx.fillRect(bx, codeY + 22, w * 3, 76);
      bx += w * 3 + 3 + (i % 7 === 3 ? 4 : 0);
    });
    ctx.textAlign = "right";
    ctx.font = `800 24px ${MONO}`;
    ctx.fillText(this.passSerial(), pad + card.w - 124, codeY + 46);
    ctx.fillText("AREA · ALL", pad + card.w - 124, codeY + 80);
    ctx.textAlign = "left";

    const gridY = codeY + 160;
    const gap = 20;
    const cellW = (card.w - 100 - gap) / 2;
    const cellH = 150;
    const cells = [...CHARACTER_ORDER, "__holo"];
    cells.forEach((id, index) => {
      const x = pad + (index % 2) * (cellW + gap);
      const y = gridY + Math.floor(index / 2) * (cellH + gap);
      round(x, y, cellW, cellH, 16);
      if (id === "__holo") {
        const holo = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
        ["#FF9CCC", "#B9F3FF", "#FFD6EF", "#C7B6FF", "#FF7FB8"].forEach((c, i, arr) =>
          holo.addColorStop(i / (arr.length - 1), c)
        );
        ctx.fillStyle = holo;
        ctx.fill();
        ctx.fillStyle = "#0E0E11";
        ctx.textAlign = "center";
        ctx.font = `700 56px ${DISPLAY}`;
        ctx.fillText("100K", x + cellW / 2, y + cellH / 2 - 10);
        ctx.font = `700 20px ${DISPLAY}`;
        ctx.fillText(
          this.signedCount() === CHARACTER_ORDER.length ? "ALL CLEAR" : "BACKSTAGE",
          x + cellW / 2,
          y + cellH / 2 + 38
        );
        ctx.textAlign = "left";
        return;
      }
      const character = CHARACTERS[id];
      const signed = this.state.signs[id];
      ctx.fillStyle = signed ? "#0E0E11" : "#121218";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.setLineDash(signed ? [] : [10, 8]);
      ctx.strokeStyle = signed ? "rgba(255,79,154,0.6)" : "#3A3A46";
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = signed ? "#FF4F9A" : "#6C6C78";
      ctx.font = `800 22px ${MONO}`;
      ctx.fillText(character.name, x + 18, y + 28);
      if (!signed) {
        ctx.save();
        ctx.translate(x + cellW / 2, y + cellH / 2 + 12);
        ctx.rotate(-0.17);
        ctx.fillStyle = "rgba(246,246,242,0.08)";
        ctx.textAlign = "center";
        ctx.font = `700 44px ${DISPLAY}`;
        ctx.fillText("LOCKED", 0, 0);
        ctx.restore();
        return;
      }
      const [, , signW, signH] = signatureFor(id).viewBox.split(" ").map(Number);
      const scale = Math.min((cellW - 20) / signW, (cellH - 34) / signH);
      ctx.save();
      ctx.translate(x + (cellW - signW * scale) / 2, y + 32);
      ctx.scale(scale, scale);
      drawSignature(ctx, id);
      ctx.restore();
    });

    const footY = card.y + card.h - 50;
    ctx.font = `800 22px ${MONO}`;
    ctx.fillStyle = "#A0A0AA";
    ctx.fillText(`SIGNED ${this.signedCount()}/${CHARACTER_ORDER.length}`, pad, footY);
    ctx.textAlign = "right";
    ctx.fillText("VALID · SHOWTIME ONLY", pad + card.w - 100, footY);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    const link = document.createElement("a");
    link.download = `vip-pass-${this.state.nickname}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    this.toast("VIP 패스를 저장했어.");
  }

  startEnding() {
    if (this.endingActive || this.state.flags.endingDone) return;
    if (this.resolvedCount() < CHARACTER_ORDER.length) return;
    this.endingActive = true;
    this.endingBusy = true;
    this.state.showtimeMs = 2000;
    this.renderHud();
    this.closeModals();
    this.closePhone();
    const veil = $("ending-veil");
    veil.classList.remove("hidden", "is-fade", "is-flash");
    veil.classList.add("is-black");
    window.setTimeout(() => {
      veil.classList.add("is-fade");
      window.setTimeout(() => {
        veil.classList.add("hidden");
        veil.classList.remove("is-black", "is-fade");
        this.endingBusy = false;
        this.beginEndingDialogue();
      }, 720);
    }, 480);
  }

  beginEndingDialogue() {
    const script = buildEndingScript(this.state);
    this.dialogue = {
      characterId: "ending",
      script,
      nodeId: script.start(this.state),
      lineIndex: 0,
      presenting: false,
      ending: true,
    };
    $("game-screen").classList.add("is-talking");
    $("dialogue").classList.remove("hidden");
    $("standing-layer").classList.add("hidden");
    $("btn-present").classList.add("hidden");
    this.showNode();
  }

  playStageFlash(done) {
    this.endingBusy = true;
    const flash = $("ending-stage-flash");
    flash.classList.remove("hidden");
    window.setTimeout(() => {
      flash.classList.add("hidden");
      this.endingBusy = false;
      done();
    }, 680);
  }

  playEndingClimax() {
    this.endingBusy = true;
    $("dialogue").classList.add("hidden");
    $("standing-layer").classList.add("hidden");
    $("game-screen").classList.remove("is-talking");
    const veil = $("ending-veil");
    veil.classList.remove("hidden", "is-black", "is-fade");
    veil.classList.add("is-flash");
    this.state.showtimeMs = 0;
    this.renderHud();
    window.setTimeout(() => {
      veil.classList.add("hidden");
      veil.classList.remove("is-flash");
      $("ending-headline").textContent = "100K CELEBRATION — 스테이지는 지금부터!";
      $("ending-sub").textContent = `K-TRACE의 유일하게 성실한 매니저 ${this.state.nickname}, 7명 전원 무대 투입 완료.`;
      $("ending-card").classList.remove("hidden");
      this.endingBusy = false;
    }, 900);
  }

  showEndingArt(characterId) {
    const room = getRoom(this.state.roomId);
    const src = characterId ? `./assets/stage/${characterId}_final.webp` : room.bg;
    $("scene-bg").src = src;
    $("scene-bg").alt = characterId ? CHARACTERS[characterId].name : room.name;
    $("scene-backdrop").style.backgroundImage = `url("${src}")`;
  }

  finishEnding(action) {
    $("ending-card").classList.add("hidden");
    this.endingActive = false;
    this.endingBusy = false;
    this.state.flags.endingDone = true;
    this.state.showtimeMs = 0;
    this.dialogue = null;
    this.showEndingArt(null);
    this.save();
    this.renderHud();
    if (action === "pass") {
      this.openPhone("pass");
      this.downloadPass();
    }
  }

  startPendingRadio() {
    if (!this.pendingRadio || this.dialogue) return;
    this.pendingRadio = false;
    this.startDialogue("jaeone", "radio");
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
