// What's here? (Build 280): data for notes that are only true tonight.

// Distances in light-years for the app's catalogue stars (by catalogue id), rounded, from Hipparcos-era parallaxes.
// Stars whose distance is too uncertain to put a year on (Deneb, the Belt stars, Arneb, Sadalmelik, Shaula) are left
// out. `true` marks the rough ones (hundreds of light-years or a big, puffy star), which get a "give or take" line.
export const DIST = {
  Acamar: 161, Achernar: 139, Acrux: 320, Adara: 430, Albireo: 430, Alcor: 82, Alcyone: 440, Aldebaran: 65,
  Alderamin: 49, Algenib: 390, 'Algieba (Algeiba)': 130, Algol: 90, Alhena: 109, Alioth: 83, Alkaid: 104,
  'Almaak (Almach)': 350, Alnair: 101, 'Alnath (Elnath)': 134, Alphard: 180, Alphekka: 75, Alpheratz: 97, Aishain: 45,
  Altair: 17, Ankaa: 85, Antares: 550, Arcturus: 37, Bellatrix: 250, Betelgeuse: 550, Canopus: 310, Capella: 43,
  Castor: 51, CorCaroli: 110, Denebola: 36, Diphda: 96, Dubhe: 123, Enif: 670, Etamin: 154, Fomalhaut: 25, Hadar: 390,
  Hamal: 66, Izar: 200, 'Kaus Australis': 143, 'Kocab (Kochab)': 131, Markab: 133, Megrez: 58, Menkar: 250, Merck: 79,
  Mira: 300, Mirach: 197, Mirphak: 510, Mizar: 83, Nihal: 160, Nunki: 228, Phad: 83, Polaris: 430, Pollux: 34,
  Procyon: 11.5, Rasalgethi: 360, Rasalhague: 49, Regulus: 79, Rigel: 860, Saiph: 650, Scheet: 196, 'Shedir (Shedor)': 228,
  Sirius: 8.6, Spica: 250, Tarazed: 395, Thuban: 300, Unukalhai: 74, Vega: 25, Vindemiatrix: 110,
};
export const ROUGH = new Set(['Antares', 'Betelgeuse', 'Enif', 'Rigel', 'Saiph', 'Mirphak', 'Polaris', 'Adara', 'Albireo', 'Alcyone', 'Algenib', 'Tarazed', 'Hadar', 'Rasalgethi', 'Almaak (Almach)']);

// Things that happened in a given year, to hang the light's departure on.
export const ANCHORS = [
  [1054, 'the supernova that made the Crab Nebula lit up the sky over China'],
  [1066, "Halley's Comet blazed over England before the Battle of Hastings"],
  [1492, "Columbus's first voyage"],
  [1543, 'Copernicus put the Sun in the middle'],
  [1572, 'Tycho Brahe saw his new star in Cassiopeia'],
  [1604, "Kepler's supernova"],
  [1610, 'Galileo found the four big moons of Jupiter'],
  [1655, "Huygens found Saturn's moon Titan"],
  [1668, 'Newton built his first reflecting telescope'],
  [1687, 'Newton published his laws of gravity'],
  [1758, "Halley's Comet came back right on schedule"],
  [1781, 'William Herschel found Uranus'],
  [1846, 'Neptune was found'],
  [1867, 'Confederation'],
  [1903, "the Wright brothers' first flight"],
  [1923, 'Edwin Hubble showed the Andromeda Galaxy is a galaxy of its own'],
  [1930, 'Pluto was found'],
  [1957, 'Sputnik went up'],
  [1969, 'Apollo 11 landed on the Moon'],
  [1990, 'the Hubble Space Telescope launched'],
];

// Where each meteor shower comes from (ids as in js/transients.js).
export const SHOWER_FROM = {
  QUA: 'asteroid 2003 EH1, probably a worn-out comet', LYR: 'Comet Thatcher, last seen in 1861',
  ETA: "Halley's Comet", ORI: "Halley's Comet", SDA: 'probably Comet Machholz', PER: 'Comet Swift–Tuttle',
  DRA: 'Comet Giacobini–Zinner', STA: 'Comet Encke', NTA: 'Comet Encke', LEO: 'Comet Tempel–Tuttle',
  GEM: 'asteroid 3200 Phaethon, a rocky oddball', URS: 'Comet Tuttle',
};

// Algol's eclipses: a published minimum (2026 Dec 20, 01:13 UT, from a 2026–2030 list that agrees with a 2005 one)
// and the period. Good to within about 15 minutes for the next few years.
export const ALGOL = { t0: Date.UTC(2026, 11, 20, 1, 13), p: 2.867328 };
