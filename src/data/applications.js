// One entry per application. Becomes the `applications` table in the Laravel version.
// status: made | trial | concept. Concepts describe an intention and never a result.
// points: x and y are percentages of the picture.
const blog = 'https://plasticrete.wordpress.com/', sea = 'https://seashellter.wordpress.com/';
module.exports = [
  {
    slug: 'connectors', title: 'Connectors', status: 'made', note: 'Small pieces', image: 'cross', alt: 'Two crossed bamboo strips joined by a sandy knot of fused film, resting on sand',
    line: 'One material that wraps around almost any shape and holds it.',
    points: [
      [52, 51, 'One solid knot', 'Loose film wrapped around the crossing has fused into a single piece.'],
      [64, 49, 'An open gap', 'Here the film pulled apart instead of closing. Gaps like this are what the next attempt tries to avoid.'],
      [79, 25, 'Split bamboo', 'The strips are only held by the knot. There are no screws and no glue.'],
      [30, 71, 'Sand grip', 'Sand bonds to the outside and gives the joint its rough skin.']
    ],
    story: ['Poles and strips are easy to find. The hard part of building with them is the joint. Film can be wound around any angle, so every joint can be made to fit.', 'Crosses, three-way joints and T-joints have all been made by hand from bamboo.'],
    known: ['Joints can be made around bamboo in several shapes', 'The film tightens slightly around the parts as it cools'],
    open: ['How much weight a joint can carry', 'How it holds up to repeated bending', 'How it ages in sun and rain'],
    shots: [['cross-wrap', 'Hands holding crossed bamboo strips with clear film wound around the middle', 'Film wound around the crossing'], ['cross-sand', 'The wrapped cross lying on a pot full of sand', 'Ready for hot sand']],
    pieces: ['bamboo-joint'], source: [blog + '2022/08/12/bamboo-joint/', 'See the T-joint being made']
  },
  {
    slug: 'repairs', title: 'Grips and repairs', status: 'made', note: 'Small pieces', image: 'x/tool-grips-1', alt: 'Two saw blades and a rod with grips made from fused shopping bags',
    line: 'Old bags, wrapped where a hand needs something to hold.',
    points: [
      [86, 31, 'Still readable', 'Green letters from the shopping bag show through the finished grip.'],
      [50, 45, 'Bag on bag', 'Different bags were layered together, so every grip has its own color.'],
      [12, 81, 'Bare blade', 'The saw blade runs into the grip and is held by the film around it.'],
      [23, 55, 'Sand line', 'Sand stayed on where it touched soft film.']
    ],
    story: ['Many broken things only need a new handle. Film can be wrapped straight onto the old part, so there is no mold to make and nothing to match.', 'So far that means saw blades, a bicycle handlebar, a broom and a cracked handle.'],
    known: ['Grips can be formed directly on metal and plastic parts', 'Color and print from the bags can stay visible'],
    open: ['How long a grip lasts in daily use', 'How it feels when wet or cold'],
    shots: [['grip-bike', 'Rounded sandy end of a handlebar grip on a blue bicycle', 'A new grip for a bicycle, April 2021'], ['broom', 'A broom standing in a cardboard tube inside a pot of sand', 'Repairing a broom, July 2022']],
    pieces: ['tool-grips'], source: [blog + '2022/07/07/july-2022-31-church-ave/', 'Read about the broom']
  },
  {
    slug: 'panels', title: 'Panels and pavers', status: 'concept', note: 'Picture shows a real sample', image: 'edge', alt: 'Cut edge showing white and dark film layers above a sand-covered face',
    line: 'Flat pieces for walls, floors and paths. Only hand-sized samples exist today.',
    points: [
      [55, 29, 'Fused film', 'The thick pale band was many separate sheets. Now it is one.'],
      [8, 45, 'Single layers', 'At the edge, thin dark sheets can still be counted one by one.'],
      [45, 62, 'Rough face', 'Bonded sand gives the surface texture. Whether that is enough grip for a path has not been measured.'],
      [72, 84, 'Folded film', 'Loose film left over at the face. Folds and pockets like this are not always a fault: rough places give plants something to hold.']
    ],
    story: ['Flat is the most useful shape in building, and one of the hardest to get right. The whole face has to heat evenly, or one side fuses while the other stays loose.', 'Not everything has worked. A first attempt at a 2×4, the standard American timber size, failed in January 2023.'],
    veneer: true,
    known: ['Small flat tiles come out even and hold together', 'A first 2×4 prototype failed'],
    open: ['How well film and wood veneer hold together', 'How to heat a large flat piece evenly', 'Strength, stiffness and slip', 'How it behaves in a fire'],
    shots: [['panel-tile', 'The back of a sandy tile held in one hand', 'A hand-sized tile, March 2021']],
    pieces: ['hand-tile', 'workshop-sample', 'overheated-block'], source: [blog + '2023/01/27/martin-alberto2x4-initial-prototypefail/', 'Watch the 2×4 that failed']
  },
  {
    slug: 'test-pod', title: 'The test pod', status: 'trial', note: 'Accabonac Harbor, New York', image: 'test-pod', alt: 'Computer render of a rough six-sided pod sitting half under water',
    line: 'A football-sized pod is spending a year in salt water.',
    points: [
      [40, 34, 'Six-sided shell', 'Six sides let pods sit against each other without gaps, like honeycomb.'],
      [56, 40, 'Opening', 'In the larger concept this is a window or a door.'],
      [80, 53, 'The waterline', 'Waves, sun and air all meet here, so it is the hardest place for any material.'],
      [47, 66, 'Under water', 'The question is what settles on the sandy surface, and what the sea does to it.']
    ],
    story: ['Before anyone talks about homes on water, one small pod has to survive a year in it.', 'It is the only step between the workshop samples and the large ideas that is happening right now.'],
    known: ['The pod is in the water'],
    open: ['What a year of salt water does to it', 'Which plants and animals settle on it', 'Whether any plastic comes loose in the water'],
    shots: [], waiting: 'A photo of the pod in the harbor goes here as soon as there is one.',
    pieces: ['ring'], source: [sea + '2026/12/12/building-on-water-one-pod-at-a-time-growing-living-ecosystems-instead-of-dredging-the-seabed/', 'Read the December 2026 post']
  },
  {
    slug: 'shelter-pods', title: 'Shelter pods', status: 'concept', note: 'Render', image: 'terrace', alt: 'Computer render of six-sided pods above a terrace with round green planting beds',
    line: 'Rooms shaped like shells, set side by side around an open middle.',
    points: [
      [73, 25, 'Cave', 'Pete’s name for the private room. Each one is a full small home, with its own kitchen and bathroom.'],
      [88, 43, 'Common', 'The shared floor between the pods, open for gardens and meeting.'],
      [40, 22, 'Thick shell', 'The outer walls of the rooms are also the outer wall of the whole structure.'],
      [48, 79, 'Core', 'The open middle brings air and light down through every level.']
    ],
    story: ['A pod is one room and one building block at the same time. Put enough of them side by side and their walls become the wall of something larger.', 'These pictures explore how that could look and feel from the inside. None of it has been built.'],
    known: ['Small rings, joints and tiles can be made by hand'],
    open: ['Whether a shell large enough for a person can be made', 'Fire safety, air quality and insulation', 'What building rules would ask for'],
    shots: [['planted-wall', 'Computer render of plants growing between textured pods', 'Render: planting between pods'], ['inside', 'Computer render of a long six-sided room with a bed', 'Render: inside a pod'], ['terrace-hole', 'Computer render looking down through the open center', 'Render: the open core']],
    pieces: ['ring', 'bamboo-joint'], source: [blog + '2024/02/10/floating-community/', 'Read how Pete describes it']
  },
  {
    slug: 'floating-structures', title: 'Floating structures', status: 'concept', note: 'Render', image: 'waterline', alt: 'Computer render of planted pods above the water and larger pods below it',
    line: 'Rings of pods that float, with gardens above and habitat below.',
    points: [
      [35, 41, 'Homes and gardens', 'Planting fills the space between pods, so the outside reads as a green slope.'],
      [55, 68, 'At the waterline', 'New pods would be added here, where people can reach them without diving.'],
      [63, 79, 'Below the water', 'Lower pods are larger. They would keep the structure afloat and steady.'],
      [23, 86, 'Rough skin', 'The hope is that shellfish and plants can hold on to the sandy surface. The harbor trial is a first look at that.']
    ],
    story: ['This is the idea everything else points toward: a structure that starts as one ring of pods and grows only as fast as people can make them.', 'It belongs to Seashellter, the sister project. Here it shows what the material would have to do.'],
    rings: true,
    known: ['One small pod is being tried in a harbor'],
    open: ['Strength in waves and wind', 'How pods would be joined and repaired', 'Effects on sea life', 'Permits, ownership and safety on water'],
    shots: [['first-model', 'Early 3D model of a round floating structure with a honeycomb wall', 'The first model, June 2021'], ['clay-model', 'Computer render of a pale dome of pods in open water', 'Render, 2022'], ['lagoon', 'Computer render of trees around an open lagoon inside the ring', 'Render: the lagoon, 2024']],
    pieces: ['ring', 'volcanic-band'], source: ['https://seashellter.com/', 'Visit Seashellter']
  }
];
