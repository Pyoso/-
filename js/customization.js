export const STORAGE_KEY = "my-courtside-player-v3";
export const USER_STORAGE_KEY = "my-courtside-user-v1";

export const VALID_HAIRSTYLES = ["bang_bob", "bang_long", "nobang_bob", "nobang_long", "slick", "comma"];

export const defaults = {
  name: "홍길동",
  position: "G",
  skin: "#f2c6a5",
  hair: "#3b2a24",
  jersey: "#b9e2cf",
  numberColor: "#594638",
  iris: "#49352e",
  face: "round",
  eyes: "normal",
  brows: "straight",
  nose: "small",
  mouth: "neutral",
  hairStyle: "comma",
  faceWidth: 100,
  jaw: 100,
  eyeGap: 100,
  eyeSize: 100,
  build: "athletic",
  shoulders: 100,
  clavicle: 100,
  chest: 100,
  waist: 100,
  hips: 100,
  torso: 100,
  arms: 100,
  upperArmLen: 100,
  forearmLen: 100,
  thigh: 100,
  calf: 100,
  muscle: 100,
  uniformStyle: "classic",
  blush: "soft",
  expression: "neutral",
  freckles: "off",
  moleSize: 4,
  moleColor: "#523226",
  moles: [],
  number: 0
};

export const userDefaults = {
  userName: "홍길동",
  userCall: "홍길동",
  affinity: 1,
  interactionCount: 0
};

export const ranges = {
  faceWidth: [80, 120],
  jaw: [80, 120],
  eyeGap: [70, 135],
  eyeSize: [75, 130],
  shoulders: [80, 130],
  clavicle: [80, 125],
  chest: [80, 125],
  waist: [75, 125],
  hips: [80, 125],
  torso: [80, 125],
  arms: [75, 130],
  upperArmLen: [85, 120],
  forearmLen: [85, 120],
  thigh: [80, 130],
  calf: [80, 130],
  muscle: [70, 135],
  moleSize: [2, 8]
};

export const clamp = (v, min, max) => {
  const n = Number(v);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
};

export const safeName = (s) => String(s.name || "홍길동").trim().slice(0, 18) || "홍길동";

export function saveState(s) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch (e) {
    // Ignore storage errors
  }
}

export function saveUserState(u) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(u));
  } catch (e) {
    // Ignore storage errors
  }
}

export function loadUserState() {
  const u = { ...userDefaults };
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        u.userName = String(parsed.userName ?? "홍길동").slice(0, 14) || "홍길동";
        u.userCall = String(parsed.userCall ?? u.userName).slice(0, 14) || "홍길동";
        u.affinity = clamp(parsed.affinity ?? 1, 1, 3);
        u.interactionCount = Math.max(0, Math.round(Number(parsed.interactionCount || 0)));
      }
    }
  } catch (e) {
    // Use defaults
  }
  return u;
}

export function hasSavedPlayer() {
  try {
    return Boolean(
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("my-courtside-player-v2") ||
      localStorage.getItem("courtside-sims-roblox")
    );
  } catch (e) {
    return false;
  }
}

function migrateHairStyle(hs) {
  if (VALID_HAIRSTYLES.includes(hs)) return hs;
  const map = {
    m_slick: "slick",
    sport: "slick",
    crop: "slick",
    bald: "slick",
    m_half: "comma",
    twoblock: "comma",
    partperm: "comma",
    asperm: "comma",
    leaf: "comma",
    m_cover: "bang_bob",
    cover: "bang_bob",
    bob: "bang_bob",
    f_bang_short: "bang_bob",
    fullbang: "bang_bob",
    ccurl: "bang_bob",
    f_nobang_short: "nobang_bob",
    layermed: "nobang_bob",
    buildperm: "nobang_bob",
    long: "bang_long",
    f_bang_long: "bang_long",
    f_bang_pony: "bang_long",
    straight: "bang_long",
    seethrough: "bang_long",
    hippie: "bang_long",
    f_nobang_long: "nobang_long",
    f_nobang_pony: "nobang_long",
    hush: "nobang_long",
    layerlong: "nobang_long",
    scurl: "nobang_long"
  };
  return map[hs] || defaults.hairStyle;
}

export function loadState() {
  const s = { ...defaults, moles: [] };
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("my-courtside-player-v2") ||
      localStorage.getItem("courtside-sims-roblox");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.assign(s, parsed);
        s.hairStyle = migrateHairStyle(s.hairStyle);
        delete s.hairGender;
        delete s.femaleBangs;
        delete s.femaleTied;
        delete s.frontHairLength;
        delete s.backHairLength;
        if (!["G", "C", "F"].includes(s.position)) s.position = defaults.position;
        if (typeof s.numberColor !== "string" || !s.numberColor.startsWith("#")) {
          s.numberColor = s.uniformStyle === "light" ? s.jersey : "#ffffff";
        }
        if (!Array.isArray(s.moles)) {
          s.moles = [];
        } else {
          s.moles = s.moles
            .filter((m) => m && typeof m.u === "number" && typeof m.v === "number")
            .map((m) => ({
              u: clamp(m.u, 0.22, 0.78),
              v: clamp(m.v, 0.22, 0.78),
              size: clamp(m.size ?? 4, 2, 8),
              color: typeof m.color === "string" ? m.color : "#523226"
            }));
        }
        s.number = clamp(Math.round(Number(s.number || 0)), 0, 99);
        for (const [k, [min, max]] of Object.entries(ranges)) {
          s[k] = clamp(s[k] ?? defaults[k], min, max);
        }
      }
    }
  } catch (e) {
    // Use defaults
  }
  return s;
}

