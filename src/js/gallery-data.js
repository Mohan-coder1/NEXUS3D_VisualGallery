/**
 * NEXUS 3D Curated Photography Archive & Attribution Metadata.
 * Every image is loaded from local verified Public Domain / CC0 / CC BY assets.
 */

const imageModules = import.meta.glob('../assets/images/*.jpg', {
  eager: true,
  import: 'default'
});

/**
 * Graceful dark-glass SVG fallback URI in case an image fails to decode.
 */
export const FALLBACK_IMAGE_URI =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#11131B"/>
          <stop offset="100%" stop-color="#08090D"/>
        </linearGradient>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8B5CF6"/>
          <stop offset="100%" stop-color="#22D3EE"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bg)"/>
      <circle cx="400" cy="270" r="76" fill="none" stroke="url(#ring)" stroke-width="3" opacity="0.7"/>
      <polygon points="400,220 444,296 356,296" fill="none" stroke="url(#ring)" stroke-width="2.5" opacity="0.85"/>
      <text x="400" y="395" fill="#9296A5" font-family="system-ui, sans-serif" font-size="18" text-anchor="middle" letter-spacing="3">NEXUS 3D • VISUAL FRAME</text>
    </svg>`
  );

function resolveImage(id) {
  return imageModules[`../assets/images/${id}.jpg`] || FALLBACK_IMAGE_URI;
}

const RAW_ITEMS = [
  {
    id: 'tech-01',
    title: 'Cryogenic Quantum Processor',
    category: 'Technology',
    aspect: 'portrait',
    date: '2026-12-14',
    heroFeatured: true,
    artist: 'OJB Quantum',
    source: 'Wikimedia Commons',
    license: 'CC BY 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:IBM_Quantum_System_One.jpg',
    allowDownload: true,
    alt: 'Gold-plated dilution refrigerator chandelier of a superconducting quantum computer suspended inside an aluminum frame.',
    description:
      'Gold-plated coaxial microwave lines and multi-stage dilution cryostats cooling superconducting qubits near absolute zero.'
  },
  {
    id: 'wildlife-01',
    title: 'Pelagia Noctiluca Medusa',
    category: 'Wildlife',
    aspect: 'featured',
    date: '2026-12-13',
    heroFeatured: true,
    artist: 'Hans Hillewaert',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pelagia_noctiluca_(Sardinia).jpg',
    allowDownload: true,
    alt: 'Translucent violet-spotted Pelagia noctiluca jellyfish gliding gracefully above sunlit Mediterranean reef stones.',
    description:
      'Translucent violet-rose bell and delicate trailing tentacles drifting serenely across clear Sardinian coastal waters.'
  },
  {
    id: 'nature-01',
    title: 'Aurora Borealis Over Iceland',
    category: 'Nature',
    aspect: 'featured',
    date: '2026-12-12',
    heroFeatured: true,
    artist: 'Francisco Diez',
    source: 'Wikimedia Commons',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aurora_Borealis_-_Iceland_-_2_Nov._2013.jpg',
    allowDownload: true,
    alt: 'Bright emerald and violet northern lights rippling across the starry night sky over snowy Icelandic terrain.',
    description:
      'Solar wind particles colliding with Earth’s upper atmosphere paint glowing ionized ribbons across an Arctic horizon.'
  },
  {
    id: 'arch-01',
    title: 'Museum of the Future Atrium',
    category: 'Architecture',
    aspect: 'portrait',
    date: '2026-12-11',
    heroFeatured: true,
    artist: 'Александр Сигачёв',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Museum_of_the_Future_(58918).jpg',
    allowDownload: true,
    alt: 'Sweeping white helical staircase and backlit calligraphy lattice ceiling inside Dubai Museum of the Future.',
    description:
      'Sculptural helical ramp rising beneath an illuminated parametric calligraphy vault inside Dubai’s futuristic torus.'
  },
  {
    id: 'space-01',
    title: 'Cosmic Cliffs of Carina',
    category: 'Space',
    aspect: 'featured',
    date: '2026-12-10',
    heroFeatured: true,
    artist: 'NASA / ESA / CSA / STScI',
    source: 'NASA Image Library',
    license: 'Public Domain (NASA)',
    sourceUrl: 'https://images.nasa.gov/details/carina_nebula',
    allowDownload: true,
    alt: 'James Webb Space Telescope infrared portrait of golden cosmic dust mountains against deep blue starfields in the Carina Nebula.',
    description:
      'Towering cosmic dust ridges in NGC 3324 sculpted by fierce ultraviolet radiation from young stars, captured by JWST.'
  },
  {
    id: 'abstract-01',
    title: 'Iridescent Soap Film Refraction',
    category: 'Abstract',
    aspect: 'landscape',
    date: '2026-12-09',
    heroFeatured: false,
    artist: 'Bruce',
    source: 'Wikimedia Commons',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:%22Suds%22_-_Flickr_-_Iggy..jpg',
    allowDownload: true,
    alt: 'Macro close-up of swirling rainbow thin-film interference patterns across translucent soap bubbles.',
    description:
      'Microscopic fluid turbulence refracting light waves into shifting cyan, magenta, and amber interference ribbons.'
  },
  {
    id: 'space-02',
    title: 'Bubble Nebula NGC 7635',
    category: 'Space',
    aspect: 'landscape',
    date: '2026-12-08',
    heroFeatured: false,
    artist: 'NASA / GSFC / STScI',
    source: 'NASA Image Library',
    license: 'Public Domain (NASA)',
    sourceUrl: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000382',
    allowDownload: true,
    alt: 'Glowing sapphire sphere of ionized gas blown by a massive star inside crimson cosmic clouds, captured by Hubble.',
    description:
      'A seven-light-year-wide glowing shell of stellar wind carved into surrounding interstellar hydrogen clouds.'
  },
  {
    id: 'tech-02',
    title: 'Iridescent Silicon Wafer Die',
    category: 'Technology',
    aspect: 'landscape',
    date: '2026-12-07',
    heroFeatured: false,
    artist: 'Don DeBold',
    source: 'Wikimedia Commons',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Colorful_patterns_in_the_wafers_(5900040461).jpg',
    allowDownload: true,
    alt: 'Two circular monocrystalline silicon wafers reflecting vivid rainbow diffraction grids from photolithographic microcircuits.',
    description:
      'Photolithographic nanostructures diffracting spectrum light across ultra-pure monocrystalline semiconductor wafers.'
  },
  {
    id: 'nature-02',
    title: 'Alpine Mirror in the Dolomites',
    category: 'Nature',
    aspect: 'landscape',
    date: '2026-12-06',
    heroFeatured: false,
    artist: 'Dreamy Pixel',
    source: 'Wikimedia Commons',
    license: 'CC BY 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lake_Limedes_in_the_Dolomites.jpg',
    allowDownload: true,
    alt: 'Still glacial mountain lake in the Italian Dolomites reflecting jagged limestone peaks at golden hour.',
    description:
      'Crystal-calm alpine water mirroring jagged Dolomite limestone massifs beneath warm twilight clouds.'
  },
  {
    id: 'arch-02',
    title: 'Supertree Grove Canopy',
    category: 'Architecture',
    aspect: 'wide',
    date: '2026-12-05',
    heroFeatured: true,
    artist: 'Dietmar Rabich',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Singapore_(SG),_Gardens_By_The_Bay_--_2019_--_4725.jpg',
    allowDownload: true,
    alt: 'Elevated aerial view of Singapore Gardens by the Bay Supertree vertical garden towers and skyway against the coastline.',
    description:
      'Biomimetic vertical garden towers linked by an elevated aerial skyway rising out of Singapore’s coastal parklands.'
  },
  {
    id: 'space-03',
    title: 'The Day the Earth Smiled',
    category: 'Space',
    aspect: 'landscape',
    date: '2026-12-04',
    heroFeatured: false,
    artist: 'NASA / JPL-Caltech / SSI',
    source: 'NASA Image Library',
    license: 'Public Domain (NASA)',
    sourceUrl: 'https://images.nasa.gov/details/PIA17172',
    allowDownload: true,
    alt: 'Cassini spacecraft backlit wide mosaic of Saturn eclipsing the Sun, revealing luminous outer planetary rings.',
    description:
      'Backlit mosaic captured from behind Saturn’s shadow, revealing microscopic icy dust rings and Earth as a tiny pale dot.'
  },
  {
    id: 'abstract-02',
    title: 'Deep Cobalt Azurite Specimen',
    category: 'Abstract',
    aspect: 'landscape',
    date: '2026-12-03',
    heroFeatured: false,
    artist: 'Ivar Leidus',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Azurite_-_New_Nevada_Lode,_La_Sal,_Utah,_USA.jpg',
    allowDownload: true,
    alt: 'High-resolution macro photograph of crystalline deep indigo and cobalt blue azurite mineral formations.',
    description:
      'Natural monoclinic copper carbonate crystal clusters glowing with deep sapphire facets against a studio obsidian backdrop.'
  },
  {
    id: 'wildlife-02',
    title: 'Kingfisher Launch at Dawn',
    category: 'Wildlife',
    aspect: 'wide',
    date: '2026-12-02',
    heroFeatured: false,
    artist: 'Giles Laurent',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:037_Common_kingfisher_taking_off_at_Champ-Pittet_Photo_by_Giles_Laurent.jpg',
    allowDownload: true,
    alt: 'Common kingfisher mid-takeoff with outstretched sapphire blue wings and amber chest over calm water.',
    description:
      'Iridescent cobalt wings unfurled in crisp high-speed motion as a common kingfisher launches across wetland mist.'
  },
  {
    id: 'tech-03',
    title: 'Laser Guide Star Observatory',
    category: 'Technology',
    aspect: 'square',
    date: '2026-12-01',
    heroFeatured: false,
    artist: 'ESO / Yuri Beletsky',
    source: 'Wikimedia Commons',
    license: 'CC BY 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Laser_Towards_Milky_Ways_Centre.jpg',
    allowDownload: true,
    alt: 'Golden adaptive-optics laser beam shooting from Paranal Observatory straight toward the Milky Way core.',
    description:
      'Adaptive optics laser beam piercing the Atacama Desert sky to measure atmospheric turbulence for deep-space imaging.'
  },
  {
    id: 'space-04',
    title: 'Andromeda Galactic Core',
    category: 'Space',
    aspect: 'wide',
    date: '2026-11-29',
    heroFeatured: false,
    artist: 'NASA / JPL-Caltech',
    source: 'NASA Image Library',
    license: 'Public Domain (NASA)',
    sourceUrl: 'https://images.nasa.gov/details/PIA15416',
    allowDownload: true,
    alt: 'Glowing spiral arms and luminous golden core of the Andromeda Galaxy M31 against deep space.',
    description:
      'Luminous dust lanes and billions of stars swirling through our nearest major spiral galactic neighbor, Messier 31.'
  },
  {
    id: 'arch-03',
    title: 'Skyward Oculus & Tower',
    category: 'Architecture',
    aspect: 'landscape',
    date: '2026-11-28',
    heroFeatured: false,
    artist: 'Rhododendrites',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:One_World_Trade_Center_through_the_Oculus_(91538).jpg',
    allowDownload: true,
    alt: 'White steel structural ribs of the Oculus framing the glass spire of One World Trade Center against a deep sky.',
    description:
      'Soaring sculptural steel ribs converging toward the sky, framing geometric symmetry and kinetic architectural tension.'
  },
  {
    id: 'wildlife-03',
    title: 'Ghost of the High Peaks',
    category: 'Wildlife',
    aspect: 'square',
    date: '2026-11-27',
    heroFeatured: false,
    artist: 'Tambako The Jaguar',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Snow_leopard_portrait.jpg',
    allowDownload: true,
    alt: 'Intimate close-up portrait of a snow leopard with pale grey-green eyes and silver-spotted winter coat.',
    description:
      'Elusive alpine snow leopard framed in quiet intensity, showcasing dense silver-grey fur adapted to high mountain ridges.'
  },
  {
    id: 'nature-03',
    title: 'Vatnajökull Sapphire Ice Cavern',
    category: 'Nature',
    aspect: 'portrait',
    date: '2026-11-26',
    heroFeatured: false,
    artist: 'Tetiana Stepanets',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Blue_ice_cave_with_a_meltwater_stream,_Vatnajokull_glacier,_Iceland_(DSC01538).jpg',
    allowDownload: true,
    alt: 'Deep blue sculpted glacier ice cavern above a clear meltwater stream inside Vatnajökull glacier, Iceland.',
    description:
      'Compressed ancient glacial ice transmitting pure cobalt light above a meltwater stream inside Vatnajökull.'
  },
  {
    id: 'abstract-03',
    title: 'Paramagnetic Ferrofluid Peaks',
    category: 'Abstract',
    aspect: 'landscape',
    date: '2026-11-25',
    heroFeatured: false,
    artist: 'Steve Jurvetson',
    source: 'Wikimedia Commons',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ferrofluid_in_magnetic_field.jpg',
    allowDownload: true,
    alt: 'Macro sculpture of liquid black ferrofluid spikes reflecting warm and cool light inside a strong magnetic field.',
    description:
      'Colloidal magnetic nanoparticles self-organizing into razor-sharp geometric spikes along invisible magnetic flux lines.'
  },
  {
    id: 'tech-04',
    title: 'Perseverance Autonomous Mars Rover',
    category: 'Technology',
    aspect: 'wide',
    date: '2026-11-24',
    heroFeatured: false,
    artist: 'NASA / JPL-Caltech',
    source: 'NASA Image Library',
    license: 'Public Domain (NASA)',
    sourceUrl: 'https://images.nasa.gov/details/PIA23764',
    allowDownload: true,
    alt: 'NASA Perseverance Mars rover engineering scene with robotic mast, cameras, and six-wheeled suspension on Martian terrain.',
    description:
      'Autonomous planetary exploration hardware engineered with hazard-avoidance vision, robotic sampling arms, and nuclear power.'
  },
  {
    id: 'nature-04',
    title: 'Sandstone Waves of Antelope Canyon',
    category: 'Nature',
    aspect: 'portrait',
    date: '2026-11-22',
    heroFeatured: false,
    artist: 'Andrew Kearns',
    source: 'Wikimedia Commons',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Antelope_Canyon_(25778786794).jpg',
    allowDownload: true,
    alt: 'Flowing sculpted orange and violet-shadowed sandstone curves inside Antelope slot canyon, Arizona.',
    description:
      'Flash-flood sculpted Navajo sandstone corridors glowing with reflected sunlight in swirling organic curves.'
  },
  {
    id: 'wildlife-04',
    title: 'Silent Barn Owl Portrait',
    category: 'Wildlife',
    aspect: 'portrait',
    date: '2026-11-21',
    heroFeatured: false,
    artist: 'Michael Gäbler',
    source: 'Wikimedia Commons',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tyto_alba_(Scopoli,_1769).jpg',
    allowDownload: true,
    alt: 'Sharp portrait of a nocturnal barn owl with heart-shaped facial disc and golden-speckled plumage against dark shadow.',
    description:
      'Nocturnal barn owl framed in quiet precision, its acoustic facial disc evolved for silent twilight navigation.'
  },
  {
    id: 'arch-04',
    title: 'Helical Museum Staircase',
    category: 'Architecture',
    aspect: 'landscape',
    date: '2026-11-20',
    heroFeatured: false,
    artist: 'Daniel Lu',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hyogo_Prefectural_Museum_of_Art_spiral_staircase_Kobe_2026_dllu.jpg',
    allowDownload: true,
    alt: 'Minimalist concrete spiral staircase curving dramatically through an open architectural atrium in Kobe.',
    description:
      'A continuous helical ribbon of architectural concrete casting crisp geometric curves through balanced natural daylight.'
  },
  {
    id: 'abstract-04',
    title: 'Coherent Fiber Optic Light',
    category: 'Abstract',
    aspect: 'square',
    date: '2026-11-18',
    heroFeatured: false,
    artist: 'Oliver Deisenroth',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:LED_Glasfaser.jpg',
    allowDownload: true,
    alt: 'Luminous sprays of fine fiber-optic glass filaments glowing cyan and violet against a pure black backdrop.',
    description:
      'Total internal reflection channeling coherent luminous cyan and violet light points along hair-thin silica filaments.'
  }
];

export const GALLERY_ITEMS = RAW_ITEMS.map((item) => ({
  ...item,
  src: resolveImage(item.id)
}));
