export type VenueCategory = "food" | "yoga" | "gym" | "sauna" | "spa" | "stay";

export type UbudVenue = {
  id: string;
  name: string;
  category: VenueCategory;
  rank: number;
  lat: number;
  lng: number;
  segment: string;
  wifiScore: number;
  referralFit: number;
  priceTier: "$" | "$$" | "$$$" | "$$$$";
  tags: string[];
  note: string;
  address?: string;
  coordinateSource?: "openstreetmap" | "google";
  sourceId?: string;
  wifiSsids?: string[];
  featured?: boolean;
};

export const venueCategoryLabels: Record<VenueCategory, string> = {
  food: "Cafe & Restaurants",
  yoga: "Yoga",
  gym: "Gyms",
  sauna: "Baths & Saunas",
  spa: "Spa Complexes",
  stay: "Stays",
};

const coords = [
  [-8.5069, 115.2625],
  [-8.5079, 115.2605],
  [-8.5049, 115.2584],
  [-8.5091, 115.2643],
  [-8.511, 115.2568],
  [-8.5034, 115.267],
  [-8.5142, 115.2612],
  [-8.5009, 115.2532],
  [-8.5176, 115.266],
  [-8.4988, 115.2704],
  [-8.5126, 115.2496],
  [-8.5202, 115.2578],
  [-8.4968, 115.2608],
  [-8.5236, 115.2635],
  [-8.5016, 115.274],
  [-8.5168, 115.252],
  [-8.4942, 115.2665],
  [-8.526, 115.2692],
  [-8.5062, 115.246],
  [-8.5302, 115.2587],
  [-8.4898, 115.259],
  [-8.4927, 115.272],
  [-8.5195, 115.2745],
  [-8.525, 115.2515],
  [-8.499, 115.244],
  [-8.534, 115.266],
  [-8.4865, 115.266],
  [-8.5085, 115.279],
  [-8.532, 115.247],
  [-8.496, 115.251],
];

function point(index: number) {
  const [lat, lng] = coords[index % coords.length];
  const lap = Math.floor(index / coords.length) * 0.006;
  return { lat: lat + lap, lng: lng - lap };
}

