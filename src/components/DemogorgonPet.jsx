import React, { useEffect, useRef, useState } from 'react'
import { DART_DIALOGUES, pickFreshLine, createPageDialogueSelector } from '../data/dartDialogues'

const CANCEL = Symbol('cancel')
const STORAGE_ADOPTED_KEY = 'dart_pet_adopted_v1'
const STORAGE_PREFS_KEY = 'dart_pet_prefs_v1'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (a) => a[(Math.random() * a.length) | 0]
const ease = (p) => p * p * (3 - 2 * p)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const TEXTY = /^(H[1-6]|P|A|BUTTON|LABEL|LI)$/

const CLIMB_SELECTOR =
  '[data-demo-climb],.project-focus-card,.cert-card,.record-card,.about-glass-card,.connect-channel-card,.section-name-heading,h1,h2,.btn-hero-primary,.btn-hero-secondary'

const CSS = `
@property --k{syntax:'<number>';inherits:true;initial-value:0}
.mdg{position:fixed;left:0;top:0;width:200px;height:160px;pointer-events:none;transform-origin:100px 150px;will-change:transform;--t:.95s;--tilt:0deg}
.mdg svg{width:200px;height:160px;overflow:visible;display:block;transform-origin:100px 150px;filter:drop-shadow(0 0 10px rgba(210,35,85,.35)) drop-shadow(0 8px 14px rgba(0,0,0,.78));transition:opacity .35s ease,transform .45s ease}
.mdg svg *{pointer-events:visiblePainted;cursor:grab;touch-action:none}
.mdg svg .shadow{pointer-events:none}
.mdg.grab svg *{cursor:grabbing}
.mdg:focus-visible{outline:2px solid #e84870;outline-offset:4px;border-radius:12px}
.mdg.run{--t:.52s}.mdg.climb{--t:.8s}
.mdg.is-hidden{opacity:0;pointer-events:none !important}
.mdg.is-hidden svg *{pointer-events:none !important}
.mdg.in-portal svg{transform:scale(.08);opacity:0}
.mdg.portal-peek svg{transform:scale(.62) translateY(18px);opacity:1}
.mdg .claw{fill:none;stroke:#e6dcd2;stroke-width:2.2;stroke-linecap:round}
.mdg .head{--k:0;transition:--k .2s ease-out}
.mdg.hov .head{--k:.32}.mdg.peek .head{--k:.42}.mdg.open .head{--k:1}
.mdg.sleep .head{--k:0}
.mdg.speak .head{animation:dartSpeakMouth .32s ease-in-out infinite alternate}
.mdg .headrot{transform:rotate(calc(78deg + var(--look,0deg) + var(--tilt,0deg)));transition:transform .18s ease-out}
.mdg .pt{transform:rotate(calc((var(--c) + (var(--o) - var(--c)) * var(--k)) * 1deg))}
.mdg .in,.mdg .core{opacity:var(--k)}
.mdg .pos,.mdg .up{transition:transform .48s cubic-bezier(.3,1.25,.5,1)}
.mdg.stand .pos{transform:translateX(38px)}
.mdg.stand .up{transform:rotate(-64deg)}
.mdg.stand .ar{transform:rotate(64deg)}.mdg.stand .fa{transform:rotate(-28deg)}
.mdg.stand .lg{transform:rotate(16deg)}.mdg.stand .sh{transform:rotate(-8deg)}
.mdg.stand .headrot{transform:rotate(calc(96deg + var(--look,0deg) + var(--tilt,0deg)))}
.mdg.stand.mv .lg{animation:bipL var(--t) ease-in-out infinite}
.mdg.stand.mv .sh{animation:bipS var(--t) linear infinite}
.mdg.stand.mv .ar{animation:bipA var(--t) ease-in-out infinite}
.mdg.stand.mv .fa{animation:none}
.mdg.stand.mv .ph,.mdg.stand.mv .ph .sh,.mdg.stand.mv .ar.n{animation-delay:calc(var(--t) / -2)}

/* Sitting pose */
.mdg.sit .pos{transform:translate(26px, 8px)}
.mdg.sit .up{transform:rotate(-56deg)}
.mdg.sit .lg{transform:rotate(-68deg)}
.mdg.sit .sh{transform:rotate(72deg)}
.mdg.sit .ar{transform:rotate(42deg)}
.mdg.sit .fa{transform:rotate(-35deg)}
.mdg.sit .headrot{transform:rotate(calc(88deg + var(--look,0deg) + var(--tilt,0deg)))}

/* Sleeping pose */
.mdg.sleep .bob{transform:translateY(14px) scaleY(.9)}
.mdg.sleep .up{transform:rotate(14deg)}
.mdg.sleep .lg{transform:rotate(-54deg)}
.mdg.sleep .sh{transform:rotate(82deg)}
.mdg.sleep .ar{transform:rotate(58deg)}
.mdg.sleep .fa{transform:rotate(-78deg)}
.mdg.sleep .bob{animation:sleepBreathe 3.4s ease-in-out infinite}

/* Dusting off / recovering pose */
.mdg.dust .ar.n{animation:dustArm .36s ease-in-out 3 alternate}
.mdg.dust .ar.n .fa{animation:dustFore .36s ease-in-out 3 alternate}

/* Speaking gesture when idle/standing/sitting (never overrides walk/climb/air) */
.mdg.speak:not(.mv):not(.climb):not(.air):not(.sleep) .ar.n{animation:speakArm .42s ease-in-out infinite alternate}
.mdg.speak:not(.mv):not(.climb):not(.air):not(.sleep) .ar.n .fa{animation:speakFore .42s ease-in-out infinite alternate}

/* Upside-down hanging pose */
.mdg.hang .shadow,.mdg.wall .shadow,.mdg.air .shadow,.mdg.sleep .shadow{opacity:0}
.mdg.hang .lg{transform:rotate(32deg)}
.mdg.hang .sh{transform:rotate(-28deg)}
.mdg.hang .ar{transform:rotate(-48deg)}
.mdg.hang .fa{transform:rotate(20deg)}

/* Tumbling pose */
.mdg.tumble svg{animation:dartTumble .52s linear infinite}

.mdg .hs{transition:opacity .2s}
.mdg .hfr{transform:rotate(calc(64deg + var(--fl,0deg)));transition:transform .2s}
.mdg .hF{--k:1;opacity:0;transform:scale(.25,1);transition:opacity .22s,transform .38s cubic-bezier(.3,1.5,.5,1)}
.mdg.front .hF{opacity:1;transform:none}
.mdg.front .hs{opacity:0}
.mdg .tail{animation:tail 2.4s ease-in-out infinite alternate}
.mdg.idle .bob{animation:breathe 2.8s ease-in-out infinite}
.mdg.mv .bob{animation:bob var(--t) ease-in-out infinite}
.mdg.mv .headbob{animation:hb var(--t) ease-in-out infinite}
.mdg.mv .lg,.mdg.mv .ar{animation:thA var(--t) ease-in-out infinite}
.mdg.mv .sh,.mdg.mv .fa{animation:shA var(--t) linear infinite}
.mdg.mv .ph,.mdg.mv .ph .sh,.mdg.mv .ph .fa{animation-delay:calc(var(--t) / -2)}
.mdg.climb .ar{animation:clA var(--t) ease-in-out infinite}
.mdg.jump .ar{transform:rotate(-75deg)}.mdg.jump .fa{transform:rotate(25deg)}.mdg.jump .lg{transform:rotate(38deg)}.mdg.jump .sh{transform:rotate(-10deg)}
.mdg.air .ar,.mdg.air .lg{animation:flail .28s ease-in-out infinite alternate}
.mdg.air.fast-drag .ar,.mdg.air.fast-drag .lg{animation:flail .13s ease-in-out infinite alternate}
.mdg.air .ph{animation-delay:-.14s}
.mdg.wave .ar.n{animation:waveA .45s ease-in-out infinite alternate}
.mdg.wave .ar.n .fa{animation:waveF .45s ease-in-out infinite alternate}
.mdg.shake svg{animation:shk .07s linear 8}

@keyframes bipL{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(40deg)}}
@keyframes bipS{0%,50%{transform:rotate(-8deg)}75%{transform:rotate(34deg)}100%{transform:rotate(-8deg)}}
@keyframes bipA{0%,100%{transform:rotate(88deg)}50%{transform:rotate(38deg)}}
@keyframes thA{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(24deg)}}
@keyframes shA{0%,50%{transform:rotate(0)}75%{transform:rotate(38deg)}100%{transform:rotate(0)}}
@keyframes clA{0%,100%{transform:rotate(-70deg)}50%{transform:rotate(5deg)}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}
@keyframes hb{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.5deg)}}
@keyframes breathe{50%{transform:translateY(1.6px)}}
@keyframes sleepBreathe{0%,100%{transform:translateY(14px) scaleY(.9)}50%{transform:translateY(16px) scaleY(.87)}}
@keyframes tail{from{transform:rotate(-6deg)}to{transform:rotate(8deg)}}
@keyframes flail{from{transform:rotate(-60deg)}to{transform:rotate(35deg)}}
@keyframes waveA{from{transform:rotate(-150deg)}to{transform:rotate(-118deg)}}
@keyframes waveF{from{transform:rotate(-30deg)}to{transform:rotate(30deg)}}
@keyframes speakArm{from{transform:rotate(-25deg)}to{transform:rotate(-55deg)}}
@keyframes speakFore{from{transform:rotate(-35deg)}to{transform:rotate(10deg)}}
@keyframes dustArm{from{transform:rotate(-15deg)}to{transform:rotate(35deg)}}
@keyframes dustFore{from{transform:rotate(-55deg)}to{transform:rotate(-10deg)}}
@keyframes dartSpeakMouth{0%{--k:.25}100%{--k:.72}}
@keyframes dartTumble{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes shk{0%{transform:translateX(-2px)}50%{transform:translateX(2px)}100%{transform:translateX(-2px)}}

/* Wooden Adoption Crate */
.mdg-box{position:fixed;left:50%;bottom:0;pointer-events:none;transform-origin:50% 100%;animation:boxdrop .85s cubic-bezier(.22,1.28,.36,1) both;filter:drop-shadow(0 14px 26px rgba(0,0,0,.85)) drop-shadow(0 0 18px rgba(210,35,85,.22))}
.mdg-box.f{pointer-events:auto;cursor:pointer}
.mdg-box svg{width:100%;height:100%;display:block;overflow:visible}
.mdg-box.wig{animation:boxwig 3.2s ease-in-out infinite}
.mdg-box.shk{animation:boxshk .42s linear}
.mdg-box.gone{animation:boxgone .45s ease-in forwards}
.mdg-box .hands{transition:opacity .2s}.mdg-box.open .hands{opacity:0}
.mdg-box-dismiss{position:absolute;top:12px;right:8px;width:22px;height:22px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(12,8,15,.88);color:#e6dcd2;font:700 12px/1 system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;pointer-events:auto;transition:background .2s,border-color .2s}
.mdg-box-dismiss:hover{background:#a51c30;border-color:#ff414d;color:#fff}
@keyframes boxdrop{0%{transform:translateY(-220px) scale(.86);opacity:0}65%{transform:translateY(4px) scale(1.04,.94);opacity:1}84%{transform:translateY(-8px) scale(.98,1.03)}100%{transform:none;opacity:1}}
@keyframes boxwig{0%,55%,100%{transform:rotate(0)}62%{transform:rotate(-2.5deg)}70%{transform:rotate(2.5deg)}78%{transform:rotate(-1.5deg)}86%{transform:rotate(1deg)}}
@keyframes boxshk{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px) rotate(-2deg)}40%{transform:translateX(7px) rotate(2deg)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}
@keyframes boxgone{0%{transform:none;opacity:1}30%{transform:scale(1.08,.9)}100%{transform:translateY(24px) scale(.1) rotate(-14deg);opacity:0}}

/* Modern Floating Glassmorphic Speech Bubble */
.mdg-bubble{position:fixed;left:0;top:0;display:inline-flex;align-items:center;gap:8px;width:max-content;max-width:min(255px,calc(100vw - 24px));padding:8px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(22,12,24,.94),rgba(10,7,14,.92));border:1px solid rgba(232,72,112,.48);color:#f3ece6;font:500 12.5px/1.35 'Inter',system-ui,-apple-system,Segoe UI,sans-serif;letter-spacing:.015em;box-shadow:0 12px 30px rgba(0,0,0,.72),0 0 18px rgba(210,35,85,.24),inset 0 1px 0 rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);opacity:0;pointer-events:none;transition:opacity .2s ease}
.mdg-bubble:before{content:'';width:7px;height:7px;border-radius:50%;flex-shrink:0;background:#ff3b6b;box-shadow:0 0 8px #ff3b6b;animation:mdgDot 1.6s ease-in-out infinite}
.mdg-bubble.on{opacity:1;animation:mdgMsgIn .32s cubic-bezier(.22,1.35,.36,1)}
@keyframes mdgMsgIn{0%{opacity:0;filter:blur(4px);margin-top:8px}100%{opacity:1;filter:blur(0);margin-top:0}}
@keyframes mdgDot{0%,100%{transform:scale(.9);opacity:.75}50%{transform:scale(1.2);opacity:1}}
/* Dart Food */
.dart-food {
  position: fixed;
  bottom: 12px;
  font-size: 30px;
  z-index: 849;
  pointer-events: none;
  animation: dartFoodDrop 0.8s ease-in forwards;
}

@keyframes dartFoodDrop {
  0% {
    transform: translate(-50%, -100vh) rotate(-45deg);
  }
  85% {
    transform: translate(-50%, 0);
  }
  92% {
    transform: translate(-50%, -12px);
  }
  100% {
    transform: translate(-50%, 0);
  }
}
/* Unobtrusive Modern Dart Feeding Widget */
.dart-ctrl-wrap {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 840;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}
.dart-ctrl-toggle {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 8px 16px 8px 12px;
  border-radius: 9999px;
  background: linear-gradient(135deg, rgba(32, 14, 28, 0.88) 0%, rgba(14, 10, 18, 0.94) 100%);
  border: 1px solid rgba(255, 77, 109, 0.38);
  color: #fff;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 1.1px;
  cursor: pointer;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.65),
    0 0 16px rgba(232, 72, 112, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
  transition: border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease, transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
  overflow: hidden;
  user-select: none;
}
.dart-ctrl-toggle::before {
  content: '';
  position: absolute;
  top: 0;
  left: -120%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
  transition: left 0.65s ease;
  pointer-events: none;
}
.dart-ctrl-toggle:hover::before {
  left: 120%;
}
.dart-ctrl-toggle:hover {
  transform: translateY(-2px) scale(1.03);
  border-color: rgba(255, 85, 120, 0.85);
  background: linear-gradient(135deg, rgba(50, 18, 40, 0.96) 0%, rgba(22, 12, 26, 0.98) 100%);
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.75),
    0 0 24px rgba(255, 77, 109, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.dart-ctrl-toggle:active {
  transform: translateY(0) scale(0.97);
  box-shadow:
    0 4px 14px rgba(0, 0, 0, 0.7),
    0 0 12px rgba(255, 77, 109, 0.35);
}
.dart-ctrl-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 77, 109, 0.16);
  box-shadow: inset 0 0 8px rgba(255, 77, 109, 0.2);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease;
}
.dart-ctrl-toggle:hover .dart-ctrl-icon-wrap {
  transform: scale(1.15) rotate(-6deg);
  background: rgba(255, 77, 109, 0.28);
}
.dart-ctrl-icon {
  font-size: 13px;
  line-height: 1;
  filter: drop-shadow(0 1px 3px rgba(0,0,0,0.5));
}
.dart-ctrl-text {
  background: linear-gradient(180deg, #ffffff 40%, #ffd2dc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 12px rgba(255, 77, 109, 0.3);
}
.dart-ctrl-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff4d6d;
  box-shadow: 0 0 6px #ff4d6d;
  animation: dartLiveDot 2.2s infinite ease-in-out;
}
@keyframes dartLiveDot {
  0%, 100% { opacity: 0.5; transform: scale(0.85); box-shadow: 0 0 4px #ff4d6d; }
  50% { opacity: 1; transform: scale(1.2); box-shadow: 0 0 10px #ff4d6d, 0 0 16px #ff4d6d; }
}
.dart-ctrl-dot{width:6px;height:6px;border-radius:50%;background:#e84870;box-shadow:0 0 6px #e84870}
.dart-ctrl-dot.is-off{background:#64748b;box-shadow:none}
@media (max-width:600px){
  .dart-ctrl-wrap{right:12px;bottom:12px}
  .dart-ctrl-toggle{padding:7px 12px 7px 10px;font-size:10.5px;gap:7px;letter-spacing:.8px}
  .dart-ctrl-icon-wrap{width:19px;height:19px}
  .dart-ctrl-icon{font-size:11px}
}
.dart-ctrl-panel{width:210px;padding:10px;border-radius:12px;border:1px solid rgba(232,72,112,.36);background:rgba(12,8,15,.94);backdrop-filter:blur(14px);box-shadow:0 16px 36px rgba(0,0,0,.8);display:flex;flex-direction:column;gap:6px}
.dart-ctrl-title{font-size:10px;font-weight:800;letter-spacing:1.2px;color:#e884a4;text-transform:uppercase;margin:0 0 4px 2px}
.dart-ctrl-btn{width:100%;text-align:left;padding:6px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#f3ece6;font-size:11.5px;font-weight:600;cursor:pointer;transition:background .18s,border-color .18s}
.dart-ctrl-btn:hover{background:rgba(232,72,112,.18);border-color:rgba(232,72,112,.45)}

@media (prefers-reduced-motion:reduce){.mdg .tail,.mdg.idle .bob,.mdg-bubble:before{animation:none !important}}
`

