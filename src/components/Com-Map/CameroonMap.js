"use client";

import React, { useRef, useEffect, useState } from "react";
import { MapContainer, GeoJSON, Polygon, Popup, useMap } from "react-leaflet";

import "leaflet/dist/leaflet.css";

// Import GeoJSON data
import cameroonGeoData from "./Cam_GeoData.json";
import arrondissementsData from "./Arrondissements.json";

// MapUpdater component
function MapUpdater({ bounds, zoom, center }) {
const map = useMap();

useEffect(() => {
if (bounds) {
map.fitBounds(bounds, {
padding: [50, 50],
maxZoom: zoom,
});
} else if (center) {
map.setView(center, zoom);
}
}, [bounds, zoom, center, map]);

return null;
}

const CameroonMap = () => {
// State management
const [currentGeoData, setCurrentGeoData] = useState(cameroonGeoData);
const [mapBounds, setMapBounds] = useState(null);
const [mapCenter, setMapCenter] = useState([7.3697, 12.3547]);
const [mapZoom, setMapZoom] = useState(6);
const [mapHistory, setMapHistory] = useState([]);
const [viewLevel, setViewLevel] = useState("country");
const [mapKey, setMapKey] = useState(0);
const [showPolygon, setShowPolygon] = useState(true);
const [analysisData, setAnalysisData] = useState(null);

const mapRef = useRef(null);
const containerRef = useRef(null);

// Fonction pour extraire et convertir les coordonnées du JSON d'analyse
const getPolygonCoordinates = () => {
if (!analysisData?.results?.polygon?.geometry?.coordinates) {
return null;
}
const coords = analysisData.results.polygon.geometry.coordinates[0];
// Convertir de [lng, lat] vers [lat, lng] pour react-leaflet
return coords.map(coord => [coord[1], coord[0]]);
};

const polygonCoordinates = getPolygonCoordinates();

// Style function pour les régions/départements
const style = (feature) => ({
fillColor: "#FFFFFF",
fillOpacity: 0,
color: "#FFFFFF",
weight: 2,
opacity: 1,
dashArray: "3",
});

// Style pour le polygone spécifique
const polygonStyle = {
color: '#3388ff',
fillColor: '#3388ff',
fillOpacity: 0.2,
opacity: 1,
weight: 3
};

// Feature interactions
const onEachFeature = (feature, layer) => {
const regionName = feature.properties.NAME_1;
const departmentName = feature.properties.NAME_2;
const arrondissementName = feature.properties.NAME_3;

let displayName = null;
switch (viewLevel) {
case "country":
displayName = regionName;
break;
case "region":
displayName = departmentName;
break;
case "department":
displayName = arrondissementName;
break;
default:
displayName = null;
break;
}

// Tooltip seulement avec le nom
layer.bindTooltip(`<strong>${displayName}</strong>`, {
permanent: false,
direction: "right",
});

layer.on({
mouseover: (e) => {
const layer = e.target;
layer.setStyle({
weight: 3,
color: "#666",
dashArray: "",
fillOpacity: 0.7,
});
layer.bringToFront();
},
mouseout: (e) => {
const layer = e.target;
layer.setStyle(style(feature));
},
click: async (e) => {
if (viewLevel === "country") {
try {
const regionData = await import(
`./Departements/${regionName}.json`
);
updateMapState(regionData.default, e.target, "region", 8);
} catch (error) {
console.error(`Failed to load data for ${regionName}:`, error);
}
} else if (viewLevel === "region") {
const departmentData = arrondissementsData.features.filter(
(f) => f.properties.NAME_1 === regionName
);

updateMapState(
{ type: "FeatureCollection", features: departmentData },
e.target,
"department",
10
);
} else if (viewLevel === "department") {
const arrondissementData = {
type: "FeatureCollection",
features: [feature],
};
updateMapState(arrondissementData, e.target, "arrondissement", 12);
}
},
});
};

// Update map state
const updateMapState = (newData, layer, newViewLevel, newZoom) => {
if (mapRef.current) {
const currentCenter = mapRef.current.getCenter();
setMapHistory((prev) => [
...prev,
{
data: currentGeoData,
zoom: mapZoom,
viewLevel,
bounds: mapBounds,
center: [currentCenter.lat, currentCenter.lng],
},
]);
setCurrentGeoData(newData);
const bounds = layer.getBounds();
setMapBounds(bounds);
setMapCenter(bounds.getCenter());
setMapZoom(newZoom);
setViewLevel(newViewLevel);
}
};

// Reset to initial state
const resetMap = () => {
setCurrentGeoData(cameroonGeoData);
setMapHistory([]);
setMapBounds(null);
setMapCenter([7.3697, 12.3547]);
setMapZoom(20);
setViewLevel("country");
};

// Toggle polygon visibility
const togglePolygon = () => {
setShowPolygon(!showPolygon);
};

// Cleanup effect
useEffect(() => {
return () => {
if (mapRef.current) {
try {
mapRef.current.remove();
} catch (error) {
console.warn("Map cleanup warning:", error);
}
}
};
}, []);

// Écouter les événements d'analyse d'image
useEffect(() => {
const handleAnalysisProcessed = (event) => {
setAnalysisData(event.detail);
};

// Écouter l'événement global
if (typeof window !== "undefined") {
window.addEventListener("analysis:processed", handleAnalysisProcessed);
}

// Vérifier s'il y a déjà des données dans localStorage
try {
const savedResult = localStorage.getItem("lastProcessResult");
if (savedResult) {
setAnalysisData(JSON.parse(savedResult));
}
} catch (error) {
console.warn("Erreur lors du chargement des données sauvegardées:", error);
}

return () => {
if (typeof window !== "undefined") {
window.removeEventListener("analysis:processed", handleAnalysisProcessed);
}
};
}, []);

// Centrer automatiquement la carte sur le polygone analysé
useEffect(() => {
if (analysisData?.results?.polygon?.centroid && mapRef.current) {
const [lat, lng] = analysisData.results.polygon.centroid;
mapRef.current.setView([lat, lng], 15); // Zoom plus proche pour voir le terrain
}
}, [analysisData]);

return (
<div style={{ position: "relative", height: "100%", width: "100%" }}>
{mapHistory.length > 0 && (
<button
onClick={resetMap}
style={{
position: "absolute",
top: "10px",
left: "150px",
zIndex: 1000,
padding: "10px",
fontSize: "16px",
cursor: "pointer",
backgroundColor: "white",
border: "1px solid #ccc",
borderRadius: "4px",
boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
}}
>
⟳ Reset
</button>
)}


{/* Informations sur le polygone analysé */}
{analysisData?.results && (
<div
style={{
position: "absolute",
top: "70px",
left: "10px",
zIndex: 1000,
padding: "15px",
fontSize: "14px",
backgroundColor: "white",
border: "1px solid #ccc",
borderRadius: "4px",
boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
maxWidth: "300px"
}}
>

</div>
)}
<div ref={containerRef} style={{ height: "100%", width: "100%" }}>
<MapContainer
key={`map-${mapKey}`}
ref={mapRef}
center={mapCenter}
zoom={mapZoom}
style={{ height: "100%", width: "100%" }}
zoomControl={true}
whenCreated={(mapInstance) => {
mapRef.current = mapInstance;
}}
>
<GeoJSON
key={`geojson-${JSON.stringify(currentGeoData)}-${viewLevel}`}
data={currentGeoData}
style={style}
onEachFeature={onEachFeature}
/>
{/* Affichage conditionnel du polygone analysé */}
{/* Affichage conditionnel du polygone analysé */}
{showPolygon && polygonCoordinates && (
  <Polygon
    positions={polygonCoordinates}
    pathOptions={polygonStyle}
  >
    <Popup>
      <div style={{ fontSize: "14px" }}>
        <h4 style={{ margin: "0 0 10px 0", fontSize: "16px" }}>
          Informations du Terrain
        </h4>
        <p><strong>Propriétaire :</strong> {analysisData.results.owner_name}</p>
        <p><strong>Arrondissement :</strong> {analysisData.results.arrondissement_name}</p>
        <p><strong>Département :</strong> {analysisData.results.department_name}</p>
        <p><strong>Superficie :</strong> {analysisData.results.area_value} m²</p>
        <p><strong>Statut :</strong> {analysisData.results.processing_status}</p>
      </div>
    </Popup>
  </Polygon>
)}




<MapUpdater bounds={mapBounds} zoom={mapZoom} center={mapCenter} />
</MapContainer>
</div>
</div>
);
};

export default CameroonMap;