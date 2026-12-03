import fs from 'node:fs'
import nodePath from 'node:path'
import { fileURLToPath } from 'node:url'

const W = 1600
const H = 1000
const SCENE_H = 900
const SCRIPT_DIR = nodePath.dirname(fileURLToPath(import.meta.url))
const OUT = nodePath.join(SCRIPT_DIR, '..', 'panels')

const C = {
  ink: '#141414',
  paper: '#FFFDF7',
  off: '#F7F8FB',
  pink: '#F3C6B6',
  blue: '#C7E6F5',
  cream: '#FFF1C9',
  indigo: '#3A4A86',
  indigoDeep: '#2E3B6B',
  green: '#0F9F7A',
  amber: '#E8A23A',
  amberDeep: '#5A3A14',
  terracotta: '#C96A4B',
  muted: '#6B7280',
  line: '#DDE2EE',
  white: '#FFFFFF',
  skinAna: '#A5674F',
  skinLiliane: '#6B4433',
  skinBeatriz: '#D9A183',
  skinRafael: '#B77B58',
  skinLucas: '#C68B6A',
  skinMarina: '#7A4A36',
  skinPedro: '#E0B091',
  hairDark: '#1C1917',
  hairAna: '#2B211E',
  hairBeatriz: '#5A3A2A',
  hairPedro: '#3B2A22',
}

const HAND = "'Comic Sans MS','Segoe UI',sans-serif"
const UI = "'Segoe UI',Arial,sans-serif"
const DISPLAY = "'Arial Black','Impact','Segoe UI',sans-serif"

const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

const n = (v) => Number(v.toFixed(2))

function rect(x, y, w, h, o = {}) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(o.rx ?? 0)}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? 'none'}" stroke-width="${n(o.sw ?? 0)}" ${o.opacity != null ? `opacity="${o.opacity}"` : ''} ${o.transform ? `transform="${o.transform}"` : ''}/>`
}

function circle(cx, cy, r, o = {}) {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? 'none'}" stroke-width="${n(o.sw ?? 0)}" ${o.opacity != null ? `opacity="${o.opacity}"` : ''}/>`
}

function ellipse(cx, cy, rx, ry, o = {}) {
  return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? 'none'}" stroke-width="${n(o.sw ?? 0)}" ${o.transform ? `transform="${o.transform}"` : ''}/>`
}

function svgPath(d, o = {}) {
  return `<path d="${d}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? 'none'}" stroke-width="${n(o.sw ?? 0)}" stroke-linecap="${o.linecap ?? 'round'}" stroke-linejoin="${o.linejoin ?? 'round'}" ${o.opacity != null ? `opacity="${o.opacity}"` : ''} ${o.transform ? `transform="${o.transform}"` : ''}/>`
}

function line(x1, y1, x2, y2, o = {}) {
  return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.stroke ?? C.ink}" stroke-width="${n(o.sw ?? 3)}" stroke-linecap="round" ${o.opacity != null ? `opacity="${o.opacity}"` : ''}/>`
}

function text(x, y, str, o = {}) {
  return `<text x="${n(x)}" y="${n(y)}" font-family="${o.family ?? UI}" font-size="${n(o.size ?? 24)}" font-weight="${o.weight ?? 700}" fill="${o.fill ?? C.ink}" text-anchor="${o.anchor ?? 'start'}" ${o.letter ? `letter-spacing="${o.letter}"` : ''} ${o.transform ? `transform="${o.transform}"` : ''} ${o.stroke ? `stroke="${o.stroke}" stroke-width="${n(o.sw ?? 0)}" paint-order="stroke"` : ''}>${esc(str)}</text>`
}

function group(content, o = {}) {
  return `<g ${o.transform ? `transform="${o.transform}"` : ''} ${o.opacity != null ? `opacity="${o.opacity}"` : ''}>${content}</g>`
}

/* ---------- elementos de HQ ---------- */

function balloon(o) {
  const { x, y, w, h, lines = [], tail, size = 24, rot = 0, fill = C.cream } = o
  const tailShape = tail
    ? svgPath(`M ${tail[0]} ${tail[1]} L ${tail[2]} ${tail[3]} L ${tail[4]} ${tail[5]} Z`, { fill, stroke: C.ink, sw: 5 })
    : ''
  const rows = lines.map((row, i) => text(x + 22, y + 34 + i * (size + 6), row, {
    family: HAND, size, fill: C.ink, transform: `rotate(${i % 2 === 0 ? -1 : 1} ${x + 22} ${y + 34 + i * (size + 6)})`,
  })).join('')
  return group([
    tailShape,
    rect(x, y, w, h, { rx: 22, fill, stroke: C.ink, sw: 5, transform: `rotate(${rot} ${x + w / 2} ${y + h / 2})` }),
    rows,
  ].join(''))
}

