// What's here? — historic and famous spots, by position (J2000 degrees). r: how close counts as "here" (degrees).
// label: how the spot is named when it's off to one side ("About a fist up and to the left is <label>.").
export const PT = [
  { id: 'sn1572', ra: 6.33, dec: 64.14, r: 2, label: "where Tycho's supernova went off in 1572", t: [
    "Right about here, in November 1572, a 'new star' blazed up as bright as Venus. Tycho Brahe measured it carefully and showed it was way beyond the Moon. That broke the old idea that the heavens never change.",
    "Tycho's supernova was a white dwarf that grabbed too much matter from a companion and blew itself apart. Today X-ray telescopes see its glowing shell, about 8,000 to 10,000 light-years away.",
    "Tycho was so excited by the 1572 supernova that he wrote a book about it, De Nova Stella. That's where the word 'nova' (new) comes from.",
  ] },
  { id: 'sn1604', ra: 262.67, dec: -21.49, r: 2, label: "where Kepler's supernova appeared in 1604", t: [
    "Right here, in October 1604, Kepler's supernova appeared: the last supernova anyone has seen with the naked eye in our own galaxy. We're overdue: astronomers expect one or two a century.",
    "When Kepler's supernova appeared, Jupiter, Saturn and Mars were all bunched up nearby. Kepler wondered if the planets had something to do with it. (They didn't.)",
  ] },
  { id: 'sn1006', ra: 225.71, dec: -41.95, r: 2.5, label: "where the brightest supernova in history went off, in 1006", t: [
    "In the spring of 1006 a star exploded right about here and became the brightest stellar event in recorded history: maybe brighter than a quarter Moon, casting shadows. Monks in Switzerland and astronomers in Egypt and China all wrote it down.",
    "SN 1006 was about 7,000 light-years away. Its remains are a thin, glowing shell now about 60 light-years across.",
  ] },
  { id: 'sn1181', ra: 13.3, dec: 67.5, r: 2, label: "where the supernova of 1181 was seen", t: [
    "Chinese and Japanese astronomers recorded a 'guest star' here in 1181 that lasted six months. Its leftover, a strange nebula called Pa 30 with fireworks-like filaments, was only identified in 2021.",
  ] },
  { id: 'casA', ra: 350.85, dec: 58.81, r: 1.5, label: 'Cassiopeia A, a young supernova remnant', t: [
    "Cassiopeia A is here: the remains of a star whose explosion light reached Earth around 1680, but nobody clearly noticed. Dust hid it. Today it's the brightest radio source outside our solar system.",
    "Cas A is about 11,000 light-years away. Its gas is still racing outward at thousands of km per second. James Webb found a mysterious bubble inside it nicknamed the 'Green Monster'.",
  ] },
  { id: 'sn1987a', ra: 83.87, dec: -69.27, r: 2, label: 'Supernova 1987A', t: [
    "Supernova 1987A exploded here in the Large Magellanic Cloud. Before the light arrived, detectors in Japan and the US caught a burst of about two dozen neutrinos. That's the first time we 'heard' a star collapse before we saw it.",
    "SN 1987A's light took about 168,000 years to reach us. It was the closest supernova seen since 1604.",
  ] },
  { id: 'sn185', ra: 220.7, dec: -62.5, r: 2, label: 'the oldest recorded supernova, from 185 AD', t: [
    "Chinese astronomers recorded a 'guest star' near here in the year 185 AD that stayed visible for eight months: the oldest recorded supernova. Its remnant is RCW 86.",
  ] },
  { id: 'hdf', ra: 189.2, dec: 62.22, r: 1, label: 'the Hubble Deep Field', t: [
    "The Hubble Deep Field is right here: in 1995 Hubble stared for 10 days at a dark spot no bigger than a grain of sand at arm's length. It found about 3,000 galaxies. People worried it would be a waste of telescope time. It changed astronomy.",
    "Almost every speck in the Hubble Deep Field is a galaxy. Some of that light left them more than 12 billion years ago.",
  ] },
  { id: 'hudf', ra: 53.16, dec: -27.79, r: 1, label: 'the Hubble Ultra Deep Field', t: [
    "The Hubble Ultra Deep Field is right here, in Fornax: about 10,000 galaxies in a patch one-tenth of a full Moon wide. If you held up a grain of sand at arm's length, that's the size.",
    "James Webb found some of the most distant galaxies known right in this patch, including JADES-GS-z14-0, seen as it was less than 300 million years after the Big Bang.",
  ] },
  { id: 'wow', ra: 291.4, dec: -27.0, r: 2.5, label: 'where the Wow! signal came from', t: [
    "The Wow! signal came from about here in August 1977: a 72-second burst of radio noise picked up by the Big Ear telescope in Ohio. Jerry Ehman circled it on the printout and wrote 'Wow!'. Nobody has ever caught it again.",
    "Was the Wow! signal aliens? Probably not, but it's never been fully explained. A recent idea is that a hydrogen cloud flared up after being hit by a burst from a magnetar.",
  ] },
  { id: 'cygx1', ra: 299.59, dec: 35.2, r: 1, label: 'Cygnus X-1, the first black hole found', t: [
    "Cygnus X-1 is right here: a black hole about 21 times the mass of the Sun, slurping gas off a blue supergiant star. It was the first object widely accepted to be a black hole, in the early 1970s.",
    "Stephen Hawking bet Kip Thorne that Cygnus X-1 was NOT a black hole, as an 'insurance policy'. He conceded in 1990 and paid up with a magazine subscription.",
  ] },
  { id: 'uranus1781', ra: 91.0, dec: 23.3, r: 2, label: 'where William Herschel discovered Uranus', t: [
    "On March 13, 1781, William Herschel, a musician turned astronomer, was sweeping this area for double stars from his garden in Bath, England, when he spotted a fuzzy disk. He thought it was a comet. It was Uranus: the first planet discovered since ancient times.",
    "Herschel wanted to name Uranus 'Georgium Sidus' (George's Star) after King George III. The rest of the world didn't go for it. The king gave him a salary anyway.",
  ] },
  { id: 'pluto1930', ra: 109.5, dec: 22.0, r: 2, label: 'where Clyde Tombaugh found Pluto', t: [
    "Clyde Tombaugh discovered Pluto near here in February 1930, by flipping back and forth between two photographs taken six days apart with a 'blink comparator'. One dot had moved. He was a 24-year-old farm boy from Kansas.",
    "Pluto's name was suggested by an 11-year-old girl in England, Venetia Burney, who thought the god of the underworld suited a dark, cold, far-off world. She got a £5 reward.",
    "Some of Clyde Tombaugh's ashes are on board New Horizons, the spacecraft that flew past Pluto in 2015.",
  ] },
  { id: 'neptune1846', ra: 328.35, dec: -13.4, r: 2, label: 'where Neptune was discovered', t: [
    "Neptune was discovered right about here on September 23, 1846. Urbain Le Verrier predicted its position from wobbles in Uranus's orbit, mailed it to Johann Galle in Berlin, and Galle found it within an hour of looking. Maths found a planet!",
    "Galileo actually saw Neptune in 1612 and 1613, sketching it as a star near Jupiter, but didn't realise it was a planet. Neptune had to wait another 234 years.",
  ] },
  { id: 'voyager1', ra: 258.3, dec: 12.0, r: 3, label: 'the direction Voyager 1 is heading', t: [
    "Voyager 1 is out this way, the farthest human-made object, now about one light-day from Earth. It launched in 1977 and is still sending data on a transmitter weaker than a fridge light bulb.",
    "Voyager 1 carries a Golden Record with sounds and pictures of Earth, including Chuck Berry's 'Johnny B. Goode'. Carl Sagan's team put it together in case anyone ever finds it.",
    "Voyager 1 crossed into interstellar space in 2012, the first spacecraft ever to leave the Sun's bubble of solar wind.",
  ] },
  { id: 'voyager2', ra: 301.3, dec: -58.0, r: 3, label: 'the direction Voyager 2 is heading', t: [
    "Voyager 2 is headed out this way. It's the only spacecraft ever to visit Uranus and Neptune, and it entered interstellar space in 2018.",
    "In about 40,000 years Voyager 2 will pass within a couple of light-years of the star Ross 248. Nobody will be watching, but still.",
  ] },
  { id: 'newhorizons', ra: 289.3, dec: -20.8, r: 3, label: 'the direction New Horizons is travelling', t: [
    "New Horizons, the spacecraft that flew past Pluto in 2015, is out in this direction. In 2019 it flew past Arrokoth, a little snowman-shaped world, the farthest object any spacecraft has ever visited.",
  ] },
  { id: 'apex', ra: 277.0, dec: 30.0, r: 4, label: 'the solar apex, the direction the Sun is heading', t: [
    "This is roughly the solar apex: the direction our Sun and all its planets are moving through the local stars, at about 20 km/s. We're heading this way, near Vega, every second of every day.",
    "William Herschel worked out in 1783 that the Sun was moving toward Hercules, just from how other stars were drifting. Pretty good for a guy with a homemade telescope.",
  ] },
  { id: 'cmbdipole', ra: 167.9, dec: -7.0, r: 5, label: 'the direction we are moving through the universe', t: [
    "Roughly in this direction, our whole Milky Way and Local Group are moving at about 600 km/s relative to the leftover glow of the Big Bang. The cosmic microwave background looks slightly hotter this way, like a Doppler shift.",
  ] },
  { id: 'coldspot', ra: 48.75, dec: -19.5, r: 4, label: 'the CMB Cold Spot', t: [
    "The CMB Cold Spot is out this way: a patch of the Big Bang's leftover light that's colder than it should be. Explanations range from a giant empty void to a statistical fluke to (on the wild side) a bruise from a collision with another universe.",
  ] },
  { id: 'bootesvoid', ra: 222.5, dec: 46.0, r: 6, label: 'the Boötes Void', t: [
    "Behind these stars lies the Boötes Void: a bubble of nearly empty space about 330 million light-years across. Astronomer Greg Aldering joked that if our galaxy were in its middle, we wouldn't have known other galaxies existed until the 1960s.",
  ] },
  { id: 'greatattractor', ra: 243.9, dec: -60.9, r: 5, label: 'the Great Attractor', t: [
    "The Great Attractor is roughly this way, behind the Milky Way's dust: a huge concentration of mass pulling our galaxy and hundreds of thousands of others toward it. Astronomers call the region behind the Milky Way the 'Zone of Avoidance' because it's so hard to see through.",
  ] },
  { id: 'proxima', ra: 217.43, dec: -62.68, r: 1, label: 'Proxima Centauri, the nearest star', t: [
    "Proxima Centauri is right here: the nearest star to the Sun, 4.24 light-years away. It's a little red dwarf, so faint you need a telescope even from the south. It has a planet in its habitable zone, though its flares probably make it a rough neighbourhood.",
  ] },
  { id: 'barnard', ra: 269.45, dec: 4.69, r: 1, label: "Barnard's Star", t: [
    "Barnard's Star is right here: a red dwarf just 6 light-years away. It moves across our sky faster than any other star, about the width of the full Moon every 180 years. E.E. Barnard measured it in 1916.",
    "In the 1960s, Peter van de Kamp claimed Barnard's Star had planets based on its wobble. It turned out to be a problem with his telescope. Then in 2024–25 astronomers confirmed four tiny real planets around it after all.",
  ] },
  { id: '51peg', ra: 344.37, dec: 20.77, r: 1, label: '51 Pegasi, the first Sun-like star with a planet', t: [
    "51 Pegasi is right here, a faint Sun-like star about 50 light-years away. In 1995 Michel Mayor and Didier Queloz found a Jupiter-sized planet whipping around it every 4.2 days. Nobody thought a giant planet could be that close to its star. It won them the 2019 Nobel Prize.",
  ] },
  { id: 'trappist', ra: 346.62, dec: -5.04, r: 1, label: 'TRAPPIST-1', t: [
    "TRAPPIST-1 is right here: a cool red dwarf about 40 light-years away with seven Earth-sized planets, all closer to their star than Mercury is to the Sun. From one planet, the neighbours can look as big as our Moon, or bigger, in the sky.",
  ] },
  { id: 'tabby', ra: 301.56, dec: 44.46, r: 1, label: "Tabby's Star", t: [
    "Tabby's Star is right here: a star that dimmed by up to 22% in weird, irregular dips. Some people wondered about giant alien structures. The best explanation now is uneven clouds of dust. Named for astronomer Tabetha Boyajian.",
  ] },
  { id: 'keplerfield', ra: 290.67, dec: 44.5, r: 7, label: "the Kepler telescope's star field", t: [
    "You're in the patch of sky the Kepler space telescope stared at for four years, watching about 150,000 stars for tiny dips as planets crossed in front. It found thousands of planets, and showed that planets are everywhere.",
    "Kepler-186f and Kepler-452b, two of the most Earth-like planets Kepler found, are in this patch of sky, hundreds to over a thousand light-years away.",
  ] },
  { id: '3c273', ra: 187.28, dec: 2.05, r: 1, label: 'quasar 3C 273', t: [
    "3C 273 is right here, the first quasar ever identified, in 1963. It's about 2.4 billion light-years away, but it's so powerful it shines like a 13th-magnitude star. A big backyard scope can see it: some of the oldest light you'll ever catch with your own eye.",
  ] },
  { id: 'sgra', ra: 266.42, dec: -29.01, r: 1, label: 'Sagittarius A*, the black hole at the centre of the galaxy', t: [
    "Sagittarius A* is right here: the black hole at the centre of our galaxy, about 4 million times the mass of the Sun. The Event Horizon Telescope released its first image in 2022: a fuzzy orange ring around a dark centre.",
    "A star called S2 orbits Sagittarius A* every 16 years, reaching about 7,600 km/s at its closest. Watching it swing around is how we know the black hole is there.",
  ] },
  { id: 'nep', ra: 270.0, dec: 66.56, r: 3, label: 'the north ecliptic pole', t: [
    "This is the north ecliptic pole: the point straight 'up' from the plane of Earth's orbit. The celestial pole slowly circles around this spot every 26,000 years.",
  ] },
  { id: 'sep', ra: 90.0, dec: -66.56, r: 3, label: 'the south ecliptic pole', t: [
    "This is the south ecliptic pole, in Dorado, near the Large Magellanic Cloud: straight 'down' from the plane of the solar system.",
  ] },
  { id: 'sgr1806', ra: 272.16, dec: -20.41, r: 1.5, label: 'the magnetar SGR 1806-20', t: [
    "On December 27, 2004, a magnetar here, a neutron star with an insanely strong magnetic field, let off a flare so powerful that it disturbed Earth's upper atmosphere from about 50,000 light-years away. For a tenth of a second it outshone the full Moon in gamma rays.",
  ] },
  { id: 'gw170817', ra: 197.45, dec: -23.38, r: 1.5, label: 'where two neutron stars collided in 2017', t: [
    "On August 17, 2017, gravitational-wave detectors felt two neutron stars collide in the galaxy NGC 4993, right about here, about 130 million light-years away. Telescopes around the world then saw the explosion. It made gold and platinum, maybe several Earth-masses' worth.",
  ] },
  { id: 'boat', ra: 288.26, dec: 19.77, r: 1.5, label: "the 'BOAT' gamma-ray burst", t: [
    "In October 2022 the brightest gamma-ray burst ever recorded came from here, nicknamed the BOAT: the Brightest Of All Time. It came from about 2 billion light-years away and still lit up Earth's ionosphere.",
  ] },
  { id: 'gaiabh1', ra: 262.17, dec: -0.58, r: 1, label: 'Gaia BH1, the nearest known black hole', t: [
    "Gaia BH1 is right here, about 1,560 light-years away: the closest known black hole. It's quiet, not eating anything, found only because a Sun-like star is orbiting an invisible partner about 10 times the mass of the Sun.",
  ] },
  { id: 'earendel', ra: 24.36, dec: -8.46, r: 1, label: 'Earendel, the most distant single star ever seen', t: [
    "Behind these stars, a single star named Earendel was spotted in 2022 by Hubble, magnified by a galaxy cluster's gravity. Its light left it about 12.9 billion years ago: the most distant single star ever seen.",
  ] },
  { id: 'gliese710', ra: 274.0, dec: -1.94, r: 1, label: 'Gliese 710', t: [
    "Gliese 710 is right here, an orange dwarf about 62 light-years away. In about 1.3 million years it'll pass within roughly 10,000 times the Earth–Sun distance, through the outer comet cloud. It might shake loose some comets.",
  ] },
  { id: 'methuselah', ra: 236.11, dec: -10.93, r: 1, label: "the 'Methuselah star', HD 140283", t: [
    "HD 140283, the 'Methuselah star', is right here: one of the oldest stars known, about 12 billion years old or more. Early estimates made it older than the universe itself, which caused some headaches.",
  ] },
  { id: 'r136a1', ra: 84.68, dec: -69.1, r: 1, label: 'R136a1, the most massive star known', t: [
    "In the Tarantula Nebula, right here, is R136a1: the most massive star known, about 200 times the mass of the Sun and millions of times brighter. It's living fast: it won't last more than a few million years.",
  ] },
  { id: 'hr8799', ra: 346.87, dec: 21.13, r: 1, label: 'HR 8799', t: [
    "HR 8799 is right here: one of the first stars with planets photographed directly, in 2008. Four giant planets orbit it, and astronomers have made time-lapse movies of them moving.",
  ] },
  { id: 'k218', ra: 172.56, dec: 7.59, r: 1, label: 'K2-18', t: [
    "K2-18 is right here, a red dwarf about 124 light-years away. Its planet K2-18b made headlines when James Webb hinted at a chemical that on Earth is made by sea life. Most astronomers say: interesting, not proven.",
  ] },
  { id: 'wise0855', ra: 133.79, dec: -7.24, r: 1, label: 'WISE 0855, the coldest known brown dwarf', t: [
    "WISE 0855 is right here, about 7.4 light-years away: the coldest known brown dwarf, about as cold as a Canadian winter night, maybe with water-ice clouds. A failed star you could almost walk on, if it weren't for the gravity.",
  ] },
  { id: 'teegarden', ra: 43.25, dec: 16.88, r: 1, label: "Teegarden's Star", t: [
    "Teegarden's Star is right here, a tiny red dwarf about 12.5 light-years away with at least two Earth-mass planets. It's so faint it wasn't found until 2003.",
  ] },
  { id: 'ross128', ra: 176.94, dec: 0.8, r: 1, label: 'Ross 128', t: [
    "Ross 128 is right here, a quiet red dwarf 11 light-years away with an Earth-sized planet. It's slowly getting closer to us and in about 70,000 years it'll be the nearest star to the Sun.",
  ] },
  { id: 'lalande', ra: 165.83, dec: 35.97, r: 1, label: 'Lalande 21185', t: [
    "Lalande 21185 is right here, one of the brightest red dwarfs in the northern sky, about 8.3 light-years away. It's one of the closest star systems to the Sun, but you still need binoculars to see it.",
  ] },
  { id: 'groombridge', ra: 178.24, dec: 37.72, r: 1, label: 'Groombridge 1830', t: [
    "Groombridge 1830 is right here: an old star zipping through our neighbourhood at over 300 km/s. It's a visitor from the galaxy's halo, just passing through the disk.",
  ] },
  { id: 'luhman16', ra: 162.3, dec: -53.3, r: 1, label: 'Luhman 16, the nearest brown dwarfs', t: [
    "Luhman 16 is right here: a pair of brown dwarfs only 6.5 light-years away, the third-closest system to the Sun. Found only in 2013. Weather maps of their cloudy surfaces have been made!",
  ] },
  { id: 'quadrantids', ra: 230, dec: 49, r: 3, label: 'the Quadrantid meteor radiant', t: [
    "This is the radiant of the Quadrantid meteors, which peak around January 3–4. They're strong but brief: the peak lasts only a few hours. Bundle up!",
  ] },
  { id: 'perseids', ra: 48, dec: 58, r: 3, label: 'the Perseid meteor radiant', t: [
    "This is the radiant of the Perseid meteors, the August favourite, peaking around August 12–13. The meteors are crumbs from comet Swift-Tuttle hitting the air at about 59 km/s.",
  ] },
  { id: 'geminids', ra: 112, dec: 33, r: 3, label: 'the Geminid meteor radiant', t: [
    "This is the radiant of the Geminid meteors, peaking around December 13–14: often the best shower of the year, with slow, bright meteors. They come from asteroid 3200 Phaethon, a 'rock comet'.",
  ] },
  { id: 'leonids', ra: 152, dec: 22, r: 3, label: 'the Leonid meteor radiant', t: [
    "This is the radiant of the Leonid meteors, peaking around November 17. Usually modest, but every 33 years or so they can storm: in 1966, observers in the US saw thousands a minute for a short time.",
  ] },
  { id: 'lyrids', ra: 271, dec: 34, r: 3, label: 'the Lyrid meteor radiant', t: [
    "This is the radiant of the Lyrid meteors, around April 22. Chinese records of them go back to 687 BC.",
  ] },
  { id: 'orionids', ra: 95, dec: 16, r: 3, label: 'the Orionid meteor radiant', t: [
    "This is the radiant of the Orionid meteors, peaking around October 21: bits of Halley's Comet. The Eta Aquariids in May are Halley's too.",
  ] },
  { id: 'etaaqr', ra: 338, dec: -1, r: 3, label: 'the Eta Aquariid meteor radiant', t: [
    "This is the radiant of the Eta Aquariid meteors, early May: Halley's Comet dust. They're best in the hour before dawn.",
  ] },
  { id: 'draconids', ra: 262, dec: 54, r: 3, label: 'the Draconid meteor radiant', t: [
    "This is the radiant of the Draconid meteors, around October 8. Unlike most showers, they're best in the evening, not before dawn.",
  ] },
  { id: 'ursids', ra: 217, dec: 75, r: 3, label: 'the Ursid meteor radiant', t: [
    "This is the radiant of the Ursid meteors, around December 22, the solstice shower. A handful an hour, from comet 8P/Tuttle. Not big, but a nice excuse to be out on the longest night.",
  ] },
  { id: 'taurids', ra: 52, dec: 13, r: 3, label: 'the Taurid meteor radiant', t: [
    "This is roughly the radiant of the Taurid meteors in early November: slow, and known for bright fireballs. They come from comet Encke.",
  ] },
  { id: 'oumuamua', ra: 279.8, dec: 33.9, r: 2, label: "where 'Oumuamua came from", t: [
    "'Oumuamua, the first object ever spotted passing through our solar system from another star, came in from about this direction, near Vega, in 2017. It was long, flat-ish and tumbling, and it sped up slightly on its way out. Then it was gone.",
  ] },
];

