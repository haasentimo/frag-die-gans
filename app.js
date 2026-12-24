import { RAEDER, GESCHENK_RAD, SPRUECHE, GRUSS } from './inhalt.js';
import { MIN_FELDER, MAX_FELDER, feldBei, zielRotation, bereinige, umbrechen } from './rad.js';

const $ = (s) => document.querySelector(s);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const wuerfel = (n) => Math.floor(Math.random() * n);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FARBEN = ['#ff9ac4', '#ffe066', '#7be0d3', '#ffb37a', '#c9b3ff', '#a8e67c'];

/* ---------- Speicher (nur auf diesem Gerät) ---------- */
const SCHLUESSEL = 'frag-die-gans';
const stand = { raeder: null, geschenk: null, begruesst: false, stumm: false };
try { Object.assign(stand, JSON.parse(localStorage.getItem(SCHLUESSEL))); } catch { /* unlesbar: Startwerte */ }
if (!Array.isArray(stand.raeder)) stand.raeder = null;

function sichern() {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(stand)); return true; }
  catch { sage('Oh nein, ich konnte das nicht speichern.'); return false; }
}
// raeder bleibt null, bis sie etwas ändert. So kommen neue Startwerte aus inhalt.js noch an.
const raeder = () => stand.raeder ?? RAEDER;

let aktiv = 0; // Index in raeder() oder 'geschenk'
let rotation = 0;
let beschaeftigt = false;
let letzterWarGag = false;
let ergebnis = null;
const rad = () => (aktiv === 'geschenk' ? GESCHENK_RAD : raeder()[aktiv]);

/* ---------- Ton ---------- */
let audio;
function tonAn() { // iOS erlaubt Ton erst nach einem Tippen
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || stand.stumm) return;
  audio ??= new Ctx();
  if (audio.state !== 'running') audio.resume();
}
function klang(typ, von, bis, dauer, laut, ab = 0, filter = 0) {
  if (!audio || stand.stumm) return;
  const t = audio.currentTime + ab, o = audio.createOscillator(), g = audio.createGain();
  o.type = typ;
  o.frequency.setValueAtTime(von, t);
  o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(laut, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  let ziel = g;
  if (filter) { ziel = audio.createBiquadFilter(); ziel.type = 'bandpass'; ziel.frequency.value = filter; ziel.Q.value = 2; ziel.connect(g); }
  o.connect(ziel); g.connect(audio.destination);
  o.start(t); o.stop(t + dauer);
}
const klack = () => klang('square', 900, 300, 0.03, 0.08);
const honk = () => { for (const ab of [0, 0.24]) { klang('sawtooth', 400, 290, 0.2, 0.7, ab, 950); klang('sawtooth', 408, 296, 0.2, 0.4, ab, 1800); } };

/* ---------- Gans ---------- */
document.querySelectorAll('.gans').forEach((e) => e.append($('#gans').content.cloneNode(true)));
const gans = $('#gastgeberin');
function sage(text, gross = false) {
  const b = $('#blase');
  b.textContent = text;
  b.classList.toggle('gross', gross);
  gans.classList.remove('spricht');
  void gans.offsetWidth; // Animation neu starten
  gans.classList.add('spricht');
}
function konfetti() {
  if (ruhig) return;
  const huelle = document.createElement('div');
  huelle.className = 'konfetti';
  (document.querySelector('dialog[open]') ?? document.body).append(huelle);
  setTimeout(() => huelle.remove(), 3100);
  for (let i = 0; i < 60; i++) {
    const e = document.createElement('i');
    e.style.background = FARBEN[i % FARBEN.length];
    huelle.append(e);
    const x = (Math.random() - 0.5) * innerWidth, y = -Math.random() * innerHeight * 0.45;
    e.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: `translate(${x}px,${y}px) rotate(${wuerfel(700)}deg)`, offset: 0.35, easing: 'ease-in' },
      { transform: `translate(${x * 1.2}px,${innerHeight * 0.6}px) rotate(${wuerfel(1500)}deg)` },
    ], 1800 + wuerfel(1200)).onfinish = () => e.remove();
  }
}

