const CACHE_NAME = 'dayone-v43';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './js/config.js',
  './js/storage.js',
  './js/audio.js',
  './js/share.js',
  './js/custom.js',
  './js/stories.js',
  './js/guide.js',
  './app.js',
  './manifest.json',
  './icon.svg',
  './data/a1.js',
  './data/a2.js',
  './data/dev.js',
  './data/audio_map.js',
  './data/stories.js',
  './assets/audio/voices.ogg'
];

const OPTIONAL_ASSETS = [
  './assets/audio/guide/g01.ogg',
  './assets/audio/guide/g02.ogg',
  './assets/audio/guide/g03.ogg',
  './assets/audio/guide/g04.ogg',
  './assets/audio/guide/g05.ogg',
  './assets/audio/guide/g06.ogg',
  './assets/audio/guide/g07.ogg',
  './assets/audio/guide/g08.ogg',
  './assets/audio/guide/g09.ogg',
  './assets/audio/guide/g10.ogg',
  './assets/audio/clips/a1-191.ogg',
  './assets/audio/clips/a1-192.ogg',
  './assets/audio/clips/a1-193.ogg',
  './assets/audio/clips/a1-194.ogg',
  './assets/audio/clips/a1-195.ogg',
  './assets/audio/clips/a1-196.ogg',
  './assets/audio/clips/a1-197.ogg',
  './assets/audio/clips/a1-198.ogg',
  './assets/audio/clips/a1-199.ogg',
  './assets/audio/clips/a1-200.ogg',
  './assets/audio/clips/a1-201.ogg',
  './assets/audio/clips/a1-202.ogg',
  './assets/audio/clips/a1-203.ogg',
  './assets/audio/clips/a1-204.ogg',
  './assets/audio/clips/a1-205.ogg',
  './assets/audio/clips/a1-206.ogg',
  './assets/audio/clips/a1-207.ogg',
  './assets/audio/clips/a1-208.ogg',
  './assets/audio/clips/a1-209.ogg',
  './assets/audio/clips/a1-210.ogg',
  './assets/audio/clips/a2-101.ogg',
  './assets/audio/clips/a2-102.ogg',
  './assets/audio/clips/a2-103.ogg',
  './assets/audio/clips/a2-104.ogg',
  './assets/audio/clips/a2-105.ogg',
  './assets/audio/clips/a2-106.ogg',
  './assets/audio/clips/a2-107.ogg',
  './assets/audio/clips/a2-108.ogg',
  './assets/audio/clips/a2-109.ogg',
  './assets/audio/clips/a2-110.ogg',
  './assets/audio/stories/s01-01.ogg',
  './assets/audio/stories/s01-02.ogg',
  './assets/audio/stories/s01-03.ogg',
  './assets/audio/stories/s01-04.ogg',
  './assets/audio/stories/s01-05.ogg',
  './assets/audio/stories/s01-06.ogg',
  './assets/audio/stories/s01-07.ogg',
  './assets/audio/stories/s01-08.ogg',
  './assets/audio/stories/s01-09.ogg',
  './assets/audio/stories/s01-10.ogg',
  './assets/audio/stories/s01-11.ogg',
  './assets/audio/stories/s01-12.ogg',
  './assets/audio/stories/s01-13.ogg',
  './assets/audio/stories/s01-14.ogg',
  './assets/audio/stories/s01-15.ogg',
  './assets/audio/stories/s01-16.ogg',
  './assets/audio/stories/s01-17.ogg',
  './assets/audio/stories/s01-18.ogg',
  './assets/audio/stories/s02-01.ogg',
  './assets/audio/stories/s02-02.ogg',
  './assets/audio/stories/s02-03.ogg',
  './assets/audio/stories/s02-04.ogg',
  './assets/audio/stories/s02-05.ogg',
  './assets/audio/stories/s02-06.ogg',
  './assets/audio/stories/s02-07.ogg',
  './assets/audio/stories/s02-08.ogg',
  './assets/audio/stories/s02-09.ogg',
  './assets/audio/stories/s02-10.ogg',
  './assets/audio/stories/s02-11.ogg',
  './assets/audio/stories/s02-12.ogg',
  './assets/audio/stories/s02-13.ogg',
  './assets/audio/stories/s02-14.ogg',
  './assets/audio/stories/s02-15.ogg',
  './assets/audio/stories/s02-16.ogg',
  './assets/audio/stories/s02-17.ogg',
  './assets/audio/stories/s02-18.ogg',
  './assets/audio/stories/s03-01.ogg',
  './assets/audio/stories/s03-02.ogg',
  './assets/audio/stories/s03-03.ogg',
  './assets/audio/stories/s03-04.ogg',
  './assets/audio/stories/s03-05.ogg',
  './assets/audio/stories/s03-06.ogg',
  './assets/audio/stories/s03-07.ogg',
  './assets/audio/stories/s03-08.ogg',
  './assets/audio/stories/s03-09.ogg',
  './assets/audio/stories/s03-10.ogg',
  './assets/audio/stories/s03-11.ogg',
  './assets/audio/stories/s03-12.ogg',
  './assets/audio/stories/s03-13.ogg',
  './assets/audio/stories/s03-14.ogg',
  './assets/audio/stories/s03-15.ogg',
  './assets/audio/stories/s03-16.ogg',
  './assets/audio/stories/s03-17.ogg',
  './assets/audio/stories/s03-18.ogg',
  './assets/audio/stories/s04-01.ogg',
  './assets/audio/stories/s04-02.ogg',
  './assets/audio/stories/s04-03.ogg',
  './assets/audio/stories/s04-04.ogg',
  './assets/audio/stories/s04-05.ogg',
  './assets/audio/stories/s04-06.ogg',
  './assets/audio/stories/s04-07.ogg',
  './assets/audio/stories/s04-08.ogg',
  './assets/audio/stories/s04-09.ogg',
  './assets/audio/stories/s04-10.ogg',
  './assets/audio/stories/s04-11.ogg',
  './assets/audio/stories/s04-12.ogg',
  './assets/audio/stories/s04-13.ogg',
  './assets/audio/stories/s04-14.ogg',
  './assets/audio/stories/s04-15.ogg',
  './assets/audio/stories/s04-16.ogg',
  './assets/audio/stories/s04-17.ogg',
  './assets/audio/stories/s04-18.ogg',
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
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      Promise.allSettled(OPTIONAL_ASSETS.map((url) => cache.add(url)));
    })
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
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          if (event.request.mode === 'navigate') {
            return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
          }
          return Response.error();
        });
    })
  );
});
