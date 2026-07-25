const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Job = require('./models/Job');
const Gallery = require('./models/Gallery');
const Admin = require('./models/Admin');
const Review = require('./models/Review');
const Stat = require('./models/Stat');
const ByProduct = require('./models/ByProduct');
const Highlight = require('./models/Highlight');
const Sustainability = require('./models/Sustainability');

const defaultJobs = [
  {
    title: "Quality Control Specialist",
    department: "Laboratory & Quality Assurance",
    location: "Bundi Plant, Rajasthan",
    type: "Full-Time",
    description: "Seeking a qualified QC specialist to manage chemical sampling and analytical instrumentation validation at our Bundi plant laboratory.",
    requirements: [
      "B.Sc/M.Sc in Chemistry or Chemical Engineering",
      "2+ years experience in analytical laboratory testing",
      "Experience with Gas Chromatography (GC) systems is preferred"
    ]
  },
  {
    title: "Administration & Support Staff",
    department: "HR & Plant Office",
    location: "Bundi Plant / Jaipur Office",
    type: "Full-Time",
    description: "Responsible for managing plant office operations, coordinating administrative schedules, assisting HR processes, and filing logs.",
    requirements: [
      "Bachelor's degree in Business Administration, HR, or related fields",
      "Proficient with MS Office Suite and reporting systems",
      "Strong communication and organization skills"
    ]
  }
];

const defaultGallery = [
  {
    title: "Ethanol Production Facility",
    category: "plant",
    tag: "Refinement Plant",
    desc: "Our high-capacity corn and grain processing facility showing primary silos and loading tracks.",
    img: "/assets/hero_refinery.png"
  },
  {
    title: "Distillation Units",
    category: "plant",
    tag: "Distillation Columns",
    desc: "Precision fractional columns under complete vacuum automation for energy recovery.",
    img: "/assets/distillation_columns.png"
  },
  {
    title: "Storage Infrastructure",
    category: "plant",
    tag: "Anhydrous Storage",
    desc: "Flameproof vertical tanks equipped with nitrogen purging and continuous radar levels.",
    img: "/assets/silos_storage.png"
  },
  {
    title: "Quality Control Laboratory",
    category: "safety",
    tag: "Analytical Lab",
    desc: "Gas chromatography systems validating ethanol concentration and trace solvent parameters.",
    img: "/assets/quality_lab.png"
  },
  {
    title: "Safety Systems",
    category: "safety",
    tag: "Hazard Prevention",
    desc: "Distributed PLC cabinets, fire hydrants, and localized manual call points (MCP).",
    img: "/assets/workers_safety.png"
  },
  {
    title: "Environmental Infrastructure",
    category: "safety",
    tag: "ZLD System",
    desc: "Multi-effect evaporators (MEE) and biodigesters converting wash into dry compost cake.",
    img: "/assets/zld_environment.png"
  },
  {
    title: "Employee Engagement Activities",
    category: "people",
    tag: "Operational Team",
    desc: "Routine hazard training, fire drills, and compliance workshops for site engineers.",
    img: "/assets/workers_safety.png"
  },
  {
    title: "Community Development Initiatives",
    category: "people",
    tag: "Local Support",
    desc: "Clean drinking water filtration plants and schooling infrastructure support in village Barundhan.",
    img: "/assets/community_support.png"
  }
];

const defaultReviews = [
  {
    name: 'Ramesh Kumar',
    email: 'ramesh@example.com',
    rating: 5,
    text: 'Glensky Spirits provides outstanding support for the EBP Programme. Their fuel-grade ethanol quality is top-notch and delivery schedules are always met. Excellent corporate partnership!',
    avatarBg: '#059669',
    status: 'approved'
  },
  {
    name: 'Dr. Sunita Sharma',
    email: 'sunita@example.com',
    rating: 5,
    text: 'As an environmental assessor, I am highly impressed by their Zero Liquid Discharge (ZLD) setup. Glensky is truly driving clean energy solutions in Rajasthan without compromising ecological standards.',
    avatarBg: '#0891b2',
    status: 'approved'
  },
  {
    name: 'Rajesh Patel',
    email: 'rajesh@example.com',
    rating: 4,
    text: 'Direct procurement, fair pricing, and transparent weight measures. Glensky Spirits has helped local farmers like us find a reliable buyer for broken grains and agricultural waste. Highly recommended!',
    avatarBg: '#d97706',
    status: 'approved'
  }
];

