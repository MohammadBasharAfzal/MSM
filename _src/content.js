/* Projects and services. Only put in facts that are true:
   add location, area, year and duration to "facts" as you confirm them,
   e.g. ['Location', 'Salt Lake, Kolkata'], ['Area', '1,850 sq ft carpet'], ['Completed', '2026']. */
const R = 'projects/residential/', C = 'projects/commercial/', H = 'projects/hospitality/', F = 'facades/', A = 'architecture/', I = 'interiors/', M = 'models/', V = 'visualization/';

exports.PROJECTS = [
  {
    slug: 'marble-brass-residence', name: 'Marble and brass residence', type: 'Home interiors',
    cover: R + 'foyer-chandelier-marble-inlay', coverAlt: 'Marble foyer with an inlaid medallion floor under a chandelier',
    desc: 'Photographs of a finished home by MSM Design Studio: inlaid marble floors, cove-lit ceilings, brass-trimmed wardrobes and panelled bedrooms.',
    lead: 'A family home with inlaid marble floors, cove-lit ceilings and brass-trimmed joinery.',
    facts: [['Type', 'Residential'], ['Status', 'Built']],
    text: ['The hall sets the tone: a patterned medallion is set into the marble floor, with an oval cove ceiling and chandelier directly above it. The living rooms repeat the medallion, so the floor ties the shared spaces together.',
      'Bedrooms are softer, with upholstered beds, pale panelling and mirrored wardrobes. The brass seen in the hall comes back here as thin inlay lines and ring handles.'],
    services: ['interiors'],
    images: [[R + 'foyer-chandelier-marble-inlay', 'Marble foyer with an inlaid medallion floor under a chandelier'], [R + 'marble-hall-cove-ceiling', 'Marble hall with an oval cove-lit ceiling'], [R + 'living-room-sectional-sofa', 'Living room with a sectional sofa and circular ceiling'], [R + 'living-room-arched-window', 'Living room with an arched window and patterned marble floor'], [R + 'bedroom-blush-panelled', 'Bedroom with an upholstered bed and gold-trimmed panels'], [R + 'bedroom-mirrored-wardrobe', 'Bedroom with arched mirror panels and fitted wardrobes'], [R + 'wardrobe-brass-inlay', 'Fluted wardrobe with brass inlay and ring handles']]
  },
  {
    slug: 'timber-lined-workplace', name: 'Timber-lined workplace', type: 'Office interiors',
    cover: C + 'office-corridor-timber', coverAlt: 'Office corridor with timber walls, glass cabins and a curved ceiling light',
    desc: 'Photographs of an office fit-out by MSM Design Studio with timber-lined corridors, glass cabins, ring lighting and a planted community table.',
    lead: 'An office with timber corridors, glass cabins and a long shared table planted down the middle.',
    facts: [['Type', 'Commercial'], ['Status', 'Built']],
    text: ['Glass cabins line a timber corridor, and one continuous curved light runs along the ceiling to lead people through. Near the entrance the same light turns into full rings.',
      'The break area is darker and warmer. A long timber table has planters built into its centre, with a hanging planter light over it and a brick wall behind.'],
    services: ['interiors'],
    images: [[C + 'office-corridor-timber', 'Timber corridor with glass cabins and a curved ceiling light'], [C + 'corridor-ring-lights', 'Corridor with ring lights and a timber storage wall'], [C + 'cafe-planter-table', 'Long timber table with built-in planters'], [C + 'cafe-planter-table-front', 'The planted table seen end-on, against a brick wall']]
  },
  {
    slug: 'aaa-artic-apartments', name: 'AAA Artic apartments', type: 'Facade and boundary wall',
    cover: F + 'apartment-block-dusk', coverAlt: 'Render of an apartment block with terracotta columns at dusk',
    desc: 'Facade and boundary wall design for AAA Artic by AAA Prasad Group: stone panels, black metal gates, planting and a full material and lighting schedule.',
    lead: 'Facade views and a complete boundary wall design for an apartment building by AAA Prasad Group.',
    facts: [['Client', 'AAA Prasad Group'], ['Type', 'Apartment building'], ['Status', 'Design']],
    text: ['The building is white with tall terracotta columns and dark louvred screens. The boundary wall picks up those colours in warm grey panels, white frames and black metal gates.',
      'The design comes with a numbered material board. It names the finish for every part of the wall, down to the coping and planter boxes, along with paving, plants and 3000K warm white lighting.'],
    services: ['facades', '3d-renders-models'],
    images: [[F + 'apartment-block-dusk', 'Apartment block with terracotta columns and a lit boundary wall at dusk'], [F + 'boundary-wall-design', 'Boundary wall views: driveway, landscaping, wall and gate details'], [F + 'boundary-wall-material-board', 'Material and colour board for the boundary wall'], [F + 'apartment-tower-four-views', 'Four views of the apartment block']]
  },
  {
    slug: 'resort-rooms-and-lounge', name: 'Resort rooms and lounge', type: 'Hospitality interiors',
    cover: H + 'guest-room-timber-ceiling', coverAlt: 'Resort guest room with a timber ceiling panel and warm cove light',
    desc: 'Photographs of resort interiors by MSM Design Studio: guest rooms with cove lighting, a tiled bathroom, a lounge and a double-height restaurant.',
    lead: 'Guest rooms, a lounge and a double-height restaurant, kept to timber, plain walls and low warm light.',
    facts: [['Type', 'Hospitality'], ['Status', 'Built']],
    text: ['Guest rooms use indirect light along the ceiling and behind the bed instead of a bright central fitting. Timber panels mark the entry and the wardrobe wall.',
      'In the lounge, pendant lights throw a starburst pattern across the ceiling. The restaurant is open to an upper level with a railed balcony.'],
    services: ['interiors'],
    images: [[H + 'guest-room-timber-ceiling', 'Guest room with a timber ceiling panel'], [H + 'guest-room-cove-lighting', 'Guest room lit by a ceiling cove'], [H + 'guest-bathroom', 'Guest bathroom with a wall-hung toilet and long mirror'], [H + 'lounge-starburst-ceiling', 'Lounge pendant casting a starburst pattern on the ceiling'], [H + 'lounge-window-seating', 'Lounge table beside a tall window'], [H + 'restaurant-double-height', 'Double-height restaurant with an upper balcony']]
  },
  {
    slug: 'curved-balcony-apartments', name: 'Curved balcony apartments', type: 'Facade design',
    cover: F + 'curved-balconies-side-view', coverAlt: 'Render of an apartment building with curved, planted balconies',
    desc: 'Facade design by MSM Design Studio for an apartment building with curved balcony bands, vertical timber-look fins and planted edges.',
    lead: 'An apartment facade built around wide curved bands, vertical fins and planted balconies.',
    facts: [['Type', 'Apartment building'], ['Status', 'Design']],
    text: ['Rounded bands wrap the front in long loops, so the building reads as a few large shapes instead of a stack of storeys. Vertical fins screen the balconies, and planting runs along their edges.',
      'Lighting is part of the design. Strips inside the bands pick out the curves after dark.'],
    services: ['facades', '3d-renders-models'],
    images: [[F + 'apartment-curved-balconies-dusk', 'Front view of the curved balcony facade at dusk'], [F + 'curved-balconies-side-view', 'Side view of the curved, planted balconies']]
  },
  {
    slug: 'white-corner-villa', name: 'White corner villa', type: 'Villa facade',
    cover: F + 'villa-white-daylight', coverAlt: 'White two-storey villa with a boxed corner balcony in daylight',
    desc: 'A white two-storey villa by MSM Design Studio, shown in daylight, at dusk and at night.',
    lead: 'A white two-storey villa with a boxed corner balcony, seen in daylight, at dusk and at night.',
    facts: [['Type', 'Villa']],
    text: ['A projecting frame gives the corner bedroom a deep, shaded balcony and gives the house its shape from the road. Glass railings keep the upper floor light.',
      'The porch and steps are lit from below, so the entrance is the brightest part of the house at night.'],
    services: ['architecture', 'facades'],
    images: [[F + 'villa-white-daylight', 'White villa in daylight'], [F + 'villa-white-dusk', 'The same villa at dusk'], [F + 'villa-white-night', 'The same villa at night with the entrance lit']]
  }
];