function onomato(o) {
  const { x, y, str, size = 56, rot = -10, fill = C.amber } = o
  return group([
    text(x, y, str, { family: DISPLAY, size, fill, stroke: C.white, sw: 12, anchor: 'middle', transform: `rotate(${rot} ${x} ${y})` }),
    text(x, y, str, { family: DISPLAY, size, fill: 'none', stroke: C.ink, sw: 5, anchor: 'middle', transform: `rotate(${rot} ${x} ${y})` }),
  ].join(''))
}

function motion(x, y, dir = 'right') {
  const sign = dir === 'right' ? 1 : -1
  return [
    line(x, y, x + 34 * sign, y - 16, { sw: 4 }),
    line(x + 6 * sign, y + 14, x + 48 * sign, y + 8, { sw: 4 }),
    line(x, y + 30, x + 30 * sign, y + 40, { sw: 4 }),
  ].join('')
}

function sparkles(x, y) {
  return [
    svgPath(`M ${x} ${y - 16} L ${x + 4} ${y - 4} L ${x + 16} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 16} L ${x - 4} ${y + 4} L ${x - 16} ${y} L ${x - 4} ${y - 4} Z`, { fill: C.amber, stroke: C.ink, sw: 3 }),
    circle(x + 40, y + 18, 5, { fill: C.amber, stroke: C.ink, sw: 3 }),
    circle(x - 34, y + 22, 4, { fill: C.amber, stroke: C.ink, sw: 3 }),
  ].join('')
}

/* ---------- personagens ---------- */

function face(x, y, p, expr = 'calm') {
  const eyeY = y - 4
  const browY = y - 24
  const mouthY = y + 24
  const mouth = expr === 'confused'
    ? svgPath(`M ${x - 12} ${mouthY} Q ${x} ${mouthY - 8} ${x + 12} ${mouthY}`, { stroke: C.ink, sw: 4 })
    : expr === 'surprise'
      ? ellipse(x, mouthY, 10, 13, { fill: C.ink })
      : expr === 'smile' || expr === 'happy'
        ? svgPath(`M ${x - 14} ${mouthY - 4} Q ${x} ${mouthY + 16} ${x + 14} ${mouthY - 4}`, { stroke: C.ink, sw: 4 })
        : line(x - 11, mouthY, x + 11, mouthY, { sw: 4 })
  const brows = expr === 'confused'
    ? svgPath(`M ${x - 24} ${browY - 4} Q ${x - 12} ${browY - 12} ${x - 2} ${browY - 4}`, { stroke: C.ink, sw: 4 }) +
      svgPath(`M ${x + 2} ${browY - 4} Q ${x + 12} ${browY - 16} ${x + 24} ${browY - 6}`, { stroke: C.ink, sw: 4 })
    : svgPath(`M ${x - 24} ${browY} Q ${x - 12} ${browY - 7} ${x - 2} ${browY}`, { stroke: C.ink, sw: 4 }) +
      svgPath(`M ${x + 2} ${browY} Q ${x + 12} ${browY - 7} ${x + 24} ${browY}`, { stroke: C.ink, sw: 4 })
  return [
    brows,
    circle(x - 16, eyeY, expr === 'surprise' ? 7 : 5, { fill: C.ink }),
    circle(x + 16, eyeY, expr === 'surprise' ? 7 : 5, { fill: C.ink }),
    mouth,
    circle(x - 34, y + 12, 7, { fill: p.skin, stroke: C.ink, sw: 4 }),
    circle(x + 34, y + 12, 7, { fill: p.skin, stroke: C.ink, sw: 4 }),
    p.glasses ? [
      rect(x - 28, eyeY - 14, 24, 22, { rx: 4, fill: 'none', stroke: C.ink, sw: 4 }),
      rect(x + 4, eyeY - 14, 24, 22, { rx: 4, fill: 'none', stroke: C.ink, sw: 4 }),
      line(x - 4, eyeY - 3, x + 4, eyeY - 3, { sw: 4 }),
    ].join('') : '',
  ].join('')
}

function head(x, y, p, expr = 'calm', r = 50) {
  return [
    ellipse(x, y, r, r + 4, { fill: p.hair, stroke: C.ink, sw: 5 }),
    ellipse(x, y, r - 4, r, { fill: p.skin, stroke: C.ink, sw: 5 }),
    svgPath(`M ${x - r + 4} ${y - 8} C ${x - r} ${y - r + 6} ${x - 20} ${y - r - 6} ${x} ${y - r + 2} C ${x + 24} ${y - r - 4} ${x + r} ${y - r + 10} ${x + r - 4} ${y - 8} C ${x + 12} ${y - 28} ${x - 12} ${y - 28} ${x - r + 4} ${y - 8} Z`, { fill: p.hair, stroke: C.ink, sw: 4 }),
    face(x, y, p, expr),
  ].join('')
}

