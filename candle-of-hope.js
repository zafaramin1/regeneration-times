/*
 * Candle of Hope for The Regeneration Times.
 *
 * Flame: a standalone port of the CandleMe WebGL flame from iddas-platform
 * (frontend/src/components/candle/visuals/FlameShaders.ts, copied unchanged;
 * the render loop from FlamePixi3.tsx; idle motion from
 * frontend/src/lib/candle/visual/flame-motion.ts; default flame color from
 * flame-color.ts for the CandleMe accent #c59b65), source commit 873c0fc6.
 * Candle body and wick images are reduced copies of frontend/public/candle-mob.webp
 * and wick.webp. The journal has no build step, so the port is plain ES5.
 *
 * One keep/share implementation serves the masthead candle, the story
 * "Share with a Candle of Hope" action and the candle a receiver sees.
 * Keeping uses this browser only. Shared links carry only the public journal
 * address, an optional public story ID and candle=hope. A sender's note goes
 * only into the sender's own text message or share sheet, never into the link.
 */
(function () {
  "use strict";

  var VERT = "\n  attribute vec2 aPosition;\n  varying vec2 vUv;\n  \n  void main() {\n    vUv = aPosition * 0.5 + 0.5;\n    gl_Position = vec4(aPosition, 0.0, 1.0);\n  }\n";
  var FRAG = "\nprecision highp float;\n\nvarying vec2 vUv;\n\nuniform float uTime;\nuniform vec2 uResolution;\nuniform float uTiltX;\nuniform float uBlowStrength;\nuniform float uStartupProgress;\nuniform float uExtinguished;\nuniform vec2 uPosition;\n\nuniform float uTouchX;\nuniform float uTouchY;\nuniform float uTouchProximity;\nuniform float uTouchDwell;\nuniform float uTapBurst;\nuniform float uTapExtinguish;\nuniform float uShake;\n\n// Idle motion, driven from flame-motion.ts (units: flame heights).\nuniform float uMotionLean;\nuniform float uMotionBend;\nuniform float uMotionWave;\nuniform float uMotionHeight;\nuniform float uMotionWidth;\nuniform float uBreak;\nuniform float uBreakNeck;\nuniform float uBreakFlick;\nuniform float uFlutter;\n\n#define Bloom 0.08\n#define VerticalMotion 0.012\n#define HorizontalMotion 0.4\n// Converts flame-height units from flame-motion.ts into this shader's x units.\n#define MotionScale 2.8\n\nfloat hash(float n) { return fract(sin(n) * 43758.5453123); }\n\nfloat noise(float x) {\n  float i = floor(x);\n  float f = fract(x);\n  f = f * f * (3.0 - 2.0 * f);\n  return mix(hash(i), hash(i + 1.0), f);\n}\n\nfloat fbm(float x) {\n  float v = 0.0;\n  v += noise(x) * 0.5;\n  v += noise(x * 2.0) * 0.25;\n  v += noise(x * 4.0) * 0.125;\n  return v;\n}\n\nvoid main() {\n  vec2 uv = vUv;\n  vec2 nuv = uv;\n  float aspect = uResolution.x / uResolution.y;\n  nuv.x *= aspect * 0.3;\n  uv.y += 0.025;\n\n  float idleTime = mod(uTime, 628.318);\n\n  vec2 pos = uv * 7.0 - vec2(1.0, 1.0);\n  vec2 rawPos = uv * 7.0 - vec2(1.0, 1.0);\n  rawPos.y -= 0.455;\n  float rawHeightRatio = clamp((rawPos.y + 0.5) / 1.5, 0.0, 1.0);\n  float tiltFactor = pow(rawHeightRatio, 2.0);\n\n  pos.x -= uPosition.x * 2.0;\n  pos.y -= uPosition.y * 2.0;\n\n  pos.y -= 0.65;\n\n  float startup = uStartupProgress;\n\n  float startupScale = 0.05 + startup * 0.95;\n  float anchorY = -0.5;\n  pos.y = anchorY + (pos.y - anchorY) / max(startupScale, 0.01);\n  // Grow the visible flame upward while keeping its foot fixed on the wick.\n  pos.y = anchorY + (pos.y - anchorY) / 1.3;\n\n  float widthProgress = startup * startup;\n  float widthScale = mix(0.65, 1.0, widthProgress);\n  pos.x /= widthScale;\n\n  float heightRatio = clamp((pos.y + 0.5) / 1.5, 0.0, 1.0);\n  // Unclamped height, used to fade out the thin wisp above the tip.\n  float heightRaw = (pos.y + 0.5) / 1.5;\n\n  float tiltAmount = uTiltX * 1.35 * tiltFactor;\n\n  float blow = uBlowStrength;\n  float blowLean = blow * 0.25 * tiltFactor;\n\n  // === TILT TURBULENCE & MICRO-OSCILLATIONS ===\n  float absTilt = abs(uTiltX);\n  \n  // ---> NEW: Subtle Asymmetry Tilt (Breaks the perfect vertical center)\n  float baselineAsymmetry = (noise(uTime * 0.4) - 0.5) * 0.07 * tiltFactor;\n  pos.x += baselineAsymmetry;\n\n  // Base flutter that increases as you tilt\n  float tiltTurbulence = sin(uTime * 38.0) * 0.035 * absTilt;\n  \n  // Chaotic noise that only kicks in during extreme tilt\n  float extremeTilt = smoothstep(0.25, 0.6, absTilt); \n  tiltTurbulence += (noise(uTime * 55.0) - 0.5) * 0.12 * extremeTilt;\n  \n  pos.x += tiltTurbulence * tiltFactor;\n  // Make the flame struggle/bob vertically slightly when tilted hard\n  pos.y += (noise(uTime * 45.0) - 0.5) * 0.05 * extremeTilt * tiltFactor;\n\n  float blowFlicker = 0.0;\n  blowFlicker += sin(uTime * 25.0) * 0.07 * blow;\n  blowFlicker += sin(uTime * 37.0) * 0.05 * blow;\n  blowFlicker += sin(uTime * 53.0 + 2.0) * 0.035 * blow;\n  blowFlicker += (noise(uTime * 40.0) - 0.5) * 0.12 * blow;\n  blowFlicker *= tiltFactor;\n\n  //if flame moves from wick change the uTiltx multiplier (0.75)\n  pos.x += tiltAmount - (uTiltX * 0.75) + blowLean + blowFlicker;\n  float horizontalVariation = sin(idleTime * 0.8) * uv.y * (sin(idleTime * 0.7 - uv.y) + cos((idleTime * 0.5 - uv.y) * 0.1)) * 0.5 * HorizontalMotion;\n  horizontalVariation *= tiltFactor;\n  // Increase only approach-driven motion by 20%; preserve idle and tap effects.\n  float approachMotion = uTouchProximity * 1.40;\n  float airCurrentIntensity = max(approachMotion * 0.75, blow * 2.0);\n  pos.x += horizontalVariation * airCurrentIntensity;\n\n  float proximityBob = VerticalMotion * 1.5 * fract(sin(30.0 * uTime * 0.3)) * approachMotion;\n  pos.y += proximityBob;\n\n  float shrinkAmount = blow * 0.5;\n  shrinkAmount += sin(uTime * 15.0) * 0.15 * blow;\n  shrinkAmount += sin(uTime * 8.0) * 0.1 * blow;\n  pos.y *= (1.0 + clamp(shrinkAmount, 0.0, 1.5));\n\n  // === IDLE ANIMATION ===\n  float h = heightRatio;\n  float h2 = h * h;\n  float h3 = h2 * h;\n\n\n  // === IDLE MOTION (flame-motion.ts) ===\n  // Lean + a bend that grows toward the tip, a ripple running up the body,\n  // a little tip flutter that strengthens during flutter bursts, and a sideways\n  // flick of the tip during a break. The base slides slightly so the wick can show.\n  float rip = uMotionWave * (0.012 * sin(5.0 * h - uTime * 8.0)\n            + 0.006 * sin(8.5 * h - uTime * 13.5 + 1.7)) * h * h;\n  float tipZone = smoothstep(0.62, 1.0, h);\n  float flut = (0.010 * sin(uTime * 11.0 + h * 6.0) + 0.006 * sin(uTime * 17.0 + 1.3))\n               * tipZone * (1.0 + 2.5 * uFlutter)\n             + uFlutter * (0.016 * sin(uTime * 41.0 + h * 9.0) + 0.010 * sin(uTime * 29.0 + 2.1))\n               * smoothstep(0.30, 1.0, h);\n  float motionX = uMotionLean * (h + 0.11 * smoothstep(0.0, 0.16, h))\n                + uMotionBend * h2\n                + rip + flut\n                + uBreakFlick * uBreak * smoothstep(uBreakNeck - 0.05, 1.0, h);\n  pos.x += motionX * MotionScale;\n\n\n  float proximitySway = 0.0;\n  proximitySway += sin(uTime * 3.0) * 0.2 * approachMotion;\n  proximitySway += sin(uTime * 4.5 + 1.0) * 0.1 * approachMotion;\n  pos.x += proximitySway * h2;\n\n  float proximityWave = sin(uTime * 3.5 - h * 4.0) * 0.15 * h * approachMotion;\n  pos.x += proximityWave;\n\n  // Height and width breathing from flame-motion.ts, anchored at the wick.\n  pos.x /= max(uMotionWidth, 0.5);\n  pos.y = anchorY + (pos.y - anchorY) / max(uMotionHeight, 0.5);\n\n  // === TOUCH INTERACTIONS ===\n  float proxCubed = uTouchProximity * uTouchProximity * uTouchProximity;\n  float shrinkFactor = 1.0 + proxCubed * 1.0;\n  pos.y *= shrinkFactor;\n\n  float pinchFactor = 1.0 - uTouchProximity * uTouchProximity * 0.2;\n  pos.x /= max(pinchFactor, 0.5);\n\n  // Equal-distance touches should flicker with the same timing on either side.\n  float proximityFlicker = approachMotion * 0.05 * sin(uTime * 15.0 + abs(uTouchX) * 5.0);\n  pos.x += sign(uTouchX) * proximityFlicker * tiltFactor;\n\n  float pushAmount = approachMotion * (1.0 - uTouchDwell) * 1.0 * tiltFactor;\n  vec2 touchDir = vec2(uTouchX, uTouchY);\n  float touchLen = length(touchDir);\n  if (touchLen > 0.01) {\n    vec2 pushDir = touchDir / touchLen;\n    pos.x += pushDir.x * pushAmount;\n  }\n\n  float attractAmount = uTouchDwell * uTouchProximity * 0.5 * tiltFactor;\n  pos.x -= uTouchX * attractAmount * 0.4;\n  pos.y -= uTouchY * attractAmount * 0.4;\n\n  float touchTurbulence = approachMotion * 0.04 * sin(uTime * 12.0) * tiltFactor;\n  pos.x += sign(uTouchX) * touchTurbulence;\n\n  // === SHAKE ANIMATION ===\n  float shake = uShake;\n\n  if (shake > 0.0) {\n    float shakeIntensity = shake * shake;\n\n    float shakeShrink = shakeIntensity * shakeIntensity * shakeIntensity;\n    float shakeShrinkFactor = 1.0 + shakeShrink * 1.5;\n    pos.y *= shakeShrinkFactor;\n\n    float shakePinch = 1.0 - shakeIntensity * shakeIntensity * 0.25;\n    pos.x /= max(shakePinch, 0.5);\n\n    float tipSwayAmount = 0.0;\n    tipSwayAmount += sin(uTime * 8.0) * 0.35 * shakeIntensity;\n    tipSwayAmount += sin(uTime * 12.0 + 0.5) * 0.25 * shakeIntensity;\n    tipSwayAmount += sin(uTime * 5.0 + 1.0) * 0.2 * shakeIntensity;\n    tipSwayAmount += sin(uTime * 18.0 + 2.0) * 0.15 * shakeIntensity;\n\n    float swayH = max(0.0, (h - 0.1) / 0.9);\n    float swayFactor = swayH * swayH;\n    pos.x += tipSwayAmount * swayFactor;\n\n    float shakeFlicker = shakeIntensity * 0.08 * sin(uTime * 15.0);\n    shakeFlicker += shakeIntensity * 0.05 * sin(uTime * 23.0);\n    pos.x += shakeFlicker * tiltFactor;\n\n    float shakeY = sin(uTime * 20.0) * 0.02 * shakeIntensity;\n    pos.y += shakeY;\n  }\n\n  // === TAP EXTINGUISH ANIMATION ===\n  float tapExt = uTapExtinguish;\n\n  if (tapExt > 0.0) {\n    float phase1 = smoothstep(0.0, 0.5, tapExt);\n    float phase2 = smoothstep(0.5, 0.85, tapExt);\n    float phase3 = smoothstep(0.85, 1.0, tapExt);\n\n    float proximityAmount = phase1 * 0.5 + phase2 * 0.4 + phase3 * 0.1;\n    float proxCubed = proximityAmount * proximityAmount * proximityAmount;\n    float extShrinkFactor = 1.0 + proxCubed * 3.0;\n    pos.y *= extShrinkFactor;\n\n    float shrinkProgress = phase1 * 0.3 + phase2 * 0.5 + phase3 * 0.2;\n    float pushDown = shrinkProgress * 2.5;\n    pos.y += pushDown;\n\n    float extPinchAmount = phase1 * 0.3 + phase2 * 0.5 + phase3 * 0.2;\n    float extPinchFactor = 1.0 - extPinchAmount * extPinchAmount * 0.5;\n    pos.x /= max(extPinchFactor, 0.3);\n\n    float flickerIntensity = phase1 * 0.064 + phase2 * 0.096;\n    float nervousFlicker = flickerIntensity * sin(uTime * 15.0 + pos.x * 5.0);\n    nervousFlicker += flickerIntensity * 1.5 * sin(uTime * 23.0);\n    pos.x += nervousFlicker * tiltFactor;\n\n    float swayIntensity = phase1 * 0.72 + phase2 * 1.0 - phase3 * 0.4;\n    float tipSway = sin(uTime * 8.0) * swayIntensity;\n    tipSway += sin(uTime * 12.0 + 0.5) * swayIntensity * 1.7;\n    tipSway += sin(uTime * 5.0 + 1.0) * swayIntensity * 1.9;\n    float adjustedH = max(0.0, (h - 0.1) / 0.9);\n    float swayFactor = adjustedH * adjustedH;\n    pos.x += tipSway * swayFactor;\n\n    float extTurbulence = extPinchAmount * 0.944 * sin(uTime * 12.0) * tiltFactor;\n    pos.x += extTurbulence;\n  }\n\n  float baseH = smoothstep(0.9, 0.0, heightRatio);\n  float baseCurve = baseH * baseH * 2.0;\n\n  float baseXCurve = 1.0 + baseH * 0.1;\n  pos.x *= baseXCurve;\n\n  float p = 0.001;\n\n  float baseProximity = 0.5;\n  float effectiveProximity = max(baseProximity, uTouchProximity);\n  float idleWidthVar = sin(idleTime * 1.1) * 0.04 + (fbm(idleTime * 0.8) - 0.5) * 0.03;\n  float proximityWidthVar = (sin(idleTime * 2.0) * 0.06 + (fbm(idleTime * 1.5) - 0.5) * 0.05) * effectiveProximity;\n\n  float blowWidthVar = blow * 1.5;\n  blowWidthVar += sin(uTime * 22.0) * 0.8 * blow;\n  blowWidthVar += sin(uTime * 35.0) * 0.4 * blow;\n\n  float baseFlameWidth = 5.5 + idleWidthVar + proximityWidthVar + blowWidthVar;\n\n  float actualLean = abs(pos.x) * heightRatio;\n  float tiltMag = abs(uTiltX) + abs(blowLean) + actualLean * 0.5;\n  \n  // Preserve the existing tip response while the base profile below controls\n  // where the body carries its visual weight.\n  float tipSharpness = 0.55 + tiltMag * 5.5; // was 1.2: softer, less needle-like tip\n\n  // Lantern profile: full body down to the wick, widest in the lower third,\n  // then a gentle taper toward a soft tip.\n  // Keeping this entirely width-based preserves the approved flame height.\n  float shoulderRise = smoothstep(-0.10, 0.30, heightRatio); // body fills in down to the wick\n  float shoulderFall = 1.0 - smoothstep(0.30, 0.90, heightRatio);\n  float lowerBodyBulge = shoulderRise * shoulderFall * 3.6;\n  float longTaper = smoothstep(0.30, 1.0, heightRatio) * 0.85;\n\n  float upperTaper = smoothstep(0.68, 1.0, heightRatio);\n  upperTaper *= upperTaper;\n  float flameWidth = baseFlameWidth + lowerBodyBulge - longTaper\n    - tipSharpness * heightRatio * heightRatio;\n  flameWidth -= upperTaper * 0.20; // was 0.72\n\n  // Safety floor for hard interaction states; the idle tip stays above it.\n  flameWidth = max(flameWidth, 1.1);\n\n  flameWidth *= (1.0 - uTapBurst * 0.05);\n\n  // A quiet, irregular pulse keeps the point alive without changing its height,\n  // base, or average footprint. Both effects fade out before the flame body.\n  float tipPulse = (fbm(idleTime * 0.9 + 31.0) - 0.4375) * 0.10;\n  float topPinch = upperTaper * (0.10 + tipPulse); // was 0.56\n  pos.x *= (1.0 + topPinch);\n\n  // Tip break: the top tears unevenly; the side away from the flick gives way more.\n  float breakSide = sign(pos.x) * sign(uBreakFlick);\n  float breakZone = smoothstep(uBreakNeck - 0.32, 1.0, h);\n  pos.x /= max(0.35, 1.0 - uBreak * breakZone * (0.22 + 0.38 * step(breakSide, 0.0))\n                              * (0.75 + 0.25 * sin(uTime * 23.0 + h * 18.0)));\n\n // ---> TWEAK: Organic Edge Waviness (1-2px Irregularity)\n  float broadSway = (fbm(pos.y * 6.0 - uTime * 3.0) - 0.5) * 0.035;\n  float microWobble = sin(pos.y * 10.0 - uTime * 5.0) * 0.01; \n  \n  pos.x += (broadSway + microWobble) * heightRatio;\n\n  float y = pow(abs(pos.x), flameWidth) / (1.0 * p) * 1.0;\n\n  float flame_out = length(pos + vec2(pos.x, y)) * 0.5;\n\n  vec3 color = vec3(0.0);\n\n  float verticalBias = smoothstep(-0.35, 0.88, pos.y);\n\n  float PI2_color = 6.28318;\n  float slowTimeA = idleTime * 0.15 * PI2_color;\n  float slowTimeB = idleTime * 0.11 * PI2_color;\n\n  float heightPulse = 1.0 + sin(slowTimeA * -0.5) * 0.08 + sin(slowTimeB * 1.1) * 0.04;\n  float adjustedFlameOut = flame_out * heightPulse;\n\n  float radialDist = length(vec2(pos.x * 1.5, pos.y + 0.05));\n  \n  // ---> TWEAK: Pinpoint Center Glow\n  float centerGlow = smoothstep(1.15, 0.0, radialDist);\n  float extremeGlowMask = smoothstep(0.0, 0.9, heightRatio) * pow(centerGlow, 2.0);\n\n  // ---> TWEAK: Soft Edge Gradient\n  float softEdge = smoothstep(-0.15, 0.5, 0.6 - adjustedFlameOut);\n  color.rg += softEdge * (0.8 + verticalBias * 0.25) * (1.0 + extremeGlowMask * 3.5);\n\n  float wickFade = smoothstep(-0.15, -0.8, pos.y);\n  float uShape = smoothstep(0.35, 0.0, abs(pos.x));\n  float smoothOrangeMask = wickFade * uShape;\n  vec3 deepOrange = vec3(0.5, 0.08, 0.0);\n  color = mix(color, deepOrange, smoothOrangeMask * 0.9);\n\n  color.g /= 3.1;\n\n  float baseDarken = smoothstep(0.0, 0.2, heightRatio);\n  float darkenAmount = 0.85;\n  color.rg *= mix(darkenAmount, 1.0, baseDarken);\n\n  color += pow(color.r, 1.0) * 0.65;\n\n  float colorCycle = sin(slowTimeA * 0.4) * 0.5 + 0.5;\n  float colorCycle2 = sin(slowTimeB * 0.6 + 1.0) * 0.5 + 0.5;\n\n  float warmShift = colorCycle * 0.06;\n  color.r += warmShift;\n  color.g -= warmShift * 0.3;\n\n  float goldenShift = colorCycle2 * 0.04;\n  color.r += goldenShift * 0.5;\n  color.g += goldenShift;\n\n  float blueShift = sin(slowTimeA * 0.25) * 0.02 * (1.0 - heightRatio);\n  color.b += max(0.0, blueShift);\n\n  // ---> TWEAKED: Increased flicker intensity multipliers\n  float flicker = 1.0;\n  flicker += sin(slowTimeA * 0.8) * 0.04;           // Was 0.012\n  flicker += sin(slowTimeB * 2.0) * 0.025;          // Was 0.008\n  float flickerProximity = max(0.5, uTouchProximity);\n  flicker += sin(idleTime * 6.0) * 0.08 * flickerProximity;   // Was 0.03\n  flicker += sin(idleTime * 11.0) * 0.05 * flickerProximity;  // Was 0.02\n  \n  // === TILT LIGHTING INSTABILITY ===\n  float tiltFlicker = sin(uTime * 42.0) * 0.05 * absTilt;\n  tiltFlicker += (noise(uTime * 65.0) - 0.5) * 0.15 * extremeTilt;\n  flicker += tiltFlicker;\n  \n  // ---> TWEAKED: Widened the clamp so the brighter/darker flickers don't get chopped off\n  color *= clamp(flicker, 0.5, 1.5);                // Was 0.75, 1.25\n\n  float warm = sin(slowTimeB * 0.7) * 0.02;\n  color.r += warm;\n  color.g += warm * 0.15;\n\n  float blowDim = blow * 0.5;\n  blowDim += sin(uTime * 18.0) * 0.15 * blow;\n  blowDim += sin(uTime * 31.0) * 0.1 * blow;\n  blowDim += (noise(uTime * 25.0) - 0.5) * 0.25 * blow;\n  color *= (1.0 - clamp(blowDim, 0.0, 0.85));\n\n  color.b += blow * 0.1;\n  color.r -= blow * 0.15;\n\n  if (uShake > 0.0) {\n    float shakeFlicker = 1.0;\n    shakeFlicker += sin(uTime * 25.0) * 0.08 * uShake;\n    shakeFlicker += sin(uTime * 37.0) * 0.05 * uShake;\n    shakeFlicker += (noise(uTime * 50.0) - 0.5) * 0.15 * uShake;\n    color *= clamp(shakeFlicker, 0.7, 1.3);\n\n    color.b += uShake * 0.05;\n    color.r -= uShake * 0.03;\n  }\n\n  color *= (1.0 - uTouchProximity * 0.25);\n\n  color *= (1.0 + uTapBurst * 1.2);\n  color.r += uTapBurst * 0.15;\n  color.g += uTapBurst * 0.05;\n\n  if (uTapExtinguish > 0.0) {\n    float extPhase1 = smoothstep(0.0, 0.5, uTapExtinguish);\n    float extPhase2 = smoothstep(0.5, 0.85, uTapExtinguish);\n    float extPhase3 = smoothstep(0.85, 1.0, uTapExtinguish);\n\n    float proximityDim = extPhase1 * 0.15 + extPhase2 * 0.35 + extPhase3 * 0.5;\n    color *= (1.0 - proximityDim);\n\n    float intensityFlicker = sin(uTime * 11.0) * 0.04 * extPhase1;\n    intensityFlicker += sin(uTime * 17.0) * 0.06 * extPhase2;\n    color *= (1.0 + intensityFlicker);\n  }\n\n  // Keep warmth at the wick and a pale yellow transition into the bright tip.\n  // Follow the existing brightness so dim, translucent edges stay soft.\n  float whiteRegion = smoothstep(0.16, 0.7, heightRatio);\n  float whiteStrength = whiteRegion * smoothstep(0.0, 0.55, color.r);\n  color.g = mix(color.g, color.r * 0.96, whiteStrength * 0.72);\n  color.b = mix(color.b, color.r * 0.88, whiteStrength * 0.75);\n  // Reserve the strongest whitening for the upper flame, not the whole body.\n  float whiteTip = smoothstep(0.7, 0.92, heightRatio);\n  color.g = mix(color.g, color.r, whiteTip);\n  color.b = mix(color.b, color.r * 0.98, whiteTip);\n\n  float alpha = min(1.0, startup * 3.0);\n  // No thin smoke-like wisp trailing off the tip.\n  alpha *= 1.0 - smoothstep(0.80, 0.98, heightRaw);\n  alpha *= (1.0 - uExtinguished);\n\n  if (uTapExtinguish > 0.0) {\n    float fade1 = smoothstep(0.0, 0.5, uTapExtinguish) * 0.2;\n    float fade2 = smoothstep(0.5, 0.85, uTapExtinguish) * 0.4;\n    float fade3 = smoothstep(0.85, 1.0, uTapExtinguish) * 0.4;\n    float tapFade = fade1 + fade2 + fade3;\n    alpha *= (1.0 - tapFade);\n  }\n\n // === THE BOWL CUTOFF MASK ===\n  float xDist = pos.x * pos.x;\n  float tiltOffset = (uTiltX * 1.5 + blowLean) * heightRatio;\n  \n  // Rounded bottom that sits just above the wick instead of funneling into it.\n  float ovalCutoff = -0.52 + xDist * 1.6 - abs(tiltOffset) * 0.4;\n  alpha *= smoothstep(ovalCutoff - 0.2, ovalCutoff + 0.2, pos.y);\n\n  float tiltMagnitude = abs(uTiltX) + abs(blowLean);\n  float tipBleedFade = smoothstep(0.6, 0.95, heightRatio) * tiltMagnitude * 1.5;\n  alpha *= (1.0 - clamp(tipBleedFade, 0.0, 1.0));\n\n  // === BLUE CURVED LINES AT BASE ===\n  float vCenterY = -0.67;\n  float vSlope = 0.15;\n  float vThickness = 0.5;\n\n  float xAbs = abs(pos.x);\n  float vCurve = vCenterY + pow(xAbs, 1.0) * vSlope;\n  float distToV = abs(pos.y - vCurve);\n\n  float vMask = smoothstep(vThickness, vThickness * 0.2, distToV);\n  float centerFade = smoothstep(0.5, 0.3, xAbs);\n  vMask *= centerFade;\n  float vTopFade = smoothstep(0.2, -1.0, pos.y);\n  vMask *= vTopFade;\n  float vSideFade = smoothstep(1.2, 0.3, xAbs);\n  vMask *= vSideFade;\n\n// === BLUE FLAME BASE ===\n  float baseDist = length(vec2(pos.x * 0.9, pos.y + 0.5));\n  float baseMask = smoothstep(0.35, 0.0, baseDist);\n  color += vec3(-0.3, 0.3, 0.75) * baseMask * 1.5;\n\n  // === GLOBAL HOLLOW MASK ===\n  float edgeDist = abs(pos.x) / max(flameWidth, 0.001);\n  float hollowCurve = smoothstep(0.0, 0.55, edgeDist);\n  float hollowMultiplier = mix(0.85, 1.0, hollowCurve);\n  color *= hollowMultiplier;\n\n  // === INNER CORE 'n' SHAPE HOLLOW MASK ===\n  float nOuterDist = length(vec2(pos.x * 1.0, pos.y - 0.01));\n  float nOuterMask = smoothstep(0.35, 0.0, nOuterDist);\n  float nInnerDist = length(vec2(pos.x * 1.0, pos.y - 0.01));\n  float nInnerMask = smoothstep(0.001, 0.0, nInnerDist);\n  float nShapeMask = nOuterMask * (1.0 - nInnerMask);\n  color *= mix(1.0, 0.65, nShapeMask);\n\n  float luminance = dot(color, vec3(0.400, 0.400, 0.400));\n  color = clamp(color, 0.0, 1.0);\n  \n  // ---> TWEAK: Edge Transparency\n  float edgeAlpha = smoothstep(-0.1, 0.4, 0.6 - adjustedFlameOut);\n  \n  gl_FragColor = vec4(color, luminance * alpha * edgeAlpha);\n}\n";

  var STORE_KEY = "rt-candle-of-hope";
  var FLAME_FILTER = "hue-rotate(8.75deg) saturate(0.7) brightness(1.2)";
  var BODY_SRC = "candle/candle-body.webp";
  var WICK_SRC = "candle/candle-wick.webp";
  var BODY_RATIO = 162 / 72;
  // Native flame canvas from FlamePixi3: 280 x 448, ember at 65% across and 298px up.
  var NATIVE_W = 280, NATIVE_H = 448, EMBER_X = 0.65, EMBER_UP = 298;
  var reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reducedMotion() { return !!(reduceQuery && reduceQuery.matches); }

  /* ---------- Idle motion (flame-motion.ts) ---------- */
  var T = { leanSlow: 0.07, leanMid: 0.072, leanFast: 0.018, bendSlow: 0.046, bendMid: 0.03, heightSlow: 0.03, heightMid: 0.021, heightFast: 0.008, shapeWidth: 0.1, shapeHeight: 0.05, breakGapMin: 12, breakGapRandom: 18, flutterGapMin: 20, flutterGapRandom: 20 };
  function mHash(i, seed) { var x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }
  function mNoise(t, seed) { var i = Math.floor(t), f = t - i, u = f * f * f * (f * (f * 6 - 15) + 10); return mHash(i, seed) * (1 - u) + mHash(i + 1, seed) * u; }
  function mRand(i) { var x = Math.sin(i * 91.7 + 7.3) * 43758.5453; return x - Math.floor(x); }
  function createFlameMotion(seed) {
    var s = seed, breakIndex = Math.floor(seed * 7), breakStart = -9, breakNext = 2.5, breakNeck = 0.88, breakFlick = 0.03, breakLength = 0.4, breakAmp = 1;
    var flutterIndex = Math.floor(seed * 11), flutterStart = -9, flutterNext = 4, flutterLength = 1;
    return function (t) {
      if (t >= breakNext) {
        breakIndex++; breakStart = t;
        breakNeck = 0.84 + 0.08 * mRand(breakIndex);
        breakFlick = (mRand(breakIndex + 50) < 0.5 ? -1 : 1) * (0.015 + 0.045 * mRand(breakIndex + 90));
        breakLength = 0.18 + 0.4 * mRand(breakIndex + 20);
        breakAmp = 0.45 + 0.55 * mRand(breakIndex + 33);
        breakNext = t + T.breakGapMin + T.breakGapRandom * mRand(breakIndex + 7) * mRand(breakIndex + 8) + 1.5 * mRand(breakIndex + 9);
      }
      var bu = t - breakStart;
      var breakEnv = bu < 0 ? 0 : bu < 0.06 ? bu / 0.06 : Math.max(0, 1 - (bu - 0.06) / breakLength);
      var breakAmount = Math.max(0, Math.min(1, breakEnv * breakAmp * (0.65 + 0.35 * mNoise(t * 11 + breakIndex, s + 77) + 0.2 * mNoise(t * 23, s + 78))));
      if (t >= flutterNext) {
        flutterIndex++; flutterStart = t;
        flutterLength = 0.6 + 0.7 * mRand(flutterIndex + 300);
        flutterNext = t + T.flutterGapMin + T.flutterGapRandom * mRand(flutterIndex + 200);
      }
      var fu = t - flutterStart;
      var flutter = fu < 0 || fu > flutterLength ? 0 : Math.sin((Math.PI * fu) / flutterLength);
      var lean = T.leanSlow * mNoise(t * 0.42, s + 1) + T.leanMid * mNoise(t * 1.6, s + 2) + T.leanFast * mNoise(t * 4.1, s + 3);
      var bend = T.bendSlow * mNoise(t * 0.9 + 5, s + 4) + T.bendMid * mNoise(t * 2.3, s + 5);
      var shape = 0.75 * mNoise(t * 0.32, s + 14) + 0.35 * mNoise(t * 0.9, s + 15);
      var height = (1 - T.shapeHeight * shape + T.heightSlow * mNoise(t * 0.5, s + 6) + T.heightMid * mNoise(t * 1.8, s + 7) + T.heightFast * mNoise(t * 4.6, s + 8)) * (1 + 0.04 * breakAmount);
      var width = (1 - 0.45 * (height - 1)) * (1 + 0.03 * mNoise(t * 2.7, s + 9)) * (1 + T.shapeWidth * shape);
      return { lean: lean, bend: bend, wave: 1, height: height, width: width, breakAmount: breakAmount, breakNeck: breakNeck, breakFlick: breakFlick, flutter: flutter };
    };
  }
  function scaleMotion(f, k) {
    return { lean: f.lean * k, bend: f.bend * k, wave: f.wave * k, height: 1 + (f.height - 1) * k, width: 1 + (f.width - 1) * k, breakAmount: f.breakAmount * k, breakNeck: f.breakNeck, breakFlick: f.breakFlick, flutter: f.flutter * k };
  }
  var REST = { lean: 0, bend: 0, wave: 1, height: 1, width: 1, breakAmount: 0, breakNeck: 0.88, breakFlick: 0, flutter: 0 };

  /* ---------- WebGL flame (FlamePixi3 render loop) ---------- */
  var UNIFORMS = ["uTime", "uResolution", "uTiltX", "uBlowStrength", "uStartupProgress", "uExtinguished", "uPosition", "uTouchX", "uTouchY", "uTouchProximity", "uTouchDwell", "uTapBurst", "uTapExtinguish", "uShake", "uMotionLean", "uMotionBend", "uMotionWave", "uMotionHeight", "uMotionWidth", "uBreak", "uBreakNeck", "uBreakFlick", "uFlutter"];

  function compile(gl, src, type) {
    var sh = gl.createShader(type); if (!sh) return null;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }

  // scale: CSS px per native flame px. Returns null when WebGL is unavailable.
  function createFlame(canvas, scale) {
    var gl = null;
    try { gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true }); } catch (e) { gl = null; }
    if (!gl) return null;
    var u = {}, program = null, inputs = { touchX: 0, touchY: 0, touchProximity: 0, touchDwell: 0, tapBurst: 0 };
    var motion = createFlameMotion(Math.random() * 1000);
    var gust = { active: false, nextAt: 4 + Math.random() * 6, startTime: 0, attack: 0, peak: 0, decayRate: 3, value: 0 };
    var smoothedBlow = 0, startup = 0, lit = false, running = false, visible = true, raf = 0;
    var startTime = performance.now(), lastFrame = startTime;

    function setup() {
      var vs = compile(gl, VERT, gl.VERTEX_SHADER), fs = compile(gl, FRAG, gl.FRAGMENT_SHADER);
      if (!vs || !fs) return false;
      program = gl.createProgram(); gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(program, "aPosition"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      UNIFORMS.forEach(function (n) { u[n] = gl.getUniformLocation(program, n); });
      gl.uniform2f(u.uResolution, NATIVE_W, NATIVE_H);
      gl.uniform2f(u.uPosition, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }
    function size() {
      var k = scale * Math.min(3, window.devicePixelRatio || 1);
      var w = Math.max(1, Math.round(NATIVE_W * k)), h = Math.max(1, Math.round(NATIVE_H * k));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      return k;
    }
    if (!setup()) return null;

    function draw(now, still) {
      if (!program || gl.isContextLost()) return;
      var t = (now - startTime) / 1000;
      var dt = Math.min(1 / 30, Math.max(0, (now - lastFrame) / 1000)) || 1 / 60;
      lastFrame = now;
      if (!still) {
        if (!gust.active && t >= gust.nextAt) { gust.active = true; gust.startTime = t; gust.attack = 0.1 + Math.random() * 0.05; gust.peak = 0.3 + Math.random() * 0.25; gust.decayRate = 3.8 + Math.random() * 1.6; }
        if (gust.active) {
          var gt = t - gust.startTime;
          if (gt < gust.attack) { gust.value = gust.peak * (gt / gust.attack); }
          else { gust.value = gust.peak * Math.exp(-(gt - gust.attack) * gust.decayRate); if (gust.value < 0.002) { gust.value = 0; gust.active = false; gust.nextAt = t + 4 + Math.random() * 6; } }
        }
        var rate = gust.value > smoothedBlow ? 20 : 4;
        smoothedBlow += (Math.min(1, gust.value) - smoothedBlow) * (1 - Math.exp(-dt * rate));
        if (lit && startup < 1) startup = Math.min(1, startup + dt / 1.5);
        inputs.tapBurst *= Math.exp(-dt * 3.5);
      } else {
        smoothedBlow = 0; startup = lit ? 1 : 0;
      }
      var eased = 1 - Math.pow(1 - startup, 3);
      var k = size();
      gl.viewport(NATIVE_W * (0.44 + 0.071) * k, (NATIVE_H - 48) * k * 0.6, canvas.width, (NATIVE_H - 48) * k);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.uTime, still ? 1.7 : (t % 100) * (1 + smoothedBlow * 0.5));
      gl.uniform1f(u.uTiltX, 0);
      gl.uniform1f(u.uBlowStrength, smoothedBlow);
      gl.uniform1f(u.uStartupProgress, eased);
      gl.uniform1f(u.uExtinguished, 0);
      gl.uniform1f(u.uTouchX, inputs.touchX);
      gl.uniform1f(u.uTouchY, inputs.touchY);
      gl.uniform1f(u.uTouchProximity, inputs.touchProximity);
      gl.uniform1f(u.uTouchDwell, inputs.touchDwell);
      gl.uniform1f(u.uTapBurst, inputs.tapBurst);
      gl.uniform1f(u.uTapExtinguish, 0);
      gl.uniform1f(u.uShake, 0);
      var m = still ? REST : scaleMotion(motion(t), eased);
      gl.uniform1f(u.uMotionLean, m.lean); gl.uniform1f(u.uMotionBend, m.bend); gl.uniform1f(u.uMotionWave, m.wave);
      gl.uniform1f(u.uMotionHeight, m.height); gl.uniform1f(u.uMotionWidth, m.width);
      gl.uniform1f(u.uBreak, m.breakAmount); gl.uniform1f(u.uBreakNeck, m.breakNeck); gl.uniform1f(u.uBreakFlick, m.breakFlick); gl.uniform1f(u.uFlutter, m.flutter);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function loop() {
      raf = 0;
      if (!running) return;
      if (!canvas.isConnected) { running = false; var lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); return; }
      if (visible && !document.hidden) draw(performance.now(), false);
      raf = requestAnimationFrame(loop);
    }
    function refresh() {
      if (reducedMotion()) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; if (lit) draw(performance.now(), true); return; }
      if (lit && !running) { running = true; lastFrame = performance.now(); raf = requestAnimationFrame(loop); }
    }
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); }, false);
    canvas.addEventListener("webglcontextrestored", function () { if (setup()) refresh(); }, false);
    if (reduceQuery && reduceQuery.addEventListener) reduceQuery.addEventListener("change", refresh);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { visible = entries[entries.length - 1].isIntersecting; }).observe(canvas);
    }
    return {
      light: function () { if (lit) return; lit = true; startup = 0; refresh(); },
      isLit: function () { return lit; },
      // Pointer near the flame, in flame units: x across (0 = wick), y down (-1 top .. 1 bottom).
      touch: function (nx, ny, proximity, dwell) {
        inputs.touchX = nx; inputs.touchY = ny; inputs.touchProximity = proximity; inputs.touchDwell = dwell;
        if (reducedMotion() && lit) draw(performance.now(), true);
      },
      burst: function (amount) {
        inputs.tapBurst = Math.max(inputs.tapBurst, amount);
        if (reducedMotion() && lit) { draw(performance.now(), true); window.setTimeout(function () { inputs.tapBurst = 0; draw(performance.now(), true); }, 450); }
      }
    };
  }

  /* ---------- Candle element ---------- */
  // bodyWidth: CSS px. Lit state is shared by every candle on the page.
  var candles = [];
  function mountCandle(host, bodyWidth) {
    var bodyH = Math.round(bodyWidth * BODY_RATIO);
    var flameRoom = Math.round(bodyH * 0.7);
    var scale = bodyH * 0.005; // native flame px to CSS px, sized against the body like the CandleMe Candle
    var wrap = document.createElement("span");
    wrap.className = "coh-candle";
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.width = Math.max(bodyWidth + 8, Math.round(NATIVE_W * scale * 0.5)) + "px";
    wrap.style.height = (flameRoom + bodyH) + "px";
    var cx = parseFloat(wrap.style.width) / 2;
    var canvas = document.createElement("canvas");
    canvas.className = "coh-flame";
    canvas.style.width = NATIVE_W * scale + "px";
    canvas.style.height = NATIVE_H * scale + "px";
    canvas.style.left = (cx - NATIVE_W * EMBER_X * scale) + "px";
    canvas.style.top = (flameRoom + 1 - (NATIVE_H - EMBER_UP) * scale) + "px";
    canvas.style.filter = FLAME_FILTER;
    var glow = document.createElement("span"); glow.className = "coh-glow";
    glow.style.left = cx + "px"; glow.style.top = (flameRoom * 0.55) + "px";
    var wick = document.createElement("img"); wick.className = "coh-wick"; wick.alt = ""; wick.src = WICK_SRC; wick.decoding = "async";
    wick.style.width = Math.max(2, bodyWidth * 0.14) + "px"; wick.style.left = cx + "px"; wick.style.top = (flameRoom - bodyH * 0.06) + "px"; wick.style.height = bodyH * 0.2 + "px";
    var body = document.createElement("img"); body.className = "coh-body"; body.alt = ""; body.src = BODY_SRC; body.decoding = "async";
    body.style.width = bodyWidth + "px"; body.style.height = bodyH + "px"; body.style.left = (cx - bodyWidth / 2) + "px"; body.style.top = flameRoom + "px";
    var fallback = document.createElement("span"); fallback.className = "coh-fallback-flame";
    fallback.style.left = cx + "px"; fallback.style.top = (flameRoom * 0.35) + "px"; fallback.style.height = (flameRoom * 0.62) + "px";
    wrap.appendChild(glow); wrap.appendChild(wick); wrap.appendChild(body); wrap.appendChild(canvas); wrap.appendChild(fallback);
    host.appendChild(wrap);
    var flame = createFlame(canvas, scale);
    if (!flame) wrap.classList.add("coh-candle--no-gl");
    var c = {
      host: host, wrap: wrap, flame: flame, down: false, dwell: 0,
      light: function () { wrap.classList.add("is-lit"); if (flame) flame.light(); },
      geometry: function () {
        var r = canvas.getBoundingClientRect();
        // Flame box like useFlameTouchHandlers: across from the ember, down over the flame's height.
        return { left: r.left, top: r.top, width: r.width, height: r.height - EMBER_UP * scale + 20 * scale };
      }
    };
    function sample(ev) {
      var g = c.geometry(); if (!g.width) return null;
      var nx = ((ev.clientX - g.left) / g.width - EMBER_X) * 2;
      var ny = ((ev.clientY - g.top) / g.height) * 2 - 1;
      return { nx: nx, ny: ny, dist: Math.sqrt(nx * nx + ny * ny), touch: ev.pointerType === "touch" };
    }
    function feed(ev) {
      if (!flame) return;
      var s = sample(ev); if (!s) return;
      var boost = s.touch ? 1.25 : 1;
      flame.touch(s.nx, s.ny, Math.max(0, Math.min(1, (1 - s.dist * 0.5) * boost)), c.dwell);
    }
    var dwellTimer = 0;
    host.addEventListener("pointermove", feed);
    host.addEventListener("pointerdown", function (ev) {
      c.down = true; feed(ev);
      window.clearInterval(dwellTimer);
      dwellTimer = window.setInterval(function () { c.dwell = Math.min(1, c.dwell + 0.08); }, 50);
    });
    function release() {
      c.down = false; c.dwell = 0; window.clearInterval(dwellTimer);
      if (flame) flame.touch(0, 0, 0, 0);
    }
    host.addEventListener("pointerup", release);
    host.addEventListener("pointercancel", release);
    host.addEventListener("pointerleave", release);
    candles.push(c);
    if (state.lit) c.light();
    return c;
  }
  function lightAll(burst) {
    state.lit = true;
    candles = candles.filter(function (c) { return c.wrap.isConnected; });
    candles.forEach(function (c) { if (!c.wrap.isConnected) return; var was = c.flame && c.flame.isLit(); c.light(); if (burst && was && c.flame) c.flame.burst(0.9); });
    labelAll();
  }

  /* ---------- Keep (this browser only) ---------- */
  function readKept() {
    try { var v = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); return !!(v && v.v === 1 && v.kept === true); } catch (e) { return false; }
  }
  function writeKept(kept) {
    try {
      if (kept) localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, kept: true, kept_on: new Date().toISOString().slice(0, 10) }));
      else localStorage.removeItem(STORE_KEY);
      return true;
    } catch (e) { return false; }
  }
  var params = new URLSearchParams(window.location.search);
  var state = { kept: readKept(), lit: false, receivedArticle: params.get("candle") === "hope" ? (params.get("article") || "") : null };
  if (state.kept) state.lit = true;

  function syncKeepButtons() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-coh-keep]"), function (b) {
      var pressed = state.kept ? "true" : "false";
      var text = state.kept ? "Kept on this browser" : (b.getAttribute("data-coh-keep") === "received" ? "Keep this candle" : "Keep my candle");
      if (b.getAttribute("aria-pressed") !== pressed) b.setAttribute("aria-pressed", pressed);
      if (b.textContent !== text) b.textContent = text;
    });
  }
  function toggleKeep(statusEl) {
    var next = !state.kept;
    if (!writeKept(next)) { say(statusEl, "This browser is not allowing storage, so the candle cannot be kept here. It stays lit while this page is open."); lightAll(false); return; }
    state.kept = next;
    if (next) lightAll(false);
    syncKeepButtons();
    say(statusEl, next ? "Kept. Your candle stays lit on this browser when you come back. No sign-in or notifications." : "Removed from this browser.");
  }
  function say(el, text) { if (el) { el.textContent = ""; window.setTimeout(function () { el.textContent = text; }, 30); } }

  /* ---------- Share ---------- */
  function shareUrl(articleId) {
    var u = new URL(window.location.origin + window.location.pathname);
    if (articleId) u.searchParams.set("article", articleId);
    u.searchParams.set("candle", "hope");
    return u.toString();
  }
  function shareText(ctx, note) {
    var lines = [];
    if (note) lines.push(note);
    lines.push(ctx.title ? "A Candle of Hope from The Regeneration Times, with this story: " + ctx.title : "A Candle of Hope from The Regeneration Times.");
    return lines.join("\n\n");
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove(); if (ok) resolve(); else reject(new Error("copy"));
    });
  }
  function share(method, ctx, note, statusEl) {
    var url = shareUrl(ctx.articleId);
    note = (note || "").trim();
    if (method === "copy") {
      copyText(url).then(function () { say(statusEl, "Link copied. It includes only the link" + (note ? ", not your note." : ".")); }, function () { say(statusEl, "Copy was blocked. Select and copy this link: " + url); });
    } else if (method === "sms") {
      var body = shareText(ctx, note) + "\n" + url;
      window.location.href = "sms:?&body=" + encodeURIComponent(body);
      say(statusEl, "Opening your text messages. Your note, if any, goes only in that message.");
    } else if (method === "native" && navigator.share) {
      navigator.share({ title: "A Candle of Hope", text: shareText(ctx, note), url: url }).then(function () { say(statusEl, "Shared."); }, function () { say(statusEl, "Sharing was canceled."); });
    }
  }

  /* ---------- Panel (masthead and story use the same builder) ---------- */
  var panelCount = 0;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function buildPanel(ctx) {
    var id = "coh-panel-" + (++panelCount);
    var panel = el("div", "coh-panel coh-panel--" + ctx.kind);
    panel.id = id; panel.setAttribute("role", "group"); panel.setAttribute("aria-labelledby", id + "-title");
    var title = el("p", "coh-title", ctx.kind === "story" ? "Share with a Candle of Hope" : "Candle of Hope"); title.id = id + "-title";
    panel.appendChild(title);
    var lede = ctx.kind === "story"
      ? "Send this story with a lit candle. The person you send it to sees the candle first, then this story and its evidence level."
      : (ctx.received ? "Someone shared a Candle of Hope with you. Keep it lit on this browser, read the latest research and share it onward. No sign-in, profile or notifications." : "Light it for someone you are thinking of. Keep it on this browser and share it with research that may help. No sign-in, profile or notifications.");
    panel.appendChild(el("p", "coh-lede", lede));
    var status = el("p", "coh-status"); status.setAttribute("role", "status");
    if (ctx.kind !== "story") {
      var keep = el("button", "coh-link coh-keep"); keep.type = "button"; keep.setAttribute("data-coh-keep", "masthead");
      keep.addEventListener("click", function () { toggleKeep(status); });
      panel.appendChild(keep);
    }
    var noteId = id + "-note";
    var label = el("label", "coh-label", "Add a short private note (optional)"); label.htmlFor = noteId;
    var note = el("textarea", "coh-note"); note.id = noteId; note.rows = 2; note.maxLength = 280; note.setAttribute("autocomplete", "off");
    var help = el("p", "coh-help", "Your note goes only into your own text message or share sheet. It is never added to the link. Copy link copies only the link.");
    panel.appendChild(label); panel.appendChild(note); panel.appendChild(help);
    var actions = el("div", "coh-actions");
    [["copy", "Copy link only"], ["sms", "Text message"], ["native", "More ways to share"]].forEach(function (a) {
      if (a[0] === "native" && !navigator.share) return;
      var b = el("button", "coh-link", a[1]); b.type = "button"; b.setAttribute("data-coh-share", a[0]);
      b.addEventListener("click", function () { lightAll(false); share(a[0], ctx, note.value, status); });
      actions.appendChild(b);
    });
    panel.appendChild(actions);
    if (ctx.kind !== "story") {
      var up = el("p", "coh-updates");
      up.appendChild(el("span", "coh-updates-label", "Research updates: "));
      [["#latest", "Latest research"], ["#my-emails", "My emails"], ["#reader-stories", "Reader stories"]].forEach(function (l, i) {
        if (i) up.appendChild(document.createTextNode(" \u00b7 "));
        var a = el("a", "", l[1]); a.href = l[0]; a.addEventListener("click", function () { if (ctx.close) ctx.close(false); }); up.appendChild(a);
      });
      panel.appendChild(up);
    }
    panel.appendChild(status);
    syncKeepButtonsSoon();
    return panel;
  }
  function syncKeepButtonsSoon() { window.setTimeout(syncKeepButtons, 0); }

  /* ---------- Masthead ---------- */
  function initMasthead() {
    var h1 = document.querySelector(".masthead h1");
    if (!h1) return;
    var anchor = el("div", "coh-masthead");
    var btn = el("button", "coh-candle-button coh-tile coh-tile--top"); btn.type = "button"; btn.id = "candle-of-hope";
    btn.setAttribute("aria-expanded", "false");
    var sr = el("span", "sr-only"); btn.appendChild(sr);
    anchor.appendChild(btn);
    h1.parentNode.insertBefore(anchor, h1);
    mountCandle(btn, TILE_BODY);
    var panel = null;
    var ctx = { kind: "masthead", received: state.receivedArticle === "", close: close };
    btn.title = "Candle of Hope";
    function label() { var t = state.lit ? "Candle of Hope, lit. Keep or share it" : "Light a Candle of Hope"; sr.textContent = t; btn.setAttribute("aria-label", t); }
    launchers.push(label);
    function open() {
      if (!panel) { panel = buildPanel(ctx); anchor.appendChild(panel); }
      panel.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", panel.id);
      placePanel();
    }
    function close(focus) {
      if (!panel || panel.hidden) return;
      panel.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (focus) btn.focus();
    }
    btn.addEventListener("click", function () {
      var wasLit = state.lit;
      lightAll(true); labelAll();
      if (!wasLit) { open(); return; }
      if (panel && !panel.hidden) close(false); else open();
    });
    btn.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(true); });
    anchor.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.stopPropagation(); close(true); } });
    document.addEventListener("pointerdown", function (ev) { if (panel && !panel.hidden && !anchor.contains(ev.target)) close(false); });

    // Black square tile, about 165 x 180 at full size. It sits beside the title
    // (or above it on narrow screens), shrinking until it clears every line of
    // masthead text and stays inside the window.
    function textRects(node) {
      if (!node) return [];
      var r = document.createRange(); r.selectNodeContents(node);
      return Array.prototype.filter.call(r.getClientRects(), function (x) { return x.width > 1; });
    }
    function place() {
      var lines = textRects(h1);
      if (!lines.length) return;
      var mast = h1.parentNode, m = mast.getBoundingClientRect(), a = anchor.getBoundingClientRect();
      var vw = document.documentElement.clientWidth;
      var gutter = vw < 600 ? 10 : 16, gap = vw < 600 ? 8 : 16;
      var blocks = [];
      Array.prototype.forEach.call(mast.querySelectorAll(".edition, .dateline, h1, .tagline"), function (n) { blocks = blocks.concat(textRects(n)); });
      Array.prototype.forEach.call(mast.querySelectorAll(":scope > button, .jump-nav"), function (n) { var r = n.getBoundingClientRect(); if (r.width) blocks.push(r); });
      var limitTop = m.top + 6;
      function clear(x, y, w, h) {
        if (x < gutter || x + w > vw - gutter || y < limitTop) return false;
        return blocks.every(function (r) { return x + w + 4 <= r.left || x >= r.right + 4 || y + h + 4 <= r.top || y >= r.bottom + 4; });
      }
      var best = null;
      function consider(fn) {
        for (var w = TILE_W; w >= TILE_MIN; w -= 3) {
          var h = Math.round(w * TILE_H / TILE_W), p = fn(w, h);
          if (clear(p.x, p.y, w, h)) { if (!best || w > best.w) best = { x: p.x, y: p.y, w: w, h: h }; return; }
        }
      }
      // Beside the end of each title line, centered on it.
      lines.forEach(function (ln) {
        consider(function (w, h) { return { x: ln.right + gap, y: Math.max(limitTop, (ln.top + ln.bottom) / 2 - h / 2) }; });
      });
      // Top right corner of the masthead, above the title.
      consider(function (w, h) { return { x: Math.min(m.right, vw - gutter) - w, y: limitTop }; });
      if (!best) { var fw = TILE_MIN, fh = Math.round(fw * TILE_H / TILE_W); best = { x: Math.min(m.right, vw - gutter) - fw, y: limitTop, w: fw, h: fh }; }
      btn.style.width = best.w + "px"; btn.style.height = best.h + "px";
      btn.style.setProperty("--coh-k", (best.w / TILE_W).toFixed(3));
      btn.style.left = Math.round(best.x - a.left) + "px"; btn.style.top = Math.round(best.y - a.top) + "px";
      btn.classList.add("is-placed");
      placePanel();
    }
    function placePanel() {
      if (!panel || panel.hidden) return;
      panel.style.top = (parseFloat(btn.style.top) + btn.offsetHeight + 6) + "px";
    }
    label();
    place();
    window.addEventListener("resize", place, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    window.addEventListener("load", place);
    if (ctx.received) { lightAll(false); label(); open(); }
  }

  /* ---------- Bottom corner launcher ---------- */
  // A smaller fixed tile at the bottom left (the care desk bar is bottom right).
  // Same behavior as the masthead tile; its panel opens just above it.
  function initDock() {
    var btn = el("button", "coh-candle-button coh-tile coh-tile--dock is-placed"); btn.type = "button"; btn.id = "candle-of-hope-dock";
    btn.setAttribute("aria-expanded", "false"); btn.title = "Candle of Hope";
    var sr = el("span", "sr-only"); btn.appendChild(sr);
    document.body.appendChild(btn);
    mountCandle(btn, DOCK_BODY);
    var panel = null, ctx = { kind: "masthead", received: false, close: close };
    function label() { var t = state.lit ? "Candle of Hope, lit. Keep or share it" : "Light a Candle of Hope"; sr.textContent = t; btn.setAttribute("aria-label", t); }
    launchers.push(label);
    function open() {
      if (!panel) { panel = buildPanel(ctx); panel.classList.add("coh-panel--dock"); document.body.appendChild(panel); }
      panel.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", panel.id);
    }
    function close(focus) {
      if (!panel || panel.hidden) return;
      panel.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (focus) btn.focus();
    }
    btn.addEventListener("click", function () {
      var wasLit = state.lit;
      lightAll(true); labelAll();
      if (!wasLit) { open(); return; }
      if (panel && !panel.hidden) close(false); else open();
    });
    btn.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(true); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && panel && !panel.hidden && panel.contains(ev.target)) { ev.stopPropagation(); close(true); } });
    document.addEventListener("pointerdown", function (ev) { if (panel && !panel.hidden && !panel.contains(ev.target) && !btn.contains(ev.target)) close(false); });
    label();
  }
  var launchers = [];
  function labelAll() { launchers.forEach(function (f) { f(); }); }
  var TILE_W = 165, TILE_H = 180, TILE_MIN = 52, TILE_BODY = 46, DOCK_BODY = 21;

  /* ---------- Story sharing and the received candle ---------- */
  function escapeHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function storyShareHtml(article) {
    if (!article || !article.id) return "";
    return '<p class="coh-story-share"><button type="button" class="coh-story-share-button" data-coh-story="' + escapeHtml(article.id) + '" aria-expanded="false">Share with a Candle of Hope</button></p>';
  }
  function receivedHtml(article) {
    if (!article || state.receivedArticle !== article.id) return "";
    return '<div class="coh-received">' +
      '<button type="button" class="coh-candle-button coh-candle-button--received" data-coh-mount aria-label="Candle of Hope, lit. Touch the flame"></button>' +
      '<div class="coh-received-text"><p class="coh-received-title">A Candle of Hope was shared with you</p>' +
      '<p class="coh-received-evidence"><span>Evidence level:</span> ' + escapeHtml(article.evidence_level || "Not stated") + '</p>' +
      '<p class="coh-received-actions"><button type="button" class="coh-link" data-coh-keep="received" aria-pressed="false">Keep this candle</button></p>' +
      '<p class="coh-status" role="status"></p></div></div>';
  }
  function mountPending(root) {
    var pending = (root || document).querySelectorAll("[data-coh-mount]:not([data-coh-mounted])");
    if (!pending.length) return;
    Array.prototype.forEach.call(pending, function (b) {
      b.setAttribute("data-coh-mounted", "");
      mountCandle(b, 15);
      lightAll(false);
      b.addEventListener("click", function () { lightAll(true); });
    });
    syncKeepButtons();
  }
  function initContent() {
    var content = document.getElementById("content");
    if (!content) return;
    content.addEventListener("click", function (ev) {
      var keep = ev.target.closest("[data-coh-keep]");
      if (keep && content.contains(keep)) { var box = keep.closest(".coh-received"); toggleKeep(box && box.querySelector(".coh-status")); return; }
      var btn = ev.target.closest("[data-coh-story]");
      if (!btn) return;
      var holder = btn.parentNode, existing = holder.nextElementSibling;
      if (existing && existing.classList.contains("coh-panel")) {
        var show = existing.hidden; existing.hidden = !show; btn.setAttribute("aria-expanded", show ? "true" : "false"); return;
      }
      var entry = btn.closest(".entry"), head = entry && entry.querySelector(".head-text");
      var panel = buildPanel({ kind: "story", articleId: btn.getAttribute("data-coh-story"), title: head ? head.textContent : "" });
      holder.parentNode.insertBefore(panel, holder.nextSibling);
      btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", panel.id);
      var first = panel.querySelector("textarea"); if (first) first.focus({ preventScroll: true });
    });
    content.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      var panel = ev.target.closest && ev.target.closest(".coh-panel--story");
      if (!panel) return;
      ev.stopPropagation(); panel.hidden = true;
      var btn = panel.previousElementSibling && panel.previousElementSibling.querySelector("[data-coh-story]");
      if (btn) { btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
    mountPending(content);
    if ("MutationObserver" in window) new MutationObserver(function () { mountPending(content); }).observe(content, { childList: true, subtree: true });
  }

  window.RTCandle = { storyShareHtml: storyShareHtml, receivedHtml: receivedHtml, shareUrl: shareUrl };

  function init() { initMasthead(); initDock(); initContent(); lightAll(false); syncKeepButtons(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