/* ---------- Rad zeichnen ---------- */
const svg = (name, attribute, ...kinder) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attribute)) e.setAttribute(k, v);
  e.append(...kinder);
  return e;
};
function zeichne(felder) {
  const n = felder.length, a = 360 / n;
  const punkt = (grad, r) => [r * Math.sin(grad * Math.PI / 180), -r * Math.cos(grad * Math.PI / 180)].map((z) => z.toFixed(3)).join(' ');
  const bild = svg('svg', { viewBox: '-104 -104 208 208', role: 'img', 'aria-label': 'Glücksrad mit: ' + felder.join(', ') });
  felder.forEach((text, i) => {
    // Die letzte Farbe darf nicht gleich der ersten sein, sie liegen nebeneinander
    const farbe = text === 'Mir egal' ? '#fff' : FARBEN[i === n - 1 && i % FARBEN.length === 0 ? 3 : i % FARBEN.length];
    bild.append(svg('path', { d: `M0 0L${punkt(i * a, 100)}A100 100 0 ${a > 180 ? 1 : 0} 1 ${punkt((i + 1) * a, 100)}Z`, fill: farbe, stroke: '#33214f', 'stroke-width': 1.5 }));
    const zeilen = umbrechen(text, 14, n <= 6 ? 3 : n <= 10 ? 2 : 1);
    const laengste = Math.max(...zeilen.map((z) => z.length));
    const groesse = Math.min(n <= 6 ? 10 : n <= 10 ? 9 : n <= 14 ? 8 : 6.5, 54 / (laengste * 0.56));
    const t = svg('text', { transform: `rotate(${(i + 0.5) * a - 90})`, 'text-anchor': 'end', 'font-size': groesse.toFixed(2) });
    zeilen.forEach((z, k) => t.append(svg('tspan', { x: 86, y: ((k - (zeilen.length - 1) / 2) * 1.1 + 0.35) * groesse }, z)));
    bild.append(t);
  });
  bild.append(svg('circle', { r: 100, fill: 'none', stroke: '#33214f', 'stroke-width': 7 }));
  const naegel = Math.max(n, 12);
  for (let i = 0; i < naegel; i++) {
    const [cx, cy] = punkt(i * 360 / naegel, 100).split(' ');
    bild.append(svg('circle', { cx, cy, r: 2, fill: '#ffd93b' }));
  }
  $('#rad').replaceChildren(bild);
  drehe(rotation);
}
const drehe = (r) => { rotation = r; $('#rad').style.transform = `rotate(${r % 360}deg)`; };

/* ---------- Drehen ---------- */
function drehAnimation(ziel, n, dauer) {
  const von = rotation, start = performance.now(), naegel = Math.max(n, 12);
  let letzter = feldBei(von, naegel);
  return new Promise((fertig) => {
    requestAnimationFrame(function bild(jetzt) {
      const t = Math.min(Math.max((jetzt - start) / dauer, 0), 1);
      drehe(von + (ziel - von) * (1 - (1 - t) ** 4));
      const nagel = feldBei(rotation, naegel);
      if (nagel !== letzter) {
        letzter = nagel;
        klack();
        if (!ruhig) $('#zeiger').animate([{ transform: 'rotate(-16deg)' }, { transform: 'none' }], 110);
      }
      t < 1 ? requestAnimationFrame(bild) : fertig();
    });
  });
}
async function dreheAuf(felder, i) {
  gans.classList.remove('froh');
  gans.classList.add('dreht');
  await drehAnimation(zielRotation(rotation, i, felder.length), felder.length, ruhig ? 600 : 5200);
  gans.classList.remove('dreht');
}
function sperren(ja) {
  beschaeftigt = ja;
  document.querySelectorAll('#raeder button, #drehen, #bearbeiten, #aktionen button').forEach((b) => { b.disabled = ja; });
}
async function drehen() {
  if (beschaeftigt) return;
  tonAn();
  sperren(true);
  ergebnis = null;
  $('#nehmen').hidden = true;
  const felder = rad().felder, spruch = SPRUECHE[wuerfel(SPRUECHE.length)];

  // Der seltene Gag: Die Gans schmuggelt „Mir egal“ aufs Rad, es gewinnt, dann wird neu gedreht.
  if (aktiv !== 'geschenk' && !letzterWarGag && Math.random() < 0.1) {
    letzterWarGag = true;
    const i = wuerfel(felder.length + 1), mitGag = felder.toSpliced(i, 0, 'Mir egal');
    sage('Moment, da fehlt noch was …');
    zeichne(mitGag);
    await warte(1300);
    await dreheAuf(mitGag, i);
    honk();
    sage('„' + spruch + '“', true);
    await warte(2200);
    sage('Nee, so läuft das hier nicht. Nochmal!');
    zeichne(felder);
    await warte(1300);
  } else {
    letzterWarGag = false;
    sage('„' + spruch + '“');
  }

  const i = wuerfel(felder.length);
  await dreheAuf(felder, i);
  ergebnis = felder[i];
  honk();
  sage(ergebnis + '!', true);
  gans.classList.add('froh');
  konfetti();
  setTimeout(() => gans.classList.remove('froh'), 2500);
  sperren(false);
  $('#nehmen').hidden = false;
}

