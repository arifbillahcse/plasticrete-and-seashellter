// One entry per experiment. Becomes the `experiments` table in the Laravel version.
// Every date, weight and result comes from Pete's own posts and photo captions. Leave a fact out rather than guess it.
const blog = 'https://plasticrete.wordpress.com/';
module.exports = [
  {
    slug: 'silo-cover', title: 'Folded silo cover', type: 'sample', date: 'February 2025',
    line: 'Farm film wrapped around itself 36 times, fused, then cut open.',
    alt: ['A cut slice of fused grey film resting on a red power tool', 'Flat sandy side of the same sample', 'Sandy face and cut end side by side', 'Two cut pieces crossed, showing white film inside'],
    story: ['Silo cover is the tough plastic sheet farmers pull over animal feed. It is usually used once, then thrown away.', 'Here a length of it was wrapped around itself 36 times, with no form inside, and buried in something hot. Cutting it open shows the film as one dense strip, with a few open folds left at the ends.'],
    facts: [['Film', 'Silo cover'], ['Layers', '36 wraps'], ['Form inside', 'None'], ['Cut open', 'Yes']],
    captions: ['The cut end', 'The outside, covered in sand', 'Face and cut end', 'Two pieces from the same sample'],
    source: blog + '2025/02/12/folding-silo-cover/'
  },
  {
    slug: 'workshop-sample', title: 'Three-film sample', type: 'sample', date: 'April 2023',
    line: 'Three kinds of plastic film in one piece, cut to show the edge.',
    alt: ['Cut edge showing white and dark film layers above a sand-covered face', 'The full sample with folded film along its edge', 'Close view of white fused film with fine gaps', 'Sand grains bonded to the top of white film'],
    story: ['Made at a workshop at 31 Church Avenue, Brooklyn. HDPE, LDPE and silage cover were folded together and fused in one go.', 'The cut edge is the clearest picture so far of what happens inside. The thick white band is fused film, the thin dark lines are single layers that can still be counted, and the sand stays on the surface.'],
    facts: [['Film', 'HDPE, LDPE and silage cover'], ['Made at', 'Workshop, Brooklyn'], ['Cut open', 'Yes']],
    captions: ['The cut edge', 'The whole sample', 'Fine gaps where layers did not fully meet', 'Where the sand meets the film'],
    source: blog + '2023/04/17/april-pc-seasteading-workshop-31-church-ave-results/'
  },
  {
    slug: 'bamboo-joint', title: 'Bamboo joint', type: 'joint', date: 'April 2022',
    line: 'Three poles held together by film and hot sand. No screws, no glue.',
    alt: ['Three bamboo poles meeting in a sandy, fused joint', 'Bamboo poles with a long strip of clear film being wound around the joint', 'The joint wrapped in clear film', 'The wrapped joint set in a foil tray inside a wide steel pan', 'A mound of sand with three bamboo ends coming out', 'The finished joint lying in sunlight'],
    story: ['Clear film is wound around the point where three bamboo poles meet, then a small foil tray is shaped around the joint and filled with hot sand.', 'As it cools, the film becomes one solid knot around the poles. It is a small piece, and it has not been load tested.'],
    facts: [['Film', 'Clear wrap'], ['Form inside', 'Three bamboo poles'], ['Load tested', 'No']],
    captions: ['The finished joint', 'Winding the film', 'Wrapped', 'Tray around the joint', 'Buried in hot sand', 'Cooled and cleaned'],
    compare: ['Film', 'Fused', 'Drag to turn wrapped film into a solid joint.', 'The same bamboo joint, wrapped in film and then fused'],
    source: blog + '2022/04/02/beginning-middle-and-send/'
  },
  {
    slug: 'volcanic-band', title: 'Volcanic sand band', type: 'ring', date: 'January 2022',
    line: 'Black volcanic sand, a kitchen stove and a cardboard tube.',
    alt: ['A small band of black and white fused film held between fingers', 'An infrared thermometer pointed at black sand in a pot on a stove', 'A cardboard tube standing in a cup of black sand', 'The fused band still on its cardboard tube'],
    story: ['Fine black sand, found about 200 meters from the door, heated in a bean pot on an electric stove. It passed 200 °C in ten minutes, much faster than sand on the propane grill.', 'Film held on a cardboard tube with a rubber band went in. It came out as a solid band full of small gaps and ridges.'],
    facts: [['Sand', 'Black volcanic'], ['Heat', 'Electric stove'], ['Temperature', 'Over 200 °C in ten minutes'], ['Form inside', 'Cardboard tube']],
    captions: ['The finished band', 'Checking the sand', 'Buried to the rim', 'Fresh out of the sand'],
    source: blog + '2022/01/18/black-volcanic-sand/'
  },
  {
    slug: 'ring', title: 'The ring', type: 'ring', date: 'December 2021', wrong: 'Sand did not reach underneath',
    line: 'The best documented piece, weighed at every stage.',
    alt: ['Finished sand-covered ring on concrete', 'Clear film beside a paper-covered ring on a workbench', 'Cardboard ring form in a cream dish', 'The form covered in white paper tape', 'The ring wrapped in clear film on a scale', 'The wrapped ring in a dish inside a pot of sand', 'Underside of the ring with shiny bare patches'],
    story: ['A cardboard ring, covered in paper tape, wound with pallet wrap and buried in hot sand. This is the piece in the animation on the homepage.', 'The top came out even. Underneath, where the ring sat on the dish, hot sand never reached the film. Those patches stayed shiny and did not fully fuse. Next time the form is raised, so sand can flow under it.'],
    facts: [['Film', 'LLDPE pallet wrap'], ['Temperature', '180 °C'], ['Form inside', 'Cardboard, 40 g'], ['Finished weight', '164 g']],
    weight: true,
    captions: ['The finished top', 'Film and form, side by side', 'Cardboard form', 'Covered in paper tape', 'Wrapped: 127 g', 'In the pan', 'The underside'],
    compare: ['Underside', 'Top', 'Drag between the side the sand missed and the side it reached.', 'The two faces of the ring'],
    source: blog + '2023/12/09/step-by-step-guide-to-plasticrete-fabrication/'
  },
  {
    slug: 'newspaper-bottle', title: 'Newspaper-bag bottle', type: 'container', date: 'April 2021',
    line: 'A tequila bottle wrapped in 21 layers of New York Times delivery bags.',
    alt: ['A bottle coated in bright blue bag film dusted with sand', 'An early sandy coating on the blue bottle, held in one hand', 'The bottle in fresh blue film before heating', 'Another wrapped container, half sandy and half white film'],
    story: ['The thin blue bags a newspaper arrives in, saved for 21 days and pulled over a bottle one by one.', 'The bags are very thin, so the wall builds up slowly, layer by layer. The blue still shows through the sand.'],
    facts: [['Film', 'Newspaper delivery bags'], ['Layers', '21 bags'], ['Form inside', 'Tequila bottle']],
    captions: ['After hot sand', 'First coating, March 2021', 'Fresh bags, before the sand', 'Building up another container'],
    source: blog + '2021/04/29/tequila-timeswrapping-reposado-in-21-layers-of-ny-times-delivery-bagsvery-thin-film-an-ongoing-project/'
  },
  {
    slug: 'weighed-bundle', title: 'Bundle, weighed and cut', type: 'sample', date: 'March 2021',
    line: 'Ground down, wrapped again, fused and sliced to see the core.',
    alt: ['Two cut halves showing white film around a brown cardboard core', 'The ground-down bundle on a scale reading 340 grams', 'The same bundle in new clear film on a scale reading 472 grams', 'The sliced bundle beside its uncut half'],
    story: ['An earlier piece was ground back, weighed at 340 grams, wrapped in more film and weighed again at 472 grams. Then it went back into the sand.', 'Cut open, it shows every stage at once: folded cardboard in the middle, loose sand and film around it, and a smooth white wall of fused film outside.'],
    facts: [['Before the new film', '340 g'], ['After', '472 g'], ['Form inside', 'Folded cardboard'], ['Cut open', 'Yes']],
    captions: ['Cut through the middle', 'Ground back: 340 g', 'Wrapped again: 472 g', 'Cut and uncut'],
    compare: ['340 g', '472 g', 'Drag to add 132 grams of film.', 'The bundle on a scale, before and after new film'],
    source: blog + '2021/03/09/heating-sand/'
  },
  {
    slug: 'hand-tile', title: 'Hand-sized tile', type: 'sample', date: 'March 2021',
    line: 'A flat, even tile with a loop of string through it.',
    alt: ['Two hands holding a rough sandy tile with a string loop', 'The back of the tile, held up in sunlight'],
    story: ['One of the most even early pieces: flat faces, square corners and sand bonded right across.', 'The string holds a handwritten cardboard tag.'],
    facts: [['Shape', 'Flat tile'], ['Size', 'About one hand']],
    captions: ['Front', 'Back'],
    source: blog + '2021/03/09/heating-sand/'
  },
  {
    slug: 'ground-back', title: 'Ground back to the core', type: 'sample', date: 'March 2021',
    line: 'Ground down to solid plastic, then wrapped again.',
    alt: ['A rough green and white spindle with its sandy skin ground away', 'Clear film being wound around the spindle', 'The spindle in its final smooth wrap'],
    story: ['Grinding removes the sand and shows the fused plastic underneath. That makes a clean surface for the next round of film.', 'It also answers a simple question: is it solid all the way through? The ground face shows where it is, and where it is not.'],
    facts: [['Film', 'LLDPE'], ['Finish', 'Ground down'], ['Wrapped again', 'Yes']],
    captions: ['Ground back to core plastic', 'Wrapping again', 'Final wrap'],
    source: blog + '2021/03/09/heating-sand/'
  },
  {
    slug: 'tool-grips', title: 'Tool grips', type: 'tool', date: 'March 2021',
    line: 'Shopping bags fused around bare saw blades. The print still shows.',
    alt: ['Two saw blades and a rod with grips made from fused shopping bags'],
    story: ['Saw blades without handles, wrapped in shopping bags where a hand would go.', 'The sand has left these smooth enough that color and printed letters are still visible.'],
    facts: [['Film', 'Shopping bags'], ['Form inside', 'Saw blades and a rod']],
    captions: ['Three grips'],
    source: blog + '2021/03/02/little-lldpe-on-a-wire-and-other-fun-activities-with-hot-sand-and-scrap-plastic-film-and-bags/'
  },
  {
    slug: 'carton-bottle', title: 'Orange juice bottle', type: 'container', date: 'March 2021', wrong: 'Sand too hot',
    line: 'Wrapped in pallet film. The sand was still too hot.',
    alt: ['An orange-capped bottle covered in sand, standing in a round pan', 'Five cut pieces of a sandy block laid out in a cross', 'Three slices showing sand, film and open gaps'],
    story: ['An orange juice bottle and pieces of cardboard, all wrapped in LLDPE. The film kept turning liquid instead of just softening.', 'The cut pieces from the same week show the result: open gaps, thin walls and sand mixed into the film.'],
    facts: [['Film', 'LLDPE'], ['Form inside', 'Juice bottle'], ['Result', 'Film turned liquid']],
    captions: ['The bottle, out of the sand', 'A block from the same week, cut apart', 'Slices with open gaps'],
    source: blog + '2021/03/02/still-too-hot/'
  },
  {
    slug: 'overheated-block', title: 'Overheated block', type: 'sample', date: 'February 2021', wrong: 'Sand too hot',
    line: 'The film melted and pulled into ridges.',
    alt: ['A block whose surface has pulled into deep sandy ridges', 'A film-wrapped block in a foil-lined tray', 'The tray filled to the top with sand', 'A flatter, more even block with small stones stuck to it'],
    story: ['One and two layers of film around cardboard, buried in sand that was too hot. The film melted, shrank and pulled the sand into deep ridges.', 'The other side of a block from the same batch was cooler. It came out flatter and more even.'],
    facts: [['Film', 'LLDPE'], ['Layers', 'One and two'], ['Form inside', 'Cardboard'], ['Result', 'Ridges and holes']],
    captions: ['Too hot', 'Ready for the sand', 'Buried and cooling', 'A more even face'],
    compare: ['Too hot', 'Better', 'Drag from melted to even.', 'An overheated face beside a better one'],
    source: blog + '2021/02/24/layers-on-layers/'
  }
];