export const STORY = {
  any: [
    "Charles Messier hunted comets, and the fuzzy things in his famous list are the ones that kept fooling him: 'don't bother, that's not a comet'. His list of annoyances is now the most famous observing list in the world.",
    "When William Herschel's sister Caroline swept the sky for comets, she found eight of them. She was the first woman paid to do astronomy, with a salary from King George III.",
    "Henrietta Swan Leavitt was a 'computer' at Harvard, paid 30 cents an hour to measure photographic plates. She found the rule that lets us measure distances across the universe.",
    "Cecilia Payne worked out in 1925 that stars are mostly hydrogen and helium. Her boss told her it couldn't be right. It was right.",
    "The first person to see Saturn's rings, Galileo, thought they were two moons, or ears. Then they disappeared (edge-on) and he wondered if Saturn had eaten its children, like the myth.",
    "Galileo was put under house arrest for saying the Earth goes around the Sun. The Catholic Church formally admitted it was wrong in 1992. Only 359 years late.",
    "Ole Rømer worked out in 1676 that light has a speed, by noticing that Jupiter's moons ran 'late' when Jupiter was farther away. Before that, most people thought light was instant.",
    "Edwin Hubble used to be a lawyer, and a boxer, and he sometimes spoke with a fake British accent. He also proved the universe is full of galaxies and expanding.",
    "Tycho Brahe lost part of his nose in a sword duel over a maths argument, and wore a metal replacement. He also kept a pet elk that died after drinking too much beer and falling down stairs.",
    "Isaac Newton built the first working reflecting telescope in 1668. It was about 15 cm long. The Skyward 150 is the same basic design: a curved mirror at the bottom, a flat mirror near the top, eyepiece on the side.",
    "Amateur astronomers find a lot: supernovae, comets, novae, even a Jupiter impact. In 2009 Anthony Wesley spotted a new dark scar on Jupiter from his backyard in Australia before any professional did.",
    "Clyde Tombaugh built his own telescopes on the family farm in Kansas, using parts of old farm machinery. He sent drawings of Jupiter and Mars to Lowell Observatory and they hired him. Then he found Pluto.",
    "The light from most stars you can see left them before you were born. Look up, and you're looking into the past.",
    "Your eyes take about 20 to 30 minutes to fully adapt to the dark. One look at a phone screen at full brightness and you start all over. That's why the app has a red night mode.",
    "Averted vision trick: look slightly to one side of a faint object and it pops out. The edges of your eye are more sensitive to dim light than the centre.",
    "Every atom of gold, silver and platinum in your jewellery was probably made when neutron stars collided, billions of years ago. You're literally wearing star wreckage.",
    "The iron in your blood and the calcium in your bones were made inside stars that exploded before the Sun existed. Carl Sagan said it best: we are made of star-stuff.",
    "Astronomers call everything heavier than helium a 'metal'. Oxygen? Metal. Carbon? Metal. Chemists find this very annoying.",
    "If the Sun were the size of a grapefruit in Guelph, the nearest star would be another grapefruit over 3,000 km away. Space is mostly empty.",
    "The International Space Station often streaks overhead like a very bright, steady 'star' with no blinking lights. It takes about 90 minutes to go around the Earth.",
    "If you see a perfectly steady 'star' moving slowly across the sky, it's probably a satellite. A string of them in a line is probably a batch of Starlinks.",
    "In 1054, Chinese astronomers recorded a 'guest star' so bright it was seen in daylight for over three weeks. What's left of it is the Crab Nebula, still expanding about 1,500 km every second.",
    "The Moon is drifting away from Earth by about 3.8 cm a year, roughly the speed your fingernails grow. We know because Apollo astronauts left mirrors there that we bounce lasers off.",
    "The Sun is about 400 times wider than the Moon but also about 400 times farther away. That coincidence is why total solar eclipses work so perfectly. We went to Bromont, Quebec, in April 2024 to dodge the clouds and saw totality.",
    "Light from the Sun takes about 8 minutes 20 seconds to reach us. If the Sun vanished, we wouldn't know for over eight minutes.",
    "A Skyward 150 gathers about 460 times more light than your dark-adapted eye. That's why so many fuzzy things suddenly appear.",
    "Telescopes don't so much 'magnify' faint things as gather their light. Aperture, the width of the mirror, is what lets you see more.",
    "Venus has been reported as a UFO more than any other object. It's bright, it hangs low near the horizon, and it 'follows' your car.",
    "Pluto hasn't finished a single orbit around the Sun since it was discovered in 1930. It won't until 2178.",
    "There are more stars in the universe than grains of sand on all of Earth's beaches. Estimates say about 10 sextillion to a septillion stars. Nobody's actually counted the sand either.",
    "The darkest skies in southern Ontario are a few hours north, places like the Torrance Barrens Dark-Sky Preserve near Gravenhurst. Every trip is worth it.",
    "Starlight takes thousands of years to reach us, then gets ruined in the last microsecond by a streetlight. Light pollution isn't just about stars: it affects birds, insects and sleep too.",
    "Ancient navigators crossed oceans by the stars. Polynesian wayfinders memorised where hundreds of stars rose and set, and could find tiny islands thousands of kilometres apart.",
    "The Babylonians recorded the motions of the planets for centuries on clay tablets. Some of those records still help astronomers check the length of the day over history.",
    "The Andromeda Galaxy is about six full Moons wide in our sky. If it were brighter, it'd be a huge sight every autumn night.",
    "Comets are dirty snowballs: ice, dust and rock left over from when the planets formed. When they get close to the Sun, the ice turns to gas and blows out the tail.",
    "A shooting star is usually a speck of dust no bigger than a grain of sand, burning up about 100 km overhead.",
    "Most of the elements in your body were made in stars, but the hydrogen in your water was made in the Big Bang, 13.8 billion years ago. You're partly as old as the universe.",
    "Neil Armstrong's footprint on the Moon will probably still be there in a million years: there's no wind or rain to wear it away. Just tiny meteorites, very slowly.",
    "Space isn't silent everywhere, just where there's no air. The Perseus Cluster's black hole 'sings' through hot gas, a B-flat 57 octaves below middle C.",
    "If you could drive a car straight up at highway speed, you'd reach space in about an hour. Getting to the Moon would take about five months. Bring snacks.",
    "Astronomy is one of the few sciences where amateurs still make real discoveries. Variable star watchers send their observations to the AAVSO, and professionals use them.",
    "The Ten Telescopes crew started building Skyward telescopes so more people could borrow one for free from a library. Built, not bought: that's the whole idea.",
    "Fun test: hold your fist at arm's length. It covers about 10° of sky. The Big Dipper's bowl is about one fist wide. Your pinky is about 1°, about two full Moons.",
    "The famous 'canals' of Mars that Percival Lowell drew were optical illusions. His observatory still did great work: it's where Pluto was found.",
    "Saturn would float in a bathtub big enough to hold it: it's less dense than water. Good luck finding the tub.",
    "Jupiter's Great Red Spot is a storm bigger than Earth that's been raging for at least 190 years, maybe over 350. It's been shrinking lately.",
    "There's a planet, 55 Cancri e, that might have a surface of molten lava and an atmosphere. Its year is 18 hours long. Happy birthday, every day.",
    "Mercury doesn't have a 'dark side' that's always dark. It spins three times for every two trips around the Sun. A day there (sunrise to sunrise) lasts 176 Earth days.",
    "Venus spins backwards, and so slowly that its day is longer than its year.",
    "Uranus is tipped on its side, probably knocked over by a giant impact long ago. Each pole gets about 42 years of sunlight, then 42 years of darkness.",
    "Neptune's winds are the fastest in the solar system, up to about 2,000 km/h. That's a lot of wind for a planet so far from the Sun.",
    "Edmond Halley predicted the comet would come back in 1758. He died in 1742, before he could see he was right. It came back on Christmas Day, 1758.",
    "Halley's Comet comes back every 75 to 76 years. Mark Twain was born in a Halley year, 1835, said he'd go out with it, and died in 1910, the next one. The next return is in 2061.",
    "There's an asteroid named after Ten Telescopes? Not yet. But there are asteroids named after Monty Python, Mr. Spock, and a whole lot of amateur astronomers. Goals.",
    "Comet Shoemaker-Levy 9 smashed into Jupiter in July 1994. The dark scars were visible in small backyard telescopes for weeks. Amateurs everywhere watched it happen.",
    "A day on Earth used to be shorter: about 23 and a half hours when the dinosaurs were around. The Moon's tides are slowly braking Earth's spin.",
    "Twinkle twinkle little star: stars twinkle, planets mostly don't. Stars are points, so the air jiggles them around. Planets are tiny disks, so the jiggles average out.",
    "The 'star' you thought was a planet? If it's red and twinkling low in the east in autumn, it might be Aldebaran or Betelgeuse instead. The app can tell you which.",
    "Astronomers work at night and sleep during the day. Astronomy clubs are mostly fuelled by Tim Hortons and stubbornness.",
    "In Inuit tradition, the three stars of Orion's belt are three hunters who chased a bear onto the sea ice and were lifted into the sky.",
    "Anishinaabe star knowledge sees the Big Dipper as Ojiig, the fisher, who brought warmth and summer to the Earth.",
    "The Mi'kmaq have a story where the Big Dipper's bowl is a bear chased by seven bird hunters across the year. In autumn they catch it, and its blood colours the leaves.",
    "Astronomy has its own units because normal ones are too small. A light-year is about 9.5 trillion km. A parsec is about 3.26 light-years. Nobody uses parsecs for distance in a spaceship race, despite what you've heard.",
    "If you could see radio waves, the Milky Way, the Sun and some galaxies would glow. Radio telescopes basically do that for us.",
    "The cosmic microwave background, the leftover glow of the Big Bang, used to show up as part of the static on old analog TVs. A bit of the snow was the birth of the universe.",
    "Black holes don't suck things in like a vacuum cleaner. If the Sun became a black hole of the same mass, Earth would keep orbiting just fine. It'd just get very cold.",
    "Some of the stars you see may already be gone, exploded since their light left. Though for most of the ones you can see, it's very unlikely.",
    "A teaspoon of neutron star would weigh about as much as a mountain. A teaspoon of white dwarf, a few tonnes. A teaspoon of Saturn's average density would just about float.",
    "When you look at a star that's 100 light-years away, you're seeing it as it was around the 1920s. Same light, different century.",
    "Most stars in the sky are actually in pairs or groups. Our Sun being single makes it slightly unusual.",
    "If you visited Mars, the sunset would look blue. Fine dust in the air scatters blue light toward the Sun, the opposite of Earth.",
    "The Ten Telescopes 3D-printed Skyward started as an experiment in a basement in Guelph. Now there are Skywards on loan in libraries and classrooms. Not bad for plastic.",
    "The first astronomical photograph of a star (other than the Sun) was of Vega, in 1850. The exposure took 100 seconds. Today a phone can do better.",
    "Astrophotography tip from a guy with too many cameras: short exposures for bright stars and planets, long exposures for faint fuzzies, and stack as many as you can.",
    "Want to see the Andromeda Galaxy from a city? Look for it in binoculars from a dark spot in a park, away from streetlights, on an autumn night. It's surprisingly doable.",
    "Before mirrors were silvered, telescope mirrors were made of speculum metal, which tarnished quickly. Herschel had to keep re-polishing his. We just wipe ours, carefully.",
    "If you're cold, you're probably doing astronomy right. Bring a thermos.",
    "The Universe is about 13.8 billion years old, but the observable universe is about 93 billion light-years across, because space itself has been expanding while the light travelled.",
    "There's a website and an app for almost everything in astronomy. But there's nothing like looking up with your own eyes and finding something yourself.",
    "Some of the best astronomy discoveries started with 'hmm, that's weird'. Pulsars, the cosmic microwave background, dark energy: all surprises.",
    "The Andromeda Galaxy and the Milky Way will merge into one big galaxy. Astronomers have already given it a name: Milkomeda. Some people prefer 'Milkdromeda'. The debate continues.",
    "Most meteorites found on Earth come from asteroids, but some come from Mars and the Moon, knocked off by impacts and eventually landing here.",
    "Galaxies collide all the time, but the stars almost never do. If stars were grains of sand, they'd be kilometres apart even in a galaxy.",
    "The farther away a galaxy is, the faster it's moving away from us. Hubble noticed that in 1929. It's how we learned the universe is expanding.",
    "A lot of the 'Messier objects' were first found by other people. Messier just wrote them down very carefully and became famous for it. Organisation pays.",
    "The Ten Push app works out everything you see right here on your phone. No internet needed, which is handy at a dark site with no cell signal.",
  ],
};
