const u = (id, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

export const site = {
  name: import.meta.env.VITE_HOTEL_NAME || 'Palmgrove Hotel',
  address: import.meta.env.VITE_HOTEL_ADDRESS || '12 Garden Road, Your City',
  phone: import.meta.env.VITE_HOTEL_PHONE || '+000 000 000 000',
  email: import.meta.env.VITE_HOTEL_EMAIL || 'stay@palmgrove.example',
  mapEmbedUrl: import.meta.env.VITE_MAP_EMBED_URL || '',
  // Marketing imagery for the landing page (swap for your own photos).
  hero: u('photo-1566073771259-6a8506099945', 2000),
  gallery: [
    u('photo-1582719478250-c89cae4dc85b', 900), u('photo-1504674900247-0877df9cc836', 900),
    u('photo-1618773928121-c32242e63f39', 900), u('photo-1546069901-ba9599a7e63c', 900),
    u('photo-1631049307264-da0ec9d70304', 900), u('photo-1551024601-bec78aea704b', 900),
  ],
  fallbackImage: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#dcebe8"/><text x="50%" y="50%" fill="#256067" font-family="Georgia" font-size="28" text-anchor="middle">Palmgrove</text></svg>'),
};