function seatedPerson(o) {
  const { x, y, s = 1, p, expr = 'calm', point = false } = o
  const body = [
    svgPath('M -66 0 L -58 -104 C -54 -140 -30 -152 0 -152 C 32 -152 56 -138 60 -104 L 66 0 Z', { fill: p.shirt, stroke: C.ink, sw: 5 }),
    svgPath('M -34 -148 L 0 -112 L 34 -148', { stroke: C.ink, sw: 4 }),
    point
      ? [
          svgPath('M 52 -120 L 116 -178 L 170 -226', { stroke: C.ink, sw: 30 }),
          svgPath('M 52 -120 L 116 -178 L 170 -226', { stroke: p.shirt, sw: 22 }),
          circle(176, -232, 16, { fill: p.skin, stroke: C.ink, sw: 5 }),
        ].join('')
      : [
          svgPath('M -52 -118 L -96 -50', { stroke: C.ink, sw: 28 }),
          svgPath('M -52 -118 L -96 -50', { stroke: p.shirt, sw: 20 }),
          circle(-100, -44, 15, { fill: p.skin, stroke: C.ink, sw: 5 }),
          svgPath('M 52 -118 L 96 -50', { stroke: C.ink, sw: 28 }),
          svgPath('M 52 -118 L 96 -50', { stroke: p.shirt, sw: 20 }),
          circle(100, -44, 15, { fill: p.skin, stroke: C.ink, sw: 5 }),
        ].join(''),
    head(0, -216, p, expr, 50),
  ].join('')
  return group(body, { transform: `translate(${n(x)} ${n(y)}) scale(${s})` })
}

function standingPerson(o) {
  const { x, y, s = 1, p, expr = 'calm', pose = 'stand' } = o
  const arms = pose === 'point'
    ? [
        svgPath('M -52 -176 L -96 -110 L -104 -60', { stroke: C.ink, sw: 30 }),
        svgPath('M -52 -176 L -96 -110 L -104 -60', { stroke: p.shirt, sw: 22 }),
        circle(-106, -54, 15, { fill: p.skin, stroke: C.ink, sw: 5 }),
        svgPath('M 52 -176 L 110 -206 L 158 -248', { stroke: C.ink, sw: 30 }),
        svgPath('M 52 -176 L 110 -206 L 158 -248', { stroke: p.shirt, sw: 22 }),
        circle(164, -254, 16, { fill: p.skin, stroke: C.ink, sw: 5 }),
      ].join('')
    : [
        svgPath('M -52 -176 L -86 -108 L -92 -62', { stroke: C.ink, sw: 30 }),
        svgPath('M -52 -176 L -86 -108 L -92 -62', { stroke: p.shirt, sw: 22 }),
        circle(-94, -56, 15, { fill: p.skin, stroke: C.ink, sw: 5 }),
        svgPath('M 52 -176 L 86 -108 L 92 -62', { stroke: C.ink, sw: 30 }),
        svgPath('M 52 -176 L 86 -108 L 92 -62', { stroke: p.shirt, sw: 22 }),
        circle(94, -56, 15, { fill: p.skin, stroke: C.ink, sw: 5 }),
      ].join('')
  const content = [
    svgPath('M -34 -70 L -40 -8', { stroke: C.ink, sw: 34 }),
    svgPath('M 34 -70 L 40 -8', { stroke: C.ink, sw: 34 }),
    rect(-62, -14, 52, 22, { rx: 10, fill: C.white, stroke: C.ink, sw: 5 }),
    rect(10, -14, 52, 22, { rx: 10, fill: C.white, stroke: C.ink, sw: 5 }),
    svgPath('M -64 -80 L -56 -178 C -52 -210 -28 -224 0 -224 C 30 -224 54 -208 58 -178 L 64 -80 Z', { fill: p.shirt, stroke: C.ink, sw: 5 }),
    svgPath('M -32 -220 L 0 -184 L 32 -220', { stroke: C.ink, sw: 4 }),
    arms,
    head(0, -286, p, expr, 50),
  ].join('')
  return group(content, { transform: `translate(${n(x)} ${n(y)}) scale(${s})` })
}

const P = {
  liliane: { skin: C.skinLiliane, hair: C.hairDark, shirt: C.indigo, glasses: true },
  ana: { skin: C.skinAna, hair: C.hairAna, shirt: '#6F7D4E', glasses: true },
  beatriz: { skin: C.skinBeatriz, hair: C.hairBeatriz, shirt: C.terracotta, glasses: false },
  rafael: { skin: C.skinRafael, hair: C.hairDark, shirt: '#7D8794', glasses: false },
  lucas: { skin: C.skinLucas, hair: C.hairDark, shirt: '#7FA6C9', glasses: true },
  marina: { skin: C.skinMarina, hair: C.hairDark, shirt: C.amber, glasses: false },
  pedro: { skin: C.skinPedro, hair: C.hairPedro, shirt: '#5F8A6B', glasses: false },
}

