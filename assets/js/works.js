/**
 * Curated exhibition catalogue for Irene Li — The Toile Archive.
 * Every `file` is a byte-identical copy of an original Cargo mirror asset,
 * arranged in the same section / project hierarchy as the original site's
 * main room. No filters, crops, or re-encoding are applied to the works.
 */

export const ROOMS = [
  {
    id: 'fashion',
    name: 'Fashion',
    note: 'Costume, ready-to-wear, and the process between.',
    center: [0, 0],
    view: { pos: [0, 1.65, 2.4], yaw: 0 }
  },
  {
    id: 'sculpture',
    name: 'Sculpture',
    note: 'Cast form, fabric, and light.',
    center: [10, 0],
    view: { pos: [10, 1.65, 2.4], yaw: 0 }
  },
  {
    id: 'zine',
    name: 'Zine',
    note: 'Printed fragments and collected worlds.',
    center: [10, -10],
    view: { pos: [10, 1.65, -11.5], yaw: Math.PI }
  },
  {
    id: 'still-moving-image',
    name: 'Still moving image',
    note: 'Super 8 frames and quiet studies.',
    center: [0, -10],
    view: { pos: [0, 1.65, -11.5], yaw: Math.PI }
  }
];

/**
 * wall: 'north' | 'south' | 'east' | 'west'
 * u: offset along the wall from the room centre, in metres
 * maxW / maxH: display envelope in metres; aspect ratio is always preserved
 * hash: original Cargo media hash, kept for provenance and work-meta.json lookup
 * file: meaningful English path under works/, mirroring the original site hierarchy
 */
