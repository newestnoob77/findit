// The map page that runs inside a WebView (phone) or an iframe (web): MapLibre with the brand book's Clear style
// over OpenFreeMap tiles. The app drives it with window.onApp({type, value}); it answers with send({type, ...}).
// Keep this script free of backticks and dollar-brace: it lives inside a template literal.
const STYLE_JS = `
var T = {bg:'#F1F2F4', park:'#D3E9C8', water:'#A9D6EE', bldg:'#E7E9EC', casing:'#DADEE4', road:'#FFFFFF', majorCasing:'#D0D5DC', rail:'#23A2A2', label:'#69707B', halo:'#FFFFFF', place:'#3C424C', waterText:'#3F7896'};
var cls = function (c) { return ['in', ['get', 'class'], ['literal', c]]; };
var zw = function (a, b) { return ['interpolate', ['exponential', 1.6], ['zoom'], 13, a * 0.5, 15, a, 18, b]; };
var label = ['coalesce', ['get', 'name:en'], ['get', 'name']]; // not "name": that is window.name, which turns it into a string
var L = [
  {id:'bg', type:'background', paint:{'background-color':T.bg}},
  {id:'park', type:'fill', source:'s', 'source-layer':'park', paint:{'fill-color':T.park}},
  {id:'landcover', type:'fill', source:'s', 'source-layer':'landcover', filter:cls(['grass','wood','wetland','farmland','scrub']), paint:{'fill-color':T.park}},
  {id:'landuse', type:'fill', source:'s', 'source-layer':'landuse', filter:cls(['stadium','pitch','cemetery','park','grass']), paint:{'fill-color':T.park}},
  {id:'water', type:'fill', source:'s', 'source-layer':'water', paint:{'fill-color':T.water}},
  {id:'waterway', type:'line', source:'s', 'source-layer':'waterway', paint:{'line-color':T.water, 'line-width':2}},
  {id:'bldg', type:'fill', source:'s', 'source-layer':'building', minzoom:14, paint:{'fill-color':T.bldg}},
  {id:'minor-case', type:'line', source:'s', 'source-layer':'transportation', filter:cls(['minor','service','tertiary']), layout:{'line-cap':'round','line-join':'round'}, paint:{'line-color':T.casing, 'line-width':zw(3.5,15)}},
  {id:'major-case', type:'line', source:'s', 'source-layer':'transportation', filter:cls(['secondary','primary','trunk','motorway']), layout:{'line-cap':'round','line-join':'round'}, paint:{'line-color':T.majorCasing, 'line-width':zw(6.5,23)}},
  {id:'minor', type:'line', source:'s', 'source-layer':'transportation', filter:cls(['minor','service','tertiary']), layout:{'line-cap':'round','line-join':'round'}, paint:{'line-color':T.road, 'line-width':zw(2.5,13)}},
  {id:'major', type:'line', source:'s', 'source-layer':'transportation', filter:cls(['secondary','primary','trunk','motorway']), layout:{'line-cap':'round','line-join':'round'}, paint:{'line-color':T.road, 'line-width':zw(5,20)}},
  {id:'train', type:'line', source:'s', 'source-layer':'transportation', filter:cls(['rail']), paint:{'line-color':T.label, 'line-opacity':0.35, 'line-width':1.5}},
  {id:'metro', type:'line', source:'s', 'source-layer':'transportation', filter:cls(['transit']), paint:{'line-color':T.rail, 'line-width':2.5, 'line-dasharray':[3,2]}},
  {id:'water-name', type:'symbol', source:'s', 'source-layer':'water_name', layout:{'text-field':label, 'text-font':['Noto Sans Italic'], 'text-size':12}, paint:{'text-color':T.waterText, 'text-halo-color':T.water, 'text-halo-width':1}},
  {id:'road-name', type:'symbol', source:'s', 'source-layer':'transportation_name', minzoom:14, filter:cls(['primary','secondary','trunk','tertiary','minor']), layout:{'symbol-placement':'line', 'text-field':label, 'text-font':['Noto Sans Regular'], 'text-size':11}, paint:{'text-color':T.label, 'text-halo-color':T.halo, 'text-halo-width':2}},
  {id:'place', type:'symbol', source:'s', 'source-layer':'place', filter:cls(['suburb','neighbourhood','quarter','town','city']), layout:{'text-field':label, 'text-font':['Noto Sans Bold'], 'text-size':12, 'text-letter-spacing':0.06}, paint:{'text-color':T.place, 'text-halo-color':T.halo, 'text-halo-width':2}}
];
var STYLE = {version:8, glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sources:{s:{type:'vector', url:'https://tiles.openfreemap.org/planet', attribution:'&copy; OpenFreeMap &copy; OpenMapTiles &copy; OpenStreetMap contributors'}}, layers:L};
`;