/* ---------- telas do SGS em HQ ---------- */

function loginScreen(x, y, w, h) {
  return [
    rect(x, y, w, h, { rx: 10, fill: C.white, stroke: C.ink, sw: 6 }),
    rect(x, y, w, 38, { rx: 10, fill: C.indigo, stroke: C.ink, sw: 5 }),
    text(x + 16, y + 26, 'THE SEVEN', { size: 18, fill: C.white, family: HAND }),
    text(x + 20, y + 76, 'ACESSAR PLATAFORMA', { size: 22, fill: C.ink, family: HAND }),
    ...['ADMIN', 'PROFESSOR', 'ALUNO'].map((label, i) => [
      rect(x + 20, y + 98 + i * 54, w - 40, 42, { rx: 8, fill: label === 'PROFESSOR' ? C.cream : C.paper, stroke: C.ink, sw: 4 }),
      circle(x + 44, y + 119 + i * 54, 10, { fill: C.indigo, stroke: C.ink, sw: 3 }),
      text(x + 66, y + 126 + i * 54, label, { size: 16, family: HAND }),
    ].join('')),
  ].join('')
}

function formScreen(x, y, w, h) {
  return [
    rect(x, y, w, h, { rx: 10, fill: C.white, stroke: C.ink, sw: 6 }),
    rect(x, y, w, 36, { rx: 10, fill: C.indigo, stroke: C.ink, sw: 5 }),
    text(x + 16, y + 25, 'NOVO SEMINÁRIO', { size: 17, fill: C.white, family: HAND }),
    text(x + 18, y + 64, 'TÍTULO', { size: 14, fill: C.muted, family: HAND }),
    rect(x + 18, y + 72, w - 36, 32, { rx: 6, fill: C.off, stroke: C.ink, sw: 4 }),
    text(x + 28, y + 94, 'Desenvolvimento de Projetos Web', { size: 14, family: UI }),
    text(x + 18, y + 128, 'TEMPO · 15 MIN', { size: 14, fill: C.muted, family: HAND }),
    text(x + 18, y + 156, '17/11 · 19H', { size: 14, fill: C.muted, family: HAND }),
    text(x + 18, y + 190, 'CRITÉRIOS', { size: 16, family: HAND }),
    ...['DOMÍNIO 30%', 'CLAREZA 25%', 'MATERIAL 20%', 'TEMPO 15%', 'POSTURA 10%'].map((label, i) => [
      rect(x + 18, y + 202 + i * 30, w - 36, 24, { rx: 5, fill: C.off, stroke: C.ink, sw: 3 }),
      text(x + 28, y + 219 + i * 30, label, { size: 12, family: UI }),
    ].join('')),
    rect(x + 18, y + 360, w - 36, 26, { rx: 6, fill: C.green, stroke: C.ink, sw: 4 }),
    text(x + (w / 2), y + 378, 'TOTAL 100%', { size: 14, fill: C.white, family: HAND, anchor: 'middle' }),
    rect(x + 18, y + 396, w - 36, 34, { rx: 8, fill: C.indigo, stroke: C.ink, sw: 4 }),
    text(x + (w / 2), y + 419, 'CRIAR E AGENDAR', { size: 14, fill: C.white, family: HAND, anchor: 'middle' }),
  ].join('')
}

function liveScreen(x, y, w, h) {
  return [
    rect(x, y, w, h, { rx: 10, fill: C.white, stroke: C.ink, sw: 6 }),
    rect(x, y, w, 36, { rx: 10, fill: C.indigo, stroke: C.ink, sw: 5 }),
    text(x + 16, y + 25, 'APRESENTAÇÃO AO VIVO', { size: 16, fill: C.white, family: HAND }),
    rect(x + 16, y + 50, 180, 110, { rx: 8, fill: C.cream, stroke: C.ink, sw: 5 }),
    text(x + 106, y + 118, '14:32', { size: 48, family: DISPLAY, anchor: 'middle' }),
    text(x + 106, y + 146, '15 MIN', { size: 12, family: HAND, anchor: 'middle' }),
    rect(x + 210, y + 50, w - 226, 110, { rx: 8, fill: C.off, stroke: C.ink, sw: 5 }),
    text(x + 226, y + 82, 'GRUPO 1', { size: 20, family: HAND, fill: C.indigo }),
    text(x + 226, y + 110, 'Arquitetura em camadas', { size: 14 }),
    text(x + 226, y + 136, 'Ana · Beatriz · Rafael', { size: 12, fill: C.muted }),
    text(x + 18, y + 190, 'CRITÉRIOS', { size: 16, family: HAND }),
    ...['DOMÍNIO 30%', 'CLAREZA 25%', 'MATERIAL 20%', 'TEMPO 15%'].map((label, i) => [
      rect(x + 18 + (i % 2) * 190, y + 204 + Math.floor(i / 2) * 40, 172, 32, { rx: 6, fill: C.off, stroke: C.ink, sw: 4 }),
      text(x + 104 + (i % 2) * 190, y + 226 + Math.floor(i / 2) * 40, label, { size: 12, family: UI, anchor: 'middle' }),
    ].join('')),
  ].join('')
}

