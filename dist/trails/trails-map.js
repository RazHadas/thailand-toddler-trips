'use strict';
(function () {
  var el = document.getElementById('trailmap');
  if (!el || typeof L === 'undefined') return;
  var he = document.documentElement.lang === 'he';
  var T = he ? {
    card: 'לכרטיס המסלול', gmaps: 'נקודת התחלה ב-Google Maps',
    green: '🟢 קו מסלול מלא בקובץ GPX', yellow: '🟡 נקודת התחלה בלבד',
    fail: 'המפה לא נטענה — בדקו חיבור לאינטרנט. כל המסלולים מופיעים בכרטיסים למטה.'
  } : {
    card: 'Trail card', gmaps: 'Trailhead in Google Maps',
    green: '🟢 Full track GPX', yellow: '🟡 Trailhead only',
    fail: 'The map did not load — check your connection. All trails are listed in the cards below.'
  };

  var map = L.map('trailmap', { scrollWheelZoom: false }).setView([12.5683, 99.9577], 9);
  var tilesLoaded = false;
  var tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  });
  tiles.on('tileload', function () { tilesLoaded = true; });
  tiles.addTo(map);
  setTimeout(function () {
    if (!tilesLoaded) {
      var note = document.getElementById('map-fallback');
      if (note) { note.textContent = T.fail; note.style.display = ''; }
    }
  }, 8000);

  function pin(color, n) {
    return L.divIcon({
      className: 'trail-pin-wrap',
      html: '<span class="trail-pin" style="background:' + color + '">' + n + '</span>',
      iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12]
    });
  }

  var layersByCard = {};
  var bounds = [];

  function popupHtml(name, doc, id, gmUrl) {
    var d = document.createElement('div');
    var b = document.createElement('b'); b.textContent = name; d.appendChild(b);
    d.appendChild(document.createElement('br'));
    d.appendChild(document.createTextNode(doc === 'green' ? T.green : T.yellow));
    d.appendChild(document.createElement('br'));
    var a = document.createElement('a'); a.href = '#' + id; a.textContent = T.card; d.appendChild(a);
    if (gmUrl) {
      d.appendChild(document.createTextNode(' · '));
      var g = document.createElement('a');
      g.href = gmUrl; g.target = '_blank'; g.rel = 'noopener'; g.textContent = T.gmaps;
      d.appendChild(g);
    }
    return d;
  }

  function simplify(pts, max) {
    if (pts.length <= max) return pts;
    var step = Math.ceil(pts.length / max), out = [];
    for (var i = 0; i < pts.length; i += step) out.push(pts[i]);
    if (out[out.length - 1] !== pts[pts.length - 1]) out.push(pts[pts.length - 1]);
    return out;
  }

  document.querySelectorAll('.card').forEach(function (card) {
    var doc = card.dataset.doc;
    if (doc === 'red') return;
    var gm = card.querySelector('a[href*="google.com/maps"]');
    if (!gm) return;
    var m = /query=([\d.]+),([\d.]+)/.exec(gm.href);
    if (!m) return;
    var lat = parseFloat(m[1]), lon = parseFloat(m[2]);
    var num = card.id.replace('trail-', '');
    var name = card.querySelector('h3').textContent;
    var group = L.layerGroup();
    var marker = L.marker([lat, lon], {
      icon: pin(doc === 'green' ? '#1e9e62' : '#e8a33d', num), title: name
    }).bindPopup(popupHtml(name, doc, card.id, gm.href));
    marker.addTo(group);
    group.addTo(map);
    layersByCard[card.id] = group;
    bounds.push([lat, lon]);

    if (doc === 'green') {
      var gpxLink = card.querySelector('a[href$=".gpx"]');
      if (gpxLink) {
        fetch(gpxLink.href).then(function (r) { return r.text(); }).then(function (text) {
          var xml = new DOMParser().parseFromString(text, 'text/xml');
          var segs = xml.getElementsByTagName('trkseg');
          for (var s = 0; s < segs.length; s++) {
            var pts = [], nodes = segs[s].getElementsByTagName('trkpt');
            for (var i = 0; i < nodes.length; i++) {
              pts.push([parseFloat(nodes[i].getAttribute('lat')), parseFloat(nodes[i].getAttribute('lon'))]);
            }
            if (pts.length > 1) {
              L.polyline(simplify(pts, 500), { color: '#1e9e62', weight: 3, opacity: 0.85 })
                .bindPopup(popupHtml(name, doc, card.id, gm.href))
                .addTo(group);
            }
          }
        }).catch(function () { /* marker still shows */ });
      }
    }
  });

  if (bounds.length) map.fitBounds(bounds, { padding: [24, 24] });

  function syncFilters() {
    Object.keys(layersByCard).forEach(function (id) {
      var card = document.getElementById(id);
      var show = card && card.style.display !== 'none';
      var group = layersByCard[id];
      if (show && !map.hasLayer(group)) group.addTo(map);
      if (!show && map.hasLayer(group)) map.removeLayer(group);
    });
  }
  document.addEventListener('trails-filtered', syncFilters);
})();