function venue(
  rank: number,
  category: VenueCategory,
  name: string,
  segment: string,
  priceTier: UbudVenue["priceTier"],
  tags: string[],
  note: string,
  overrides: Partial<Pick<UbudVenue, "lat" | "lng" | "address" | "coordinateSource" | "sourceId" | "wifiSsids" | "featured">> = {},
): UbudVenue {
  const { lat, lng } = point(rank + category.length * 3);
  return {
    id: `${category}-${rank}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    name,
    category,
    rank,
    lat,
    lng,
    segment,
    wifiScore: Math.max(72, 96 - (rank % 8) * 3),
    referralFit: Math.max(78, 98 - (rank % 10) * 2),
    priceTier,
    tags,
    note,
    ...overrides,
  };
}

export const ubudVenues: UbudVenue[] = [
  venue(1, "food", "Sayuri Healing Food", "conscious cafe", "$$", ["vegan", "community", "work-friendly"], "Anchor venue for healthy food, remote workers, and conscious travelers.", {
    lat: -8.5099158,
    lng: 115.2689341,
    address: "Jl. Sukma Kesuma No. 2, Peliatan, Ubud",
    coordinateSource: "openstreetmap",
    sourceId: "node/4940280621",
    wifiSsids: ["Sayuri Cafe", "Sayuri Academy"],
    featured: true,
  }),
  venue(2, "food", "Moksa Ubud", "plant-based restaurant", "$$", ["vegan", "garden", "destination"], "Strong fit for wellness visitors and referral-led discovery.", {
    lat: -8.507308,
    lng: 115.2455579,
    address: "Katik Lantang, Penestanan, Sayan, Ubud",
    coordinateSource: "openstreetmap",
    sourceId: "node/4703803306",
    wifiSsids: ["MOKSA"],
    featured: true,
  }),
  venue(3, "food", "Alchemy Ubud", "plant-based cafe", "$$", ["raw", "juice", "wellness"], "Core Ubud healthy-food brand with cafe, shop, and wellness adjacency.", {
    lat: -8.5062694,
    lng: 115.2516214,
    address: "Jl. Raya Penestanan, Sayan, Ubud",
    coordinateSource: "openstreetmap",
    sourceId: "node/2276412689",
    wifiSsids: ["ALCHEMY"],
    featured: true,
  }),
  venue(4, "food", "Paradiso Ubud", "cinema cafe", "$$", ["events", "movies", "social"], "Good evening/social node for travelers who want culture and community.", {
    lat: -8.5117169,
    lng: 115.2642374,
    address: "Jl. Gautama Selatan, Ubud",
    coordinateSource: "openstreetmap",
    sourceId: "node/3532701574",
    featured: true,
  }),
  venue(5, "food", "Bali Bohemia", "restaurant lounge", "$$", ["social", "food", "night"], "Useful social venue for groups, referrals, and soft nightlife.", {
    lat: -8.5194508,
    lng: 115.2578959,
    address: "Jl. Nyuh Bojog, Ubud",
    coordinateSource: "openstreetmap",
    sourceId: "node/2976838580",
    featured: true,
  }),
  venue(21, "food", "TVARA Coffee", "specialty coffee", "$$", ["coffee", "work-friendly", "current Wi-Fi"], "Live ShareMap test venue linked to this Mac's current Wi-Fi.", {
    lat: -8.5223022,
    lng: 115.2496847,
    address: "Jl. Campuhan III No.48, Singakerta, Ubud",
    coordinateSource: "google",
    sourceId: "0x2dd23d0025ae2cd1:0xa4d0b0086c3be258",
    wifiSsids: ["tvaracoffee_wifi"],
    featured: true,
  }),
  venue(6, "food", "Zest Ubud", "plant-powered dining", "$$$", ["views", "vegan", "date"], "Premium plant-based experience with strong lifestyle appeal."),
  venue(7, "food", "Clear Cafe Ubud", "wellness cafe", "$$", ["central", "healthy", "iconic"], "Classic Ubud stop for healthy dining and casual meetings.", {
    wifiSsids: ["Clear Cafe"],
  }),
  venue(8, "food", "The Sayan House", "fusion restaurant", "$$$$", ["view", "dinner", "premium"], "High-end dining candidate for affluent travelers and partner offers."),
  venue(9, "food", "Mozaic", "fine dining", "$$$$", ["tasting menu", "luxury", "chef"], "Premium culinary landmark for high-spend visitors."),
  venue(10, "food", "Apéritif", "fine dining", "$$$$", ["luxury", "cocktails", "resort"], "Destination restaurant inside a luxury resort context."),
  venue(11, "food", "Hujan Locale", "Indonesian bistro", "$$$", ["dinner", "local", "central"], "Accessible premium dining with strong tourist demand."),
  venue(12, "food", "Locavore NXT", "hyper-local dining", "$$$$", ["fine dining", "local produce", "events"], "Strategic high-end food culture node."),
  venue(13, "food", "Nusantara by Locavore", "Indonesian restaurant", "$$$", ["local cuisine", "dinner"], "Good bridge between local cuisine and premium travelers."),
  venue(14, "food", "Room4Dessert", "dessert dining", "$$$$", ["chef", "garden", "experience"], "Unique experience venue with strong referral potential."),
  venue(15, "food", "Yellow Flower Cafe", "neighborhood cafe", "$$", ["Penestanan", "healthy", "casual"], "Relaxed neighborhood fit for repeat visits."),
  venue(16, "food", "KAFE Ubud", "healthy cafe", "$$", ["central", "work", "healthy"], "Everyday hub candidate for laptop work and casual food."),
  venue(17, "food", "The Seeds of Life", "raw food cafe", "$$", ["raw", "tonics", "wellness"], "Niche wellness audience with strong identity."),
  venue(18, "food", "Lazy Cats Cafe", "creative cafe", "$$", ["coffee", "design", "work"], "Good for creatives, laptops, and daytime discovery."),
  venue(19, "food", "Milk & Madu Ubud", "family cafe", "$$", ["brunch", "family", "reliable"], "Broad tourist appeal and predictable comfort."),
  venue(20, "food", "Pison Ubud", "coffee restaurant", "$$", ["coffee", "brunch", "work"], "Practical everyday venue for Wi-Fi and meetups."),

  venue(1, "yoga", "The Yoga Barn", "large yoga campus", "$$$", ["classes", "retreats", "wellness"], "Primary yoga institution and strong community acquisition node.", {
    wifiSsids: ["Yoga Barn Free Wifi"],
  }),
  venue(2, "yoga", "Radiantly Alive", "yoga studio", "$$$", ["classes", "teacher training"], "Recognized Ubud yoga brand with global audience."),
  venue(3, "yoga", "Alchemy Yoga & Meditation Center", "yoga center", "$$$", ["meditation", "tantra", "plant-based"], "Useful bridge between Alchemy cafe visitors and practice."),
  venue(4, "yoga", "Ubud Yoga House", "boutique yoga", "$$", ["small classes", "rice fields"], "Calmer option for travelers avoiding large studios."),
  venue(5, "yoga", "Intuitive Flow", "view yoga studio", "$$", ["Penestanan", "views"], "Boutique practice space with high emotional recall."),
  venue(6, "yoga", "Taksu Yoga", "wellness yoga", "$$", ["central", "spa", "classes"], "Combines yoga and wellness services."),
  venue(7, "yoga", "Dragonfly Village", "yoga retreat", "$$", ["retreat", "sauna", "rice fields"], "Good crossover with sauna and stay categories."),
  venue(8, "yoga", "Rasa Ubud Yoga", "co-living yoga", "$$", ["co-living", "remote workers"], "Good fit for long-stay and digital nomad journeys."),
  venue(9, "yoga", "Ubud Yoga Centre", "modern yoga center", "$$$", ["classes", "events"], "Useful south-Ubud practice and event node."),
  venue(10, "yoga", "Bali Yoga Center Ubud", "training studio", "$$", ["training", "community"], "Secondary node for yoga teacher training demand."),

  venue(1, "gym", "Titi Batu Ubud Club", "sports club", "$$$", ["gym", "pool", "community"], "Premier family/sports club candidate for affluent locals and visitors."),
  venue(2, "gym", "Rendezvous Fitness Bali", "fitness gym", "$$", ["strength", "cardio", "day pass"], "Strong practical gym option with visitor-friendly positioning."),
  venue(3, "gym", "Ubud Fitness Center", "local gym", "$", ["weights", "AC", "budget"], "Baseline gym demand and useful price contrast."),
  venue(4, "gym", "Ubud Fitness", "functional training", "$$", ["classes", "coaching"], "Community fitness fit for repeat users."),
  venue(5, "gym", "Gymnasium Bali @ PARQ", "premium gym", "$$$", ["expat", "premium", "community"], "Russian-speaking and expat demand signal."),
  venue(6, "gym", "Ubud Muay Thai", "martial arts", "$$", ["muay thai", "classes"], "Specific high-intent sports audience."),
  venue(7, "gym", "Jungle Box Ubud", "functional gym", "$$", ["cross training", "community"], "Good candidate for athlete and recovery journeys."),
  venue(8, "gym", "Bam Bam Padel Ubud", "padel club", "$$$", ["padel", "social", "recovery"], "Sport plus social plus recovery potential."),
  venue(9, "gym", "Resya Gym Ubud", "local gym", "$", ["weights", "local"], "Grassroots gym layer for practical coverage."),
  venue(10, "gym", "Visesa Fitness & Wellness", "resort fitness", "$$$", ["resort", "wellness"], "Premium resort-adjacent fitness point."),

  venue(1, "sauna", "Hesa Wellness Spa Ubud", "hammam and plunge", "$$$", ["hammam", "steam", "cold plunge"], "High-intent recovery and spa destination."),
  venue(2, "sauna", "Kayun Icebath Lounge", "ice bath lounge", "$$", ["ice bath", "recovery"], "Contrast-therapy node for athletes and wellness tourists."),
  venue(3, "sauna", "Dragonfly Sauna", "herbal sauna", "$$", ["sauna", "rice fields"], "Iconic Ubud sauna experience for referrals."),
  venue(4, "sauna", "PARQ Spa & Sauna", "spa bathhouse", "$$$", ["sauna", "steam", "cold plunge"], "Russian-speaking community and wellness demand."),
  venue(5, "sauna", "The Bali Eden", "contrast pools", "$$$", ["infrared sauna", "cold plunge"], "Recovery-focused venue with strong premium fit."),
  venue(6, "sauna", "Arctic Wellness Recovery Club", "recovery club", "$$$", ["sauna", "ice plunge", "club"], "Dedicated recovery club for high-intent users."),
  venue(7, "sauna", "sundaymood Bali", "infrared sauna", "$$$", ["infrared", "ice bath"], "Private sauna and ice bath positioning."),
  venue(8, "sauna", "The Recover Spa at Bam Bam Padel", "sports recovery", "$$$", ["padel", "ice bath", "sauna"], "Excellent sport-to-recovery crossover."),
  venue(9, "sauna", "Bodhi Leaf Wellness Retreat", "wellness retreat", "$$$", ["sauna", "cold plunge", "spa"], "Retreat-style wellness point."),
  venue(10, "sauna", "Maya Ubud Spa Sauna", "resort sauna", "$$$$", ["resort", "spa", "luxury"], "Premium resort recovery candidate."),

  venue(1, "spa", "Ubud Traditional Spa", "day spa", "$$", ["massage", "authentic"], "Popular accessible massage experience."),
  venue(2, "spa", "Spa at Maya Ubud", "luxury resort spa", "$$$$", ["river", "luxury", "resort"], "High-end spa context for affluent travelers."),
  venue(3, "spa", "Taksu Spa", "central spa", "$$", ["wellness", "central"], "Central wellness hub with repeat potential."),
  venue(4, "spa", "Ubud Bodyworks Centre", "bodywork spa", "$$", ["bodywork", "healing"], "Classic wellness service provider."),
  venue(5, "spa", "Bali Botanica Day Spa", "day spa", "$$", ["packages", "massage"], "Full-day package candidate."),
  venue(6, "spa", "Putri Bali Spa", "day spa", "$$", ["massage", "flower bath"], "Broad tourist-friendly spa offer."),
  venue(7, "spa", "Jaens Spa Ubud", "massage spa", "$$", ["massage", "clean"], "Reliable mainstream spa option."),
  venue(8, "spa", "Nusa Therapy Ubud", "therapeutic massage", "$$", ["therapy", "sports"], "Good crossover with gyms and recovery."),
  venue(9, "spa", "Svaha Spa Bisma", "spa complex", "$$$", ["resort", "view"], "Premium spa complex fit."),
  venue(10, "spa", "Karsa Spa", "rice field spa", "$$", ["view", "massage", "destination"], "Memorable destination spa near Campuhan route."),

  venue(1, "stay", "Four Seasons Resort Bali at Sayan", "luxury resort", "$$$$", ["luxury", "Ayung river", "icon"], "Top luxury anchor for affluent ShareMap demand."),
  venue(2, "stay", "Mandapa, a Ritz-Carlton Reserve", "luxury reserve", "$$$$", ["luxury", "river", "wellness"], "Ultra-premium stay with strong partner potential."),
  venue(3, "stay", "Amandari", "luxury resort", "$$$$", ["Aman", "heritage", "premium"], "Global luxury signal and referral anchor."),
  venue(4, "stay", "Capella Ubud", "tented luxury", "$$$$", ["design", "jungle", "luxury"], "High-interest destination stay."),
  venue(5, "stay", "Viceroy Bali", "luxury resort", "$$$$", ["valley", "fine dining"], "Premium stay plus Apéritif dining connection."),
  venue(6, "stay", "COMO Uma Ubud", "wellness hotel", "$$$$", ["wellness", "central"], "Strong wellness-luxury fit."),
  venue(7, "stay", "Kappa Senses Ubud", "luxury resort", "$$$$", ["wellness", "villas"], "Modern upscale stay option."),
  venue(8, "stay", "Hanging Gardens of Bali", "jungle resort", "$$$$", ["infinity pool", "iconic"], "Aspirational visual destination."),
  venue(9, "stay", "Bambu Indah", "eco boutique resort", "$$$", ["eco", "design", "nature"], "Design-led stay with strong story value."),
  venue(10, "stay", "Chapung Sebali", "boutique resort", "$$$", ["jungle", "design"], "Boutique luxury candidate."),
  venue(11, "stay", "The Purist Villas & Spa", "boutique villas", "$$$", ["villas", "spa"], "Good upscale villa stay."),
  venue(12, "stay", "The Udaya Resorts & Spa", "boutique resort", "$$$", ["spa", "romantic"], "Strong boutique/resort demand signal."),
  venue(13, "stay", "Komaneka at Bisma", "boutique hotel", "$$$", ["central", "views"], "Excellent quiet central stay."),
  venue(14, "stay", "The Samaya Ubud", "private villas", "$$$$", ["Sayan", "villas", "luxury"], "Premium villa product."),
  venue(15, "stay", "Maya Ubud Resort & Spa", "resort spa", "$$$$", ["spa", "river"], "Strong stay-plus-spa integration."),
  venue(16, "stay", "Alila Ubud", "luxury resort", "$$$$", ["jungle", "design"], "Recognized luxury resort north of Ubud."),
  venue(17, "stay", "The Royal Pita Maha", "luxury resort", "$$$$", ["river", "villas"], "Large premium resort cluster."),
  venue(18, "stay", "Kaamala Resort Ubud", "luxury resort", "$$$", ["central", "pool"], "Accessible upscale central stay."),
  venue(19, "stay", "Adiwana Svarga Loka", "wellness resort", "$$$", ["wellness", "retreat"], "Good bridge between stay and healing."),
  venue(20, "stay", "Moon Gang", "design boutique stay", "$$$$", ["new", "design", "sustainable"], "New design-led boutique hotel signal."),
];