const seg = (L, a, b, d) => {
  const g = `url(#${d ? 'mdgLimbD' : 'mdgLimb'})`
  return `<path d="M${-a / 2} 0C${-a * 0.9} ${L * 0.3} ${-b * 1.2} ${L * 0.7} ${-b / 2} ${L}L${b / 2} ${L}C${b * 1.2} ${L * 0.7} ${a * 0.9} ${L * 0.3} ${a / 2} 0Z" fill="${g}" stroke="#12070d" stroke-width="1" stroke-linejoin="round"/><circle cy="${L}" r="${b * 0.55}" fill="${g}"/>`
}

const claws = (n, d) =>
  `<path class="claw" d="${[...Array(n)].map((_, i) => `M${(i - (n - 1) / 2) * 2.6} ${d}l${(i - (n - 1) / 2) * 1.6} 9`).join('')}"/>`

const petal = (c, o) => `<g class="pt" style="--c:${c};--o:${o}">
  <path d="M0 2C-11 -6 -13 -27 0 -42C13 -27 11 -6 0 2Z" fill="url(#mdgOuter)" stroke="#12070d" stroke-width="1"/>
  <path d="M-3 -4C-6 -16 -5 -28 0 -38" fill="none" stroke="#cfa4b4" stroke-width=".85" opacity=".42"/>
  <g class="in"><path d="M0 -1C-8 -8 -9 -26 0 -37C9 -26 8 -8 0 -1Z" fill="url(#mdgFlesh)" stroke="#dfb4be" stroke-width=".8"/>
  <path d="M-3 -6L-3 -30M0 -6L0 -33M3 -6L3 -30" fill="none" stroke="#e6dcd2" stroke-width="1.5" stroke-dasharray="1 2.6" opacity=".82"/>
  <path d="M-7 -9C-9 -19 -7 -29 0 -36C7 -29 9 -19 7 -9" fill="none" stroke="#e6dcd2" stroke-width="2.4" stroke-dasharray="1.5 2.8"/></g></g>`

const hind = (c, d, x) => `<g transform="translate(${x} 96)"><g class="lg ${c}"><g transform="rotate(-40)">${seg(32, 18, 9, d)}
  <ellipse cx="3" cy="11" rx="4.2" ry="10" fill="#e884a4" opacity=".12"/>
  <g transform="translate(0 32)"><g class="sh"><g transform="rotate(75)">${seg(30, 9, 5, d)}
  <g transform="translate(0 30)"><g transform="rotate(-105)">${seg(8, 6, 4, d)}<g transform="translate(0 8)">${claws(3, 0)}</g></g></g></g></g></g></g></g></g>`

const fore = (c, d, x) => `<g transform="translate(${x} 90)"><g class="ar ${c}"><g transform="rotate(20)">${seg(28, 13, 7, d)}
  <ellipse cx="2" cy="9" rx="3.2" ry="8" fill="#e884a4" opacity=".12"/>
  <g transform="translate(0 28)"><g class="fa"><g transform="rotate(-55)">${seg(32, 7, 4.5, d)}
  <g transform="translate(0 32)"><g transform="rotate(-45)">${seg(10, 6, 7, d)}<g transform="translate(0 10)">${claws(4, 0)}</g></g></g></g></g></g></g></g></g>`

const fpet = (a) =>
  `<g transform="rotate(${a})"><path d="M0 4C-13 -4 -15 -30 0 -48C15 -30 13 -4 0 4Z" fill="url(#mdgOuter)" stroke="#12070d" stroke-width="1"/><path d="M0 0C-9 -8 -10 -28 0 -43C10 -28 9 -8 0 0Z" fill="url(#mdgFlesh)" stroke="#dfb4be" stroke-width=".9"/><path d="M-3.5 -8L-3.5 -35M0 -8L0 -39M3.5 -8L3.5 -35" fill="none" stroke="#e6dcd2" stroke-width="1.6" stroke-dasharray="1 2.6" opacity=".82"/><path d="M-8 -12C-10 -24 -8 -34 0 -42C8 -34 10 -24 8 -12" fill="none" stroke="#e6dcd2" stroke-width="2.6" stroke-dasharray="1.6 3"/></g>`

