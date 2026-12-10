import {
  BuyerMessage,
  Coupon,
  CraftEvent,
  DiscussionPost,
  Order,
  ProductQuestion,
  ReturnRequest,
  Review,
  Story,
  Testimonial,
} from '../types';

/**
 * Mock reviews, Q&A, testimonials, initial orders (for co-purchase counts),
 * coupons, stories, events, and community board posts.
 */

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    authorName: 'Ananya Deshmukh',
    rating: 5,
    date: '12 Nov 2026',
    text: 'The cobalt brushwork catches morning light differently from every angle. Knowing Raghavendra ji spent 18 hours firing it in Sanganer makes it the centerpiece of our dining room.',
    photo: '/src/assets/images/craft_blue_pottery_1795454465743.jpg',
    verifiedPurchase: true,
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    authorName: 'Siddharth Menon',
    rating: 5,
    date: '03 Nov 2026',
    text: 'Packed thoughtfully in double-corrugated rice-husk padding with zero plastic. The Craft Passport certificate arrived signed inside.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-3',
    productId: 'prod-7',
    authorName: 'Kavita Krishnan',
    rating: 5,
    date: '15 Nov 2026',
    text: 'True Kadwa weave—there are zero loose threads at the back of the zari motifs. Drapes like liquid terracotta silk.',
    photo: '/src/assets/images/craft_banarasi_weaving_1795454465523.jpg',
    verifiedPurchase: true,
  },
  {
    id: 'rev-4',
    productId: 'prod-13',
    authorName: 'Rohan Malhotra',
    rating: 5,
    date: '09 Nov 2026',
    text: 'The chisel depth on the rosewood lid is museum grade, and it smells faintly of warm beeswax rather than chemical varnish.',
    photo: '/src/assets/images/craft_wood_carving_1795454465636.jpg',
    verifiedPurchase: true,
  },
  {
    id: 'rev-5',
    productId: 'prod-25',
    authorName: 'Priya Nair',
    rating: 5,
    date: '02 Nov 2026',
    text: 'Every millimeter of the mulmul quilt has tiny hand stitches. Soft right out of the linen bag.',
    photo: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
    verifiedPurchase: true,
  },
  {
    id: 'rev-6',
    productId: 'prod-31',
    authorName: 'Vikramaditya Joshi',
    rating: 5,
    date: '29 Oct 2026',
    text: 'Substantial brass weight and extraordinary patina. You can still see the coiled beeswax texture on the elephant saddle.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-7',
    productId: 'prod-19',
    authorName: 'Neha Kapoor',
    rating: 5,
    date: '06 Nov 2026',
    text: 'The Meenakari lotus enamel colors are rich without looking glossy. Comfortable silver collar balance.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-8',
    productId: 'prod-36',
    authorName: 'Dr. Arvind Rao',
    rating: 5,
    date: '14 Nov 2026',
    text: 'Natural indigo and turmeric pigments give this Mithila piece such calm warmth. Teak framing is rock solid.',
    verifiedPurchase: true,
  },
];