function presenceScreen(x, y, w, h) {
  return [
    rect(x, y, w, h, { rx: 10, fill: C.white, stroke: C.ink, sw: 6 }),
    rect(x, y, w, 36, { rx: 10, fill: C.indigo, stroke: C.ink, sw: 5 }),
    text(x + 16, y + 25, 'PRESENÇA', { size: 18, fill: C.white, family: HAND }),
    ...['ANA', 'BEATRIZ', 'RAFAEL', 'LUCAS', 'MARINA', 'PEDRO'].map((label, i) => [
      rect(x + 20, y + 52 + i * 38, w - 40, 30, { rx: 6, fill: C.off, stroke: C.ink, sw: 3 }),
      rect(x + 30, y + 60 + i * 38, 14, 14, { rx: 3, fill: C.green, stroke: C.ink, sw: 3 }),
      text(x + 56, y + 74 + i * 38, label, { size: 14, family: HAND }),
      svgPath(`M ${x + 30} ${y + 66 + i * 38} L ${x + 34} ${y + 71 + i * 38} L ${x + 43} ${y + 60 + i * 38}`, { stroke: C.white, sw: 3 }),
    ].join('')),
    text(x + 20, y + 292, '6 PRESENÇAS', { size: 16, fill: C.green, family: HAND }),
  ].join('')
}

function resultsScreen(x, y, w, h) {
  return [
    rect(x, y, w, h, { rx: 10, fill: C.white, stroke: C.ink, sw: 6 }),
    rect(x, y, w, 36, { rx: 10, fill: C.indigo, stroke: C.ink, sw: 5 }),
    text(x + 16, y + 25, 'RESULTADOS', { size: 18, fill: C.white, family: HAND }),
    ...[
      ['1º', x + 18, C.amber],
      ['2º', x + 168, C.white],
      ['3º', x + 318, C.white],
    ].map(([label, px, fill]) => [
      rect(px, y + 50, 138, 96, { rx: 8, fill, stroke: C.ink, sw: 5 }),
      text(px + 69, y + 86, label, { size: 24, family: HAND, anchor: 'middle', fill: fill === C.amber ? C.amberDeep : C.ink }),
      text(px + 69, y + 118, label === '1º' ? 'GRUPO 1' : label === '2º' ? 'GRUPO 2' : 'GRUPO 3', { size: 12, family: HAND, anchor: 'middle' }),
      text(px + 69, y + 140, label === '1º' ? '9,10' : label === '2º' ? '8,68' : '8,20', { size: 18, family: DISPLAY, anchor: 'middle' }),
    ].join('')),
    text(x + 18, y + 182, 'PROFESSORA 75% · PARES 25%', { size: 14, family: HAND, fill: C.indigo }),
    rect(x + 18, y + 198, w - 36, 30, { rx: 6, fill: C.green, stroke: C.ink, sw: 4 }),
    rect(x + 18, y + 198, (w - 36) * 0.75, 30, { rx: 6, fill: C.indigo, stroke: C.ink, sw: 4 }),
    text(x + 18, y + 262, 'ANA 9,20 · BEATRIZ 9,05 · RAFAEL 9,05', { size: 13, family: UI }),
    text(x + 18, y + 288, 'FEEDBACKS REGISTRADOS', { size: 13, family: HAND, fill: C.muted }),
  ].join('')
}

/* ---------- cenas ---------- */

function scene01() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.pink }),
    rect(0, 690, W, 210, { fill: '#E8C9B8', stroke: C.ink, sw: 5 }),
    rect(120, 180, 520, 470, { rx: 12, fill: C.paper, stroke: C.ink, sw: 6, transform: 'rotate(-2 380 415)' }),
    rect(150, 210, 200, 130, { rx: 8, fill: C.white, stroke: C.ink, sw: 4 }),
    text(170, 246, '17/11', { size: 24, family: HAND }),
    text(170, 288, '19H', { size: 20, family: HAND, fill: C.indigo }),
    rect(380, 210, 230, 130, { rx: 8, fill: C.white, stroke: C.ink, sw: 4 }),
    text(400, 244, 'RUBRICA', { size: 20, family: HAND }),
    ...[0, 1, 2].map((i) => line(400, 270 + i * 20, 570, 270 + i * 20, { sw: 3, stroke: C.muted })),
    seatedPerson({ x: 1000, y: 820, s: 1.5, p: P.liliane, expr: 'surprise' }),
    balloon({ x: 980, y: 160, w: 420, h: 120, lines: ['FIM DO PERÍODO...', 'NÃO VAI TER PROVA DE NOVO?'], tail: [1060, 280, 1060, 560, 1140, 320], rot: -1 }),
    svgPath('M 930 350 L 916 318 L 946 330 L 962 300 L 972 336 L 1004 330 L 980 360 Z', { fill: C.amber, stroke: C.ink, sw: 4 }),
    motion(760, 520, 'left'),
  ].join('')
}