const FRONT = `<g transform="translate(158 80)"><g class="hfr"><g class="hF">${[0, 72, 144, 216, 288].map(fpet).join('')}
  <path d="M-5 11q-1 11-1 20M0 12q1 13 0 24M5 11q1 10 0 17" fill="none" stroke="#e6dcd2" stroke-width="1.15" opacity=".55" stroke-linecap="round"/>
  <circle r="13" fill="#140208" stroke="#360919"/><circle r="11" fill="none" stroke="#e6dcd2" stroke-width="4.4" stroke-dasharray="2.2 2.6"/>
  <circle r="6.5" fill="none" stroke="#d8c8ba" stroke-width="3" stroke-dasharray="1.6 2.2"/><circle r="4" fill="#040002"/></g></g></g>`

const SVG = `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="mdgBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#937a86"/><stop offset=".4" stop-color="#6d334c"/><stop offset="1" stop-color="#2b101b"/></linearGradient>
  <linearGradient id="mdgLimb" x1="0" x2="1"><stop offset="0" stop-color="#4e2638"/><stop offset=".45" stop-color="#8e6e7d"/><stop offset="1" stop-color="#2c121e"/></linearGradient>
  <linearGradient id="mdgLimbD" x1="0" x2="1"><stop offset="0" stop-color="#29131d"/><stop offset=".5" stop-color="#5e3e4d"/><stop offset="1" stop-color="#180a11"/></linearGradient>
  <linearGradient id="mdgOuter" x1="0" x2="1"><stop offset="0" stop-color="#937683"/><stop offset=".5" stop-color="#682f48"/><stop offset="1" stop-color="#290f1b"/></linearGradient>
  <radialGradient id="mdgFlesh" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#e0365f"/><stop offset=".55" stop-color="#8a1333"/><stop offset="1" stop-color="#330612"/></radialGradient></defs>
  <ellipse class="shadow" cx="98" cy="150" rx="68" ry="6.5" fill="#000" opacity=".55"/>
  <g class="pos"><g class="bob">
    <g transform="translate(54 100)"><g class="tail"><path d="M0 -5C-18 -3 -34 -12 -50 -28C-37 -7 -20 9 0 9Z" fill="url(#mdgBody)" stroke="#12070d" stroke-width="1"/></g></g>
    ${hind('ph', 1, 56)}<g class="up" style="transform-origin:62px 98px">${fore('', 1, 122)}
    <path d="M50 101C50 80 72 67 97 69C113 71 125 78 129 90C131 101 122 109 110 107C96 105 80 109 66 111C55 111 50 107 50 101Z" fill="url(#mdgBody)" stroke="#12070d" stroke-width="1.2"/>
    <path d="M52 92C57 76 75 68 97 70C112 72 122 78 127 88" fill="none" stroke="#e84870" stroke-width="1.4" opacity=".44"/>
    <path d="M64 96q8 5 8 13M74 92q8 5 8 14M84 90q8 5 8 15M94 90q8 4 9 14M104 92q7 4 9 12" fill="none" stroke="#180810" stroke-width="1.4" opacity=".68"/>
    <path d="M70 72l2-4 3 4M82 69l2-5 3 5M94 69l2-5 3 5M106 72l2-5 3 5" fill="#3a1b29" stroke="#12070d" stroke-width=".8"/>
    <path d="M88 86q6 6 2 14M101 82q5 6 3 12" fill="none" stroke="#9e1c3f" stroke-width="1" opacity=".68"/>
    <path d="M118 76C130 68 144 66 156 72L158 88C146 90 134 96 124 102Z" fill="url(#mdgBody)" stroke="#12070d" stroke-width="1.2"/>
    <path d="M124 74C134 68 146 67 155 71" fill="none" stroke="#e84870" stroke-width="1.2" opacity=".42"/>
    <path d="M132 80q8 -2 14 2M130 88q9 -1 15 3" fill="none" stroke="#180810" stroke-width="1" opacity=".55"/>
    <g class="hs" transform="translate(158 80)"><g class="headrot"><g class="headbob"><g class="head">
      <circle class="core" cy="-9" r="7.5" fill="#140208" stroke="#e6dcd2" stroke-width="4.2" stroke-dasharray="2 3"/>
      ${petal(-18, -84)}${petal(18, 84)}${petal(-9, -43)}${petal(9, 43)}${petal(0, 0)}
    </g></g></g></g>
    ${FRONT}
    ${fore('n', 0, 128)}
  </g>
  ${hind('n', 0, 64)}
  </g></g></svg>`

const BOX_BACK = `<svg viewBox="0 0 260 90"><path d="M26 0L232 0L254 20L6 20Z" fill="#5b381e" stroke="#2d180a" stroke-width="1.5"/><path d="M26 0L40 20M232 0L218 20" stroke="#3c2210" stroke-width="1"/></svg>`

