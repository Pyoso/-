import * as THREE from "three";
import { clamp, saveState, saveUserState, safeName, hasSavedPlayer } from "./customization.js";

export function createGameController({ state, userState, sceneCtrl, deviceCtrl, avatar, animator, custUI, toast }) {
  const $ = (id) => document.getElementById(id);

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  let currentScreen = "start";
  let tool = "pet";
  let lastAction = 0;
  let affinityCount = userState?.affinity || 1;
  let interactionCount = userState?.interactionCount || 0;
  let typeTimer = null;
  const lastPickedIdx = {};

  function getCallName() {
    const call = String(userState?.userCall || "").trim();
    if (call) return call;
    const uname = String(userState?.userName || "").trim();
    return uname || "홍길동";
  }

  function pickNonRepeating(category, list) {
    const prev = lastPickedIdx[category];
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === prev) {
      idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    }
    lastPickedIdx[category] = idx;
    return list[idx];
  }

  function buildLines(type) {
    const call = getCallName();
    const pos = ["G", "C", "F"].includes(state.position) ? state.position : "G";
    const tier = affinityCount >= 3 ? "high" : affinityCount === 2 ? "mid" : "low";

    const bank = {
      G: {
        pet: {
          low: [
            "오늘 경기 운영 어땠어? 템포 조절 신경 많이 썼거든.",
            "드리블 감각이 꽤 올라온 것 같아!",
            `${call}! 오늘 경기 보러 와 줘서 고마워.`,
            "오늘 어시스트 꽤 많이 했어!",
            "오늘 패스 타이밍 좋았지?",
            "칭찬받으니까 다음 쿼터도 쌩쌩하게 뛸 수 있겠어!"
          ],
          mid: [
            "오늘 패스 길 잘 보였지? 나도 모르게 감탄했어 ㅋㅋ",
            `${call}, 방금 속공 타이밍 괜찮았어?`,
            "외곽 슛 밸런스가 요즘 아주 잘 잡히고 있어.",
            "상대 수비를 읽는 게 쉽지 않더라.",
            "다음 경기에는 턴오버를 줄여야겠어."
          ],
          high: [
            `${call}! 관중석에서 응원해 줘서 패스가 더 정확했어!`,
            "오늘 3점 슛이랑 어시스트 리듬 둘 다 최고였지?",
            "이거 계속해 줘 ㅋㅋ 스피드 게이지 바로 풀충전되네.",
            `${call} 덕분에 승부처에서도 침착하게 리딩할 수 있었어.`
          ]
        },
        poke: {
          low: [
            "어? 방금 집중하고 있었는데!",
            "가드 반사신경 테스트하는 거야? ㅋㅋ",
            "아, 간지러워! 방금 패스 타이밍 생각 중이었단 말이야.",
            "이거 경기 중에 하면 상대 가드한테 바로 턴오버 나와!"
          ],
          mid: [
            "지금 다음 쿼터 패스 코스 머릿속으로 그리는 중이었어!",
            `${call}, 나 집중 풀리게 하려는 거지 ㅋㅋ`,
            "볼콕 피하는 스텝 밟아볼까?",
            "한쪽만 찌르면 드리블 균형 깨진다구!"
          ],
          high: [
            `${call}! 또 기습 볼콕이네 ㅋㅋ 반응 속도 합격이지?`,
            "경기 끝나자마자 장난부터 치기야?",
            "방금 표정 못 봤지? 완전 깜짝 놀랐다고!",
            "자, 이번엔 내가 먼저 자유투 내기 간다? ㅋㅋ"
          ]
        },
        highfive: {
          low: [
            "나이스! 다음 속공도 맡겨 줘.",
            "짝! 손바닥 소리 경쾌하네.",
            "오늘 경기 템포 진짜 좋았어!",
            "다음에도 코트 위에서 멋지게 리딩할게."
          ],
          mid: [
            "오늘 우리 호흡 완전 잘 맞았는데?",
            `${call}, 승리 기념 하이파이브!`,
            "어시스트 들어갈 때마다 관중석 소리 다 들려.",
            "다음 쿼터도 깔끔하게 운영해 볼게!"
          ],
          high: [
            `${call}, 오늘 응원 덕분에 풀코트 뛰어다녔어!`,
            "짝! 완벽한 타이밍이야.",
            `${call}랑 손 맞대니까 다음 경기도 어시스트 10개 각인데?`,
            "연승 행진 계속 이어가자!"
          ]
        },
        idle: {
          low: [
            "오늘 응원 고마워!",
            "다음 경기 준비도 열심히 해야지.",
            "오늘 컨디션은 나쁘지 않았어.",
            "이번 시즌도 좋은 모습 보여줄게.",
            "요즘 풀업 점퍼 릴리스 속도를 조금 당겨 봤어.",
            "코트 전체를 보는 게 가드의 기본이지!"
          ],
          mid: [
            `${call}! 오늘도 코트 보러 왔네!`,
            "농구화 새로 신고 뛰었는데 스텝이 가볍더라.",
            "가드끼리 패턴 맞추는 연습이 제일 재밌어."
          ],
          high: [
            `${call}, 오늘 3점 슛 감이 유독 좋았어!`,
            "경기장 들어설 때 관중석부터 보게 되더라.",
            `${call}가 챙겨 주니까 체력 훈련도 덜 힘들어.`
          ]
        }
      },
      C: {
        pet: {
          low: [
            "오늘 리바운드는 내가 다 잡았지!",
            "골밑 싸움은 역시 쉽지 않아.",
            "오늘 리바운드 하나라도 더 잡으려고 끝까지 뛰었어.",
            `${call}! 응원해 줘서 골밑에서 힘이 더 났어.`,
            "스크린 제대로 걸어줬을 때가 제일 뿌듯해."
          ],
          mid: [
            "블록 하나 제대로 성공했어!",
            "다음 경기에도 리바운드 많이 잡아볼게.",
            `${call}, 골밑 박스아웃 탄탄하게 잘 됐지?`,
            "웨이트 훈련한 보람이 제대로 느껴지는 경기였어.",
            "리바운드 잡아내면 팀 전체 분위기가 살아나더라."
          ],
          high: [
            `${call}! 든든하게 응원해 줘서 골밑이 안 밀렸어!`,
            "오늘 더블더블 기록 노려볼 만했는데 아쉽다 ㅋㅋ",
            "피지컬 컨디션 오늘 완전 최상급이야!",
            `${call}가 인정해 주니까 림 지키는 맛이 나네.`
          ]
        },
        poke: {
          low: [
            "잠깐, 나 지금 리바운드 생각 중이었어!",
            "어? 골밑 버티기 연습 중인데 갑자기 볼콕이야 ㅋㅋ",
            "피지컬은 단단한데 볼은 생각보다 말랑하지?",
            "이거 파울 콜 불려야 하는 거 아니야? ㅋㅋ"
          ],
          mid: [
            "블록 타이밍 잡듯이 볼콕도 막아볼까?",
            `${call}, 나 긴장 풀어주려고 장난치는 거지?`,
            "아, 간지러워! 팔 올려서 림 막는 것보다 어렵네.",
            "센터한테 기습 공격이라니 대담한데 ㅋㅋ"
          ],
          high: [
            `${call}! 경기 끝나니까 장난기 바로 발동했네 ㅋㅋ`,
            "볼 말랑하다고 너무 자주 찌르지 마 ㅋㅋ",
            "다음 리바운드 잡을 때까지 볼콕 금지!",
            "훈련 끝나고 이렇게 웃으니까 피로가 다 풀린다."
          ]
        },
        highfive: {
          low: [
            "나이스 블록! 손맛 제대로네.",
            "짝! 골밑은 걱정 마.",
            "오늘 리바운드 싸움 완승이야!",
            "다음 경기도 림 근처는 내가 지킬게."
          ],
          mid: [
            "손바닥 크기 봐, 하이파이브하기 딱 좋지?",
            `${call}, 오늘 수비 조직력 최고였어!`,
            "블록 하나 성공할 때마다 기분 짜릿해.",
            "다음 쿼터도 박스아웃 철저히 할게!"
          ],
          high: [
            `${call}, 오늘 응원 소리 덕분에 림 밑에서 안 지쳤어!`,
            "짝! 파워 넘치는 하이파이브다.",
            `${call}랑 손 맞대니까 다음 경기도 리바운드 15개 자신 있어!`,
            "연승 행진 끝까지 지켜내자!"
          ]
        },
        idle: {
          low: [
            "박스아웃 위치 선정 복습하는 중이야.",
            "골밑 훅슛 각도를 조금 더 다듬고 있어.",
            "수비 로테이션 소리 내서 맞춰주는 게 중요하거든."
          ],
          mid: [
            `${call}! 오늘 경기 림 밑 싸움 꽤 치열했지?`,
            "물 한 잔 마시고 스트레칭 좀 더 해야겠다.",
            "센터는 팀의 기둥이라 늘 중심을 잡아야 해."
          ],
          high: [
            `${call}, 오늘 블록슛 하이라이트 꼭 봐 줘!`,
            "팀원들이 믿고 맡겨줄 때 제일 힘이 나.",
            `${call} 덕분에 다음 원정 경기도 든든해.`
          ]
        }
      },
      F: {
        pet: {
          low: [
            "돌파하고 득점 올릴 때 관중석 함성 다 들렸어!",
            "오늘 중거리 슛감 괜찮았어!",
            "속공 상황에서 더 빠르게 움직여야겠어.",
            `${call}! 오늘 경기 와 줘서 정말 고마워.`,
            "오늘 돌파는 꽤 잘됐던 것 같아.",
            "다음 경기에는 득점도 더 많이 해볼게."
          ],
          mid: [
            "오늘 코너 슛이랑 림 어택 다 잘 풀렸지?",
            `${call}, 방금 스텝백 점퍼 괜찮았어?`,
            "수비에서 스틸하고 바로 달릴 때가 제일 재밌어!",
            "감독님한테도 공수 전환 빠르다고 칭찬받았어 ㅋㅋ"
          ],
          high: [
            `${call}! 응원해 줘서 끝까지 득점 집중력 안 떨어졌어!`,
            "오늘 하이라이트 영상 같이 돌려보면 재밌겠다!",
            "이거 계속해 줘 ㅋㅋ 슛감 바로 올라오는 느낌이야.",
            `${call}가 있으니까 다음 경기도 자신감 넘치네.`
          ]
        },
        poke: {
          low: [
            "아니, 슛 연습보다 볼콕이 더 어렵네 ㅋㅋ",
            "어? 방금 미드레인지 폼 체크하고 있었는데!",
            "돌파할 때보다 지금이 더 깜짝 놀랐어.",
            "아, 간지러워! 수비 스틸하는 줄 알았잖아 ㅋㅋ"
          ],
          mid: [
            "지금 클러치 상황 득점 루트 계산 중이었어!",
            `${call}, 슛 폼 무너지게 하려는 작전이지 ㅋㅋ`,
            "스텝백으로 살짝 피해볼까?",
            "볼 찔려도 릴리스 포인트는 안 흔들린다구!"
          ],
          high: [
            `${call}! 또 기습 볼콕이네 ㅋㅋ`,
            "경기 끝나자마자 장난부터 치기야?",
            "방금 표정 못 봤지? 나 완전 놀랐다고!",
            "자, 이번엔 3점 슛 내기 한 판 갈래? ㅋㅋ"
          ]
        },
        highfive: {
          low: [
            "나이스 득점! 오늘 슛감 좋았어.",
            "짝! 다음 돌파도 기대해 줘.",
            "오늘 공수 모두 후회 없이 뛰었어!",
            "다음에도 코트에서 멋진 플레이 보여줄게."
          ],
          mid: [
            "오늘 전환 속도 완전 빨랐지?",
            `${call}, 승리 기념 하이파이브!`,
            "클러치 타임에 슛 들어갈 때 기분 최고야.",
            "다음 경기도 득점으로 보답할게!"
          ],
          high: [
            `${call}, 오늘 응원 진짜 최고였어!`,
            "짝! 완벽한 타이밍이야.",
            `${call}랑 손 맞대니까 다음 경기도 20득점 각인데?`,
            "연승 행진 계속 이어가자!"
          ]
        },
        idle: {
          low: [
            "미드레인지 점퍼 릴리스 리듬 맞추는 중이야.",
            "수비 스위치 타이밍을 계속 체크하고 있어.",
            "포워드는 공격이랑 수비 둘 다 놓치면 안 되거든."
          ],
          mid: [
            `${call}! 오늘도 보러 왔네!`,
            "경기 끝나고 마시는 이온음료가 최고야.",
            "돌파 스텝이 지난주보다 훨씬 부드러워졌어."
          ],
          high: [
            `${call}, 오늘 컷인 플레이 타이밍 딱 맞았지?`,
            "관중석에서 응원 소리 들리면 한 발 더 뛰게 돼.",
            `${call}가 챙겨 주니까 훈련도 즐겁게 하고 있어.`
          ]
        }
      }
    };

    return bank[pos]?.[type]?.[tier] || bank.G.idle.low;
  }

  function setSpeech(line) {
    const el = $("speech");
    if ($("speechName")) $("speechName").textContent = safeName(state);
    if (!el) return;
    clearInterval(typeTimer);
    el.textContent = "";
    let idx = 0;
    typeTimer = setInterval(() => {
      idx += 1;
      el.textContent = line.slice(0, idx);
      if (idx >= line.length) {
        clearInterval(typeTimer);
      }
    }, 22);
  }

  function syncAffinityUI() {
    if ($("interactionCount")) $("interactionCount").textContent = `교감 ${interactionCount}회`;
    document.querySelectorAll("#affinityBadge .aff-heart").forEach((h, idx) => {
      h.classList.toggle("filled", idx < affinityCount);
    });
  }

  function showScreen(target) {
    currentScreen = target;
    const screens = {
      start: $("startScreen"),
      custom: $("customScreen"),
      complete: $("completeScreen"),
      play: $("playScreen")
    };
    Object.entries(screens).forEach(([k, el]) => {
      if (el) el.hidden = k !== target;
    });

    if (sceneCtrl && sceneCtrl.supported) {
      if (target === "custom") sceneCtrl.mount($("avatarStage"));
      else if (target === "complete") sceneCtrl.mount($("completeStage"));
      else if (target === "play") sceneCtrl.mount($("playfield"));
    }

    if (target === "complete" && animator) {
      animator.trigger("highfive", "right");
    }

    if (target === "play") {
      custUI.syncUI();
      syncAffinityUI();
      const call = getCallName();
      setSpeech(
        call
          ? `${call}! ${safeName(state)}이(가) 경기 마치고 돌아왔어 ♡`
          : `${safeName(state)}이(가) 경기를 마치고 왔어! 오늘도 코트에서 멋졌어 ♡`
      );
    } else if (target === "custom") {
      custUI.syncUI();
    }
  }

  function selectTool(t) {
    if (!["pet", "poke", "highfive"].includes(t)) return;
    tool = t;
    const pf = $("playfield");
    if (pf) {
      pf.classList.remove("mode-pet", "mode-poke", "mode-highfive");
      pf.classList.add("mode-" + t);
    }
    if ($("cursor")) {
      $("cursor").textContent = { pet: "🖐🏻", poke: "☝🏻", highfive: "✋🏻" }[t];
    }
    document.querySelectorAll(".tool").forEach((b) => {
      b.classList.toggle("active", b.dataset.tool === t);
    });
  }

  function burstHearts(type, side) {
    const field = $("playfield");
    if (!field) return;
    let layer = field.querySelector(".heart-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "heart-layer";
      layer.setAttribute("aria-hidden", "true");
      field.appendChild(layer);
    }
    const positions = {
      pet: { x: 50, y: 20 },
      poke: side === "left" ? { x: 39, y: 38 } : { x: 61, y: 38 },
      highfive: side === "left" ? { x: 32, y: 30 } : { x: 68, y: 30 }
    };
    const p = positions[type] || positions.pet;

    if (type === "highfive") {
      const ring = document.createElement("span");
      ring.className = "clap-ring";
      ring.style.left = p.x + "%";
      ring.style.top = p.y + "%";
      layer.appendChild(ring);
      ring.addEventListener("animationend", () => ring.remove(), { once: true });
      setTimeout(() => ring.remove(), 800);
    }

    const palette = {
      pet: [
        { s: "♡", c: "#eba3a0", sz: "20px" },
        { s: "✦", c: "#f6d96b", sz: "16px" },
        { s: "♥", c: "#eba3a0", sz: "22px" },
        { s: "✧", c: "#759d83", sz: "17px" },
        { s: "★", c: "#f6d96b", sz: "16px" }
      ],
      poke: [
        { s: "✦", c: "#f6d96b", sz: "19px" },
        { s: "!", c: "#eba3a0", sz: "18px" },
        { s: "✧", c: "#759d83", sz: "17px" },
        { s: "★", c: "#f6d96b", sz: "16px" }
      ],
      highfive: [
        { s: "★", c: "#f6d96b", sz: "20px" },
        { s: "✦", c: "#759d83", sz: "19px" },
        { s: "♥", c: "#eba3a0", sz: "20px" },
        { s: "✧", c: "#759d83", sz: "18px" }
      ]
    }[type];

    palette.forEach((item, i) => {
      const node = document.createElement("span");
      node.className = "heart-float";
      node.textContent = item.s;
      node.style.left = `calc(${p.x}% + ${(i - 2) * 16}px)`;
      node.style.top = `calc(${p.y}% + ${(i % 2) * 10 - 5}px)`;
      node.style.setProperty("--p-color", item.c);
      node.style.setProperty("--p-size", item.sz);
      node.style.setProperty("--drift", `${(i - 2) * 15}px`);
      node.style.setProperty("--delay", `${i * 45}ms`);
      layer.appendChild(node);
      node.addEventListener("animationend", () => node.remove(), { once: true });
      setTimeout(() => node.remove(), 1500);
    });
  }

  function act(type, side = "right") {
    const list = buildLines(type);
    setSpeech(pickNonRepeating(`${state.position || "G"}-${type}-${affinityCount}`, list));

    if (animator) animator.trigger(type, side);

    interactionCount += 1;
    affinityCount = Math.min(3, 1 + Math.floor(interactionCount / 3));
    if (userState) {
      userState.interactionCount = interactionCount;
      userState.affinity = affinityCount;
      saveUserState(userState);
    }
    syncAffinityUI();

    burstHearts(type, side);
    toast({ pet: "칭찬 충전 +1 ♡", poke: side === "left" ? "왼쪽 볼 콕!" : "오른쪽 볼 콕!", highfive: "하이파이브!" }[type]);
  }

  function raycastHead(containerEl, e) {
    if (!sceneCtrl || !sceneCtrl.supported || !avatar || !avatar.headMesh || !containerEl || !e) return null;
    const rect = containerEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, sceneCtrl.camera);
    const hits = raycaster.intersectObject(avatar.headMesh, false);
    return hits.length > 0 ? hits[0] : null;
  }

  function resolveSide(e, explicitSide) {
    if (explicitSide === "left" || explicitSide === "right") return explicitSide;
    const hit = raycastHead($("playfield"), e);
    if (hit && hit.uv) {
      return hit.uv.x < 0.5 ? "left" : "right";
    }
    const pf = $("playfield");
    if (!pf || !e || typeof e.clientX !== "number") return "right";
    const r = pf.getBoundingClientRect();
    return e.clientX < r.left + r.width / 2 ? "left" : "right";
  }

  function interact(part, e, explicitSide) {
    const now = Date.now();
    if (now - lastAction < 80) return;

    if (tool === "pet" && part === "head") {
      lastAction = now;
      act("pet");
    } else if (tool === "poke" && part === "cheek") {
      lastAction = now;
      act("poke", resolveSide(e, explicitSide));
    } else if (tool === "highfive" && part === "hand") {
      lastAction = now;
      act("highfive", resolveSide(e, explicitSide));
    } else {
      const targetHint = {
        pet: "쓰담 손: 머리를 터치!",
        poke: "볼콕 손: 볼을 터치!",
        highfive: "하이파이브: 손을 터치!"
      }[tool];
      toast(targetHint);
    }
  }

  // Screen buttons
  if ($("startGameBtn")) $("startGameBtn").addEventListener("click", () => showScreen("custom"));
  if ($("continueGameBtn")) {
    $("continueGameBtn").hidden = !hasSavedPlayer();
    $("continueGameBtn").addEventListener("click", () => showScreen("play"));
  }
  if ($("finish")) $("finish").addEventListener("click", () => showScreen("complete"));
  if ($("completeBackBtn")) $("completeBackBtn").addEventListener("click", () => showScreen("custom"));
  if ($("confirmPlayBtn")) $("confirmPlayBtn").addEventListener("click", () => showScreen("play"));
  if ($("back")) {
    $("back").addEventListener("click", () => {
      showScreen("custom");
      saveState(state);
    });
  }

  document.querySelectorAll(".tool").forEach((b) => {
    b.addEventListener("click", () => selectTool(b.dataset.tool));
  });

  document.querySelectorAll(".hit").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const hit = raycastHead($("playfield"), e);
      if (hit && hit.uv && (tool === "poke" || tool === "pet")) {
        if (tool === "poke" && hit.uv.y <= 0.62) {
          interact("cheek", e, hit.uv.x < 0.5 ? "left" : "right");
          return;
        }
        if (tool === "pet" && hit.uv.y >= 0.45) {
          interact("head", e);
          return;
        }
      }
      interact(btn.dataset.part, e, btn.dataset.side);
    });
  });

  function updateCursor(e) {
    const pf = $("playfield");
    const cur = $("cursor");
    if (!pf || !cur) return;
    const r = pf.getBoundingClientRect();
    cur.style.left = (e.clientX - r.left) + "px";
    cur.style.top = (e.clientY - r.top) + "px";
    pf.classList.add("cursor-active");
  }

  if ($("playfield")) {
    const pf = $("playfield");
    pf.addEventListener("pointerenter", updateCursor);
    pf.addEventListener("pointermove", updateCursor);
    pf.addEventListener("pointerleave", () => pf.classList.remove("cursor-active"));
    pf.addEventListener("pointerdown", (e) => {
      updateCursor(e);
      if (e.target.closest(".hit,.tool,.speech-panel")) return;
      const hit = raycastHead(pf, e);
      if (hit && hit.uv) {
        if (tool === "poke") {
          interact("cheek", e, hit.uv.x < 0.5 ? "left" : "right");
          return;
        }
        if (tool === "pet") {
          interact("head", e);
          return;
        }
      }
      const r = pf.getBoundingClientRect();
      const y = (e.clientY - r.top) / r.height;
      if (y < 0.48) interact(tool === "poke" ? "cheek" : "head", e);
      else if (tool === "highfive") interact("hand", e);
    });
  }

  if ($("speechPanel")) {
    const cycleLine = () => {
      const list = buildLines("idle");
      setSpeech(pickNonRepeating(`${state.position || "G"}-idle-${affinityCount}`, list));
      if (avatar) avatar.setReaction("joy", "right", 0);
    };
    $("speechPanel").addEventListener("click", (e) => {
      e.stopPropagation();
      cycleLine();
    });
    $("speechPanel").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        cycleLine();
      }
    });
  }

  // Exact 3D Raycaster Mole Placement / Moving on #avatarStage
  if ($("avatarStage")) {
    let draggingMoleIdx = -1;

    const placeOrMoveMole = (e, isDrag) => {
      if (state.freckles !== "mole") return;
      const hit = raycastHead($("avatarStage"), e);
      if (!hit || !hit.uv) {
        if (!isDrag) toast("얼굴 위를 정확히 터치해 주세요!");
        return;
      }
      const u = clamp(hit.uv.x, 0.25, 0.75);
      const v = clamp(hit.uv.y, 0.25, 0.72);

      if (!isDrag) {
        draggingMoleIdx = state.moles.findIndex((m) => Math.hypot(m.u - u, m.v - v) < 0.04);
        if (draggingMoleIdx === -1) {
          state.moles.push({
            u,
            v,
            size: clamp(state.moleSize ?? 4, 2, 8),
            color: state.moleColor || "#523226"
          });
          draggingMoleIdx = state.moles.length - 1;
          toast(`점을 찍었어! (총 ${state.moles.length}개)`);
        }
      } else if (draggingMoleIdx >= 0 && state.moles[draggingMoleIdx]) {
        state.moles[draggingMoleIdx].u = u;
        state.moles[draggingMoleIdx].v = v;
      }
      custUI.syncUI();
      saveState(state);
    };

    $("avatarStage").addEventListener("pointerdown", (e) => placeOrMoveMole(e, false));
    $("avatarStage").addEventListener("pointermove", (e) => {
      if (draggingMoleIdx >= 0 && e.buttons === 1) placeOrMoveMole(e, true);
    });
    window.addEventListener("pointerup", () => {
      draggingMoleIdx = -1;
    });
  }

  // Physical Tamagotchi Buttons A (Prev/Cancel), B (Confirm/Select), C (Next/Menu)
  const toolOrder = ["pet", "poke", "highfive"];

  if ($("tamaBtnA")) {
    $("tamaBtnA").addEventListener("click", () => {
      if (deviceCtrl && deviceCtrl.supported) deviceCtrl.pressButton("a");
      if (currentScreen === "start") {
        toast("B 버튼을 눌러 시작해 줘!");
      } else if (currentScreen === "custom") {
        custUI.prevStep();
      } else if (currentScreen === "complete") {
        showScreen("custom");
      } else if (currentScreen === "play") {
        showScreen("custom");
      }
    });
  }

  if ($("tamaBtnB")) {
    $("tamaBtnB").addEventListener("click", () => {
      if (deviceCtrl && deviceCtrl.supported) deviceCtrl.pressButton("b");
      if (currentScreen === "start") {
        showScreen("custom");
      } else if (currentScreen === "custom") {
        showScreen("complete");
      } else if (currentScreen === "complete") {
        showScreen("play");
      } else if (currentScreen === "play") {
        act(tool, "right");
      }
    });
  }

  if ($("tamaBtnC")) {
    $("tamaBtnC").addEventListener("click", () => {
      if (deviceCtrl && deviceCtrl.supported) deviceCtrl.pressButton("c");
      if (currentScreen === "start") {
        if (hasSavedPlayer()) showScreen("play");
        else showScreen("custom");
      } else if (currentScreen === "custom") {
        custUI.nextStep();
      } else if (currentScreen === "complete") {
        showScreen("play");
      } else if (currentScreen === "play") {
        const nextTool = toolOrder[(toolOrder.indexOf(tool) + 1) % toolOrder.length];
        selectTool(nextTool);
        toast({ pet: "🖐️ 쓰담 손", poke: "👉 볼콕 손", highfive: "✋ 하이파이브" }[nextTool]);
      }
    });
  }

  showScreen("start");

  return { showScreen, selectTool, act };
}
