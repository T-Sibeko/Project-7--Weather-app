const CACHE_NAME = "atmosphere-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./api.js",
    "./ui.js",
    "./app.js",
    "./config.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

self.addEventListener("install", event => {event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(APP_FILES);
        })
    );

    self.skipWaiting();
});


self.addEventListener("activate", event => {

event.waitUntil(
    caches.keys().then(keys => {return Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));

}
)
);

    self.clients.claim();
});


self.addEventListener("fetch", event => {const request = event.request;
    const url = new URL(request.url);

    
    if (url.origin !== self.location.origin) return;


    if (request.method !== "GET") return;

    event.respondWith(fetch(request).then(response => {

    if (response.ok) {const responseCopy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, responseCopy);
                    });

                }

                return response;

            }).catch(async () => {const cachedResponse = await caches.match(request);

                if (cachedResponse) {return cachedResponse;}

                if (request.mode === "navigate") {return caches.match("./index.html");
                }

return new Response("You are currently offline.", {status: 503,headers: {"Content-Type": "text/plain"
                    }
                });

            })
    );

});