export const WORKS = [
  // Fashion — Room 0
  {
    id: 'laurel-pulse', hash: 'R3004807499409037338911181303738',
    file: 'fashion/the-laurel-pulse/laurel-pulse-board.webp',
    title: 'The Laurel Pulse', room: 'fashion',
    note: 'Costume art for the 2024 Met Costume Institute theme, The Vital Body',
    source: 'fashion/the-laurel-pulse/',
    wall: 'north', u: 1.768, maxW: 3.0, maxH: 1.6
  },
  {
    // Paired with the first board on the entrance wall so the house opens on
    // The Laurel Pulse. Both originals are 4800×2309 and both frames now render
    // at the same 3.0 m; with the 0.036 m bronze hairline each and a 0.5 m gap,
    // the pair spans 6.572 m of the 10 m north wall:
    //   frame  = 3.0 + 0.036 = 3.036 m
    //   span   = 3.036 + 0.5 + 3.036 = 6.572 m
    //   margin = (10 - 6.572) / 2 = 1.714 m on each side
    //   u = ±(0.5/2 + 3.036/2) = ±1.768  (pair centred on u = 0)
    id: 'laurel-pulse-board-2', hash: 'Q3004807718999078792349683740602',
    file: 'fashion/the-laurel-pulse/laurel-pulse-3.webp',
    title: 'The Laurel Pulse', room: 'fashion',
    note: 'Costume art board II', source: 'fashion/the-laurel-pulse/',
    wall: 'north', u: -1.768, maxW: 3.0, maxH: 1.6
  },
  {
    id: 'harbor-board', hash: 'M2534342580351867994158395748282',
    file: 'fashion/harbor/harbor-design-board.webp',
    title: 'Harbor', room: 'fashion',
    note: 'Design board', source: 'fashion/harbor/',
    wall: 'west', u: 0, maxW: 3.8, maxH: 1.9
  },
  {
    id: 'harbor-process', hash: 'B2534347635682081394261016113082',
    file: 'fashion/harbor/harbor-process-board.webp',
    title: 'Harbor — Process of Ready to Wear', room: 'fashion',
    note: 'Process board', source: 'fashion/harbor/',
    wall: 'west', u: 3.4, maxW: 2.0, maxH: 1.5
  },
  {
    id: 'cyber-buddah-board', hash: 'J2782423024724521256345863122874',
    file: 'fashion/cyber-buddah/cyber-buddah-research-board.webp',
    title: 'Life of a Cyber Buddah', room: 'fashion',
    note: 'Costume research board', source: 'fashion/cyber-buddah/',
    wall: 'south', u: -2.8, maxW: 2.2, maxH: 1.6
  },
  {
    id: 'historical-costume-lineup', hash: 'M2716647178272826880938257870778',
    file: 'fashion/love-in-a-fallen-city/historical-costume-lineup.webp',
    title: 'Love in a Fallen City', room: 'fashion',
    note: 'Historical costume lineup', source: 'fashion/love-in-a-fallen-city/',
    wall: 'south', u: 2.8, maxW: 2.2, maxH: 1.6
  },
  {
    id: 'boy-group-blue', hash: 'J2716748556247146951331878989754',
    file: 'fashion/boy-group-stage-costume-design/stage-outfit-set-1-lineup.webp',
    title: 'Boy Group Stage Costume Design', room: 'fashion',
    note: 'Costume illustration', source: 'fashion/boy-group-stage-costume-design/',
    wall: 'east', u: 0.3, maxW: 1.5, maxH: 1.7
  },
  {
    id: 'boy-group-portrait', hash: 'H2716771751183145233722080948154',
    file: 'fashion/boy-group-stage-costume-design/stage-outfit-set-1-portrait.webp',
    title: 'Boy Group Stage Costume Design', room: 'fashion',
    note: 'Costume study', source: 'fashion/boy-group-stage-costume-design/',
    wall: 'east', u: 2.0, maxW: 1.4, maxH: 1.9
  },
  {
    id: 'fallen-city', hash: 'H2716666596440890256108571520954',
    file: 'fashion/love-in-a-fallen-city/love-in-a-fallen-city-study.webp',
    title: 'Love in a Fallen City', room: 'fashion',
    note: 'Costume study', source: 'fashion/love-in-a-fallen-city/',
    wall: 'east', u: 3.9, maxW: 1.3, maxH: 1.8
  },
  {
    id: 'whirling-breath', hash: 'S2783050626879606494794281840570',
    file: 'fashion/whirling-breath-continued/whirling-breath-garment-study.webp',
    title: 'Whirling Breath', room: 'fashion',
    note: 'Garment study', source: 'fashion/whirling-breath-continued/',
    wall: 'west', u: -3.4, maxW: 1.6, maxH: 1.4
  },

  // Sculpture — Room 1
  {
    id: 'she-who-turns-to-air', hash: 'A2516298099925168272749355265978',
    file: 'sculpture/she-who-turns-to-air/she-who-turns-to-air.webp',
    title: 'She Who Turns to Air', room: 'sculpture',
    note: null, source: 'sculpture/she-who-turns-to-air/',
    wall: 'north', u: -2.5, maxW: 2.2, maxH: 1.9
  },
  {
    id: 'she-who-turns-to-air-detail', hash: 'W2516300559706256781549515501498',
    file: 'sculpture/she-who-turns-to-air/she-who-turns-to-air-detail.webp',
    title: 'She Who Turns to Air', room: 'sculpture',
    note: 'Detail', source: 'sculpture/she-who-turns-to-air/',
    wall: 'north', u: 0, maxW: 1.9, maxH: 1.8
  },
  {
    id: 'blooming-cradle', hash: 'E2518970944836884905930890080186',
    file: 'sculpture/blooming-cradle/blooming-cradle.webp',
    title: 'Blooming Cradle', room: 'sculpture',
    note: null, source: 'sculpture/blooming-cradle/',
    wall: 'south', u: -2.4, maxW: 1.8, maxH: 1.8
  },
  {
    id: 'blooming-cradle-study', hash: 'D2518971049503710780158885949370',
    file: 'sculpture/blooming-cradle/blooming-cradle-form-study.webp',
    title: 'Blooming Cradle', room: 'sculpture',
    note: 'Form study', source: 'sculpture/blooming-cradle/',
    wall: 'south', u: 1.8, maxW: 2.6, maxH: 1.8
  },
  {
    id: 'waves-installation', hash: 'W2521186307027585656374952390586',
    file: 'sculpture/waves/waves-installation.webp',
    title: 'Waves', room: 'sculpture',
    note: 'Installation', source: 'sculpture/waves/',
    wall: 'east', u: 0, maxW: 3.6, maxH: 1.9
  },
  {
    id: 'waves-vertical', hash: 'B2521186442611154598140156768186',
    file: 'sculpture/waves/waves-light-study.webp',
    title: 'Waves', room: 'sculpture',
    note: 'Light study', source: 'sculpture/waves/',
    wall: 'west', u: 2.6, maxW: 1.6, maxH: 2.0
  },
  {
    id: 'what-you-dont-see', hash: 'C2520881301071692848722455490490',
    file: 'sculpture/what-you-dont-see/what-you-dont-see-cloth-installation.webp',
    title: 'What You Don’t See', room: 'sculpture',
    note: 'Cloth installation', source: 'sculpture/what-you-dont-see/',
    wall: 'west', u: 0, maxW: 2.0, maxH: 1.5
  },

  // Zine — Room 2
  {
    id: 'beking-photo-album', hash: 'Y2523932498296668183136601305018',
    file: 'zine/beking-photo-album/beking-photo-album-cover.webp',
    title: 'Beking Photo Album', room: 'zine',
    note: null, source: 'zine/beking-photo-album/',
    wall: 'north', u: -2.4, maxW: 2.6, maxH: 1.8
  },
  {
    id: 'finding-my-room', hash: 'Q2524070834986822717270428938170',
    file: 'zine/finding-my-room/finding-my-room-spread.webp',
    title: 'Finding My Room', room: 'zine',
    note: null, source: 'zine/finding-my-room/',
    wall: 'north', u: 1.6, maxW: 1.8, maxH: 2.0
  },
  {
    id: 'cyber-buddah-zine', hash: 'G2528770080726498744553739579322',
    file: 'zine/life-of-a-cyber-buddah/cyber-buddah-zine-spread.webp',
    title: 'Life of a Cyber Buddah', room: 'zine',
    note: 'Zine spread', source: 'zine/life-of-a-cyber-buddah/',
    wall: 'east', u: 0, maxW: 2.6, maxH: 1.9
  },
  {
    id: 'cyber-buddah-zine-2', hash: 'L2528758946548477014574027435962',
    file: 'zine/life-of-a-cyber-buddah/cyber-buddah-zine-page.webp',
    title: 'Life of a Cyber Buddah', room: 'zine',
    note: 'Zine page', source: 'zine/life-of-a-cyber-buddah/',
    wall: 'east', u: 3.4, maxW: 1.3, maxH: 1.8
  },
  {
    id: 'life-of-a-ny-rat', hash: 'E2522912529006747962992279089082',
    file: 'zine/life-of-a-ny-rat/life-of-a-ny-rat-spread.webp',
    title: 'Life of a NY Rat', room: 'zine',
    note: null, source: 'zine/life-of-a-ny-rat/',
    wall: 'south', u: -2.4, maxW: 3.0, maxH: 1.4
  },
  {
    id: 'world-is-your-playground', hash: 'Z2521253341148937199504727666618',
    file: 'zine/the-world-is-your-playground-1/the-world-is-your-playground.webp',
    title: 'The World Is Your Playground', room: 'zine',
    note: null, source: 'zine/the-world-is-your-playground-1/',
    wall: 'west', u: 2.0, maxW: 1.6, maxH: 2.0
  },

  // Still moving image — Room 3
  {
    id: 'shadow-film', hash: 'O2612465460244116536356373983162',
    file: 'still-moving-image/still-moving-image/shadow-film-still.webp',
    title: 'Shadow', room: 'still-moving-image',
    note: 'Super 8 film still', source: 'still-moving-image/still-moving-image/',
    wall: 'west', u: 0, maxW: 2.2, maxH: 1.9
  },
  {
    id: 'one-valentines-day', hash: 'V2612466972600429419433963220922',
    file: 'still-moving-image/still-moving-image/one-valentines-day-film-still.webp',
    title: 'One Valentine’s Day', room: 'still-moving-image',
    note: 'Super 8 film still', source: 'still-moving-image/still-moving-image/',
    wall: 'west', u: 3.2, maxW: 1.7, maxH: 1.7
  },
  {
    id: 'dear-little-island', hash: 'W2612466242127810844609428778938',
    file: 'still-moving-image/still-moving-image/dear-little-island-film-still.webp',
    title: 'Dear Little Island', room: 'still-moving-image',
    note: 'Super 8 film still', source: 'still-moving-image/still-moving-image/',
    wall: 'north', u: -2.4, maxW: 2.0, maxH: 1.8
  },
  {
    id: 'little-goodbye', hash: 'W2719897153184721931790325313466',
    file: 'still-moving-image/still-moving-image/little-goodbye-film-still.webp',
    title: 'Little Goodbye', room: 'still-moving-image',
    note: 'Super 8 film still', source: 'still-moving-image/still-moving-image/',
    wall: 'north', u: 1.8, maxW: 1.8, maxH: 1.8
  },
  {
    id: 'shadow-note', hash: 'Q2535583244052915857648590974906',
    file: 'still-moving-image/shadow-1/shadow-printed-note.webp',
    title: 'Shadow', room: 'still-moving-image',
    note: 'Printed note', source: 'still-moving-image/shadow-1/',
    wall: 'south', u: 0, maxW: 1.4, maxH: 1.8
  }
];

export const workFile = (work) => `works/${work.file}`;
export const roomById = (id) => ROOMS.find((r) => r.id === id);