const hand = (x) =>
  `<g transform="translate(${x} 20)"><ellipse rx="20" ry="8" cy="-1" fill="url(#mdgHand)" stroke="#12070d"/>${[-14, -5, 5, 14]
    .map(
      (o, i) =>
        `<path d="M${o} 3L${o * 1.15} ${26 + (i % 2) * 4}" stroke="#8e6e7d" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M${o} 3L${o * 1.15} ${26 + (i % 2) * 4}" stroke="#12070d" stroke-width="7.6" stroke-linecap="round" fill="none" opacity=".4"/><path d="M${o * 1.15} ${28 + (i % 2) * 4}l${o * 0.08} 7" stroke="#e6dcd2" stroke-width="2.2" stroke-linecap="round"/>`
    )
    .join('')}</g>`

const BOX_FRONT = `<svg viewBox="0 0 260 90"><defs><linearGradient id="mdgWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#875530"/><stop offset=".5" stop-color="#683e20"/><stop offset="1" stop-color="#432612"/></linearGradient><linearGradient id="mdgHand" x1="0" x2="1"><stop offset="0" stop-color="#4e2638"/><stop offset=".5" stop-color="#8e6e7d"/><stop offset="1" stop-color="#2c121e"/></linearGradient></defs>
  <path d="M6 20L254 20L259 86Q130 93 1 86Z" fill="url(#mdgWood)" stroke="#241206" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M6 20L254 20L255 26L5 26Z" fill="#a26b42" opacity=".7"/>
  <path d="M18 39q55 -2 110 0M145 38q50 2 95 0M12 75q70 3 130 1M160 77q45 2 85 -2" fill="none" stroke="#361d0c" stroke-width="1.2" opacity=".55"/>
  <text x="130" y="55" text-anchor="middle" font-family="'Inter',system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="900" letter-spacing="2.4" fill="#f3ece6">ADOPT ME</text>
  <text x="130" y="72" text-anchor="middle" font-family="'Inter',system-ui,-apple-system,Segoe UI,sans-serif" font-size="9" font-weight="700" letter-spacing="1.4" fill="#f5c28c" opacity=".9">HAWKINS SPECIMEN · CLICK</text>
  <g class="hands">${hand(52)}${hand(208)}</g></svg>`

class DartController {
  constructor(prefs = {}, active = true) {
    this.active = Boolean(active)
    this.brainRunning = false
    this.prefs = {
      visible: prefs.visible !== false,
      dialoguesEnabled: prefs.dialoguesEnabled !== false,
      autonomousEnabled: prefs.autonomousEnabled !== false
    }

    this.s = window.innerWidth < 640 ? 0.62 : 0.84
    this.state = 'idle'
    this.priority = 0
    this.recentLines = []
    this.cooldowns = new Map()
    this.lastSpokeAt = 0
    this.lastActivity = performance.now()
    this.irritation = 0
    this.lastClickTime = 0
    this.dropCount = 0
    this.circlingAngle = 0
    this.lastCursorAngle = null
    this.stoppedTriggered = false
    this.awayTriggered = false
    this.followTriggered = false
    this.startleTriggered = false
    this.portalDone = false
    this.leftFinale = false
    this.currentSection = 'home'
    this.lastSectionSpokenAt = 0
    this.pageDialogueSelector = createPageDialogueSelector()
    this._pageSpeakTimer = null
    this.cachedTargets = []
    this.cacheDirty = true

    Object.assign(this, {
      x: -120,
      y: window.innerHeight,
      rot: 0,
      rotT: 0,
      dir: 1,
      hop: 0,
      hopV: 0,
      off: 0,
      tok: 0,
      job: null,
      busy: 0,
      look: 0,
      dead: false,
      surf: { t: 'ground' },
      mouse: { x: -999, y: -999, t: 0, vx: 0, vy: 0, speed: 0, pt: 'mouse' },
      boxed: false,
      opened: false,
      alert: false,
      standing: false,
      fl: 0,
      stT: 0,
      cool: 0
    })

    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const st = document.createElement('style')
    st.textContent = CSS
    document.head.appendChild(st)
    this.style = st

    this.el = document.createElement('div')
    this.el.className = 'mdg idle'
    this.el.tabIndex = 0
    this.el.setAttribute('role', 'button')
    this.el.setAttribute('aria-label', "Dart the Demodog pet. Click to interact or drag to move.")
    this.el.style.zIndex = 850
    this.el.innerHTML = SVG
    this.svg = this.el.firstChild

    this.bub = document.createElement('div')
    this.bub.className = 'mdg-bubble'
    this.bub.style.zIndex = 853
    this.bub.setAttribute('aria-live', 'polite')

    document.body.append(this.el, this.bub)

    this.bind()
    this.observeDOM()
    this.last = performance.now()
    this._raf = requestAnimationFrame((t) => this.loop(t))

    this.applyPrefs(this.prefs)
    if (!this.active) {
      this.el.style.display = 'none'
      this.bub.style.display = 'none'
    } else {
      this.bootSequence()
    }
  }

  destroy() {
    this.dead = true
    this.interrupt()
    if (this._raf) cancelAnimationFrame(this._raf)
    clearTimeout(this._bt)
    clearTimeout(this._typeTimer)
    clearTimeout(this._pt)
    clearTimeout(this._pageSpeakTimer)
    clearInterval(this._decayTimer)
    window.removeEventListener('pointermove', this._mv)
    document.documentElement.removeEventListener('mouseleave', this._ml)
    window.removeEventListener('pointerup', this._up)
    window.removeEventListener('pointercancel', this._up)
    window.removeEventListener('scroll', this._onScroll)
    window.removeEventListener('resize', this._onResize)
    document.removeEventListener('visibilitychange', this._onVisibility)
    document.removeEventListener('click', this._onDocClick, true)
    this._ro?.disconnect()
    this.el.remove()
    this.bub.remove()
    this.boxB?.remove()
    this.boxF?.remove()
    this.style.remove()
  }

  applyPrefs(nextPrefs) {
    this.prefs = { ...this.prefs, ...nextPrefs }
    this.el.classList.toggle('is-hidden', !this.prefs.visible)
    if (!this.prefs.visible) {
      this.setState('hidden')
      this.hideBubble()
      if (this.boxB) this.boxB.style.display = 'none'
      if (this.boxF) this.boxF.style.display = 'none'
    } else {
      if (this.state === 'hidden') this.setState('idle')
      if (this.boxB) this.boxB.style.display = ''
      if (this.boxF) this.boxF.style.display = ''
    }
    if (!this.prefs.dialoguesEnabled) {
      this.hideBubble()
    }
  }

  resetAdoption() {
    localStorage.removeItem(STORAGE_ADOPTED_KEY)
    this.portalDone = false
    this.leftFinale = false
    this.irritation = 0
    this.dropCount = 0
    this.boxed = false
    this.opened = false
    this.boxB?.remove()
    this.boxF?.remove()
    this.boxB = null
    this.boxF = null
    this.applyPrefs({ visible: true })
    this.react(() => this.boxIntro())
  }

  setActive(nextActive) {
    const active = Boolean(nextActive)
    if (active === this.active) return
    this.active = active
    if (!this.active) {
      this.interrupt()
      this.hideBubble()
      this.boxed = false
      this.opened = false
      this.boxB?.remove()
      this.boxF?.remove()
      this.boxB = null
      this.boxF = null
      this.el.style.display = 'none'
      this.bub.style.display = 'none'
      return
    }
    this.last = performance.now()
    this.el.style.display = ''
    this.bub.style.display = ''
    this.bootSequence()
  }

  bootSequence() {
    if (!this.active || this.dead) return
    const status = localStorage.getItem(STORAGE_ADOPTED_KEY)
    if (status === 'dismissed') {
      this.applyPrefs({ visible: false })
      return
    }
    this.applyPrefs({ visible: true })
    if (!this.brainRunning) {
      this.brainRunning = true
      this.brain(true)
    } else {
      this.react(() => this.boxIntro())
    }
  }

  setState(nextState) {
    this.state = nextState
  }

  async feed() {
    if (this.feeding || this.dead || this.boxed ||
      this.dragging || !this.prefs.visible ||
      this.portalDone) return

    this.feeding = true

    const foodX = window.innerWidth *
      (this.x < window.innerWidth / 2 ? 0.72 : 0.28)

    const food = document.createElement('div')
    food.className = 'dart-food'
    food.textContent = '🍫'
    food.style.left = `${foodX}px`

    document.body.appendChild(food)

    try {
      await this.react(async () => {
        this.say('Ooh! Chocolate!', 1800, {
          priority: 4,
          force: true
        })

        await this.wait(0.8)

        if (this.surf.t !== 'ground') {
          const x = this.x

          await this.jump(() => ({
            x: x,
            y: window.innerHeight
          }))

          this.setSurf('ground')
        }

        const direction = foodX > this.x ? 1 : -1
        const targetX = foodX - direction * 58 * this.s

        await this.walk(() => targetX, 180)

        this.dir = direction
        this.pose('idle')
        this.setState('eating')
        this.hideBubble()

        this.flag('open', 1)
        await this.wait(0.4)

        food.remove()

        for (let i = 0; i < 3; i++) {
          this.flag('open', 0)
          await this.wait(0.15)
          this.flag('open', 1)
          await this.wait(0.15)
        }

        this.flag('open', 0)

        this.say('Yummy! More please!', 1800, {
          priority: 4,
          force: true
        })

        this.pose('idle')
        this.setState('idle')
      })
    } finally {
      food.remove()
      this.feeding = false
      this.lastActivity = performance.now()
    }
  }

  /* ---------- Dialogue & Typewriter System ---------- */
  canSpeak(key, cooldownMs = 8000, priority = 1) {
    if (!this.prefs.dialoguesEnabled || !this.prefs.visible || this.dead) return false
    const now = performance.now()
    if (this.bub.classList.contains('on') && priority <= this.priority) return false
    // Global anti-spam cooldown for non-forced ambient/cursor/exploration lines
    if (priority <= 1 && now - this.lastSpokeAt < 10000) return false
    if (priority === 2 && now - this.lastSpokeAt < 4500) return false
    if (key) {
      const last = this.cooldowns.get(key) || 0
      if (now - last < cooldownMs) return false
      this.cooldowns.set(key, now)
    }
    return true
  }

  say(text, ms = 2500, { key = null, cooldown = 8000, priority = 1, force = false } = {}) {
    if (!text) return
    if (!force && !this.canSpeak(key, cooldown, priority)) return
    if (!this.prefs.dialoguesEnabled || !this.prefs.visible) return

    this.lastSpokeAt = performance.now()
    this.priority = priority
    this.recentLines = [text, ...this.recentLines.filter((l) => l !== text)].slice(0, 8)

    clearTimeout(this._bt)
    clearTimeout(this._typeTimer)

    this.bub.textContent = ''
    this.bub.classList.remove('on')
    void this.bub.offsetWidth
    this.bub.classList.add('on')
    this.flag('speak', 1)

    if (this.reduced) {
      this.bub.textContent = text
    } else {
      let idx = 0
      const stepType = () => {
        if (this.dead) return
        idx += 1
        this.bub.textContent = text.slice(0, idx)
        if (idx < text.length) {
          this._typeTimer = setTimeout(stepType, 20)
        }
      }
      stepType()
    }

    this._bt = setTimeout(() => {
      this.hideBubble()
    }, ms)
  }

  sayFrom(pool, opts = {}) {
    const line = pickFreshLine(pool, this.recentLines)
    if (line) this.say(line, opts.ms || 2600, opts)
  }

  hideBubble() {
    clearTimeout(this._bt)
    clearTimeout(this._typeTimer)
    this.bub.classList.remove('on')
    this.flag('speak', 0)
    this.priority = 0
  }

  /* ---------- Job / Animation Primitives ---------- */
  tick(cb) {
    return new Promise((res, rej) => {
      this.job = { cb, res, rej }
    })
  }
  wait(s) {
    let t = 0
    return this.tick((dt) => (t += dt) >= s)
  }
  interrupt() {
    this.tok++
    const j = this.job
    if (j) {
      this.job = null
      j.rej(CANCEL)
    }
  }
  hold() {
    this.busy++
  }
  release() {
    this.busy = Math.max(0, this.busy - 1)
  }
  async react(fn) {
    this.hold()
    this.interrupt()
    this.resetFlags()
    this.setStand(false)
    try {
      await fn()
    } catch (e) {
      if (e !== CANCEL) console.error(e)
    } finally {
      this.release()
    }
  }

  pose(p) {
    const c = this.el.classList
      ;['idle', 'walk', 'run', 'climb', 'air', 'jump', 'sit', 'sleep', 'hang'].forEach((n) => c.remove(n))
    c.add(p)
    c.toggle('mv', p === 'walk' || p === 'run' || p === 'climb')
  }
  flag(n, on) {
    this.el.classList.toggle(n, !!on)
  }
  setStand(on) {
    this.standing = on
    this.el.classList.toggle('stand', on)
    if (!on) this.el.classList.remove('front')
  }
  resetFlags() {
    ;['wave', 'open', 'peek', 'shake', 'front', 'dust', 'tumble', 'fast-drag', 'in-portal', 'portal-peek'].forEach((n) =>
      this.flag(n, 0)
    )
  }
  setSurf(t, el, off, side) {
    this.surf = { t, el, side }
    if (off !== undefined) this.off = off
    this.flag('wall', t === 'wall')
    this.flag('hang', t === 'hang')
  }

  /* ---------- Cached DOM Surface Detection ---------- */
  observeDOM() {
    this._ro = new ResizeObserver(() => {
      this.cacheDirty = true
    })
    this._ro.observe(document.body)
    this._onResize = () => {
      this.s = window.innerWidth < 640 ? 0.62 : 0.84
      this.cacheDirty = true
    }
    this._onScroll = () => {
      this.cacheDirty = true
    }
    this._onVisibility = () => {
      if (!document.hidden) this.last = performance.now()
    }
    window.addEventListener('resize', this._onResize, { passive: true })
    window.addEventListener('scroll', this._onScroll, { passive: true })
    document.addEventListener('visibilitychange', this._onVisibility)
  }

  rectOf(el) {
    if (TEXTY.test(el.tagName)) {
      const r = document.createRange()
      r.selectNodeContents(el)
      const b = r.getBoundingClientRect()
      if (b.width > 0) {
        return {
          left: b.left,
          right: b.right,
          top: b.top + b.height * 0.1,
          bottom: b.bottom,
          width: b.width,
          height: b.height * 0.9
        }
      }
    }
    return el.getBoundingClientRect()
  }

  targets() {
    if (!this.cacheDirty && this.cachedTargets.length > 0) return this.cachedTargets
    const H = window.innerHeight,
      out = []
    document.querySelectorAll(CLIMB_SELECTOR).forEach((el) => {
      if (this.el.contains(el)) return
      const r = this.rectOf(el)
      if (r.width < 70 || r.height < 26 || r.top < 72 || r.top > H - 64 || r.bottom < 100) return
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return
      out.push(el)
    })
    this.cachedTargets = out
    this.cacheDirty = false
    return out
  }

  pickWall() {
    const need = 100 * this.s + 10,
      out = []
    for (const el of this.targets()) {
      if (this.surf.el === el) continue
      const r = this.rectOf(el),
        c = []
      if (r.left >= need) c.push(['L', r.left])
      if (window.innerWidth - r.right >= need) c.push(['R', r.right])
      if (c.length) {
        const chosen = pick(c)
        out.push({ el, side: chosen[0] })
      }
    }
    return out.length ? pick(out) : null
  }

  /* ---------- Main Loop & Cursor Physics ---------- */
  loop(t) {
    if (this.dead) return
    this._raf = requestAnimationFrame((t2) => this.loop(t2))
    if (!this.active || document.hidden) return

    const dt = Math.min(0.05, (t - this.last) / 1000)
    this.last = t

    if (this.job) {
      const j = this.job
      if (j.cb(dt)) {
        this.job = null
        j.res()
      }
    }
    this.followSurface()
    this.checkCursorInteractions(dt)
    this.render(dt)
  }

  followSurface() {
    const sf = this.surf,
      H = window.innerHeight
    const pad = 88 * this.s
    if (sf.t === 'ground') {
      this.y = H
      this.x = this.boxed ? window.innerWidth / 2 + 6 * this.s : clamp(this.x, pad, window.innerWidth - pad)
      return
    }
    if (sf.t === 'hang') {
      const nav = document.querySelector('nav')
      if (!nav) {
        if (!this.busy) this.react(() => this.fall())
        return
      }
      const nr = nav.getBoundingClientRect()
      this.y = nr.bottom + 14 * this.s
      return
    }
    if (sf.t !== 'top' && sf.t !== 'wall') return
    const r = sf.el?.isConnected ? this.rectOf(sf.el) : null
    if (!r || r.bottom < -10 || r.top > H + 10 || r.width < 20) {
      if (!this.busy) this.react(() => this.fall())
      return
    }
    if (sf.t === 'top') {
      this.x = r.left + this.off
      this.y = r.top
    } else {
      this.x = sf.side === 'L' ? r.left - 2 : r.right + 2
      this.y = r.top + this.off
    }
  }

  mdist() {
    const m = this.mouse
    if (m.pt && m.pt !== 'mouse') return 1e9
    return Math.hypot(m.x - this.x, m.y - (this.y - 50 * this.s))
  }

  checkCursorInteractions(dt) {
    if (!this.active || this.feeding) return
    if (!this.prefs.visible || this.boxed || this.dragging || this.state === 'portal_farewell' || this.state === 'sleeping') {
      return
    }
    const now = performance.now()
    const d = this.mdist()
    const timeSinceMove = now - this.mouse.t

    // 1. Rapid cursor startle
    if (d < 165 * this.s && this.mouse.speed > 980 && !this.startleTriggered && !this.busy) {
      this.startleTriggered = true
      this.react(async () => {
        this.setState('avoiding')
        this.dir = this.mouse.x > this.x ? -1 : 1
        this.flag('open', 1)
        this.hopV = 240
        this.sayFrom(DART_DIALOGUES.cursorStartled, { key: 'startle', cooldown: 8000, priority: 2 })
        await this.walk(() => clamp(this.x + this.dir * 120, 40, window.innerWidth - 40), 185)
        this.flag('open', 0)
        this.pose('idle')
        await this.wait(0.8)
        this.startleTriggered = false
      })
      return
    }

    // 2. Circling detection
    if (d < 210 * this.s && this.mouse.speed > 60 && timeSinceMove < 200) {
      const ang = Math.atan2(this.mouse.y - (this.y - 50 * this.s), this.mouse.x - this.x)
      if (this.lastCursorAngle !== null) {
        let diff = ang - this.lastCursorAngle
        if (diff > Math.PI) diff -= Math.PI * 2
        if (diff < -Math.PI) diff += Math.PI * 2
        this.circlingAngle += diff
        if (Math.abs(this.circlingAngle) > 5.4) {
          this.circlingAngle = 0
          this.el.style.setProperty('--tilt', '12deg')
          this.sayFrom(DART_DIALOGUES.cursorCircling, { key: 'circle', cooldown: 10000, priority: 2 })
          setTimeout(() => this.el.style.setProperty('--tilt', '0deg'), 1100)
        }
      }
      this.lastCursorAngle = ang
    } else if (d > 260 * this.s) {
      this.circlingAngle = 0
      this.lastCursorAngle = null
    }

    // 3. Approach & Cursor Stop / Avoidance
    if (!this.alert && !this.busy && now >= this.cool && (this.surf.t === 'ground' || this.surf.t === 'top')) {
      if (d < 175 * this.s) {
        this.attendCursor()
      }
    }

    // 4. Slow cursor following when moderately near (silent most of the time)
    if (
      !this.alert &&
      !this.busy &&
      this.prefs.autonomousEnabled &&
      this.surf.t === 'ground' &&
      d > 200 * this.s &&
      d < 340 * this.s &&
      this.mouse.speed > 30 &&
      this.mouse.speed < 340 &&
      !this.followTriggered &&
      now >= this.cool
    ) {
      this.followTriggered = true
      this.react(async () => {
        this.setState('following')
        if (Math.random() < 0.35) {
          this.sayFrom(DART_DIALOGUES.cursorFollowing, { key: 'follow', cooldown: 18000, priority: 1 })
        }
        const tx = clamp(this.mouse.x - Math.sign(this.mouse.x - this.x) * 90, 45, window.innerWidth - 45)
        await this.walk(() => tx, 78)
        this.pose('idle')
        await this.wait(0.7)
        this.followTriggered = false
      })
    }

    // Decay cursor speed
    this.mouse.speed *= Math.max(0, 1 - dt * 8)
  }

  attendCursor() {
    this.react(async () => {
      this.alert = true
      this.setState('standing')
      this.cool = Infinity
      let leftEarly = false
      try {
        this.dir = this.mouse.x >= this.x ? 1 : -1
        this.pose('idle')
        this.setStand(true)
        await this.wait(0.35)
        this.flag('front', 1)
        this.flag('open', 1)
        this.sayFrom(DART_DIALOGUES.cursorProximity, { key: 'prox', cooldown: 8500, priority: 2 })
        let quiet = 0,
          stillTime = 0
        await this.tick((dt) => {
          const d = this.mdist()
          const far = d > 250 * this.s
          quiet = far ? quiet + dt : 0
          stillTime = this.mouse.speed < 12 && !far ? stillTime + dt : 0
          const f = clamp((this.mouse.x - this.x) * 0.06, -14, 14)
          this.fl += (f - this.fl) * Math.min(1, dt * 6)
          this.el.style.setProperty('--fl', this.fl.toFixed(1) + 'deg')
          if (stillTime > 2.8 && !this.stoppedTriggered) {
            this.stoppedTriggered = true
            this.sayFrom(DART_DIALOGUES.cursorStopped, { key: 'stopped', cooldown: 11000, priority: 2 })
          }
          if (quiet > 1.0) {
            leftEarly = true
            return true
          }
          return false
        })
        if (leftEarly) {
          this.sayFrom(DART_DIALOGUES.cursorAvoidance, { key: 'avoid', cooldown: 10000, priority: 2 })
        }
      } finally {
        this.alert = false
        this.stoppedTriggered = false
        this.flag('open', 0)
        this.flag('front', 0)
        this.setStand(false)
        this.cool = performance.now() + 4500
      }
      await this.wait(0.6)
    })
  }

  render(dt) {
    this.rot += (this.rotT - this.rot) * Math.min(1, dt * 11)
    this.stT = lerp(this.stT, this.standing ? 1 : 0, Math.min(1, dt * 7))
    if (this.hopV || this.hop) {
      this.hop += this.hopV * dt
      this.hopV -= 1900 * dt
      if (this.hop <= 0) {
        this.hop = 0
        this.hopV = 0
      }
    }
    if (this.dragging) this.rotT *= 0.92
    const pad = 84 * this.s
    if (!this.boxed && this.state !== 'emerging' && this.state !== 'portal_farewell') {
      this.x = clamp(this.x, pad, window.innerWidth - pad)
      this.y = clamp(this.y, 70, window.innerHeight)
    }
    const y = this.y - this.hop
    this.el.style.transform = `translate(${this.x - 100}px,${y - 150}px) rotate(${this.rot}deg) scale(${this.dir * this.s},${this.s})`

    const a = (this.rot * Math.PI) / 180,
      vx = lerp(58, 26, this.stT) * this.s * this.dir,
      vy = lerp(-100, -190, this.stT) * this.s
    const hx = this.x + vx * Math.cos(a) - vy * Math.sin(a),
      hy = y + vx * Math.sin(a) + vy * Math.cos(a)

    let tl = 0
    if (Math.abs(this.rot) < 8 && performance.now() - this.mouse.t < 5000 && Math.abs(this.mouse.x - hx) < 600) {
      tl = clamp((this.mouse.y - hy) * 0.1, -20, 20)
    }
    this.look = lerp(this.look, tl, 0.1)
    this.el.style.setProperty('--look', this.look.toFixed(1) + 'deg')

    if (this.bub.classList.contains('on')) {
      const bw = this.bub.offsetWidth,
        bh = this.bub.offsetHeight
      const l = clamp(hx - bw / 2, 10, window.innerWidth - bw - 10)
      const tp = clamp(hy - bh - 26, 62, window.innerHeight - bh - 12)
      this.bub.style.transform = `translate(${l}px,${tp}px)`
    }
  }

  shake() {
    const c = this.el.classList
    c.remove('shake')
    void this.el.offsetWidth
    c.add('shake')
    setTimeout(() => c.remove('shake'), 620)
  }

  squash(a = 1) {
    this.svg.animate(
      [
        { transform: 'scale(1,1)' },
        { transform: `scale(${1 + 0.18 * a},${1 - 0.2 * a})`, offset: 0.3 },
        { transform: 'scale(1,1)' }
      ],
      { duration: 320, easing: 'ease-out' }
    )
  }

  walk(getT, speed = 78) {
    const top = this.surf.t === 'top'
    this.setState(speed > 150 ? 'running' : 'walking')
    this.pose(speed > 150 ? 'run' : 'walk')
    this.rotT = 0
    return this.tick((dt) => {
      let c = top ? this.off : this.x,
        t = getT()
      if (top) t = clamp(t, 12, this.rectOf(this.surf.el).width - 12)
      else t = clamp(t, 88 * this.s, window.innerWidth - 88 * this.s)
      const d = t - c,
        st = speed * this.s * 1.22 * dt
      let done = false
      if (Math.abs(d) <= st) {
        c = t
        done = true
      } else {
        this.dir = Math.sign(d)
        c += this.dir * st
      }
      if (top) this.off = c
      else this.x = c
      return done
    })
  }

  jump(toFn, { h = 70, rot = 0, dir = null } = {}) {
    const x0 = this.x,
      y0 = this.y,
      f = toFn(),
      D = clamp(Math.hypot(f.x - x0, f.y - y0) / 520, 0.4, 1.1)
    this.setStand(false)
    this.setState('jumping')
    this.dir = dir || Math.sign(f.x - x0) || this.dir
    this.setSurf('air')
    this.pose('jump')
    this.rotT = rot
    let p = 0
    return this.tick((dt) => {
      p = Math.min(1, p + dt / D)
      const t = toFn()
      this.x = lerp(x0, t.x, p)
      this.y = lerp(y0, t.y, p) - 4 * h * this.s * p * (1 - p)
      return p >= 1
    })
  }

  async fall(fromDrag = false) {
    this.setStand(false)
    this.setState('falling')
    this.setSurf('air')
    this.pose('air')
    this.rotT = 0
    const startY = this.y
    let vy = 0,
      land = null,
      largeFallWarned = false

    await this.tick((dt) => {
      vy += 2250 * dt
      const py = this.y
      this.y += vy * dt
      if (this.y - startY > 220 && !largeFallWarned) {
        largeFallWarned = true
        this.flag('tumble', 1)
        this.sayFrom(DART_DIALOGUES.falling.largeFall, { key: 'fall-scream', cooldown: 3000, priority: 4, force: true })
      }
      for (const el of this.targets()) {
        const r = this.rectOf(el)
        if (this.x > r.left + 6 && this.x < r.right - 6 && py <= r.top + 3 && this.y >= r.top) {
          land = { el, r }
          this.y = r.top
          return true
        }
      }
      if (this.y >= window.innerHeight) {
        this.y = window.innerHeight
        return true
      }
      return false
    })

    this.flag('tumble', 0)
    if (land) this.setSurf('top', land.el, this.x - land.r.left)
    else this.setSurf('ground')

    const fallDist = this.y - startY
    this.setState('landing')
    this.pose('idle')
    this.squash(1.25)
    this.shake()

    if (fromDrag) {
      this.dropCount += 1
      if (this.dropCount >= 3) {
        this.dropCount = 0
        this.sayFrom(DART_DIALOGUES.falling.repeatedDrops, { priority: 4, force: true })
      } else if (fallDist > 260) {
        this.sayFrom(DART_DIALOGUES.falling.afterLargeFall, { priority: 4, force: true })
      } else if (fallDist > 110) {
        this.sayFrom(DART_DIALOGUES.falling.mediumDrop, { priority: 3, force: true })
      } else {
        this.sayFrom(DART_DIALOGUES.falling.smallDrop, { priority: 3, force: true })
      }
    }

    if (fallDist > 160) {
      this.setState('recovering')
      await this.wait(0.35)
      this.flag('dust', 1)
      await this.wait(0.9)
      this.flag('dust', 0)
      if (fallDist > 240) {
        this.sayFrom(DART_DIALOGUES.falling.recovering, { key: 'recover', cooldown: 9000, priority: 3 })
      }
    }
    this.setState('idle')
  }

  async land() {
    this.setState('landing')
    this.pose('idle')
    this.squash()
    await this.wait(0.15)
    this.setState('idle')
  }

  /* ---------- Adoption Crate Sequence ---------- */
  makeBox() {
    const bs = this.s * 0.95,
      w = 260 * bs,
      h = 90 * bs,
      Z = 850
    const mk = (svg, z, cls) => {
      const d = document.createElement('div')
      d.className = 'mdg-box ' + cls
      d.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px;z-index:${z}`
      d.innerHTML = svg
      document.body.appendChild(d)
      return d
    }
    this.boxB = mk(BOX_BACK, Z - 1, 'b')
    this.boxF = mk(BOX_FRONT, Z + 1, 'f')
    this.boxF.tabIndex = 0
    this.boxF.setAttribute('role', 'button')
    this.boxF.setAttribute('aria-label', 'Adopt Dart the pet crate. Click to open.')

    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.className = 'mdg-box-dismiss'
    dismiss.textContent = '×'
    dismiss.title = 'Dismiss crate'
    dismiss.setAttribute('aria-label', 'Dismiss adoption crate')
    dismiss.addEventListener('pointerdown', (e) => e.stopPropagation())
    dismiss.addEventListener('click', (e) => {
      e.stopPropagation()
      this.dismissBox()
    })
    this.boxF.appendChild(dismiss)

    this.boxF.addEventListener('pointerenter', () => {
      if (!this.opened && this.boxed) {
        this.sayFrom(DART_DIALOGUES.adoption.hover, { key: 'crate-hover', cooldown: 6000, priority: 3 })
      }
    })
    this.boxF.addEventListener('pointerdown', (e) => {
      if (e.target === dismiss) return
      e.preventDefault()
      this.openBox()
    })
    this.boxF.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        this.openBox()
      }
    })
    this.bs = bs
  }

  dismissBox() {
    localStorage.setItem(STORAGE_ADOPTED_KEY, 'dismissed')
    this.boxed = false
    this.opened = true
    this.boxB?.remove()
    this.boxF?.remove()
    this.boxB = null
    this.boxF = null
    this.applyPrefs({ visible: false })
  }

  boxCls(c) {
    for (const b of [this.boxB, this.boxF]) {
      if (!b) continue
      b.classList.remove('wig', 'shk', 'gone')
      if (c) b.classList.add(c)
    }
  }

  openBox() {
    if (this.opened || !this.boxed) return
    this.opened = true
    this.boxCls('shk')
  }

  poof() {
    const cx = window.innerWidth / 2,
      cy = window.innerHeight - 40 * this.s
    this.boxCls('gone')
    const poofCount = window.innerWidth <= 768 ? 6 : 14
    for (let i = 0; i < poofCount; i++) {
      const d = document.createElement('div'),
        z = rand(6, 14),
        an = rand(0, 6.28),
        r = rand(40, 110)
      d.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:${z}px;height:${z}px;border-radius:50%;background:#e84870;box-shadow:0 0 8px rgba(232,72,112,.6);z-index:854;pointer-events:none`
      document.body.appendChild(d)
      d.animate(
        [
          { transform: 'translate(0,0) scale(1)', opacity: 0.9 },
          { transform: `translate(${Math.cos(an) * r}px,${Math.sin(an) * r * 0.5 - 24}px) scale(.15)`, opacity: 0 }
        ],
        { duration: 650, easing: 'ease-out' }
      ).onfinish = () => d.remove()
    }
    setTimeout(() => {
      this.boxB?.remove()
      this.boxF?.remove()
      this.boxB = null
      this.boxF = null
    }, 480)
  }

  async boxIntro() {
    this.setState('crated')
    this.boxed = true
    this.opened = false
    this.dir = 1
    this.setSurf('ground')
    this.pose('idle')
    this.x = window.innerWidth / 2 + 6 * this.s
    this.makeBox()

    await this.wait(0.75)
    this.sayFrom(DART_DIALOGUES.adoption.landing, { priority: 3, force: true })
    await this.wait(0.5)
    this.boxCls('wig')

    let elapsed = 0,
      approachedSpoken = false,
      ignoredSpoken = false
    while (!this.opened && this.boxed) {
      this.flag('peek', 1)
      await this.tick(
        (() => {
          let t = 0
          return (dt) => {
            elapsed += dt
            if (!approachedSpoken && this.mdist() < 260 * this.s) {
              approachedSpoken = true
              this.sayFrom(DART_DIALOGUES.adoption.approached, { priority: 3, force: true })
            }
            if (!ignoredSpoken && elapsed > 6.5) {
              ignoredSpoken = true
              this.sayFrom(DART_DIALOGUES.adoption.ignored, { priority: 2, force: true })
            }
            return this.opened || !this.boxed || (t += dt) >= 0.9
          }
        })()
      )
      this.flag('peek', 0)
      if (this.opened || !this.boxed) break
      await this.tick(
        (() => {
          let t = 0
          return (dt) => {
            elapsed += dt
            return this.opened || !this.boxed || (t += dt) >= 1.6
          }
        })()
      )
    }

    if (!this.boxed) return

    this.setState('emerging')
    localStorage.setItem(STORAGE_ADOPTED_KEY, 'adopted')
    this.boxF?.classList.add('open')
    this.boxB?.classList.add('open')
    this.flag('peek', 0)
    this.setStand(true)
    this.flag('front', 1)
    this.flag('open', 1)
    this.hopV = 220
    this.sayFrom(DART_DIALOGUES.adoption.clicked, { priority: 4, force: true })
    await this.wait(0.95)
    this.flag('open', 0)
    this.flag('front', 0)
    this.setStand(false)

    setTimeout(() => {
      if (this.boxF) this.boxF.style.zIndex = 849
    }, 100)

    const tx = window.innerWidth / 2 + 130 * this.bs + 85 * this.s
    await this.jump(() => ({ x: tx, y: window.innerHeight }), { h: 115 })
    this.boxed = false
    this.setSurf('ground')
    this.x = tx
    this.poof()
    await this.land()

    // Quick single-line introduction
    this.setState('introducing')
    this.setStand(true)
    this.dir = -1
    this.flag('wave', 1)
    this.sayFrom(DART_DIALOGUES.introduction, { ms: 2600, priority: 4, force: true })
    await this.wait(1.8)
    this.flag('wave', 0)
    this.setStand(false)
    this.setState('idle')
    if (this.currentSection === 'home') {
      this.schedulePageCommentary('home')
    }
  }

  async walkIntro() {
    this.setState('emerging')
    this.x = -130
    this.dir = 1
    this.setSurf('ground')
    await this.wait(0.8)
    await this.walk(() => clamp(window.innerWidth * rand(0.18, 0.34), 120, 420), 86)
    this.pose('idle')
    this.flag('wave', 1)
    this.flag('peek', 1)
    this.sayFrom(DART_DIALOGUES.returning, { priority: 3, force: true })
    await this.wait(2.4)
    this.flag('wave', 0)
    this.flag('peek', 0)
    this.setState('idle')
    if (this.currentSection === 'home') {
      this.schedulePageCommentary('home')
    }
  }

  async brain(withBox) {
    await this.react(() => (withBox ? this.boxIntro() : this.walkIntro()))
    while (!this.dead) {
      try {
        while (
          !this.active ||
          this.busy > 0 ||
          !this.prefs.visible ||
          !this.prefs.autonomousEnabled ||
          this.state === 'portal_farewell' ||
          this.state === 'hidden'
        ) {
          await sleep(160)
        }
        if (!this.active) continue
        await this.step()
      } catch (e) {
        if (e !== CANCEL) {
          console.error(e)
          await sleep(600)
        }
      }
    }
  }

  async step() {
    if (this.reduced) {
      await this.wait(4)
      return
    }
    const now = performance.now()
    const idleDur = now - this.lastActivity

    // Sleep after prolonged inactivity
    if (idleDur > 26000 && this.surf.t === 'ground') {
      await this.sleepCycle()
      return
    }

    const t = this.surf.t,
      r = Math.random()
    if (t !== 'ground' && t !== 'top' && t !== 'hang') {
      await this.fall()
      return
    }

    this.setState('idle')
    this.pose('idle')

    if (t === 'hang') {
      await this.wait(2.8)
      await this.jumpDown()
      return
    }

    if (t === 'ground') {
      if (r < 0.48) await this.wander()
      else if (r < 0.78) await this.climbSomething()
      else if (r < 0.84) await this.hangFromNavbar()
      else if (r < 0.93) await this.sitAndRest()
      else await this.gesture()
    } else {
      if (r < 0.25) await this.wander()
      else if (r < 0.42) await this.sitAndRest()
      else if (r < 0.62) await this.hopNeighbor()
      else if (r < 0.74) await this.gesture()
      else await this.jumpDown()
    }
  }

  async wander() {
    const top = this.surf.t === 'top'
    const pad = 88 * this.s
    let lo = pad,
      hi = window.innerWidth - pad,
      cur = this.x
    if (top) {
      lo = 12
      hi = this.rectOf(this.surf.el).width - 12
      cur = this.off
    }
    if (hi <= lo) {
      await this.wait(1.2)
      return
    }
    // Walk anywhere along the ground (short or long) or across the card top
    const target = top ? clamp(cur + rand(-1, 1) * rand(100, 280), lo, hi) : rand(lo, hi)
    const up = Math.random() < 0.28
    const fast = !up && Math.random() < 0.24
    this.setStand(up)
    if (fast && Math.random() < 0.4) this.sayFrom(DART_DIALOGUES.running, { key: 'run', cooldown: 20000, priority: 1 })
    else if (Math.random() < 0.14) this.sayFrom(DART_DIALOGUES.walking, { key: 'walk', cooldown: 22000, priority: 1 })

    await this.walk(() => target, up ? rand(46, 62) : fast ? rand(165, 195) : rand(62, 90))
    this.pose('idle')
    this.setStand(false)
    this.setState('idle')
    await this.wait(rand(0.5, 1.4))
  }

  async sitAndRest() {
    this.setState('sitting')
    this.pose('sit')
    if (Math.random() < 0.28) {
      const pool = Math.random() < 0.4 ? DART_DIALOGUES.recruiterInteractions : DART_DIALOGUES.idle
      this.sayFrom(pool, { key: 'idle', cooldown: 20000, priority: 1 })
    }
    await this.wait(rand(2.4, 4.2))
    this.pose('idle')
    this.setState('idle')
  }

  async sleepCycle() {
    this.setState('sleeping')
    this.pose('sleep')
    this.sayFrom(DART_DIALOGUES.sleeping, { key: 'sleep', cooldown: 18000, priority: 1 })
    const startSleep = performance.now()
    await this.tick(() => performance.now() - this.lastActivity < 500 || performance.now() - startSleep > 9000)
    this.setState('waking')
    this.pose('idle')
    this.squash(0.6)
    this.sayFrom(DART_DIALOGUES.waking, { key: 'wake', cooldown: 18000, priority: 1 })
    await this.wait(1.0)
    this.setState('idle')
  }

  async gesture() {
    this.pose('idle')
    const g = pick(['wave', 'roar', 'peek', 'turn', 'rear', 'hungry'])
    if (g === 'wave') {
      this.flag('wave', 1)
      await this.wait(1.6)
      this.flag('wave', 0)
    } else if (g === 'roar') {
      this.flag('open', 1)
      this.shake()
      await this.wait(1.0)
      this.flag('open', 0)
    } else if (g === 'rear') {
      this.setStand(true)
      await this.wait(0.65)
      this.flag('open', 1)
      this.shake()
      await this.wait(1.4)
      this.flag('open', 0)
      this.setStand(false)
      await this.wait(0.5)
    } else if (g === 'peek') {
      this.flag('peek', 1)
      await this.wait(1.4)
      this.flag('peek', 0)
    } else if (g === 'hungry') {
      this.sayFrom(DART_DIALOGUES.hunger, { key: 'hunger', cooldown: 16000, priority: 1 })
      await this.wait(1.8)
    } else {
      this.dir *= -1
      await this.wait(1.0)
    }
  }

  async hangFromNavbar() {
    const nav = document.querySelector('nav')
    if (!nav) {
      await this.wander()
      return
    }
    const nr = nav.getBoundingClientRect()
    if (nr.bottom < 30 || nr.bottom > 140) {
      await this.wander()
      return
    }
    const pad = 95 * this.s
    const tx = clamp(rand(pad, window.innerWidth - pad), pad, window.innerWidth - pad)
    await this.walk(() => tx, 85)
    await this.jump(() => ({ x: tx, y: nr.bottom + 14 * this.s }), { h: 120, rot: 180 })
    this.setSurf('hang', nav)
    this.pose('hang')
    this.rotT = 180
    if (Math.random() < 0.35) {
      this.sayFrom(DART_DIALOGUES.climbing, { key: 'hang', cooldown: 16000, priority: 1 })
    }
    await this.wait(2.4)
    await this.jumpDown()
  }

  async climbSomething() {
    const c = this.pickWall()
    if (!c) {
      await this.leapUp()
      return
    }
    this.setStand(false)
    this.setState('climbing')
    const { el, side } = c,
      wx = () => {
        const r = this.rectOf(el)
        return side === 'L' ? r.left - 2 : r.right + 2
      }
    const rot = side === 'L' ? -90 : 90,
      dir = side === 'L' ? 1 : -1

    if (this.rectOf(el).bottom >= window.innerHeight - 30) {
      await this.walk(wx, 80)
      this.setSurf('wall', el, window.innerHeight - this.rectOf(el).top, side)
      this.dir = dir
      this.rotT = rot
    } else {
      await this.walk(() => clamp(wx() + (side === 'L' ? -170 : 170), 30, window.innerWidth - 30), 80)
      this.pose('idle')
      await this.wait(0.25)
      const off = () => Math.max(10, this.rectOf(el).height - 14)
      await this.jump(() => ({ x: wx(), y: this.rectOf(el).top + off() }), { h: 60, rot, dir })
      this.setSurf('wall', el, off(), side)
      this.squash()
    }

    this.pose('climb')
    if (Math.random() < 0.3) {
      this.sayFrom(DART_DIALOGUES.climbing, { key: 'climb', cooldown: 18000, priority: 1 })
    }
    await this.tick((dt) => {
      this.off -= 55 * this.s * 1.3 * dt
      if (this.off <= 0) {
        this.off = 0
        return true
      }
      return false
    })

    const el2 = el
    this.setSurf('air')
    this.pose('walk')
    this.rotT = 0
    this.dir = dir
    let p = 0
    await this.tick((dt) => {
      p = Math.min(1, p + dt / 0.55)
      const r = this.rectOf(el2),
        ins = Math.min(60 * this.s, r.width / 2 - 2)
      const ex = side === 'L' ? r.left - 2 : r.right + 2,
        tx = side === 'L' ? r.left + ins : r.right - ins
      this.x = lerp(ex, tx, ease(p))
      this.y = r.top - Math.sin(p * Math.PI) * 24 * this.s
      return p >= 1
    })

    const r = this.rectOf(el2)
    this.setSurf('top', el2, this.x - r.left)
    this.pose('idle')
    this.squash(0.6)

    const projId = el2.getAttribute?.('data-project-id')
    if (projId && DART_DIALOGUES.projectCommentary[projId]) {
      this.sayFrom(DART_DIALOGUES.projectCommentary[projId], { key: `proj-${projId}`, cooldown: 16000, priority: 2 })
    } else if (Math.random() < 0.28) {
      this.sayFrom(DART_DIALOGUES.cardPerched, { key: 'perch', cooldown: 18000, priority: 1 })
    }
    this.setState('idle')
    await this.wait(1.0)
  }

  async leapUp() {
    const H = window.innerHeight,
      c = this.targets().filter((el) => {
        const r = this.rectOf(el)
        return r.top > H - 300 && r.top < H - 40
      })
    if (!c.length) {
      await this.wander()
      return
    }
    const el = pick(c),
      o = rand(0.2, 0.8)
    await this.jump(
      () => {
        const q = this.rectOf(el)
        return { x: q.left + clamp(q.width * o, 12, q.width - 12), y: q.top }
      },
      { h: 90 }
    )
    const q = this.rectOf(el)
    this.setSurf('top', el, this.x - q.left)
    await this.land()
  }

  async jumpDown() {
    const pad = 88 * this.s
    const tx = clamp(this.x + this.dir * rand(60, 200), pad, window.innerWidth - pad)
    await this.jump(() => ({ x: tx, y: window.innerHeight }), { h: 30 })
    this.setSurf('ground')
    this.x = tx
    await this.land()
  }

  async hopNeighbor() {
    const cur = this.surf.el,
      rc = this.rectOf(cur)
    const c = this.targets().filter((el) => {
      if (el === cur) return false
      const r = this.rectOf(el),
        dy = r.top - rc.top
      const gap = r.left > rc.right ? r.left - rc.right : rc.left > r.right ? rc.left - r.right : 0
      return dy > -240 && dy < 170 && gap < 260
    })
    if (!c.length) {
      await this.jumpDown()
      return
    }
    const el = pick(c),
      o = rand(0.2, 0.8),
      r = this.rectOf(el)
    if (Math.random() < 0.22) {
      this.sayFrom(DART_DIALOGUES.jumping, { key: 'jump', cooldown: 18000, priority: 1 })
    }
    await this.jump(
      () => {
        const q = this.rectOf(el)
        return { x: q.left + clamp(q.width * o, 12, q.width - 12), y: q.top }
      },
      { h: Math.abs(r.top - rc.top) * 0.5 + 45 }
    )
    const q = this.rectOf(el)
    this.setSurf('top', el, this.x - q.left)
    await this.land()
  }

  /* ---------- Page, Project, Resume, Connect & Finale Integration ---------- */
  onSectionChange(sectionId) {
    if (!sectionId || sectionId === this.currentSection) return
    const prevSection = this.currentSection
    this.currentSection = sectionId
    this.cacheDirty = true

    clearTimeout(this._pageSpeakTimer)
    this._pageSpeakTimer = null

    if (!this.prefs.visible || this.boxed) return

    // Returning from Season Finale portal
    if (prevSection === 'contact' && sectionId !== 'contact' && this.portalDone) {
      this.portalDone = false
      this.leftFinale = true
      this.react(async () => {
        this.resetFlags()
        this.setSurf('ground')
        this.x = clamp(window.innerWidth * 0.25, 90, window.innerWidth - 90)
        this.pose('idle')
        this.flag('wave', 1)
        this.say(DART_DIALOGUES.portalFarewell.reappear, 2600, { priority: 3, force: true })
        await this.wait(2.2)
        this.flag('wave', 0)
        this.setState('idle')
      })
      return
    }

    // Entering Season Finale
    if (sectionId === 'contact' && !this.portalDone) {
      this.runPortalSequence()
      return
    }

    this.schedulePageCommentary(sectionId)
  }

  schedulePageCommentary(sectionId) {
    clearTimeout(this._pageSpeakTimer)
    this._pageSpeakTimer = null

    const pool = DART_DIALOGUES.pageCommentary[sectionId]
    if (!pool || pool.length === 0) return

    const delayMs = rand(3000, 5500)
    this._pageSpeakTimer = setTimeout(() => {
      this._pageSpeakTimer = null
      if (this.dead || this.currentSection !== sectionId) return
      if (!this.prefs.visible || !this.prefs.dialoguesEnabled || this.boxed) return
      if (
        this.dragging ||
        this.state === 'crated' ||
        this.state === 'emerging' ||
        this.state === 'introducing' ||
        this.state === 'portal_farewell'
      ) {
        return
      }
      // Do not interrupt active high-priority interaction dialogues (pokes, drag, fall, portal)
      if (this.bub.classList.contains('on') && this.priority >= 3) return

      const line = this.pageDialogueSelector.next(sectionId)
      if (!line) return
      this.lastSectionSpokenAt = performance.now()
      this.say(line, rand(5000, 7000), { priority: 2, force: true })
    }, delayMs)
  }

  runPortalSequence() {
    this.portalDone = true
    this.react(async () => {
      this.setState('portal_farewell')
      if (this.surf.t !== 'ground') {
        await this.jumpDown()
      }
      this.pose('idle')
      this.dir = window.innerWidth / 2 >= this.x ? 1 : -1
      this.say(DART_DIALOGUES.portalFarewell.notice, 2300, { priority: 4, force: true })
      await this.wait(2.1)

      const portalX = window.innerWidth / 2
      this.say(DART_DIALOGUES.portalFarewell.approach, 2200, { priority: 4, force: true })
      await this.walk(() => portalX, 110)

      this.pose('idle')
      this.setStand(true)
      this.flag('front', 1)
      this.say(DART_DIALOGUES.portalFarewell.turn, 2600, { priority: 4, force: true })
      await this.wait(2.7)

      this.flag('front', 0)
      this.setStand(false)
      await this.jump(() => ({ x: portalX, y: window.innerHeight * 0.56 }), { h: 70 })
      this.flag('in-portal', 1)
      await this.wait(0.85)

      this.flag('in-portal', 0)
      this.flag('portal-peek', 1)
      this.flag('open', 1)
      this.say(DART_DIALOGUES.portalFarewell.peek, 2600, { priority: 4, force: true })
      await this.wait(2.6)

      this.flag('open', 0)
      this.flag('portal-peek', 0)
      this.flag('in-portal', 1)
      await this.wait(0.6)
      this.setSurf('ground')
      this.x = -200
    })
  }

  /* ---------- Pointer, Keyboard & Document Listeners ---------- */
  bind() {
    this.el.addEventListener('pointerover', () => {
      this.flag('hov', 1)
      if (!this.boxed && !this.dragging && this.state !== 'sleeping' && Math.random() < 0.45) {
        this.sayFrom(DART_DIALOGUES.hover, { key: 'hover', cooldown: 16000, priority: 1 })
      }
    })
    this.el.addEventListener('pointerout', () => this.flag('hov', 0))
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        this.poke()
      }
    })

    this.el.addEventListener('pointerdown', (e) => {
      if (e.button) return
      e.preventDefault()
      this.lastActivity = performance.now()
      if (this.boxed) {
        this.openBox()
        return
      }
      this.pd = { x: e.clientX, y: e.clientY, drag: false, startT: performance.now() }
    })

    this._mv = (e) => {
      const now = performance.now()
      const dt = Math.max(0.008, (now - (this.mouse.t || now - 16)) / 1000)
      const dx = e.clientX - (this.mouse.x > -500 ? this.mouse.x : e.clientX)
      const dy = e.clientY - (this.mouse.y > -500 ? this.mouse.y : e.clientY)
      const speed = Math.hypot(dx, dy) / dt
      this.mouse = { x: e.clientX, y: e.clientY, t: now, vx: dx / dt, vy: dy / dt, speed, pt: e.pointerType }
      this.lastActivity = now

      const p = this.pd
      if (!p) return
      if (!p.drag && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) {
        this.startDrag()
      }
      if (p.drag) {
        this.x = e.clientX
        this.y = e.clientY + 90 * this.s
        this.rotT = clamp(this.rotT + e.movementX * 0.65, -24, 24)
        const heldMs = now - p.startT
        if (speed > 950) {
          this.flag('fast-drag', 1)
          this.sayFrom(DART_DIALOGUES.dragging.fast, { key: 'drag-fast', cooldown: 4000, priority: 4 })
        } else {
          this.flag('fast-drag', 0)
          if (heldMs > 4600) {
            this.sayFrom(DART_DIALOGUES.dragging.heldLong, { key: 'drag-long', cooldown: 6000, priority: 3 })
          } else if (speed > 40) {
            this.sayFrom(DART_DIALOGUES.dragging.slow, { key: 'drag-slow', cooldown: 5000, priority: 3 })
          }
        }
      }
    }

    this._up = () => {
      const p = this.pd
      this.pd = null
      if (!p) return
      if (p.drag) this.endDrag()
      else this.poke()
    }

    this._ml = () => {
      this.mouse = { x: -9999, y: -9999, t: 0, vx: 0, vy: 0, speed: 0, pt: 'mouse' }
    }

    this._onDocClick = (e) => {
      this.lastActivity = performance.now()
      const a = e.target?.closest?.('a,button')
      if (!a || this.el.contains(a) || !this.prefs.visible || this.boxed) return

      const href = (a.getAttribute('href') || '').toLowerCase()
      if (href.includes('resume') && href.endsWith('.pdf')) {
        this.sayFrom(DART_DIALOGUES.resumeInteractions, { key: 'resume', cooldown: 8000, priority: 3 })
        return
      }
      if (href.includes('linkedin.com')) {
        this.sayFrom(DART_DIALOGUES.connectInteractions.linkedin, { key: 'li', cooldown: 8000, priority: 3 })
        return
      }
      if (href.includes('github.com')) {
        this.sayFrom(DART_DIALOGUES.connectInteractions.github, { key: 'gh', cooldown: 8000, priority: 3 })
        return
      }
      if (href.startsWith('mailto:')) {
        this.sayFrom(DART_DIALOGUES.connectInteractions.email, { key: 'email', cooldown: 8000, priority: 3 })
        return
      }

      const projCard = e.target?.closest?.('[data-project-id]')
      if (projCard) {
        const pid = projCard.getAttribute('data-project-id')
        if (DART_DIALOGUES.projectCommentary[pid]) {
          this.sayFrom(DART_DIALOGUES.projectCommentary[pid], { key: `proj-${pid}`, cooldown: 10000, priority: 2 })
        }
      }
    }

    window.addEventListener('pointermove', this._mv, { passive: true })
    document.documentElement.addEventListener('mouseleave', this._ml)
    window.addEventListener('pointerup', this._up)
    window.addEventListener('pointercancel', this._up)
    document.addEventListener('click', this._onDocClick, true)

    // Natural irritation decay
    this._decayTimer = setInterval(() => {
      if (this.irritation > 0 && performance.now() - this.lastClickTime > 6000) {
        this.irritation = Math.max(0, this.irritation - 1)
      }
    }, 3000)
  }

  startDrag() {
    this.pd.drag = true
    this.dragging = true
    this.setState('dragged')
    this.hold()
    this.interrupt()
    this.resetFlags()
    this.setSurf('air')
    this.pose('air')
    this.flag('open', 1)
    this.flag('grab', 1)
    this.sayFrom(DART_DIALOGUES.dragging.pickup, { key: 'pickup', cooldown: 2500, priority: 4, force: true })
  }

  async endDrag() {
    this.dragging = false
    this.flag('grab', 0)
    this.flag('fast-drag', 0)
    this.flag('open', 0)
    this.rotT = 0
    try {
      await this.fall(true)
    } catch (e) {
      if (e !== CANCEL) console.error(e)
    }
    this.release()
  }

  poke() {
    const now = performance.now()
    this.lastActivity = now
    if (now - this.lastClickTime > 7000) {
      this.irritation = 0
    }
    this.lastClickTime = now
    this.irritation = Math.min(8, this.irritation + 1)

    const lineIdx = clamp(this.irritation - 1, 0, DART_DIALOGUES.repeatedClicking.length - 1)
    const line = DART_DIALOGUES.repeatedClicking[lineIdx]

    this.flag('open', 1)
    this.shake()
    this.squash(0.85)
    if (this.surf.t !== 'wall' && this.surf.t !== 'hang') this.hopV = 340
    this.say(line, 2300, { priority: 4, force: true })

    clearTimeout(this._pt)
    this._pt = setTimeout(() => {
      if (!this.alert) this.flag('open', 0)
    }, 800)

    if (this.irritation >= 8) {
      this.irritation = 0
      this.react(async () => {
        this.setState('annoyed')
        if (this.surf.t !== 'ground') await this.fall()
        this.dir = this.x < window.innerWidth / 2 ? -1 : 1
        await this.walk(() => clamp(this.x + this.dir * 160, 60, window.innerWidth - 60), 110)
        this.dir *= -1
        this.pose('sit')
        await this.wait(3.2)
        this.pose('idle')
        this.setState('idle')
      })
    }
  }
}