function scene02() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.blue }),
    rect(220, 160, 900, 560, { rx: 14, fill: C.paper, stroke: C.ink, sw: 6, transform: 'rotate(-2 670 440)' }),
    text(270, 240, 'MÉDIA = ?', { size: 46, family: DISPLAY, fill: C.indigo }),
    text(270, 320, '8,5 x 30% + 9,0 x 25% + ...', { size: 26, family: HAND }),
    ...[0, 1, 2, 3, 4].map((i) => line(280, 370 + i * 44, 1000 - i * 60, 370 + i * 44, { sw: 4, stroke: C.muted })),
    rect(700, 520, 280, 140, { rx: 10, fill: C.white, stroke: C.ink, sw: 5, transform: 'rotate(4 840 590)' }),
    text(730, 570, 'PLANILHA', { size: 22, family: HAND }),
    text(730, 610, 'SALVA???', { size: 22, family: HAND, fill: C.terracotta }),
    svgPath('M 790 640 L 760 700 L 830 660', { stroke: C.ink, sw: 5 }),
    onomato({ x: 1250, y: 360, str: 'AI, MEU CADERNO!', size: 54, rot: -8, fill: C.amber }),
    seatedPerson({ x: 1330, y: 850, s: 1.2, p: P.liliane, expr: 'confused' }),
    motion(1180, 560, 'right'),
  ].join('')
}

function scene03() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.pink }),
    seatedPerson({ x: 760, y: 820, s: 1.45, p: P.liliane, expr: 'smile' }),
    balloon({ x: 120, y: 150, w: 300, h: 96, lines: ['ELE É PRÁTICO!'], tail: [300, 246, 470, 330, 360, 270], rot: -4, size: 22 }),
    balloon({ x: 1120, y: 110, w: 340, h: 96, lines: ['E OS ALUNOS AVALIAM!'], tail: [1240, 206, 1120, 360, 1180, 230], rot: 4, size: 21 }),
    sparkles(720, 240),
    sparkles(980, 180),
  ].join('')
}

function scene04() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.blue }),
    rect(560, 120, 900, 640, { rx: 12, fill: C.paper, stroke: C.ink, sw: 6, transform: 'rotate(-2 1010 440)' }),
    group(loginScreen(600, 160, 820, 560), { transform: 'rotate(-1 1010 440)' }),
    group(seatedPerson({ x: 380, y: 840, s: 1.3, p: P.liliane, expr: 'calm' }), { transform: 'scale(-1 1) translate(-760 0)' }),
    balloon({ x: 120, y: 160, w: 350, h: 100, lines: ['VAMOS CONFIGURAR!'], tail: [320, 260, 470, 470, 390, 290], rot: -3, size: 24 }),
    motion(540, 460, 'right'),
  ].join('')
}

function scene05() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.pink }),
    group(formScreen(260, 80, 1080, 680), { transform: 'rotate(-1 800 420)' }),
    balloon({ x: 1080, y: 120, w: 380, h: 100, lines: ['FECHOU 100%!'], tail: [1180, 220, 1120, 420, 1240, 240], rot: 4, size: 26 }),
    sparkles(1180, 470),
    onomato({ x: 360, y: 800, str: 'SALVO!', size: 52, rot: -6, fill: C.green }),
  ].join('')
}

function scene06() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.blue }),
    rect(0, 0, W, 110, { fill: '#D8E9F2', stroke: C.ink, sw: 5 }),
    rect(180, 140, 1240, 420, { rx: 10, fill: C.white, stroke: C.ink, sw: 6 }),
    text(220, 190, 'QUADRO BRANCO', { size: 26, family: HAND, fill: C.indigo }),
    line(220, 210, 1340, 210, { sw: 4 }),
    ...['ANA', 'BEATRIZ', 'RAFAEL', 'LUCAS', 'MARINA', 'PEDRO'].map((label, i) => {
      const colors = [C.pink, C.blue, C.cream, C.blue, C.amber, '#D6E7C8']
      return [
        circle(300 + i * 205, 480, 52, { fill: colors[i], stroke: C.ink, sw: 5 }),
        svgPath(`M ${248 + i * 205} 600 C ${252 + i * 205} 520 ${272 + i * 205} 506 ${300 + i * 205} 506 C ${330 + i * 205} 506 ${350 + i * 205} 522 ${354 + i * 205} 600 Z`, { fill: colors[i], stroke: C.ink, sw: 5 }),
        text(300 + i * 205, 486, label.slice(0, 1), { size: 22, family: HAND, anchor: 'middle' }),
      ].join('')
    }),
    standingPerson({ x: 800, y: 700, s: 1.2, p: P.liliane, expr: 'smile', pose: 'point' }),
    balloon({ x: 160, y: 600, w: 560, h: 120, lines: ['A AVALIAÇÃO FINAL VAI', 'SER APRESENTAÇÃO!'], tail: [560, 720, 760, 540, 680, 710], rot: -2, size: 25 }),
    motion(1030, 500, 'right'),
  ].join('')
}

