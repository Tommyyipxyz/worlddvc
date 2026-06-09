// Deterministic generator: 224 members, 24 countries, city-marked with IANA timezones.
import { writeFileSync } from "fs";

let seed = 20260610;
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
function pick(arr) {
  return arr[Math.floor(rnd() * arr.length)];
}

// 24 countries, 46 cities — real coords + IANA tz
const WORLD = [
  ["US", "United States", [["New York", 40.7128, -74.006, "America/New_York"], ["Los Angeles", 34.0522, -118.2437, "America/Los_Angeles"], ["Miami", 25.7617, -80.1918, "America/New_York"]]],
  ["CA", "Canada", [["Toronto", 43.6532, -79.3832, "America/Toronto"], ["Vancouver", 49.2827, -123.1207, "America/Vancouver"]]],
  ["MX", "Mexico", [["Mexico City", 19.4326, -99.1332, "America/Mexico_City"]]],
  ["BR", "Brazil", [["São Paulo", -23.5505, -46.6333, "America/Sao_Paulo"], ["Rio de Janeiro", -22.9068, -43.1729, "America/Sao_Paulo"]]],
  ["AR", "Argentina", [["Buenos Aires", -34.6037, -58.3816, "America/Argentina/Buenos_Aires"]]],
  ["CO", "Colombia", [["Medellín", 6.2442, -75.5812, "America/Bogota"]]],
  ["GB", "United Kingdom", [["London", 51.5074, -0.1278, "Europe/London"], ["Manchester", 53.4808, -2.2426, "Europe/London"]]],
  ["NL", "Netherlands", [["Amsterdam", 52.3676, 4.9041, "Europe/Amsterdam"], ["Rotterdam", 51.9244, 4.4777, "Europe/Amsterdam"]]],
  ["DE", "Germany", [["Berlin", 52.52, 13.405, "Europe/Berlin"], ["Munich", 48.1351, 11.582, "Europe/Berlin"]]],
  ["FR", "France", [["Paris", 48.8566, 2.3522, "Europe/Paris"]]],
  ["ES", "Spain", [["Barcelona", 41.3851, 2.1734, "Europe/Madrid"], ["Madrid", 40.4168, -3.7038, "Europe/Madrid"]]],
  ["IT", "Italy", [["Milan", 45.4642, 9.19, "Europe/Rome"]]],
  ["PT", "Portugal", [["Lisbon", 38.7223, -9.1393, "Europe/Lisbon"]]],
  ["SE", "Sweden", [["Stockholm", 59.3293, 18.0686, "Europe/Stockholm"]]],
  ["PL", "Poland", [["Warsaw", 52.2297, 21.0122, "Europe/Warsaw"]]],
  ["NG", "Nigeria", [["Lagos", 6.5244, 3.3792, "Africa/Lagos"]]],
  ["ZA", "South Africa", [["Cape Town", -33.9249, 18.4241, "Africa/Johannesburg"], ["Johannesburg", -26.2041, 28.0473, "Africa/Johannesburg"]]],
  ["EG", "Egypt", [["Cairo", 30.0444, 31.2357, "Africa/Cairo"]]],
  ["AE", "UAE", [["Dubai", 25.2048, 55.2708, "Asia/Dubai"]]],
  ["IN", "India", [["Bengaluru", 12.9716, 77.5946, "Asia/Kolkata"], ["Mumbai", 19.076, 72.8777, "Asia/Kolkata"]]],
  ["SG", "Singapore", [["Singapore", 1.3521, 103.8198, "Asia/Singapore"]]],
  ["JP", "Japan", [["Tokyo", 35.6762, 139.6503, "Asia/Tokyo"], ["Osaka", 34.6937, 135.5023, "Asia/Tokyo"]]],
  ["KR", "South Korea", [["Seoul", 37.5665, 126.978, "Asia/Seoul"]]],
  ["AU", "Australia", [["Sydney", -33.8688, 151.2093, "Australia/Sydney"], ["Melbourne", -37.8136, 144.9631, "Australia/Melbourne"]]],
];

const ADJ = ["Nova", "Turbo", "Quantum", "Golden", "Cyber", "Hyper", "Lunar", "Solar", "Neon", "Alpha", "Vibe", "Pixel", "Crypto", "Sonic", "Astro", "Mega", "Ultra", "Zen", "Flux", "Prime", "Stellar", "Magnet", "Rocket", "Echo", "Blaze", "Drift", "Karma", "Mint", "Onyx", "Plasma"];
const NOUN = ["Pips", "Stack", "Forge", "Hustle", "Coder", "Loop", "Byte", "Ship", "Grind", "Wave", "Spark", "Mode", "Flow", "Craft", "Quest", "Pulse", "Vault", "Sprint", "Glide", "Surge", "Nomad", "Smith", "Pilot", "Rider", "Maker", "Wizard", "Falcon", "Tiger", "Wolf", "Fox"];

const cities = [];
for (const [code, country, cs] of WORLD) {
  for (const [city, lat, lng, tz] of cs) {
    cities.push({ code, country, city, lat, lng, tz });
  }
}

const used = new Set();
const members = [];
let id = 1;

// Guarantee every city gets at least 2 members, then distribute the rest
const baseline = [];
for (const c of cities) baseline.push(c, c);
while (baseline.length < 224) baseline.push(pick(cities));

for (const c of baseline) {
  let handle;
  do {
    handle = `${pick(ADJ)}${pick(NOUN)}${rnd() < 0.45 ? Math.floor(rnd() * 99) : ""}`;
  } while (used.has(handle));
  used.add(handle);
  members.push({
    id: id++,
    handle,
    type: rnd() < 0.6 ? "vibe_coder" : "student",
    country: c.country,
    country_code: c.code,
    city: c.city,
    lat: c.lat,
    lng: c.lng,
    tz: c.tz,
  });
}

const out = { generated: new Date().toISOString().slice(0, 10), members };
writeFileSync("lib/members.json", JSON.stringify(out, null, 1));

const nCountries = new Set(members.map((m) => m.country_code)).size;
const nCities = new Set(members.map((m) => m.city)).size;
const coders = members.filter((m) => m.type === "vibe_coder").length;
console.log(`members=${members.length} countries=${nCountries} cities=${nCities} vibe_coders=${coders} students=${members.length - coders}`);
