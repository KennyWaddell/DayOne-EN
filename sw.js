const CACHE_NAME = 'dayone-v26';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './js/config.js',
  './js/storage.js',
  './js/audio.js',
  './js/share.js',
  './js/custom.js',
  './app.js',
  './manifest.json',
  './icon.svg',
  './data/a1.js',
  './data/a2.js',
  './data/dev.js',
  './data/audio_map.js',
  './assets/audio/voices.ogg',
  './assets/icons/apple.svg',
  './assets/icons/books.svg',
  './assets/icons/briefcase.svg',
  './assets/icons/burger.svg',
  './assets/icons/bus.svg',
  './assets/icons/cake.svg',
  './assets/icons/calendar.svg',
  './assets/icons/car.svg',
  './assets/icons/clock.svg',
  './assets/icons/coffee.svg',
  './assets/icons/dog.svg',
  './assets/icons/drink.svg',
  './assets/icons/globe.svg',
  './assets/icons/handshake.svg',
  './assets/icons/house.svg',
  './assets/icons/id-card.svg',
  './assets/icons/key.svg',
  './assets/icons/money.svg',
  './assets/icons/moon.svg',
  './assets/icons/movie.svg',
  './assets/icons/no-entry.svg',
  './assets/icons/phone.svg',
  './assets/icons/plane.svg',
  './assets/icons/pray.svg',
  './assets/icons/question.svg',
  './assets/icons/rain.svg',
  './assets/icons/restaurant.svg',
  './assets/icons/shirt.svg',
  './assets/icons/shopping.svg',
  './assets/icons/smile.svg',
  './assets/icons/speech.svg',
  './assets/icons/stethoscope.svg',
  './assets/icons/sun.svg',
  './assets/icons/sunrise.svg',
  './assets/icons/trophy.svg',
  './assets/icons/wave.svg',
  './assets/scenes/bike.svg',
  './assets/scenes/birthday.svg',
  './assets/scenes/book.svg',
  './assets/scenes/bug.svg',
  './assets/scenes/calendar.svg',
  './assets/scenes/card.svg',
  './assets/scenes/car.svg',
  './assets/scenes/celebration.svg',
  './assets/scenes/chat.svg',
  './assets/scenes/code.svg',
  './assets/scenes/coding.svg',
  './assets/scenes/coffee.svg',
  './assets/scenes/database.svg',
  './assets/scenes/dev.svg',
  './assets/scenes/doctor.svg',
  './assets/scenes/family.svg',
  './assets/scenes/gift.svg',
  './assets/scenes/hello.svg',
  './assets/scenes/home.svg',
  './assets/scenes/houses.svg',
  './assets/scenes/mail.svg',
  './assets/scenes/map.svg',
  './assets/scenes/movie.svg',
  './assets/scenes/music.svg',
  './assets/scenes/pet.svg',
  './assets/scenes/phone.svg',
  './assets/scenes/profile.svg',
  './assets/scenes/questions.svg',
  './assets/scenes/server.svg',
  './assets/scenes/shopping.svg',
  './assets/scenes/sleep.svg',
  './assets/scenes/study.svg',
  './assets/scenes/sunny.svg',
  './assets/scenes/time.svg',
  './assets/scenes/travel.svg',
  './assets/scenes/wallet.svg',
  './assets/scenes/weather.svg',
  './assets/scenes/winners.svg',
  './assets/scenes/work.svg',
  './assets/scenes/workout.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(async () => {
        if (event.request.mode === 'navigate') {
          return (await caches.match('./index.html')) || Response.error();
        }
        return Response.error();
      });
    })
  );
});