function scene07() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.pink }),
    rect(180, 90, 1240, 700, { rx: 16, fill: C.paper, stroke: C.ink, sw: 6, transform: 'rotate(-1 800 440)' }),
    group(presenceScreen(220, 130, 1160, 620), { transform: 'rotate(-1 800 440)' }),
    balloon({ x: 1080, y: 640, w: 400, h: 96, lines: ['PRESENTES LIBERADOS!'], tail: [1160, 736, 1120, 820, 1240, 740], rot: 4, size: 23 }),
    sparkles(1380, 300),
  ].join('')
}

function scene08() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.blue }),
    rect(120, 80, 860, 520, { rx: 12, fill: C.paper, stroke: C.ink, sw: 6, transform: 'rotate(-2 550 340)' }),
    group(liveScreen(150, 110, 800, 460), { transform: 'rotate(-1 550 340)' }),
    ...[P.ana, P.beatriz, P.rafael].map((p, i) => standingPerson({ x: 1110 + i * 170, y: 700, s: 0.78, p, expr: 'focus', pose: 'stand' })),
    standingPerson({ x: 760, y: 760, s: 1.05, p: P.liliane, expr: 'calm', pose: 'point' }),
    onomato({ x: 1240, y: 300, str: 'BORA!', size: 62, rot: -12, fill: C.amber }),
    motion(980, 250, 'left'),
  ].join('')
}

function scene09() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.pink }),
    rect(1040, 120, 480, 400, { rx: 10, fill: C.white, stroke: C.ink, sw: 6, transform: 'rotate(2 1280 320)' }),
    group(liveScreen(1060, 140, 440, 360), { transform: 'rotate(1 1280 320)' }),
    standingPerson({ x: 560, y: 840, s: 1.4, p: P.rafael, expr: 'confused', pose: 'stand' }),
    standingPerson({ x: 920, y: 840, s: 1.35, p: P.liliane, expr: 'calm', pose: 'point' }),
    balloon({ x: 140, y: 130, w: 420, h: 116, lines: ['POR QUE NÃO CONSIGO', 'AVALIAR? EU JÁ TÔ AQUI...'], tail: [380, 246, 520, 560, 460, 270], rot: -2, size: 23 }),
    balloon({ x: 870, y: 560, w: 620, h: 150, lines: ['SÓ PODE AVALIAR QUEM TÁ PRESENTE,', 'NÃO TÁ APRESENTANDO E', 'DEPOIS QUE O GRUPO TERMINA.'], tail: [1060, 710, 970, 760, 1130, 720], rot: 2, size: 21 }),
    onomato({ x: 760, y: 360, str: 'HUH?', size: 56, rot: -10, fill: C.cream }),
    text(1420, 560, '???', { size: 46, family: HAND, fill: C.indigo }),
    motion(660, 520, 'left'),
  ].join('')
}

function scene10() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.pink }),
    group(resultsScreen(140, 100, 840, 620), { transform: 'rotate(-2 560 410)' }),
    group(formScreen(1000, 120, 500, 600), { transform: 'rotate(2 1250 420)' }),
    seatedPerson({ x: 520, y: 850, s: 1.25, p: P.liliane, expr: 'smile', point: true }),
    balloon({ x: 900, y: 660, w: 500, h: 96, lines: ['NOTA CALCULADA NA HORA!'], tail: [1020, 756, 900, 820, 1080, 760], rot: 3, size: 22 }),
    sparkles(760, 180),
  ].join('')
}

function scene11() {
  return [
    rect(0, 0, W, SCENE_H, { fill: C.blue }),
    group(resultsScreen(160, 140, 820, 600), { transform: 'rotate(-2 570 440)' }),
    seatedPerson({ x: 1180, y: 850, s: 1.5, p: P.liliane, expr: 'smile' }),
    balloon({ x: 1000, y: 180, w: 480, h: 110, lines: ['VOU FAZER DE NOVO!'], tail: [1160, 290, 1180, 520, 1240, 310], rot: -3, size: 27 }),
    sparkles(1320, 520),
    sparkles(940, 700),
    onomato({ x: 460, y: 820, str: 'PREMIADO!', size: 50, rot: -6, fill: C.amber }),
  ].join('')
}

