/**
 * Demo user accounts for Kaladarshan (2 customers, 2 artisans, 1 admin).
 * Used strictly in-memory for presentation and role testing; no browser storage is used.
 */

export const DEMO_USERS = [
  {
    id: 'usr-cust-1',
    name: 'Aditi Rao',
    email: 'aditi.rao@example.in',
    mobile: '9845011223',
    city: 'Bengaluru',
    role: 'customer',
    artisanStatus: 'none',
    password: 'Craft@2026',
  },
  {
    id: 'usr-cust-2',
    name: 'Rohan Kulkarni',
    email: 'rohan.k@example.in',
    mobile: '9765432109',
    city: 'Pune',
    role: 'customer',
    artisanStatus: 'none',
    password: 'Handloom#2026',
  },
  {
    id: 'usr-art-1',
    name: 'Raghavendra Kumawat',
    email: 'raghav.pottery@example.in',
    mobile: '9829045612',
    city: 'Jaipur',
    role: 'artisan',
    artisanStatus: 'approved',
    artisanId: 'art-1',
    craft: 'Pottery',
    yearsOfExperience: 28,
    story:
      'Third-generation blue potter working with crushed quartz stone and mineral cobalt pigments near Sanganer.',
    photo: '/src/assets/images/artisan_portrait_potter_1795454465590.jpg',
    verificationDocName: 'Jaipur_Blue_Pottery_GI_Card.pdf',
    password: 'Studio@2026',
  },
  {
    id: 'usr-art-2',
    name: 'Subhashree Mahapatra',
    email: 'subhashree.pattachitra@example.in',
    mobile: '9437011223',
    city: 'Puri',
    role: 'artisan',
    artisanStatus: 'pending',
    artisanId: 'art-pending-1',
    craft: 'Paintings',
    yearsOfExperience: 12,
    story:
      'Painting traditional Raghurajpur Pattachitra scrolls using tamarind-seed paste canvases and natural stone pigments.',
    photo: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
    verificationDocName: 'Raghurajpur_Guild_Card.pdf',
    password: 'Artisan#2026',
  },
  {
    id: 'usr-admin-1',
    name: 'Meera Nair',
    email: 'admin@kaladarshan.in',
    mobile: '9811098765',
    city: 'New Delhi',
    role: 'admin',
    artisanStatus: 'none',
    password: 'GuildAdmin@2026',
  },
];
