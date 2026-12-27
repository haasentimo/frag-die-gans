// Alles zum Anpassen steht in dieser Datei.
// Änderungen an RAEDER wirken nur, solange auf dem Gerät noch kein Rad bearbeitet wurde.

export const RAEDER = [
  // 2 bis 20 Felder pro Rad
  { name: 'Was essen wir heute?', felder: ['Orzo mit Tomate und Feta', 'Pilzrisotto', 'Nudeln mit Soße aus dem Mixer', 'Gemüsecurry', 'Flammkuchen', 'Jamie-Nudeln'] },
  { name: 'Was machen wir jetzt?', felder: ['Ein Spiel spielen', 'Switch spielen', 'Game of Thrones schauen', 'Was anderes schauen', 'Ins Kino gehen', 'Saunieren gehen'] },
];

// Ohne eigenes Bild einfach 'bilder/geschenk.svg' nehmen.
export const GESCHENKE = [
  { text: 'Deichbrand Festival Karten', bild: 'bilder/festival.svg' },
  { text: 'Tag in der Therme', bild: 'bilder/therme.svg' },
  { text: 'All-you-can-eat Maultaschen in Stuttgart', bild: 'bilder/maultaschen.svg' },
  { text: 'Wanderstöcke', bild: 'bilder/wandern.svg' },
];

export const GESCHENK_RAD = { name: 'Dein Geschenk', felder: GESCHENKE.map((g) => g.text) };

export const SPRUECHE = ['Mir egal.', 'Ist mir egal.', 'Das, was du lieber willst.', 'Für mich ist beides ok.'];

export const GRUSS = {
  titel: 'Alles Gute zum Geburtstag!',
  text: 'Du wolltest immer eine Glücksrad-App, weil ich mich nie entscheide. Hier ist sie. Ab jetzt entscheidet die Gans.',
};