function contrastRatio(hex1, hex2) {
  const lum = (hex) => {
    const c = hex.replace("#", "");
    const r = parseInt(c.slice(0, 2), 16) / 255;
    const g = parseInt(c.slice(2, 4), 16) / 255;
    const b = parseInt(c.slice(4, 6), 16) / 255;
    const f = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const l1 = lum(hex1);
  const l2 = lum(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function createCustomizationUI(state, userState, { onChange, onToast }) {
  const $ = (id) => document.getElementById(id);
  const pages = Array.from(document.querySelectorAll(".menu-page"));
  let currentStep = 0;
  function setStep(idx) {
    if (!pages.length) return;
    currentStep = ((idx % pages.length) + pages.length) % pages.length;
    pages.forEach((p, i) => {
      p.hidden = i !== currentStep;
    });
    const activePage = pages[currentStep];
    if ($("stepCounter")) {
      $("stepCounter").textContent = `${String(currentStep + 1).padStart(2, "0")}/${String(pages.length).padStart(2, "0")}`;
    }
    if ($("stepTitle") && activePage) {
      $("stepTitle").textContent = activePage.dataset.title || "";
    }
  }

  function nextStep() {
    setStep(currentStep + 1);
  }

  function prevStep() {
    setStep(currentStep - 1);
  }

  if ($("prevStepBtn")) $("prevStepBtn").addEventListener("click", prevStep);
  if ($("nextStepBtn")) $("nextStepBtn").addEventListener("click", nextStep);

  function syncUI() {
    const name = safeName(state);
    const posTag = `[${state.position || "G"}]`;
    if ($("playerName") && $("playerName").value !== state.name) $("playerName").value = state.name;
    if ($("userCallInput") && $("userCallInput").value !== (userState.userCall || "")) {
      $("userCallInput").value = userState.userCall || "";
    }
    if ($("numberInput") && Number($("numberInput").value) !== state.number) $("numberInput").value = state.number;
    if ($("jerseyCustom")) $("jerseyCustom").value = state.jersey;
    if ($("moleColorInput")) $("moleColorInput").value = state.moleColor;
    if ($("previewLabel")) $("previewLabel").textContent = `${name} ${posTag} · #${state.number}`;
    if ($("completeName")) $("completeName").textContent = `${name} ${posTag}`;
    if ($("completeNumber")) $("completeNumber").textContent = `#${state.number}`;
    if ($("playName")) $("playName").textContent = `${name} ${posTag} #${state.number}`;
    if ($("speechName")) $("speechName").textContent = name;

    document.querySelectorAll("[data-prop]").forEach((btn) => {
      const active = String(state[btn.dataset.prop]) === String(btn.dataset.value);
      btn.classList.toggle("selected", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll("[data-slider]").forEach((input) => {
      const key = input.dataset.slider;
      input.value = state[key];
      const out = document.querySelector(`[data-out="${key}"]`);
      if (out) {
        out.textContent = key === "moleSize" ? `${state[key]}px` : `${state[key]}%`;
      }
    });



    // Update top HUD date
    if ($("hudDate")) {
      const now = new Date();
      $("hudDate").textContent = `${now.getMonth() + 1}.${now.getDate()}`;
    }

    // Contrast hint for jersey number color
    const jerseyBg = state.uniformStyle === "light" ? "#fffdf7" : state.jersey;
    const ratio = contrastRatio(jerseyBg, state.numberColor);
    const numHint = $("numberContrastHint");
    if (numHint) {
      numHint.hidden = ratio >= 2.2;
    }

    const moleTools = $("moleTools");
    if (moleTools) moleTools.hidden = state.freckles !== "mole";
    const moleCountLabel = $("moleCountLabel");
    if (moleCountLabel) moleCountLabel.textContent = `점 ${state.moles.length}개`;

    onChange(state);
  }

  document.querySelectorAll("[data-prop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prop = btn.dataset.prop;
      state[prop] = btn.dataset.value;

      if (prop === "build") {
        const buildPresets = {
          slim: { shoulders: 90, clavicle: 92, chest: 88, waist: 84, hips: 90, arms: 85, thigh: 86, calf: 86, muscle: 78 },
          athletic: { shoulders: 102, clavicle: 100, chest: 100, waist: 96, hips: 98, arms: 100, thigh: 102, calf: 100, muscle: 102 },
          muscular: { shoulders: 118, clavicle: 112, chest: 116, waist: 98, hips: 104, arms: 118, thigh: 118, calf: 114, muscle: 126 },
          broad: { shoulders: 124, clavicle: 118, chest: 120, waist: 112, hips: 114, arms: 114, thigh: 116, calf: 112, muscle: 112 }
        };
        const preset = buildPresets[state.build];
        if (preset) Object.assign(state, preset);
      }
      syncUI();
      saveState(state);
    });
  });

  document.querySelectorAll("[data-slider]").forEach((input) => {
    const key = input.dataset.slider;
    const [min, max] = ranges[key] || [0, 135];
    input.addEventListener("input", () => {
      state[key] = clamp(input.value, min, max);
      if (key === "moleSize" && state.moles.length > 0) {
        state.moles[state.moles.length - 1].size = state.moleSize;
      }
      syncUI();
      saveState(state);
    });
  });

  if ($("userCallInput")) {
    $("userCallInput").addEventListener("input", (e) => {
      const val = e.target.value.slice(0, 14);
      userState.userName = val;
      userState.userCall = val;
      saveUserState(userState);
    });
  }

  if ($("moleColorInput")) {
    $("moleColorInput").addEventListener("input", (e) => {
      state.moleColor = e.target.value;
      if (state.moles.length > 0) {
        state.moles[state.moles.length - 1].color = state.moleColor;
      }
      syncUI();
      saveState(state);
    });
  }

  if ($("undoMoleBtn")) {
    $("undoMoleBtn").addEventListener("click", () => {
      if (state.moles.length > 0) {
        state.moles.pop();
        syncUI();
        saveState(state);
        onToast("마지막 점을 지웠어!");
      }
    });
  }

  if ($("clearMolesBtn")) {
    $("clearMolesBtn").addEventListener("click", () => {
      state.moles = [];
      syncUI();
      saveState(state);
      onToast("모든 점을 지웠어!");
    });
  }

  if ($("playerName")) {
    $("playerName").addEventListener("input", (e) => {
      state.name = e.target.value;
      syncUI();
      saveState(state);
    });
  }

  if ($("numberInput")) {
    $("numberInput").addEventListener("input", (e) => {
      state.number = clamp(Math.round(Number(e.target.value || 0)), 0, 99);
      syncUI();
      saveState(state);
    });
  }

  if ($("minus")) {
    $("minus").addEventListener("click", () => {
      state.number = clamp(state.number - 1, 0, 99);
      syncUI();
      saveState(state);
    });
  }

  if ($("plus")) {
    $("plus").addEventListener("click", () => {
      state.number = clamp(state.number + 1, 0, 99);
      syncUI();
      saveState(state);
    });
  }

  if ($("jerseyCustom")) {
    $("jerseyCustom").addEventListener("input", (e) => {
      state.jersey = e.target.value;
      syncUI();
      saveState(state);
    });
  }

  if ($("randomize")) {
    $("randomize").addEventListener("click", () => {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      state.position = pick(["G", "C", "F"]);
      state.skin = pick(["#f2c6a5", "#e4ad86", "#c98760", "#985f43", "#70452f"]);
      state.hair = pick(["#2b221e", "#49352d", "#744c33", "#a8794c", "#c8b392"]);
      state.jersey = pick(["#f5d66f", "#a9dcc5", "#b8e3d2", "#526d5b", "#6ea8d8", "#f3c6aa", "#887563"]);
      state.numberColor = pick(["#ffffff", "#24282e", "#fff8ea", "#f5d66f", "#253752", "#d9535c", "#a9dcc5"]);
      state.iris = pick(["#49352e", "#2b3d54", "#557249", "#696d78"]);
      state.face = pick(["square", "oval", "round", "long"]);
      state.eyes = pick(["normal", "narrow", "round", "smile"]);
      state.brows = pick(["straight", "arched", "thick"]);
      state.nose = pick(["small", "wide", "long"]);
      state.mouth = pick(["neutral", "wide", "smile"]);
      state.hairStyle = pick(VALID_HAIRSTYLES);
      hairTab = state.hairStyle.startsWith("f_") ? "female" : "male";
      state.frontHairLength = Math.floor(20 + Math.random() * 75);
      state.backHairLength = Math.floor(20 + Math.random() * 80);
      state.build = pick(["slim", "athletic", "muscular", "broad"]);
      state.uniformStyle = pick(["classic", "stripe", "light"]);
      state.blush = pick(["off", "soft", "rosy"]);
      state.expression = pick(["neutral", "smile", "cool"]);
      state.number = Math.floor(Math.random() * 100);
      syncUI();
      saveState(state);
      onToast("랜덤 선수 완성!");
    });
  }

  if ($("reset")) {
    $("reset").addEventListener("click", () => {
      Object.assign(state, { ...defaults, moles: [] });
      hairTab = "male";
      syncUI();
      saveState(state);
      onToast("기본 모습으로 초기화!");
    });
  }

  setStep(0);

  return {
    syncUI,
    setStep,
    nextStep,
    prevStep,
    getStep: () => currentStep,
    totalSteps: pages.length
  };
}
