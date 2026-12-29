// Full journal articles, keyed by address. Quotations (q) are Pete's own published words, unchanged.
// Blocks: p text · h heading · q quotation · img photo · pair two photos · data figures · safe safety note
const P = 'https://plasticrete.wordpress.com/', S = 'https://seashellter.wordpress.com/';
const safe = ['safe', 'This is a record of what Pete did, not a set of instructions. Hot sand burns, and overheated plastic gives off fumes.'];
module.exports = {
  'one-pod-at-a-time': {
    hero: ['waterline', 'Computer render of a planted structure of hexagonal pods, half above and half below clear water', 'Render. Nothing like this has been built.'], status: 'concept',
    facts: [['Pods in the first ring', '36'], ['Angle between pods', '10 degrees'], ['Built so far', 'One small test pod']],
    body: [
      ['p', 'Building at the coast usually begins with removal. A channel is dredged, piles are driven and sand is brought in until the water gives way to land.'],
      ['p', 'Pete proposes the opposite order. Make one floating pod. Then another. Let the structure grow only as fast as people can make the parts.'],
      ['h', 'Close the ring first'],
      ['p', 'Thirty-six six-sided pods would be joined edge to edge at the waterline. A closed ring braces itself, like a barrel hoop, and leaves a calm pool in the middle.'],
      ['h', 'Then build underneath'],
      ['p', 'New levels would not go on top. Each one is slid in below, at the surface, and its buoyancy lifts the ring above it. The structure rises and deepens at the same time.'],
      ['q', 'building down to rise up'],
      ['img', 'lagoon', 'Computer render of trees around an open lagoon inside the ring', 'Render: the open center lets light and water through.'],
      ['p', 'The open center matters. A solid barge shades everything below it. A ring would let sun and tide reach the water inside.'],
      ['h', 'What is real today'],
      ['p', 'One pod, about as big as a football, is spending a year in Accabonac Harbor, New York. It is the only part of this story that is in the water. Strength, joints and the effect on sea life are still open questions.']
    ],
    more: ['applications/floating-structures.html', 'applications/test-pod.html'], source: [[S + '2026/12/12/building-on-water-one-pod-at-a-time-growing-living-ecosystems-instead-of-dredging-the-seabed/', 'Read the original post']]
  },
  'a-place-for-making': {
    hero: ['x/silo-cover-3', 'A sandy sample of fused farm film with its cut end showing', 'Fused silo cover, the kind of farm film the campus would collect.'], status: 'concept',
    facts: [['Where', 'Stamford, New York'], ['Stage', 'Proposal'], ['First step', 'Shared studios']],
    body: [
      ['p', 'At the west end of Stamford stands the former home of Catskill Craftsmen. For years it sent out cutting boards, butcher-block islands, rolling carts and kitchen tables.'],
      ['q', 'A cutting board is no grand monument. It lies flat upon a counter; it takes the blow of the blade; it gathers the marks of a family’s meals and mornings.'],
      ['p', 'The machines are gone now. Pete’s proposal is to let the building be used for making again.'],
      ['h', 'Inside'],
      ['p', 'The plan opens one wing as shared studios for makers and artists. A tool library would lend good tools across the town, so that fewer people need to buy their own.'],
      ['h', 'Outside'],
      ['p', 'The land around it would hold gardens, public art, markets and open-air demonstrations.'],
      ['h', 'And in the workshop, film'],
      ['p', 'This is farm country, and farms use a lot of film: silage wrap, greenhouse plastic, shipping film. The campus would collect it and turn it into Plasticrete parts, close to where it was used.'],
      ['img', 'edge', 'Cut edge of a sample showing pale fused film above a sandy face', 'Three kinds of film, including silage cover, fused at a workshop in April 2023.'],
      ['p', 'It is a proposal, not a finished plan. If you know the building, the town or the funding, Pete would like to hear from you.']
    ],
    more: ['experiments/silo-cover.html', 'experiments/workshop-sample.html'], source: [[S + '2026/10/01/a-place-for-making/', 'Read the original proposal']]
  },
  'cave-common-core': {
    hero: ['terrace', 'Computer render of a shared planted terrace between rows of six-sided rooms', 'Render: rooms on the outside, shared ground between them.'], status: 'concept',
    facts: [['Cave', 'Your own space'], ['Common', 'Shared ground'], ['Core', 'Light and air']],
    body: [
      ['p', 'Castles were built around fear: high walls to keep what you have from people who want it. Pete asks what a building would look like if nobody had to be afraid.'],
      ['q', 'we have the capacity to provide for everyone, just not the will.'],
      ['p', 'His answer floats. It holds scores of people, each with a small complete home, and it is organized around three kinds of space.'],
      ['h', 'Cave'],
      ['p', 'The space you live in, with its own kitchen and bathroom, about as simple as a tiny home. The caves together form the outer wall, almost ten meters thick in Pete’s design.'],
      ['h', 'Common'],
      ['p', 'The level ground between the caves, held in tension by the rooms around it. Gardens, tables, neighbors.'],
      ['h', 'Core'],
      ['p', 'The open middle. It brings in air and daylight and carries the services and the ways in and out.'],
      ['pair', ['terrace-hole', 'Computer render looking through a round opening in a planted terrace', 'Common'], ['lagoon', 'Computer render of an open lagoon ringed by trees', 'Core']],
      ['h', 'Still arguing with itself'],
      ['p', 'The renders do not all agree. Some have flat roofs and angled walls, others pointed roofs and straight walls.'],
      ['q', 'i oscillate between the two, driving the engineers up a wall.'],
      ['p', 'For now the pointed roof is ahead. He ended the post by asking for brutally honest feedback, and that still stands.']
    ],
    more: ['applications/shelter-pods.html', 'applications/floating-structures.html'], source: [[P + '2024/02/10/floating-community/', 'Read the original post']]
  },
  'how-the-ring-was-made': {
    hero: ['x/ring-6', 'A film-wrapped ring sitting in a round pan, ready for sand', 'Wrapped, weighed and waiting for the sand. December 2021.'], status: 'made',
    facts: [['Cardboard form', '40 g'], ['Film', '87 g'], ['Sand', '37 g'], ['Finished ring', '164 g']],
    body: [
      ['p', 'This ring is the best-documented piece in the workshop, because Pete put it on the scale at every stage. It took a piece of cardboard, some tape, used film from a supermarket and a pan of sand.'],
      safe,
      ['h', 'The form'],
      ['p', 'Cardboard makes the shape and stays inside. Paper tape smooths it, so the film has an even surface to grip. Bare form: 40 grams.'],
      ['pair', ['x/ring-3', 'A cardboard ring in a cream dish', 'Cardboard'], ['x/ring-4', 'The ring covered in white paper tape', 'Paper tape']],
      ['h', 'The film'],
      ['p', 'The film held boxes on a pallet before it came here. Each turn covers about half of the one before.'],
      ['q', 'not too tight, not too loose'],
      ['p', 'Wrapped, the ring weighs 127 grams. That makes 87 grams of film.'],
      ['img', 'x/ring-5', 'The ring wrapped in clear film on a scale', 'Wrapped: 127 g'],
      ['h', 'The sand'],
      ['p', 'The sand spent an hour or two on a propane grill, until it was above 180 °C. Pete let it settle back to 180 °C and poured it over the ring. Then he left it alone until it was cool.'],
      ['p', 'The heat joined the layers of film to each other and to the first grains of sand. After the loose sand was scraped off, 37 grams of it had stayed.'],
      ['h', 'The mistake'],
      ['p', 'The top came out well. The underside did not: the sand never got there properly. Next time the ring should be raised, or some hot sand poured in first.'],
      ['pair', ['x/ring-1', 'The finished sandy top of the ring', 'The top'], ['x/ring-7', 'The underside of the ring with film not fully fused', 'The underside']]
    ],
    more: ['experiments/ring.html', 'process.html'], source: [[P + '2023/12/09/step-by-step-guide-to-plasticrete-fabrication/', 'Read the original guide']]
  },
  'pushing-plasticrete-at-princeton': {
    hero: ['x/workshop-sample-2', 'A fused sample of film and sand held up to show its folded edge', 'A sample from the workshop, April 2023.'],
    facts: [['Symposium', 'Politely received'], ['Clean Tech Open', 'Rejected'], ['Pitch', 'Still being polished']],
    body: [
      ['p', 'In April 2022 Pete was invited to a materials symposium at Princeton. He packed his samples and went looking for people who could help push the idea further.'],
      ['p', 'It did not go the way he hoped. He called his own presentation underwhelming.'],
      ['q', 'I mean who doesn’t love love love the ideas of creating floating vibrant ecosystems from plastic film waste? Maybe it was in my delivery?'],
      ['h', 'Then a second no'],
      ['p', 'The same month he applied to the Clean Tech Open, a program for founders working on environmental problems. His update was short.'],
      ['q', 'Now We wait. Well, we waited. Rejected. Trying to take it in stride.'],
      ['h', 'Why it is in the journal'],
      ['p', 'Because this is what the work looks like. A sample can be good while the explanation is not. Making the idea easy to understand is part of the job, and it is one of the reasons this site exists.'],
      ['p', 'Four days before the Princeton post, by the way, he had published a finished bamboo joint. The work itself was going well.']
    ],
    more: ['experiments/bamboo-joint.html', 'experiments/workshop-sample.html'], source: [[P + '2022/04/06/pushing-plasticrete-at-princeton/', 'Read the Princeton post'], [P + '2022/04/26/clean-tech-open/', 'Read the Clean Tech Open post']]
  },
  'black-volcanic-sand': {
    hero: ['x/volcanic-band-2', 'An infrared thermometer pointed at black sand in a pot on a stove', 'Black sand on an electric stove. January 2022.'], status: 'made',
    facts: [['Sand', 'Fine, black, volcanic'], ['Heat', 'Electric stove, setting 6'], ['Time to heat', '10 minutes'], ['Temperature', 'Over 200 °C']],
    body: [
      ['q', 'When life gives you lemons, grab the tequila.'],
      ['p', 'January 2022, and no propane grill this time. Two hundred meters from Pete’s door was a supply of clean, fine, black sand.'],
      ['p', 'He filled an empty coconut with it, tipped it into his bean pot and turned on the kitchen stove.'],
      safe,
      ['h', 'Ten minutes'],
      ['p', 'The black sand was over 200 °C in ten minutes. On the propane grill at home, sand takes an hour or two.'],
      ['q', 'Why the hell am I messing around with propane grill?'],
      ['p', 'Dark sand soaks up heat well, and this was a small pot rather than a full tray. How much each of those matters has not been measured.'],
      ['h', 'A small band'],
      ['p', 'The test piece was simple: film around a cardboard tube, held by a rubber band, buried to the rim and left to cool.'],
      ['pair', ['x/volcanic-band-3', 'A cardboard tube standing in a cup of black sand', 'Buried'], ['x/volcanic-band-4', 'The fused band still on its cardboard tube', 'Out of the sand']],
      ['p', 'It came out as one solid band of black and white, full of small gaps and pockets. Pete’s caption: “fused solid, with nooks and crannies”.'],
      ['img', 'x/volcanic-band-1', 'A small band of black and white fused film held between fingers', 'The finished band.']
    ],
    more: ['experiments/volcanic-band.html', 'process.html'], source: [[P + '2022/01/18/black-volcanic-sand/', 'Read the original post']]
  },
  'dialing-it-in': {
    hero: ['sand-rig', 'A bucket on a wire stand with a pipe pouring sand onto a white table', 'The rig: a bucket, a pipe and electric heat. March 2021.'], status: 'made',
    facts: [['Tried', 'Grill, burner, electric rig, stove'], ['Went wrong', 'Almost always too hot'], ['Usual target now', 'About 180 °C']],
    body: [
      ['p', 'Too cool, and film stays a loose bundle. Too hot, and it runs. Everything in this workshop depends on the narrow space between the two, and for the first year Pete was mostly on the wrong side of it.'],
      ['p', 'This page puts six of his posts side by side.'],
      safe,
      ['h', 'February 2021'],
      ['p', 'The first wraps are pulled into ridges by the heat. In places the cardboard shows through.'],
      ['q', 'Still running a bit too hot, as evidenced by the ridges'],
      ['pair', ['x/overheated-block-1', 'A block whose surface has pulled into deep sandy ridges', 'Too hot'], ['x/overheated-block-4', 'A flatter, more even block with small stones', 'Better']],
      ['h', 'March 2021'],
      ['p', 'An orange juice bottle goes the same way: “still getting liquidized”. By the end of the month there is a new machine, a bucket and pipe with electric heat, built with help.'],
      ['q', 'I was able to obtain temps over required, now its just a matter of dialing it in.'],
      ['h', 'November 2021'],
      ['p', 'A flat form, more layers, clear film, hot sand.'],
      ['q', 'plastic loses structural integrity, liquefies and then goes ka-blooey.'],
      ['h', 'March 2022'],
      ['p', 'A useful clue. Sand on a burner does not behave like sand warmed slowly in a grill, so the way it is heated matters as well as the number on the thermometer. The seedling box is “still too hot, but dialing it in.”'],
      ['img', 'seed-box', 'A film-wrapped box standing in a steel pot of sand', 'The seedling box, March 2022.'],
      ['h', 'What changed'],
      ['p', 'He began to let the sand settle before pouring. It goes past 180 °C on the grill, rests, and is used once it has come back down. The ring from December 2021 was made that way.']
    ],
    more: ['experiments/overheated-block.html', 'journal/how-the-ring-was-made.html'],
    source: [[P + '2021/02/24/layers-on-layers/', 'Layers on layers'], [P + '2021/03/02/still-too-hot/', 'Still too hot'], [P + '2021/03/26/electric-sand-pid-and-thermocouples-on-ebay-order/', 'Electric sand'], [P + '2021/11/12/title/', 'Ka-blooey'], [P + '2022/03/15/sand-heating-and-seasteading-meetup/', 'Sand heating']]
  }
};
