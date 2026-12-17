const aiApps = "ChatGPT, Claude, CoPilot, Gemini, Coursera, Canva, Adobe Firefly, Resume Genius, Udemy, DeepSeek";
const aiBundle = (size) => `${size}GB for AI & EDU Anytime Data Bundle (${aiApps})`;
const renewal = "Auto renewal";

// Code, data, voice, SMS, special apps, ACF, BUCD, pre-tax price, tax-inclusive price, validity.
const comboPackages = [
  ["CMB15", "15GB", "1000min Anynet", "1000", aiBundle(5), 199.8, 799.2, 999, 1270.73, renewal],
  ["CMB25", "25GB", "Unlimited Anynet", "1000", aiBundle(10), 222.2, 888.8, 1111, 1413.2, renewal],
  ["CMB70", "70GB", "Unlimited Anynet", "1000", aiBundle(10), 444.4, 1777.6, 2222, 2826.39, renewal],
  ["CMB140", "140GB", "Unlimited Anynet", "1000", aiBundle(10), 666.6, 2666.4, 3333, 4239.59, renewal],
  ["CMB300", "300GB", "Unlimited Anynet", "1000", aiBundle(20), 888.8, 3555.2, 4444, 5652.79, renewal],
];

const dataPackages = [
  ["AD8GB", "8GB", 496, 612.56],
  ["AD12GB", "12GB", 720, 889.2],
  ["AD25GB", "25GB", 1200, 1482],
  ["AD65GB", "65GB", 2015, 2488.53],
  ["AD95GB", "95GB", 2850, 3519.75],
  ["AD99", "1.5GB", 119, 146.97],
  ["AD290", "5GB", 348, 429.78],
  ["AD550", "10GB", 660, 815.1],
  ["AD790", "15GB", 948, 1170.78],
  ["AD990", "20GB", 1188, 1467.18],
  ["AT030", "30GB", 1548, 1911.78],
  ["AT040", "40GB", 2028, 2504.58],
  ["AT050", "50GB", 2508, 3097.38],
  ["AT075", "75GB", 3588, 4431.18],
  ["AT100", "100GB", 4668, 5764.98],
  ["AT150", "150GB", 6948, 8580.78],
  ["AT250", "250GB", 11508, 14212.38],
  ["AT400", "400GB", 17988, 22215.18],
  ["AT550", "550GB", 23988, 29625.18],
  ["DR7D", "0.5GB", 46.96, 58, 7],
  ["DR1D", "1GB", 88.26, 109, 10],
  ["DR21D", "1.1GB", 95.55, 118, 21],
  ["DR14D", "1.5GB", 128.74, 158.99, 14],
  ["DR02", "2GB", 161.13, 199, 21],
  ["DR03", "3.5GB", 242.11, 299.01, 30],
  ["DR05", "5GB", 323.08, 399, 30],
  ["DR07", "7GB", 404.05, 499, 30],
  ["DR10", "10GB", 564.37, 697, 30],
  ["DR15", "15GB", 808.91, 999, 30],
  ["DR18", "18.5GB", 970.85, 1199, 30],
  ["1EX", "1.1GB", 120, 148.2, 30],
  ["5EX", "5.5GB", 480, 592.8, 30],
  ["11EX", "11GB", 900, 1111.5, 30],
  ["16EX", "16.5GB", 1200, 1482, 30],
].map(([code, data, price, withTax, days]) => [
  code, data, "N/A", "N/A", "N/A", "N/A", price, price, withTax,
  days ? `${days} Days (1 Time)` : renewal,
]);

const appPackages = [
  ["NFLIX", "3GB", "N/A", "N/A", "Netflix, YouTube, Amazon Prime Video, Iiflix, ZeeS, Sriflix, PeoTV, GO", "N/A", 1799, 1799, 2221.77, renewal],
  ["CMB30", "1GB", "N/A", "N/A", "YouTube, Google, Facebook, WhatsApp, Zoom, Teams, O365, TikTok, Instagram, Spotify, Google Meet, Messenger", "N/A", 874, 874, 1079.39, renewal],
  ["YTCMB", "5GB", "750", "750", "YouTube, WhatsApp, Google Maps (512 MB Daily)", 36.45, 481.99, 518.44, 647.02, renewal],
  ["FBCMB", "5GB", "750", "750", "Facebook, Google Maps, WhatsApp (512 MB Daily)", 36.56, 483.48, 520.04, 649.02, renewal],
  ["SOCMB", "5GB", "750", "750", "TikTok, Instagram, Snapchat, Google Maps, WhatsApp (512 MB Daily)", 36.55, 483.32, 519.87, 648.81, renewal],
  ["TC30", "1GB", "N/A", "N/A", "Non-stop data for TikTok in HD quality", null, 727.99, 727.99, 899.07, renewal],
  ["DSCMA", "40GB", "Unlimited", "1000", "Nonstop access to YouTube, Facebook, WhatsApp, TikTok, Instagram, FB Messenger, Netflix, TikTok, and Apple FaceTime", 33.8, 1255.10, 1255.10, 1598.05, renewal],
];

export const addOnPackages = [
  ...comboPackages,
  ...dataPackages.slice(0, -4),
  ...appPackages.slice(0, 2),
  ...dataPackages.slice(-4),
  ...appPackages.slice(2),
].map(([code, data, voice, sms, apps, acf, bucd, withoutTax, withTax, validity]) => ({
  code, data, voice, sms, apps, acf, bucd, withoutTax, withTax, validity,
}));
