// Reine Rad-Logik ohne DOM, geprüft in test.mjs. Winkel in Grad, im Uhrzeigersinn, Zeiger oben.
export const MIN_FELDER = 2;
export const MAX_FELDER = 20;

const mod = (a, b) => ((a % b) + b) % b;

export const feldBei = (rotation, n) => Math.floor(mod(-rotation, 360) / (360 / n)) % n;

// Nummer der Feldgrenze, die dem Bildschirmwinkel am nächsten liegt (Grenze i liegt vor Feld i).
export const grenzeBei = (rotation, n, winkel) => Math.round(mod(winkel - rotation, 360) / (360 / n)) % n;

// Zielrotation, bei der Feld i unter dem Zeiger liegt, nie direkt auf einer Kante.
export function zielRotation(von, i, n, zufall = Math.random()) {
  const position = (i + 0.15 + 0.7 * zufall) * (360 / n);
  const basis = von + 5 * 360;
  return basis + mod(-position - basis, 360);
}

export const bereinige = (felder) => felder.map((f) => String(f).trim()).filter(Boolean).slice(0, MAX_FELDER);

export function umbrechen(text, breite, maxZeilen) {
  const zeilen = [];
  for (let wort of text.split(/\s+/)) {
    if (wort.length > 18) wort = wort.slice(0, 17) + '…';
    const letzte = zeilen.at(-1);
    if (letzte && (letzte + ' ' + wort).length <= breite) zeilen[zeilen.length - 1] += ' ' + wort;
    else zeilen.push(wort);
  }
  if (zeilen.length <= maxZeilen) return zeilen;
  const kurz = zeilen.slice(0, maxZeilen);
  kurz[maxZeilen - 1] = kurz[maxZeilen - 1].replace(/…$/, '') + '…';
  return kurz;
}