export const INITIAL_QUESTIONS: ProductQuestion[] = [
  {
    id: 'qa-1',
    productId: 'prod-1',
    question: 'Can this vase hold fresh water for cut flowers, or is it only for dried stems?',
    askedBy: 'Meera Iyer',
    date: '10 Nov 2026',
    answer:
      'Yes! The interior is sealed with our quartz mineral glaze so it holds fresh water safely without weeping.',
    answeredBy: 'Raghavendra Kumawat (Maker)',
  },
  {
    id: 'qa-2',
    productId: 'prod-1',
    question: 'Does the Craft Passport include the firing date and artisan signature?',
    askedBy: 'Karan Mehta',
    date: '04 Nov 2026',
    answer:
      'Every piece ships with a numbered Craft Passport card signed at our Sanganer studio and logged digitally.',
    answeredBy: 'Kaladarshan Verification Team',
  },
  {
    id: 'qa-3',
    productId: 'prod-7',
    question: 'Is the gold zari tested silver-gilt or metallic yarn?',
    askedBy: 'Radhika Sen',
    date: '13 Nov 2026',
    answer:
      'It uses tested silver-core gold zari woven on a traditional handloom without synthetic polyester shine.',
    answeredBy: 'Meenakshi Devi Bunkar (Maker)',
  },
  {
    id: 'qa-4',
    productId: 'prod-13',
    question: 'Is the rosewood ethically sourced?',
    askedBy: 'Aarav Patel',
    date: '08 Nov 2026',
    answer:
      'Yes, all timber comes from certified salvaged orchard trees and legacy timber stocks with state transit permits.',
    answeredBy: 'Arjun Vishwakarma (Maker)',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Vandana Rajagopal',
    role: 'Interior Architect, Studio Verve',
    city: 'Bengaluru',
    quote:
      'We used to spend weeks verifying craft provenance for hospitality projects. Kaladarshan gives us direct maker contact, transparent hours-to-value splits, and zero middleman markup.',
    craftPurchased: 'Swamimalai Cast Bronze Lamps & Hoysala Panels',
  },
  {
    id: 'test-2',
    name: 'Kabir & Rhea Sengupta',
    role: 'Home Collectors',
    city: 'Mumbai',
    quote:
      'Seeing the three-event ownership timeline and speaking directly with Shyamali didi before commissioning our wedding Kantha throw turned an online purchase into a lifelong family heirloom.',
    craftPurchased: 'Birbhum Nakshi Kantha Throw',
  },
  {
    id: 'test-3',
    name: 'Prof. Hemant Kulkarni',
    role: 'Textile Historian',
    city: 'Pune',
    quote:
      'Rarely does a marketplace treat rural artisans as named authors rather than anonymous suppliers. The local pickup option near partner workshops is thoughtfully built.',
    craftPurchased: 'Kadwa Banarasi Zari Dupatta',
  },
];

export const FEATURED_ARTISAN_OF_THE_WEEK = {
  artisanId: 'art-2',
  headline: 'Keeping 18th-Century Kadwa Brocade Alive on Madanpura’s Pit Looms',
  highlightStat: '96 Hours per Piece · 100% Hand-Interlocked Zari',
  quote:
    '“Every motif on a pit loom moves at the speed of breath and patience. When a buyer knows my name, my daughters feel proud to sit beside the loom.”',
};

/**
 * Historical orders seed both the Buyer Orders view and the co-purchase
 * counts used by /src/utils/recommendations.ts.
 */