const defaultStats = [
  {
    value: "180",
    suffix: " KLPD",
    label: "Refining Capacity",
    desc: "High-volume fuel ethanol output to support the national EBP Programme targets.",
    iconIndex: 0
  },
  {
    value: "450",
    suffix: " MT/Day",
    label: "Grain Sourcing Capacity",
    desc: "Robust localized milling network processing maize and broken food grains.",
    iconIndex: 1
  },
  {
    value: "120",
    suffix: " MT/Day",
    label: "DDGS Co-Product Sieve",
    desc: "Premium animal nutrition output serving the domestic dairy and aquaculture feeds.",
    iconIndex: 2
  },
  {
    value: "100",
    suffix: "% ZLD",
    label: "Water Conservation",
    desc: "Complete recycling of process water via multi-effect evaporators.",
    iconIndex: 3
  }
];

const defaultByProducts = [
  {
    name: "DDGS (Distillers Dried Grains with Solubles)",
    category: "feed",
    tag: "Premium Cattle & Poultry Feed",
    shortDesc: "Nutrient-rich, high-protein dry co-product generated during grain-based ethanol distillation.",
    description: "DDGS is a highly nutritious co-product generated during grain-based ethanol production. Rich in protein, fiber, bypass fats, and essential amino acids, DDGS is widely used as premium feed in animal nutrition.",
    img: "/assets/ddgs_feed.png",
    benefits: [
      "High protein (up to 30%) and high energy value",
      "Cost-effective alternative to soybean meal and corn",
      "Improved animal digestion, milk yields, and body weight",
      "Excellent shelf-life (dry form, low moisture content)",
      "Widely preferred by dairy, poultry, and aquaculture feed millers"
    ],
    applications: [
      "Dairy Cattle feeds & supplements",
      "Poultry feed formulation",
      "Aquaculture feed pellets",
      "Sheep & goat fattening feeds"
    ],
    specs: {
      "Protein Content": "28% - 32%",
      "Moisture Content": "< 10%",
      "Fat Content": "6% - 8%",
      "Fiber Content": "8% - 10%"
    }
  },
  {
    name: "DWGS (Distillers Wet Grains with Solubles)",
    category: "feed",
    tag: "Fresh Wet Feed for Cattle",
    shortDesc: "Moisture-rich wet co-product, ideal for local dairy farms within close transit radius.",
    description: "DWGS is a highly digestible feed co-product preferred for its high moisture content which enhances palatability for livestock. Ideal for immediate consumption at surrounding dairy operations.",
    img: "/assets/ddgs_feed.png",
    benefits: [
      "Highly palatable cattle feed",
      "Retains natural nutrients and enzymes",
      "Enhances dry matter intake in cattle",
      "Boosts milk butter-fat percentages",
      "Economical alternative to green fodder"
    ],
    applications: [
      "Local dairy cattle diets",
      "Feedlot beef cattle feeding programs",
      "Silage enrichment additive"
    ],
    specs: {
      "Dry Matter Content": "30% - 35%",
      "Moisture Content": "65% - 70%",
      "Crude Protein": "9% - 11% (wet basis)",
      "Digestibility": "Highly digestible fiber"
    }
  },
  {
    name: "CO2 Recovery",
    category: "industrial",
    tag: "Food & Industrial Grade Gas",
    shortDesc: "Purified carbon dioxide gas captured during the yeast fermentation cycle.",
    description: "Carbon dioxide generated naturally during yeast fermentation is captured, scrubbed, purified, and liquefied through state-of-the-art gas recovery systems for commercial applications.",
    img: "/assets/quality_lab.png",
    benefits: [
      "High purity grade suitable for beverages",
      "Reduces greenhouse gas release",
      "Continuous year-round supply pipeline",
      "Safe storage and filling infrastructure"
    ],
    applications: [
      "Carbonation in beverage & soft drink industries",
      "Flash-freezing & cooling in food processing",
      "Shielding gas in welding & fabrication",
      "Inerting in chemical & pharmaceutical processes"
    ],
    specs: {
      "Purity Level": "99.9%+",
      "Form": "Liquid / Compressed Gas",
      "Odour": "Odourless & food-safe",
      "Moisture Level": "< 20 ppm"
    }
  },
  {
    name: "Fly Ash",
    category: "construction",
    tag: "Cement & Infrastructure Grade",
    shortDesc: "Fine combustion ash collected from co-generation boilers, ready for brick & cement manufacture.",
    description: "Fly ash generated during steam co-generation boiler operations is captured via electrostatic precipitators (ESP) and utilized in ecological building applications.",
    img: "/assets/flyash_bricks.png",
    benefits: [
      "Improves concrete workability and durability",
      "Reduces heat of hydration in mass concrete",
      "Supports zero-waste green building practices",
      "High silica and alumina active content"
    ],
    applications: [
      "Fly ash brick & block manufacturing",
      "Portland Pozzolana Cement (PPC) production",
      "Road embankment base construction",
      "Mass concrete structural works"
    ],
    specs: {
      "Class Type": "Class F / Class C equivalent",
      "Fineness": "High specific surface area",
      "Silica Content": "50%+",
      "Sourcing": "Continuous dry discharge"
    }
  },
  {
    name: "Maize Oil (Corn Oil)",
    category: "industrial",
    tag: "Nutritional & Industrial Oil",
    shortDesc: "High-value oil extracted from maize germ during feedstock milling, suitable for feed and biodiesel.",
    description: "Maize Oil is a valuable co-product of grain-based ethanol manufacturing. Extracted from the germ of maize kernels before fermentation, it serves as high-energy animal nutrition and premium feedstock for bio-diesel refining.",
    img: "/assets/maize_oil_product.png",
    benefits: [
      "High concentration of essential fatty acids",
      "Excellent energy supplement in livestock rations",
      "Low moisture and impurity content",
      "Supports circular refinery resource utilization"
    ],
    applications: [
      "Poultry and livestock feed formulations",
      "Edible oil refining feedstocks",
      "Biodiesel manufacturing input"
    ],
    specs: {
      "FFA (Free Fatty Acids)": "< 5%",
      "Moisture Content": "< 0.5%",
      "Impurities": "< 0.2%"
    }
  },
  {
    name: "Biomass Solid Fuel",
    category: "industrial",
    tag: "Renewable Bio-Energy Source",
    shortDesc: "Eco-friendly solid biofuels generated from dewatered organic crop residues.",
    description: "Biomass residuals are dried and processed into eco-friendly solid fuels. Derived from agricultural crop husks and organic cake residues, it provides carbon-neutral energy for heating applications.",
    img: "/assets/solid_biomass.png",
    benefits: [
      "100% renewable solid fuel",
      "Low sulfur and ash compared to coal",
      "Carbon-neutral combustion emissions",
      "Consistent heat generation capacity"
    ],
    applications: [
      "Co-generation boilers inside refining units",
      "Industrial brick kilns & furnace heating",
      "Power generation heating cycles"
    ],
    specs: {
      "Calorific Value": "3200 - 3800 kcal/kg",
      "Ash Content": "< 12%",
      "Total Moisture": "< 15%"
    }
  }
];