/* ---------- Ansicht ---------- */
function zeige() {
  if (aktiv !== 'geschenk' && !raeder()[aktiv]) aktiv = raeder().length ? 0 : 'geschenk';
  const geschenk = aktiv === 'geschenk';
  const eingeloest = geschenk && stand.geschenk;
  ergebnis = null;
  rotation = 0;

  const knopf = (text, an, klick, klasse = '') => {
    const b = document.createElement('button');
    b.textContent = text; b.className = klasse; b.onclick = klick;
    if (an !== null) b.setAttribute('aria-pressed', an);
    return b;
  };
  $('#raeder').replaceChildren(
    ...raeder().map((r, i) => knopf(r.name, aktiv === i, () => { aktiv = i; zeige(); })),
    knopf(GESCHENK_RAD.name, geschenk, () => { aktiv = 'geschenk'; zeige(); }, 'geschenk'),
    knopf('+ Neues Rad', null, () => bearbeite(null)),
  );
  $('#raeder [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });

  gans.classList.toggle('party', geschenk);
  $('#spiel').hidden = !!eingeloest;
  $('#gutschein').hidden = !eingeloest;
  $('#bearbeiten').hidden = geschenk;
  $('#aktionen').hidden = !geschenk || !!eingeloest;
  $('#nehmen').hidden = true;
  if (eingeloest) {
    $('#gutschein h2').textContent = stand.geschenk.text;
    $('#gutschein small').textContent = 'Ausgesucht am ' + new Date(stand.geschenk.datum).toLocaleDateString('de-DE', { dateStyle: 'long' });
    sage('Gute Wahl! Das hätte ich auch genommen.');
  } else {
    zeichne(rad().felder);
    sage(geschenk ? 'Dreh so oft du magst, oder such dir selbst was aus.' : 'Keine Ahnung? Frag mich!');
  }
}
$('#drehen').onclick = drehen;

function zeigeTon() {
  $('#ton').setAttribute('aria-pressed', !stand.stumm);
  $('#ton').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="'
    + (stand.stumm ? 'm17 9 5 6m0-6-5 6' : 'M17 9q2 3 0 6m3-9q4 6 0 12') + '"/></svg>';
}
$('#ton').onclick = () => { stand.stumm = !stand.stumm; sichern(); zeigeTon(); tonAn(); honk(); };

/* ---------- Dialoge ---------- */
function frage(titel, text, ja) {
  const d = $('#frage');
  d.querySelector('h2').textContent = titel;
  d.querySelector('p').textContent = text;
  d.querySelector('.haupt').textContent = ja;
  d.returnValue = '';
  d.showModal();
  return new Promise((r) => d.addEventListener('close', () => r(d.returnValue === 'ja'), { once: true }));
}

async function nimm(text) {
  if (!await frage(text + '?', 'Wenn du Ja sagst, ist es dein Geschenk. Umtauschen kann die Gans nicht.', 'Ja, das will ich!')) return;
  stand.geschenk = { text, datum: Date.now() };
  if (!sichern()) { stand.geschenk = null; return; }
  $('#wahl').close();
  zeige();
  tonAn(); honk(); konfetti();
}
$('#nehmen').onclick = () => ergebnis && nimm(ergebnis);
$('#auswahl').onclick = () => {
  $('#wahl .liste').replaceChildren(...GESCHENK_RAD.felder.map((f) => {
    const b = document.createElement('button');
    b.textContent = f; b.onclick = () => nimm(f);
    return b;
  }));
  $('#wahl').showModal();
};
$('#wahl .zu').onclick = () => $('#wahl').close();

/* ---------- Räder bearbeiten ---------- */
let bearbeitet = null; // Index oder null für ein neues Rad
function feldZeile(wert = '') {
  const zeile = document.createElement('div'), feld = document.createElement('input'), weg = document.createElement('button');
  feld.value = wert; feld.maxLength = 40; feld.autocomplete = 'off'; feld.placeholder = 'Noch eine Idee'; feld.setAttribute('aria-label', 'Feld');
  feld.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#neuesFeld').click(); } };
  weg.type = 'button'; weg.className = 'rund'; weg.textContent = '✕'; weg.setAttribute('aria-label', 'Feld entfernen');
  weg.onclick = () => { zeile.remove(); pruefeAnzahl(); };
  zeile.append(feld, weg);
  $('#felder').append(zeile);
  pruefeAnzahl();
  return feld;
}
const pruefeAnzahl = () => { $('#neuesFeld').hidden = $('#felder').children.length >= MAX_FELDER; };
function bearbeite(i) {
  bearbeitet = i;
  const r = i === null ? { name: '', felder: ['', '', ''] } : raeder()[i];
  $('#radname').value = r.name;
  $('#felder').replaceChildren();
  r.felder.forEach((f) => feldZeile(f));
  $('#fehler').textContent = '';
  $('#loeschen').hidden = i === null;
  $('#editor').showModal();
  $('#editor').scrollTop = 0;
}
$('#bearbeiten').onclick = () => bearbeite(aktiv);
$('#neuesFeld').onclick = () => { if ($('#felder').children.length < MAX_FELDER) feldZeile().focus(); };
$('#abbrechen').onclick = () => $('#editor').close();

function aendereRaeder(neu) {
  const alt = stand.raeder;
  stand.raeder = neu;
  if (sichern()) return true;
  stand.raeder = alt;
  $('#fehler').textContent = 'Speichern hat nicht geklappt.';
  return false;
}
$('#editor form').onsubmit = (e) => {
  e.preventDefault();
  const name = $('#radname').value.trim();
  const felder = bereinige([...$('#felder').querySelectorAll('input')].map((f) => f.value));
  if (!name) { $('#fehler').textContent = 'Das Rad braucht einen Namen.'; return; }
  if (felder.length < MIN_FELDER) { $('#fehler').textContent = 'Mindestens zwei Felder, sonst gibt es nichts zu entscheiden.'; return; }
  const neu = [...raeder()], i = bearbeitet ?? neu.length;
  neu[i] = { name, felder };
  if (!aendereRaeder(neu)) return;
  $('#editor').close();
  aktiv = i;
  zeige();
};
$('#loeschen').onclick = async () => {
  if (!await frage('Rad löschen?', '„' + raeder()[bearbeitet].name + '“ ist dann weg.', 'Ja, löschen')) return;
  if (!aendereRaeder(raeder().filter((_, i) => i !== bearbeitet))) return;
  $('#editor').close();
  zeige();
};

/* ---------- Start ---------- */
function starte(installiert) {
  $('#installieren').hidden = true;
  $('#app').hidden = false;
  zeigeTon();
  zeige();
  if (!installiert || stand.begruesst) return;
  $('#gruss h2').textContent = GRUSS.titel;
  $('#gruss p').textContent = GRUSS.text;
  $('#gruss').showModal();
  konfetti();
  $('#gruss').addEventListener('close', () => { stand.begruesst = true; sichern(); aktiv = 'geschenk'; zeige(); }, { once: true });
  $('#gruss button').onclick = () => { tonAn(); honk(); $('#gruss').close(); };
}
const installiert = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
if (installiert) starte(true);
else { $('#installieren').hidden = false; $('#trotzdem').onclick = () => starte(false); }

navigator.serviceWorker?.register('sw.js').catch(() => { /* ohne Offline-Modus weiter */ });
