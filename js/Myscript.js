const center = [25.58512, -103.495814];
const zoom = 15;

const popup = document.querySelector(".popup");
const inputlatitude = document.querySelector(".latitude");
const intputlongitude = document.querySelector(".longitude");
const inputlocation = document.querySelector(".location");
const buttononCancel = document.querySelector(".Cancel");
const buttononSave = document.querySelector(".Save");

const map = L.map("map").setView(center, zoom);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const supaBaseUrl = "https://vbhvdyekbbthsigwzxac.supabase.co";
const supaBaseKey = "sb_publishable_KKnUXXZJRflh-e7fFOC-0A_ZKuq7rzg";
const supabaseClient = window.supabase.createClient(supaBaseUrl, supaBaseKey);

let clickMarker = null;

map.on("click", async (e) => {
  const { lat, lng } = e.latlng;

  inputlatitude.value = lat;
  intputlongitude.value = lng;

  popup.showModal();

  if (clickMarker) {
    map.removeLayer(clickMarker);
  }

  clickMarker = L.marker([lat, lng])
    .addTo(map)
    .bindPopup(`Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}`);

  clickMarker.openPopup();
});

buttononCancel.addEventListener("click", (e) => {
  e.preventDefault();
  popup.close();
});
buttononSave.addEventListener("click", async (e) => {
  e.preventDefault();

  const nuevaUbicacion = {
    latitude: inputlatitude.value,
    longitude: intputlongitude.value,
    location_name: inputlocation.value,
  };

  // Insertamos en Supabase
  const { error } = await supabaseClient
    .from("Cordinates")
    .insert([nuevaUbicacion]);

  if (!error) {
    alert("¡Ubicación guardada con éxito!");
    popup.close();
    location.reload();
  } else {
    console.error("Error al guardar en Supabase:", error);
    alert("Hubo un problema al guardar la ubicación.");
  }
});
async function CagarIconosIniciar() {
  const { data, error } = await supabaseClient.from("Cordinates").select("*");

  if (error) {
    console.error("Error al descargar de Supabase:", error);
    return;
  }

  if (data) {
    data.forEach((renglon) => {
      L.marker([renglon.latitude, renglon.longitude])
        .addTo(map)

        .bindTooltip(renglon.location_name, {
          permanent: true,
          className: "my-permanet-label",
          offset: [0, 0],
        });
    });
  }
}

CagarIconosIniciar();