const defaultHighlights = [
  { text: "SUSTAINABLE BIOFUELS" },
  { text: "CLEAN ENERGY FOR INDIA" },
  { text: "EBP PROGRAMME SUPPORT" },
  { text: "ZERO LIQUID DISCHARGE FACILITY" },
  { text: "EMPOWERING INDIAN FARMERS" },
  { text: "ISO 9001 & 14001 COMPLIANT" },
  { text: "ECO-FRIENDLY DISTILLATION" }
];

const defaultSustainability = [
  {
    tabId: "sustainability",
    title: "Committed to Responsible Industrial Growth",
    lead: "Environmental sustainability is integrated into every stage of our operations. We continuously adopt technologies and practices that minimize environmental impact while maximizing resource efficiency.",
    items: [
      { title: "Water Conservation", desc: "Implementation of advanced recycling systems and water-efficient processes to reduce freshwater consumption." },
      { title: "Zero Liquid Discharge (ZLD)", desc: "Treatment and reuse of process water to prevent industrial discharge into the environment." },
      { title: "Renewable Energy Integration", desc: "Optimization of steam and energy recovery systems to reduce overall energy consumption." },
      { title: "Waste Utilization", desc: "Efficient utilization of by-products and organic residues for value-added applications." },
      { title: "Carbon Emission Reduction", desc: "Supporting lower vehicular emissions through cleaner fuel production." }
    ],
    metric: {
      val: "100%",
      label: "Process Water Recycled",
      desc: "Achieved via Zero Liquid Discharge filtration."
    }
  },
  {
    tabId: "safety",
    title: "Safety First. Quality Always.",
    lead: "We maintain the highest standards of industrial safety, operational integrity, and product quality through systematic procedures, process automation, and continuous monitoring.",
    items: [
      { title: "Occupational Health & Safety", desc: "Proactive management systems to protect plant personnel, contractors, and visitors." },
      { title: "Fire & Hazard Prevention", desc: "Automated nitrogen blanketing, foam fire suppression, and rapid relief valves." },
      { title: "Regular Safety Audits", desc: "Routine inspections and hazard operability studies (HAZOP) conducted by certified safety assessors." },
      { title: "Laboratory Quality Assurance", desc: "Modern gas chromatography and wet-chemistry analysis ensuring EBP regulatory compliance." },
      { title: "Process Automation", desc: "DCS-based automated control loops reduce human operational margins of error." }
    ],
    metric: {
      val: "0",
      label: "Incident Rate",
      desc: "Maintained through strict regulatory safety protocols."
    }
  },
  {
    tabId: "community",
    title: "Empowering Rural India",
    lead: "The ethanol industry plays a significant role in supporting rural livelihoods and agricultural growth. Our company actively works towards creating long-term value for farmers and local communities.",
    items: [
      { title: "Direct Farmer Engagement", desc: "Sourcing grains directly from agricultural networks, ensuring fair and transparent pricing cycles." },
      { title: "Rural Employment Generation", desc: "Creating thousands of direct and indirect jobs across supply chains, logistics, and plant operations." },
      { title: "Skill Development Initiatives", desc: "Training local youth in boiler operations, water treatment management, and laboratory assistants." },
      { title: "Community Welfare Programs", desc: "Investing in drinking water access, school infrastructures, and health camps in Talera Tehsil." },
      { title: "Local Economic Growth", desc: "Revitalizing micro-businesses, transport providers, and service agencies in District Bundi." }
    ],
    metric: {
      val: "5,000+",
      label: "Farmers Engaged",
      desc: "Sourced through localized sustainable supply chains."
    }
  }
];

