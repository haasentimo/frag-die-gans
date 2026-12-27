// Alles zum Anpassen steht in dieser Datei.
// Änderungen an RAEDER wirken nur, solange auf dem Gerät noch kein Rad bearbeitet wurde.

export const RAEDER = [
  // PLATZHALTER: hier eure echten Favoriten eintragen (2 bis 20 Felder)
  { name: 'Was essen wir heute?', felder: ['Pizza', 'Pasta', 'Sushi', 'Döner', 'Burger', 'Curry', 'Salat', 'Reste-Gourmet'] },
  { name: 'Was machen wir jetzt?', felder: ['Spazieren gehen', 'Film schauen', 'Spieleabend', 'Zusammen kochen', 'Kaffee trinken', 'Nickerchen'] },
];

// Ohne eigenes Bild einfach 'bilder/geschenk.svg' nehmen.
export const GESCHENKE = [
  { text: 'Deichbrand Festival Karten', bild: 'bilder/festival.svg', zeile: 'Sonnenbrille auf und ab vor die Bühne.' },
  { text: 'Tag in der Therme', bild: 'bilder/therme.svg', zeile: 'Einmal treiben lassen wie eine Gans.' },
  { text: 'All-you-can-eat Maultaschen in Stuttgart', bild: 'bilder/maultaschen.svg', zeile: 'Bis wirklich keine mehr reinpasst.' },
  { text: 'Wanderstöcke', bild: 'bilder/wandern.svg', zeile: 'Und dann los, im Gänsemarsch.' },
];

export const GESCHENK_RAD = { name: 'Dein Geschenk', felder: GESCHENKE.map((g) => g.text) };

export const SPRUECHE = ['Mir egal.', 'Ist mir egal.', 'Das, was du lieber willst.', 'Für mich ist beides ok.'];

export const GRUSS = {
  titel: 'Alles Gute zum Geburtstag!',
  text: 'Du wolltest immer eine Glücksrad-App, weil ich mich nie entscheide. Hier ist sie. Ab jetzt entscheidet die Gans.',
};