const APP_JS = `
var send = function (m) {
  var s = JSON.stringify(m);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); else parent.postMessage({findit: s}, '*');
};
var map = new maplibregl.Map({container:'map', style:STYLE, center:[76.283, 9.979], zoom:14.5, attributionControl:false, dragRotate:false, pitchWithRotate:false, fadeDuration:0});
map.touchZoomRotate.disableRotation();
map.addControl(new maplibregl.AttributionControl({compact:true}), 'bottom-left');

var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var SIG = {offer:'#C2410C', live:'#BE185D', 'new':'#5B3CFF', sight:'#0C6B63'};

// Photo pins, keyed by id. A pin is rebuilt only when what it shows changes.
var pins = {};
function pinHtml(p) {
  return '<img src="' + esc(p.photo) + '" alt="">' + (p.badge ? '<i style="background:' + (SIG[p.signal] || '#1A1D23') + '">' + esc(p.badge) + '</i>' : '');
}
function setPins(list) {
  var keep = {};
  (list || []).forEach(function (p) {
    keep[p.id] = true;
    var key = JSON.stringify(p);
    var cur = pins[p.id];
    if (cur && cur.key === key) return;
    if (cur) cur.marker.remove();
    var e = el('div', 'pin' + (p.mine ? ' mine' : ''), pinHtml(p));
    e.addEventListener('click', function (ev) { ev.stopPropagation(); send({type:'pin', id:p.id}); });
    pins[p.id] = {key:key, el:e, marker:new maplibregl.Marker({element:e}).setLngLat([p.lng, p.lat]).addTo(map)};
  });
  Object.keys(pins).forEach(function (id) { if (!keep[id]) { pins[id].marker.remove(); delete pins[id]; } });
  setFocus(focusId);
  tidy();
}
var focusId = null;
function setFocus(id) {
  focusId = id;
  Object.keys(pins).forEach(function (k) { pins[k].el.classList.toggle('on', k === id); pins[k].el.classList.toggle('dim', !!id && k !== id); });
}
// Where pins crowd together, a label that would cover another label or photo stays hidden until you zoom in.
function tidy() {
  var all = Object.keys(pins).map(function (id) { return pins[id].el; });
  var taken = all.map(function (e) { return {el:e, r:e.getBoundingClientRect()}; });
  all.forEach(function (e) {
    var i = e.querySelector('i');
    if (!i) return;
    var r = i.getBoundingClientRect();
    var hit = taken.some(function (t) { return t.el !== e && r.left < t.r.right && r.right > t.r.left && r.top < t.r.bottom && r.bottom > t.r.top; });
    e.classList.toggle('quiet', hit);
    if (!hit) taken.push({el:e, r:r});
  });
}

var me = null;
function setMe(p) {
  if (!p) { if (me) { me.remove(); me = null; } return; }
  if (!me) me = new maplibregl.Marker({element:el('div', 'me', '<span class="halo"></span><span class="dot"></span>')}).setLngLat([p.lng, p.lat]).addTo(map);
  else me.setLngLat([p.lng, p.lat]);
}

var EMPTY = {type:'FeatureCollection', features:[]};
function setRoute(coords) {
  if (!map.getSource('route')) return;
  map.getSource('route').setData(coords && coords.length > 1 ? {type:'Feature', geometry:{type:'LineString', coordinates:coords}} : EMPTY);
}

function setInteractive(on) {
  ['dragPan', 'scrollZoom', 'boxZoom', 'doubleClickZoom', 'touchZoomRotate', 'keyboard'].forEach(function (k) { on === false ? map[k].disable() : map[k].enable(); });
}

var H = {
  view: function (v) { if (v) map.jumpTo({center:[v.lng, v.lat], zoom:v.zoom || map.getZoom()}); },
  fly: function (v) { if (v) map.easeTo({center:[v.lng, v.lat], zoom:v.zoom || map.getZoom(), duration:600}); },
  fit: function (f) {
    if (!f || !f.points || f.points.length < 2) return;
    var b = new maplibregl.LngLatBounds(f.points[0], f.points[0]);
    f.points.forEach(function (p) { b.extend(p); });
    map.fitBounds(b, {padding:f.padding || 60, maxZoom:f.maxZoom || 17, duration:f.ms || 0});
  },
  pins: setPins, focus: setFocus, me: setMe, route: setRoute,
  foot: function (px) { document.querySelector('.maplibregl-ctrl-bottom-left').style.bottom = (px || 0) + 'px'; }, // keeps the map credit above the tab bar
  interactive: setInteractive
};
window.onApp = function (m) { try { if (H[m.type]) H[m.type](m.value); } catch (e) { send({type:'error', message:String(e)}); } };

map.on('load', function () {
  map.addSource('route', {type:'geojson', data:EMPTY});
  map.addLayer({id:'route-case', type:'line', source:'route', layout:{'line-cap':'round', 'line-join':'round'}, paint:{'line-color':'#FFFFFF', 'line-width':9}});
  map.addLayer({id:'route', type:'line', source:'route', layout:{'line-cap':'round', 'line-join':'round'}, paint:{'line-color':'#5B3CFF', 'line-width':5.5}});
  var attrib = document.querySelector('.maplibregl-ctrl-attrib'); // start folded to the (i) button; tap it to read
  if (attrib) attrib.classList.remove('maplibregl-compact-show');
  map.on('moveend', function () { tidy(); var c = map.getCenter(); send({type:'move', lat:c.lat, lng:c.lng, zoom:map.getZoom()}); });
  map.on('click', function () { send({type:'tap'}); });
  send({type:'ready'});
});
map.on('error', function (e) { send({type:'error', message:String(e && e.error && e.error.message || e)}); });
`;

const CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:#F1F2F4;-webkit-tap-highlight-color:transparent;font-family:'Instrument Sans',system-ui,sans-serif}
#map{position:absolute;inset:0}
.maplibregl-ctrl-attrib{font-size:10px}
.pin{width:46px;height:46px;border-radius:50%;background:#fff;border:3px solid #fff;box-shadow:0 4px 14px rgba(26,29,35,.28);cursor:pointer;transition:width .28s cubic-bezier(.3,1.4,.5,1),height .28s cubic-bezier(.3,1.4,.5,1)}
.pin img{transition:opacity .28s;width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
.pin i{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);font:700 11px/17px 'Instrument Sans',system-ui,sans-serif;font-style:normal;white-space:nowrap;padding:0 7px;border-radius:999px;color:#fff;border:2px solid #fff;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.pin.mine{width:34px;height:34px;border:2.5px solid #5B3CFF}
.pin.on{width:66px;height:66px;z-index:2}
.pin.dim img,.pin.dim i{opacity:.4}
.pin.quiet i{visibility:hidden}
.me{width:44px;height:44px;display:grid;place-items:center;pointer-events:none}
.me .halo{position:absolute;inset:0;border-radius:50%;background:rgba(91,60,255,.16);animation:pulse 2.4s ease-out infinite}
.me .dot{width:16px;height:16px;border-radius:50%;background:#5B3CFF;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);position:relative}
@keyframes pulse{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.4);opacity:0}}
@media (prefers-reduced-motion:reduce){.me .halo{animation:none}.pin,.pin img{transition:none}}
`;

export const MAP_HTML = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600;700&display=swap">
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>${CSS}</style></head><body><div id="map"></div>
<script>${STYLE_JS}${APP_JS}</script></body></html>`;