const PANELS = [
  { num: 1, title: 'A decisão', legend: 'No fim do período, Liliane decide avaliar com seminários em grupo, não com outra prova.', scene: scene01 },
  { num: 2, title: 'O caderno e a planilha', legend: 'Antes, calcular médias no caderno e na planilha era lento e arriscado.', scene: scene02 },
  { num: 3, title: 'A indicação do SGS', legend: 'Colegas indicaram o SGS, onde ela define critérios e os alunos avaliam os pares.', scene: scene03 },
  { num: 4, title: 'Acesso e agendamento', legend: 'Ela entra como professora e agenda tema, descrição, tempo, data e horário.', scene: scene04 },
  { num: 5, title: 'Critérios e pesos', legend: 'Com critérios e pesos fechando 100%, ela salva a pré configuração.', scene: scene05 },
  { num: 6, title: 'Explicando a turma', legend: 'Em sala, ela explica temas, critérios e a participação da turma na nota.', scene: scene06 },
  { num: 7, title: 'Chamada', legend: 'A chamada garante que só alunos presentes possam avaliar.', scene: scene07 },
  { num: 8, title: 'Começa a apresentação', legend: 'Com a chamada salva, ela inicia o cronômetro e o Grupo 1 começa.', scene: scene08 },
  { num: 9, title: 'A dúvida do Rafael', legend: 'Ele vê tudo, mas só avalia quem está presente, fora do grupo e após a fala.', scene: scene09 },
  { num: 10, title: 'Avaliação e ranking', legend: 'Ela pontua cada integrante e o ranking mostra a nota calculada na hora.', scene: scene10 },
  { num: 11, title: 'Motivação', legend: 'Com uma premiação justa, ela sai motivada a propor novos seminários.', scene: scene11 },
]

function caption(num, title, legend) {
  return [
    rect(0, SCENE_H, W, H - SCENE_H, { fill: C.paper }),
    line(0, SCENE_H, W, SCENE_H, { sw: 7 }),
    rect(0, SCENE_H, 14, H - SCENE_H, { fill: C.amber }),
    text(58, SCENE_H + 36, `QUADRO ${String(num).padStart(2, '0')} / 11 · ${title.toUpperCase()}`, { size: 16, fill: C.indigo, letter: 2 }),
    text(58, SCENE_H + 70, legend, { size: 23, fill: C.ink }),
    text(1542, SCENE_H + 36, 'THE SEVEN · STORYBOARD', { size: 12, fill: C.muted, anchor: 'end', letter: 1.5 }),
    text(1542, SCENE_H + 68, '75% PROFESSOR · 25% PARES', { size: 11, fill: C.muted, anchor: 'end' }),
  ].join('')
}

function panel(item) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.paper}"/>
<g>
${item.scene()}
</g>
${caption(item.num, item.title, item.legend)}
</svg>`
}

function cover() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.blue}"/>
<rect x="40" y="40" width="1520" height="920" rx="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
${onomato({ x: 1180, y: 260, str: 'HQ!', size: 120, rot: -10, fill: C.amber })}
${text(120, 220, 'THE SEVEN', { size: 24, family: HAND, fill: C.indigo, letter: 3 })}
${text(116, 350, 'STORYBOARD', { size: 40, family: HAND, fill: C.indigo, letter: 4 })}
${text(112, 450, 'O DIA DA PROFESSORA', { size: 72, family: DISPLAY, fill: C.ink })}
${text(120, 510, 'Desenvolvimento de Projetos Web · 17/11 · 19h', { size: 24, family: HAND, fill: C.muted })}
${balloon({ x: 120, y: 600, w: 620, h: 130, lines: ['CRIAR · APRESENTAR · AVALIAR', 'E MOSTRAR O RESULTADO!'], rot: -2, size: 24 })}
${standingPerson({ x: 1220, y: 820, s: 1.6, p: P.liliane, expr: 'smile', pose: 'point' })}
${[1,2,3,4,5,6,7,8,9,10,11].map((i) => circle(120 + i * 120, 900, 18, { fill: i === 1 ? C.amber : C.white, stroke: C.ink, sw: 4 })).join('')}
</svg>`
}

fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(nodePath.join(OUT, '00-capa.svg'), cover(), 'utf8')
console.log('gerado', nodePath.join(OUT, '00-capa.svg'))
for (const item of PANELS) {
  const file = nodePath.join(OUT, `quadro-${String(item.num).padStart(2, '0')}.svg`)
  fs.writeFileSync(file, panel(item), 'utf8')
  console.log('gerado', file)
}
