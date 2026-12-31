// Contact page: what changes for each kind of visitor. Photo names follow applications.js.
// asks: open questions from the project. fields: extra form fields [name, label, hint].
module.exports = [
  { key: 'scientist', name: 'A researcher', photo: ['x/silo-cover-1', 'Cut end of a fused sample, showing layers of film'], title: 'The test nobody has run is yours.',
    asks: ['What does a year of salt water do to the surface?', 'Does any plastic come loose in the sea or in the sun?', 'What is in the air when the film fuses?'],
    links: [['applications/test-pod.html', 'The harbor test pod'], ['safety.html', 'What has and hasn’t been tested']], subject: 'A question from a researcher', fields: [['field', 'Your field', 'Marine biology, polymers, …']] },
  { key: 'engineer', name: 'An architect or engineer', photo: ['cross', 'Two bamboo poles joined by a sandy knot of film'], title: 'Tell us where it breaks.',
    asks: ['How much can a joint carry, and how does it fail?', 'How do you heat a large flat piece evenly?', 'How would two pods be joined, and taken apart again?'],
    links: [['applications/connectors.html', 'Connectors'], ['applications/floating-structures.html', 'Floating structures']], subject: 'A structural question', fields: [['field', 'What you work on', 'Timber, boats, facades, …']] },
  { key: 'maker', name: 'A maker or artist', photo: ['x/tool-grips-1', 'Tool grips made from fused shopping bags'], title: 'What would you wrap first?',
    asks: ['Which shapes has nobody tried?', 'What else could work as a form?', 'Would you come to a workshop, or host one?'],
    links: [['process.html', 'How it works'], ['experiments.html', 'Everything made so far']], subject: 'About making something', fields: [['field', 'What you make', 'Furniture, pots, a mess, …']] },
  { key: 'film', name: 'Someone with film to spare', photo: ['x/silo-cover-2', 'Sandy face of a sample made from farm film'], title: 'Don’t throw it out yet.',
    asks: ['What was it used for, and how dirty is it? Dirty is fine to ask about.', 'Is it the same kind every time?', 'Does it come once, or every week?'],
    links: [['experiments/silo-cover.html', 'What silo cover turned into'], ['journal/a-place-for-making.html', 'The plan to collect farm film']], subject: 'I have plastic film', fields: [['kind', 'What kind of film', 'Silage wrap, silo cover, pallet wrap, …'], ['place', 'Town and country', '']] },
  { key: 'press', name: 'A writer or teacher', photo: ['yurt', 'A green yurt in a vegetable garden'], title: 'Borrow the story, keep the labels.',
    asks: ['Made, in trial and concept are different things here. Please keep them apart.', 'Renders are drawings. Nothing that size has been built.', 'Ask before you reuse a photo.'],
    links: [['about.html', 'Pete’s story'], ['journal.html', 'Five years of notes']], subject: 'For an article or a class', fields: [['field', 'Where it will be used', 'Magazine, school, podcast, …'], ['when', 'When you need an answer', '']] },
  { key: 'curious', name: 'Just curious', photo: ['x/hand-tile-1', 'Two hands holding a rough sandy tile'], title: 'That is how it started.',
    asks: ['What would you make from the bags under your sink?', 'What looks wrong to you?', 'What should be explained better?'],
    links: [['experiments.html', 'Start with the pieces'], ['journal/dialing-it-in.html', 'A year of melting things']], subject: 'A question', fields: [] }
];