export default function DemogorgonPet({ activeSection = 'home', active = true }) {
  const ctrlRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PREFS_KEY) || '{}')
      return {
        visible: saved.visible !== false,
        dialoguesEnabled: saved.dialoguesEnabled !== false,
        autonomousEnabled: saved.autonomousEnabled !== false
      }
    } catch {
      return { visible: true, dialoguesEnabled: true, autonomousEnabled: true }
    }
  })

  useEffect(() => {
    const ctrl = new DartController(prefs, active)
    ctrlRef.current = ctrl
    return () => {
      ctrl.destroy()
      ctrlRef.current = null
    }
  }, [])

  useEffect(() => {
    ctrlRef.current?.setActive(active)
  }, [active])

  useEffect(() => {
    ctrlRef.current?.onSectionChange(activeSection)
  }, [activeSection])

  const updatePrefs = (patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(next))
      } catch {
        // ignore storage quota errors
      }
      ctrlRef.current?.applyPrefs(next)
      return next
    })
  }

  const handleToggleVisible = () => {
    const nextVisible = !prefs.visible
    if (nextVisible && localStorage.getItem(STORAGE_ADOPTED_KEY) === 'dismissed') {
      localStorage.setItem(STORAGE_ADOPTED_KEY, 'adopted')
      ctrlRef.current?.react(() => ctrlRef.current.walkIntro())
    }
    updatePrefs({ visible: nextVisible })
  }

  const handleResetAdoption = () => {
    setPrefs((prev) => {
      const next = { ...prev, visible: true }
      try {
        localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
    ctrlRef.current?.resetAdoption()
    setMenuOpen(false)
  }

  return (
    <div
      className="dart-ctrl-wrap"
      aria-label="Dart feeding controls"
    >
      <button
        type="button"
        className="dart-ctrl-toggle"
        onClick={() => {
          console.log('Feed button clicked')
          console.log(ctrlRef.current)
          ctrlRef.current?.feed()
        }}
        aria-label="Feed Dart"
      >
        <span className="dart-ctrl-icon-wrap" aria-hidden="true">
          <span className="dart-ctrl-icon">🍫</span>
        </span>
        <span className="dart-ctrl-text">FEED DART</span>
        <span className="dart-ctrl-live-dot" aria-hidden="true" />
      </button>
    </div>
  )
}