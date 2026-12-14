import { loadState, loadUserState, createCustomizationUI } from "./js/customization.js";
import { createCourtsideScene } from "./js/scene.js";
import { createDevice3D } from "./js/device3d.js";
import { createAvatar3D } from "./js/avatar3d.js";
import { createAvatarAnimator } from "./js/avatarAnimation.js";
import { createGameController } from "./js/game.js";

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  let toastTimer = null;

  function toast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  const state = loadState();
  const userState = loadUserState();
  const stageEl = $("avatarStage");
  const completeEl = $("completeStage");
  const playEl = $("playfield");

  const deviceCtrl = createDevice3D($("deviceCanvas"));
  if (deviceCtrl.supported) {
    const devEl = document.querySelector(".tama-device");
    if (devEl) devEl.classList.add("has-3d-shell");
  }

  const sceneCtrl = createCourtsideScene(stageEl);

  if (!sceneCtrl.supported) {
    [stageEl, completeEl, playEl].forEach((el) => {
      if (el) {
        el.innerHTML = `<div class="webgl-fallback"><b>3D 화면을 불러올 수 없어요</b><small>WebGL 지원 브라우저에서 실행해 주세요.</small></div>`;
      }
    });
  }

  let avatar = null;
  let animator = null;

  if (sceneCtrl.supported) {
    avatar = createAvatar3D();
    sceneCtrl.scene.add(avatar.group);
    animator = createAvatarAnimator(avatar);
    sceneCtrl.observe(stageEl);
    sceneCtrl.observe(completeEl);
    sceneCtrl.observe(playEl);
    window.addEventListener("resize", () => sceneCtrl.resize());
  }

  const custUI = createCustomizationUI(state, userState, {
    onChange: (nextState) => {
      if (avatar) avatar.update(nextState);
    },
    onToast: toast
  });

  createGameController({
    state,
    userState,
    sceneCtrl,
    deviceCtrl,
    avatar,
    animator,
    custUI,
    toast
  });

  custUI.syncUI();

  const loader = $("stageLoader");
  if (loader) {
    requestAnimationFrame(() => {
      loader.classList.add("is-hidden");
      setTimeout(() => loader.remove(), 350);
    });
  }

  if (sceneCtrl.supported || deviceCtrl.supported) {
    let prevTime = performance.now();
    const startTime = prevTime;

    function tick(now) {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      const elapsed = (now - startTime) / 1000;
      prevTime = now;

      // Keep the simulation clock alive, but skip GPU work in background tabs.
      if (!document.hidden) {
        if (animator) animator.update(dt, elapsed);
        if (sceneCtrl.supported) sceneCtrl.render();
        if (deviceCtrl.supported) deviceCtrl.update(dt, elapsed);
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
})();