const seedDatabase = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.error('\n======================================================');
    console.error('❌ FATAL ERROR: Database seeding is BLOCKED in production mode');
    console.error('to prevent accidental data loss. Seeding cancelled.');
    console.error('======================================================\n');
    process.exit(1);
  }

  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/glensky-spirits';
    console.log('Connecting to database for seeding...');
    await mongoose.connect(mongoURI);

    // Clear existing data
    console.log('Clearing existing collection records...');
    await Job.deleteMany({});
    await Gallery.deleteMany({});
    await Admin.deleteMany({});
    await Review.deleteMany({});
    await Stat.deleteMany({});
    await ByProduct.deleteMany({});
    await Highlight.deleteMany({});
    await Sustainability.deleteMany({});

    // Seed data
    console.log('Inserting default Job openings...');
    await Job.insertMany(defaultJobs);

    console.log('Inserting default Gallery items...');
    await Gallery.insertMany(defaultGallery);

    console.log('Inserting default Client Reviews...');
    await Review.insertMany(defaultReviews);

    console.log('Inserting default Plant Stats...');
    await Stat.insertMany(defaultStats);

    console.log('Inserting default By-Products catalog...');
    await ByProduct.insertMany(defaultByProducts);

    console.log('Inserting default Marquee Highlights...');
    await Highlight.insertMany(defaultHighlights);

    console.log('Inserting default Sustainability tabs...');
    await Sustainability.insertMany(defaultSustainability);

    // Seed Admin
    console.log('Creating Admin account...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@glensky-spirits.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecret123';
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    await Admin.create({
      email: adminEmail,
      password: hashedPassword
    });
    console.log(`Admin user seeded: ${adminEmail}`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