exports.SERVICES = [
  {
    slug: 'architecture', name: 'Architectural Services', h1: 'Architectural Services in Kolkata',
    title: 'Architectural Services in Kolkata | Plans & Working Drawings | MSM Design',
    desc: 'Architects in Kolkata for 2D planning, concept design and full working drawings. Fees from ₹20 per sq ft of built-up area.',
    short: 'Plans, elevations and working drawings',
    lead: 'Floor plans, elevations and working drawings, revised with you until the layout works.',
    price: 'From ₹20 per sq ft of built-up area, minimum fee ₹25,000', rates: '/pricing.html#design',
    cover: F + 'classical-white-villa', coverAlt: 'Render of a classical white villa with a columned porch',
    includes: ['Space planning and furniture layout', 'Concept design and moodboard', '3D renders in the concept package', 'Ceiling, electrical and lighting layouts in the full package', 'Material schedule and BOQ summary in the full package'],
    excludes: ['Structural engineering', 'MEP and fire consultancy', 'Authority approvals and statutory fees', 'Soil testing'],
    note: 'If you go on to a turnkey contract that includes design, you are not charged for the design twice.',
    galleryTitle: 'Homes and buildings on paper', filter: 'architecture', more: 'See more architectural work',
    gallery: [[F + 'classical-white-villa', 'Classical white villa'], [F + 'jaali-screen-residence', 'Residence with patterned jaali screens'], [F + 'school-classical-facade', 'School building with an arched classical facade']],
    ask: 'Have a plot or a plan already?'
  },
  {
    slug: 'construction', name: 'Building Construction', h1: 'Building Construction in Kolkata',
    title: 'Building Construction in Kolkata from ₹1,800/sq ft | MSM Design',
    desc: 'Residential construction in Kolkata with material and labour, from ₹1,800 per sq ft. Named brands, stage-wise payments and architect-led supervision.',
    short: 'Residential building with material and labour',
    lead: 'We build RCC framed homes with material and labour included, working to approved drawings and named brands.',
    price: 'From ₹1,800 per sq ft of built-up area', rates: '/pricing.html#construction',
    cover: F + 'villa-white-dusk', coverAlt: 'White two-storey villa at dusk',
    includes: ['Site preparation, excavation and foundation', 'RCC columns, beams and slabs', 'Masonry, plastering and waterproofing', 'Electrical wiring, plumbing and drainage', 'Tiling, doors, windows and painting', 'Final cleaning and handover'],
    excludes: ['Soil investigation and testing', 'KMC, NKDA and other approval fees', 'Pile foundation, unless it is in the BOQ', 'Compound wall, main gate and lift', 'Modular kitchen, wardrobes and false ceiling'],
    note: 'You pay in eight stages, from 5% at agreement to the last 10% at handover. Each payment is tied to certified progress on site.',
    galleryTitle: 'Homes', filter: 'residential', more: 'See finished homes',
    gallery: [[F + 'villa-white-dusk', 'White villa at dusk'], [F + 'villa-white-night', 'White villa at night'], [R + 'rooftop-pergola-lounge', 'Rooftop lounge under a patterned metal pergola']],
    ask: 'Ready to build?'
  },
  {
    slug: 'interiors', name: 'Interior Services', h1: 'Interior Services in Kolkata',
    title: 'Interior Services in Kolkata from ₹1,400/sq ft | MSM Design',
    desc: 'Turnkey home interiors in Kolkata from ₹1,400 per sq ft of carpet area: design, carpentry, ceilings, lighting, painting and supervision.',
    short: 'Homes and offices, from design to handover',
    lead: 'One contract covers design, materials, carpentry, ceilings, lighting, painting and supervision.',
    price: 'Homes from ₹1,400 per sq ft of carpet area', rates: '/pricing.html#interior',
    cover: R + 'living-room-sectional-sofa', coverAlt: 'Finished living room with a sectional sofa and marble floor',
    includes: ['3D renders and working drawings', 'Modular kitchen, wardrobes and lofts', 'Beds, TV units, shoe and foyer units', 'Gypsum false ceiling with cove lighting', 'Wiring for new points, switches and light fittings', 'Putty, primer and emulsion painting', 'Site supervision until handover'],
    excludes: ['Bathroom renovation, from ₹1,25,000 per toilet', 'Wall demolition, masonry and flooring', 'Loose furniture, curtains and blinds', 'Appliances, chimney, hob and AC'],
    note: 'Final costs are fixed in a signed BOQ after a site visit. GST is extra.',
    rooms: true, galleryTitle: 'Finished rooms', filter: 'residential', more: 'See more finished homes',
    gallery: [[R + 'living-room-arched-window', 'Living room with an arched window'], [R + 'kitchen-l-shaped-gloss', 'L-shaped kitchen with gloss cabinets'], [R + 'wardrobe-brass-inlay', 'Wardrobe with brass inlay'], [C + 'office-corridor-timber', 'Timber-lined office corridor'], [H + 'guest-room-timber-ceiling', 'Resort guest room'], [R + 'bedroom-mirrored-wardrobe', 'Bedroom with arched mirror panels']],
    ask: 'Planning a home or office?'
  },
  {
    slug: 'facades', name: 'Facade Design and Construction', h1: 'Facade Design and Construction in Kolkata',
    title: 'Facade Design and Construction in Kolkata | MSM Design',
    desc: 'Facade and elevation design in Kolkata for villas, apartments and commercial buildings, with 3D views, material boards and lighting.',
    short: 'Elevations, materials and lighting',
    lead: 'Elevations for villas, apartments and commercial buildings, with materials and lighting worked out before work starts.',
    price: 'Exterior 3D views from ₹8,000 for two', rates: '/pricing.html#design',
    cover: F + 'glass-fins-commercial-facade', coverAlt: 'Render of a commercial facade with tall glass and bronze fins',
    includes: ['Front elevation options', '3D views from the street', 'Material and colour board', 'Facade lighting design', 'Boundary wall and gate design'],
    excludes: ['Structural design', 'Authority approvals'],
    galleryTitle: 'Facade designs', filter: 'elevation', more: 'See all facade designs',
    gallery: [[F + 'gold-commercial-facade-rain', 'Commercial building with a gold metal facade'], [F + 'jaali-residence-dusk', 'Residence with jaali screens at dusk'], [F + 'apartment-glass-facade-street', 'Apartment building with planted glass balconies'], [F + 'minaret-tower-facade-night', 'Building with a minaret and arched entrance'], [F + 'school-colour-material-palette', 'Colour and material palette for a school'], [F + 'classical-porch-detail', 'Columned porch of a classical villa']],
    ask: 'Want to see your building first?'
  },
  {
    slug: '3d-renders-models', name: '3D Renders and Models', h1: '3D Renders and Models in Kolkata',
    title: '3D Renders and Models in Kolkata | MSM Design',
    desc: '3D interior and exterior renders and hand-built architectural scale models in Kolkata. Interior renders from ₹30 per sq ft.',
    short: 'See the space before it is built',
    lead: 'Still renders of rooms and buildings, and physical scale models with working lights.',
    price: 'Interior renders from ₹30 per sq ft, minimum fee ₹20,000', rates: '/pricing.html#design',
    cover: M + 'tower-model-night-lit', coverAlt: 'Scale model of a tower with lit windows and landscaping',
    includes: ['3D modelling from your approved plans', 'Still renders of interiors', 'Two exterior views for ₹8,000', 'Scale models (ask for a quote)'],
    excludes: ['Layout planning, if you do not have plans yet', 'Extra views beyond the agreed number', 'Working drawings'],
    galleryTitle: 'Renders and models', filter: 'visualization', more: 'See all 3D work',
    gallery: [[V + 'living-room-gold-veined-marble', 'Render of a living room with gold-veined marble'], [M + 'tower-model-day', 'Scale model of a tower with landscaping'], [V + 'lounge-wood-panelled-bar', 'Render of a lounge with a wood-panelled bar'], [M + 'wooden-house-model-green', 'Hand-built wooden house model'], [V + 'pooja-arch-niche', 'Render of a pooja room with an arched niche'], [M + 'tower-model-night-top', 'Lit tower model seen from above']],
    ask: 'Have plans ready to visualise?'
  }
];