export const INITIAL_ORDERS: Order[] = [
  {
    id: 'AC-2026-4812',
    createdAt: '2026-11-18T11:30:00Z',
    expectedDelivery: '25 Nov 2026',
    items: [
      {
        productId: 'prod-1',
        productName: 'Sanganer Cobalt Floral Blue Pottery Vase',
        productImage: '/src/assets/images/craft_blue_pottery_1795454465743.jpg',
        artisanId: 'art-1',
        price: 2850,
        quantity: 1,
      },
      {
        productId: 'prod-2',
        productName: 'Terracotta & Turquoise Glazed Serving Bowls (Set of 2)',
        productImage: '/src/assets/images/terracotta_pottery_bowls_1795458350043.jpg',
        artisanId: 'art-1',
        price: 1650,
        quantity: 1,
      },
      {
        productId: 'prod-26',
        productName: 'Desert Mirror-Work (Shisha) Cushion Cover Set',
        productImage: '/src/assets/images/shisha_mirror_cushions_1795458447216.jpg',
        artisanId: 'art-9',
        price: 1850,
        quantity: 1,
      },
    ],
    subtotal: 6350,
    shipping: 0,
    gst: 318,
    discount: 635,
    total: 6033,
    couponCode: 'CRAFT10',
    paymentMethod: 'UPI',
    shippingAddress: {
      fullName: 'Aditi Rao',
      phone: '+91 98450 11223',
      street: '42 Indiranagar 12th Main',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    status: 'Packed',
    trackingNumber: 'IND-AC-992841',
  },
  {
    id: 'AC-2026-4701',
    createdAt: '2026-11-04T09:15:00Z',
    expectedDelivery: '11 Nov 2026',
    items: [
      {
        productId: 'prod-7',
        productName: 'Terracotta Katan Silk Banarasi Zari Dupatta',
        productImage: '/src/assets/images/craft_banarasi_weaving_1795454465523.jpg',
        artisanId: 'art-2',
        price: 6850,
        quantity: 1,
      },
      {
        productId: 'prod-8',
        productName: 'Sage & Terracotta Handloom Ikat Cotton Stole',
        productImage: '/src/assets/images/handloom_ikat_stole_1795458349550.jpg',
        artisanId: 'art-2',
        price: 2250,
        quantity: 1,
      },
      {
        productId: 'prod-19',
        productName: 'Rajasthani Silver & Meenakari Lotus Hasli Necklace',
        productImage: '/src/assets/images/craft_silver_jewelry_1795454465416.jpg',
        artisanId: 'art-6',
        price: 7450,
        quantity: 1,
      },
    ],
    subtotal: 16550,
    shipping: 0,
    gst: 828,
    discount: 0,
    total: 17378,
    paymentMethod: 'Card',
    shippingAddress: {
      fullName: 'Aditi Rao',
      phone: '+91 98450 11223',
      street: '42 Indiranagar 12th Main',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    status: 'Delivered',
    trackingNumber: 'IND-AC-881034',
  },
  {
    id: 'AC-2026-4590',
    createdAt: '2026-10-22T14:20:00Z',
    expectedDelivery: '29 Oct 2026',
    items: [
      {
        productId: 'prod-13',
        productName: 'Hoysala Carved Rosewood Heirloom Keepsake Box',
        productImage: '/src/assets/images/rosewood_carved_box_1795458447912.jpg',
        artisanId: 'art-3',
        price: 4450,
        quantity: 1,
      },
      {
        productId: 'prod-31',
        productName: 'Bastar Dhokra Lost-Wax Brass Elephant Procession',
        productImage: '/src/assets/images/craft_dhokra_metalwork_1795454465316.jpg',
        artisanId: 'art-5',
        price: 4850,
        quantity: 1,
      },
      {
        productId: 'prod-32',
        productName: 'Bidriware Pure Silver-Inlay Heritage Oil Lamp',
        productImage: '/src/assets/images/bidriware_oil_lamp_1795458351965.jpg',
        artisanId: 'art-8',
        price: 6200,
        quantity: 1,
      },
      {
        productId: 'prod-36',
        productName: 'Mithila Tree of Life & Peacocks Madhubani Painting',
        productImage: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
        artisanId: 'art-7',
        price: 5200,
        quantity: 1,
      },
    ],
    subtotal: 20700,
    shipping: 0,
    gst: 1035,
    discount: 0,
    total: 21735,
    paymentMethod: 'Card',
    shippingAddress: {
      fullName: 'Aditi Rao',
      phone: '+91 98450 11223',
      street: '42 Indiranagar 12th Main',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    status: 'Delivered',
    trackingNumber: 'IND-AC-774129',
  },
];

export const INITIAL_RETURNS: ReturnRequest[] = [
  {
    id: 'RET-2026-109',
    orderId: 'AC-2026-4701',
    productId: 'prod-8',
    productName: 'Sage & Terracotta Handloom Ikat Cotton Stole',
    reason: 'Color shade slightly warmer than expected',
    resolution: 'Exchange',
    status: 'Pickup Scheduled',
    requestedAt: '16 Nov 2026',
    notes: 'Requested exchange for indigo variation from the same weaver.',
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'CRAFT10',
    discountPercent: 10,
    minOrder: 1000,
    description: '10% off on orders above ₹1,000 supporting direct Indian artisans.',
    active: true,
  },
  {
    code: 'HERITAGE15',
    discountPercent: 15,
    minOrder: 5000,
    description: '15% off heirloom collections above ₹5,000.',
    active: true,
  },
];

export const INITIAL_BUYER_MESSAGES: BuyerMessage[] = [
  {
    id: 'msg-1',
    artisanId: 'art-1',
    buyerName: 'Meera Iyer',
    buyerEmail: 'meera.iyer@example.in',
    subject: 'Custom set of 6 blue pottery dinner plates',
    message:
      'Namaste Raghavendra ji, could you craft 6 matching 26 cm cobalt dinner plates for a December housewarming?',
    createdAt: '19 Nov 2026',
    read: false,
  },
  {
    id: 'msg-2',
    artisanId: 'art-2',
    buyerName: 'Anjali Verma',
    buyerEmail: 'anjali.v@example.in',
    subject: 'Blouse piece length on Banarasi dupatta',
    message:
      'Hello Meenakshi ji, does this Katan silk piece come with matching selvedge trim?',
    reply:
      'Namaste Anjali ji! Yes, we weave an extra 15 cm plain silk border at both ends.',
    createdAt: '17 Nov 2026',
    read: true,
  },
];

export const STORIES: Story[] = [
  {
    id: 'story-1',
    title: 'Why Jaipur Blue Pottery Contains Zero Clay',
    category: 'Materials',
    author: 'Radhika Menon',
    date: '18 Nov 2026',
    readTime: '5 min read',
    image: '/src/assets/images/craft_blue_pottery_1795454465743.jpg',
    excerpt:
      'Inside Sanganer workshops where crushed quartz, Katira gum, and Egyptian-inspired cobalt oxide replace traditional potter’s clay.',
    content: [
      'Walk into Raghavendra Kumawat’s sunlit courtyard in Sanganer and you will not find a drop of river clay near his moulds. Instead, sacks of finely ground quartz stone, glass powder, and edible Katira tree gum wait beside stone grinding wheels.',
      'Unlike earthenware, Jaipur Blue Pottery relies on a silica-rich paste that vitrifies into luminous, translucent blues and turquoises at lower kiln temperatures—requiring just one firing for body and glaze together.',
      'Each floral iris petal is painted freehand with squirrel-hair brushes using mineral oxides derived from cobalt, copper, and iron—ensuring zero lead leaches into the finished surface.',
    ],
    relatedArtisanId: 'art-1',
  },
  {
    id: 'story-2',
    title: 'Inside Varanasi’s Pit Looms: Reading the Sound of Kadwa',
    category: 'Heritage',
    author: 'Devashish Bose',
    date: '11 Nov 2026',
    readTime: '6 min read',
    image: '/src/assets/images/craft_banarasi_weaving_1795454465523.jpg',
    excerpt:
      'Unlike powerloom imitations, Kadwa brocade requires tiny separate shuttles for every individual floral motif—requiring up to 100 studio hours per piece.',
    content: [
      'In Varanasi’s narrow Madanpura lanes, pit looms sit recessed into cool earthen floors so natural ground moisture keeps raw mulberry silk supple without artificial humidifiers.',
      'To distinguish true Kadwa weaving, turn the silk over: there are no cut threads hanging along the reverse because two weavers interlock each zari shuttle around individual warp clusters.',
      'Every Craft Passport on Kaladarshan logs the loom number and weaving days directly from the cooperative ledger.',
    ],
    relatedArtisanId: 'art-2',
  },
  {
    id: 'story-3',
    title: 'From Reclaimed Mulmul to Living Memory: The Santiniketan Kantha',
    category: 'Artisan Voices',
    author: 'Shyamali Chatterjee',
    date: '04 Nov 2026',
    readTime: '4 min read',
    image: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
    excerpt:
      'How rural women across Birbhum turn layered vintage cotton into breathable heirloom textiles stitched entirely with ripple running stitches.',
    content: [
      'Kantha began as an act of frugal tenderness—layering worn dhotis and sarees together with threads pulled from their own borders to wrap newborns and elders.',
      'Today our cooperative preserves that circular ethos, using organically dyed mulmul and upcycled tussar offcuts.',
      'Every throw carries the subtle rhythm of the maker’s hand—no two wave patterns ever repeat.',
    ],
    relatedArtisanId: 'art-4',
  },
  {
    id: 'story-4',
    title: 'Bidar’s Oxidizing Soil: Alchemy of Silver on Black Alloy',
    category: 'Sustainability',
    author: 'Zaid Ali Khan',
    date: '28 Oct 2026',
    readTime: '5 min read',
    image: '/src/assets/images/craft_dhokra_metalwork_1795454465316.jpg',
    excerpt:
      'Why Bidriware still depends on centuries-old fort soil that turns zinc-copper matte black while leaving inlaid pure silver untouched.',
    content: [
      'When molten zinc and copper cool in a Bidri cast, the metal emerges dull grey. After carving floral channels and hammering 999 silver wire flush into the grooves, the secret arrives: soil gathered from shaded corners of Bidar Fort.',
      'Boiled with ammonium chloride, the fort soil oxidizes the base alloy into deep velvet black while leaving the pure silver gleaming.',
      'No toxic plating baths or synthetic paints ever touch the surface.',
    ],
    relatedArtisanId: 'art-8',
  },
];

export const INITIAL_EVENTS: CraftEvent[] = [
  {
    id: 'evt-1',
    title: 'Jaipur Blue Pottery Glazing & Wheel Workshop',
    type: 'Workshop',
    date: '06 Dec 2026',
    time: '10:30 AM – 1:30 PM',
    city: 'Jaipur',
    venue: 'Sanganer Kiln Studio, Jaipur',
    hostArtisanId: 'art-1',
    fee: 950,
    seatsLeft: 8,
    description:
      'Hands-on morning session mixing quartz paste, painting cobalt motifs, and touring the wood-fired kiln.',
  },
  {
    id: 'evt-2',
    title: 'Deccan Craft & Timber Heritage Fair',
    type: 'Craft Fair',
    date: '12 Dec 2026',
    time: '11:00 AM – 7:00 PM',
    city: 'Bengaluru',
    venue: 'Jayamahal Courtyard Pavilion, Bengaluru',
    hostArtisanId: 'art-3',
    fee: 0,
    seatsLeft: 45,
    description:
      'Meet 18 master artisans from Karnataka, Telangana, and Tamil Nadu with live wood carving, bronze casting, and natural indigo dyeing.',
  },
  {
    id: 'evt-3',
    title: 'Nakshi Kantha Narrative Stitch Circle',
    type: 'Workshop',
    date: '19 Dec 2026',
    time: '3:00 PM – 5:30 PM',
    city: 'Kolkata',
    venue: 'Shantiniketan Stitch House, Ballygunge, Kolkata',
    hostArtisanId: 'art-4',
    fee: 750,
    seatsLeft: 12,
    description:
      'Learn traditional running-stitch lotus borders on handspun mulmul cotton. Materials and natural threads included.',
  },
  {
    id: 'evt-4',
    title: 'Winter Loom & Zari Collectors Exhibition',
    type: 'Exhibition',
    date: '27 Dec 2026',
    time: '11:00 AM – 8:00 PM',
    city: 'Mumbai',
    venue: 'Kala Ghoda Art Terrace, Mumbai',
    hostArtisanId: 'art-6',
    fee: 250,
    seatsLeft: 26,
    description:
      'Curated showcase of heirloom Kadwa Banarasi textiles, Meenakari silver, and Bidriware with provenance talks.',
  },
];

export const INITIAL_DISCUSSIONS: DiscussionPost[] = [
  {
    id: 'disc-1',
    title: 'How do you care for unvarnished rosewood during monsoon humidity?',
    author: 'Vikram S.',
    city: 'Mumbai',
    topic: 'Craft Care',
    date: '19 Nov 2026',
    body: 'I recently picked up Arjun ji’s Hoysala rosewood box. With coastal humidity here in Mumbai, what’s the best natural wax schedule?',
    comments: [
      {
        id: 'c-1',
        author: 'Arjun Vishwakarma (Artisan)',
        date: '20 Nov 2026',
        text: 'Keep a small silica pouch inside and buff with pure beeswax once every 4 months—avoid liquid silicone sprays.',
      },
      {
        id: 'c-2',
        author: 'Nandini K.',
        date: '20 Nov 2026',
        text: 'Raw linseed + beeswax balm worked wonderfully on my teak panel during July rains.',
      },
    ],
  },
  {
    id: 'disc-2',
    title: 'Sharing my visit to the Madanpura Loom Collective in Varanasi',
    author: 'Rhea Sengupta',
    city: 'Kolkata',
    topic: 'Studio Visits',
    date: '14 Nov 2026',
    body: 'Used the "Shops near you" locator while visiting Varanasi and got to watch Meenakshi ji weave the final border of our dupatta. Unforgettable experience.',
    comments: [
      {
        id: 'c-3',
        author: 'Meenakshi Devi Bunkar',
        date: '15 Nov 2026',
        text: 'Thank you for visiting our loom, Rhea ji! Always a joy to welcome collectors in person.',
      },
    ],
  },
];
