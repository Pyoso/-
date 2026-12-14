export function createAvatarAnimator(avatar) {
  const { root, torsoGroup, headGroup, neckMesh, longHairGroup, leftArm, rightArm } = avatar.joints;

  let activeAction = null; // "pet" | "poke" | "highfive" | null
  let actionTime = 0;
  let actionDuration = 0.9;
  let actionSide = "right";
  let reactionHoldTimer = 0;
  let currentReaction = "idle";

  let blinkClock = 2.4;
  let blinkActive = 0;

  function trigger(type, side = "right") {
    activeAction = type;
    actionTime = 0;
    actionSide = side === "left" ? "left" : "right";
    actionDuration = type === "poke" ? 0.78 : type === "highfive" ? 0.9 : 0.95;
    reactionHoldTimer = 2.1;
    currentReaction = type === "pet" ? "joy" : type === "poke" ? "surprised" : "cheer";
    avatar.setReaction(currentReaction, actionSide, 0);
  }

  function update(dt, elapsed) {
    blinkClock -= dt;
    if (blinkClock <= 0) {
      blinkActive = 0.16;
      blinkClock = 2.8 + Math.random() * 2.4;
    }
    let blinkAmt = 0;
    if (blinkActive > 0) {
      blinkActive -= dt;
      blinkAmt = blinkActive > 0.04 ? 1 : 0;
    }

    if (reactionHoldTimer > 0) {
      reactionHoldTimer -= dt;
      if (reactionHoldTimer <= 0) {
        currentReaction = "idle";
      }
    }

    const breath = Math.sin(elapsed * 2.1);
    const glance = Math.sin(elapsed * 0.85) * 0.045;

    let rootY = 0;
    let headPosY = 1.50 + breath * 0.015;
    let headPosX = 0;
    let headRotX = Math.sin(elapsed * 1.4) * 0.025;
    let headRotY = glance;
    let headRotZ = Math.sin(elapsed * 1.1) * 0.025;

    let torsoRotZ = Math.sin(elapsed * 1.1) * 0.018;
    let lShoulderZ = -0.18 + Math.sin(elapsed * 2.1) * 0.03;
    let rShoulderZ = 0.18 - Math.sin(elapsed * 2.1) * 0.03;
    let lElbowZ = 0.1;
    let rElbowZ = -0.1;
    let lShoulderX = 0;
    let rShoulderX = 0;
    let lWristZ = 0;
    let rWristZ = 0;
    let lFingerCurl = 0;
    let rFingerCurl = 0;

    if (activeAction) {
      actionTime += dt;
      const p = Math.min(1, actionTime / actionDuration);

      if (activeAction === "pet") {
        const dip = Math.sin(p * Math.PI);
        lFingerCurl = Math.sin(p * Math.PI) * 0.08;
        rFingerCurl = Math.sin(p * Math.PI) * 0.08;
        const tilt = Math.sin(p * Math.PI * 2) * 0.12;
        headPosY -= dip * 0.045;
        headRotX += dip * 0.16;
        headRotZ = tilt;
        torsoRotZ = tilt * 0.4;
        lShoulderZ = -0.24;
        rShoulderZ = 0.24;
      } else if (activeAction === "poke") {
        const dir = actionSide === "left" ? -1 : 1;
        if (actionSide === "left") lFingerCurl = Math.sin(p * Math.PI) * 0.16;
        else rFingerCurl = Math.sin(p * Math.PI) * 0.16;
        const nudge = Math.sin(p * Math.PI) * Math.sin(p * Math.PI * 0.85);
        headPosX = dir * nudge * 0.07;
        headRotZ = -dir * nudge * 0.1;
        headRotY = dir * nudge * 0.12;
        torsoRotZ = -dir * nudge * 0.04;
      } else if (activeAction === "highfive") {
        const jump = Math.max(0, Math.sin(p * Math.PI * 1.15)) * 0.18;
        const openHand = Math.sin(Math.min(1, p * 1.4) * Math.PI);
        if (actionSide === "left") lFingerCurl = -openHand * 0.11;
        else rFingerCurl = -openHand * 0.11;
        const raise = Math.sin(Math.min(1, p * 1.25) * Math.PI);
        const contactBeat = Math.exp(-Math.pow((p - 0.43) / 0.075, 2));
        rootY = jump + contactBeat * 0.025;
        headRotX = -raise * 0.08;
        if (actionSide === "left") {
          lShoulderZ = -0.18 - raise * 2.15;
          lShoulderX = -raise * 0.25;
          lElbowZ = 0.1 + raise * 0.45;
          lWristZ = raise * 0.18 - contactBeat * 0.10;
          lElbowZ += contactBeat * 0.08;
          rShoulderZ = 0.18 + raise * 0.28;
        } else {
          rShoulderZ = 0.18 + raise * 2.15;
          rShoulderX = -raise * 0.25;
          rElbowZ = -0.1 - raise * 0.45;
          rWristZ = -raise * 0.18 + contactBeat * 0.10;
          rElbowZ -= contactBeat * 0.08;
          lShoulderZ = -0.18 - raise * 0.28;
        }
      }

      if (p >= 1) {
        activeAction = null;
      }
    }

    root.position.y = rootY;
    headGroup.position.set(headPosX, headPosY, 0);
    headGroup.rotation.set(headRotX, headRotY, headRotZ);
    torsoGroup.rotation.z = torsoRotZ;

    // Subtle neck follow-through so head & torso feel organically connected
    if (neckMesh) {
      neckMesh.rotation.z = headRotZ * 0.35;
      neckMesh.rotation.x = headRotX * 0.35;
    }

    // Subtle Animal-Crossing-style gentle sway for long back/side hair
    if (longHairGroup) {
      longHairGroup.rotation.z = Math.sin(elapsed * 2.1 - 0.5) * 0.022 - headRotZ * 0.32;
      longHairGroup.rotation.x = Math.cos(elapsed * 1.7) * 0.018 + Math.max(0, rootY * 0.28);
    }

    leftArm.shoulderBone.rotation.set(lShoulderX, 0, lShoulderZ);
    leftArm.elbowBone.rotation.z = lElbowZ;
    leftArm.wristBone.rotation.z = lWristZ;
    if (leftArm.fingerGroup) leftArm.fingerGroup.rotation.z = lFingerCurl;

    rightArm.shoulderBone.rotation.set(rShoulderX, 0, rShoulderZ);
    rightArm.elbowBone.rotation.z = rElbowZ;
    rightArm.wristBone.rotation.z = rWristZ;
    if (rightArm.fingerGroup) rightArm.fingerGroup.rotation.z = rFingerCurl;

    avatar.setReaction(currentReaction, actionSide, currentReaction === "idle" ? blinkAmt : 0);
  }

  return {
    trigger,
    update
  };
}
