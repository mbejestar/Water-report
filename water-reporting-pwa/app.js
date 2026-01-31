
const BACKEND = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
  ? "http://127.0.0.1:8000"
  : window.location.origin; // change if hosting backend elsewhere

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("backend-url").textContent = BACKEND;

  // Map
  const map = L.map('map').setView([-26.2041, 28.0473], 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19}).addTo(map);
  let marker;
  function setMarker(lat, lng){
    if (marker) map.removeLayer(marker);
    marker = L.marker([lat,lng]).addTo(map);
    document.getElementById('lat').value = lat.toFixed(6);
    document.getElementById('lng').value = lng.toFixed(6);
  }
  map.on('click', e => setMarker(e.latlng.lat, e.latlng.lng));

  document.getElementById('btn-gps').addEventListener('click', () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      map.setView([latitude, longitude], 14);
      setMarker(latitude, longitude);
    }, err => alert("GPS error: " + err.message));
  });

  // severity preview + symptoms JSON
  function computeSeverityPreview(){
    const level = v => ({none:0,mild:1,strong:2})[v] ?? 0;
    const color = document.querySelector('select[name="color"]').value;
    const smell = document.querySelector('select[name="smell"]').value;
    const taste = document.querySelector('select[name="taste"]').value;
    let score = level(color) + level(smell) + level(taste);
    document.querySelectorAll('.symptom:checked').forEach(chk => {
      const w = {nausea:1.0,diarrhea:1.5,vomiting:1.7,skin_irritation:0.8,fever:1.2,headache:0.6}[chk.value] ?? 0.5;
      score += w;
    });
    score = Math.min(10, Math.round(score * 10) / 10);
    const pct = Math.min(100, Math.round((score/10)*100));
    document.getElementById('sev-text').textContent = score.toString();
    document.getElementById('sev-bar').style.width = pct + "%";
  }
  function syncSymptomsJSON(){
    const arr = [];
    document.querySelectorAll('.symptom:checked').forEach(chk => arr.push(chk.value));
    document.getElementById('symptoms').value = JSON.stringify(arr);
    computeSeverityPreview();
  }
  document.querySelectorAll('select[name="color"],select[name="smell"],select[name="taste"]').forEach(el => el.addEventListener('change', computeSeverityPreview));
  document.querySelectorAll('.symptom').forEach(el => el.addEventListener('change', syncSymptomsJSON));
  computeSeverityPreview();

  // Service worker (PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(console.error);
  }

  // Form submit → POST to FastAPI /submit
  const form = document.getElementById('report-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncSymptomsJSON();
    const formData = new FormData(form);
    try {
      const res = await fetch(`${BACKEND}/submit`, { method: 'POST', body: formData });
      if (res.redirected) {
        alert("Thank you. Report submitted.");
        form.reset();
        computeSeverityPreview();
      } else {
        alert("Submitted (check backend).");
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  });
});
