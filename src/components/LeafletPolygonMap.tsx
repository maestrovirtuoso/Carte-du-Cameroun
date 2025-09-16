// Fichier: /components/LeafletPolygonMap.jsx ou .js
"use client";

import React, { useEffect, useRef } from 'react';

const LeafletPolygonMap = ({ 
  coordinates = [
    [11.599775887849335, 3.9915300998418504],
    [11.599931184680232, 3.991457821318175],
    [11.599866099504329, 3.991316788467999],
    [11.599735298636295, 3.9913776651149115],
    [11.599722156106091, 3.991413667401851],
    [11.599775887849335, 3.9915300998418504]
  ],
  polygonColor = '#3388ff',
  polygonFillColor = '#3388ff',
  polygonOpacity = 10,
  polygonFillOpacity = 0.2,
  mapHeight = '500px',
  zoomLevel = 1000
}) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    const loadLeaflet = async () => {
      // Chargement du CSS Leaflet
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
        document.head.appendChild(link);
      }

      // Chargement du JS Leaflet
      if (!window.L) {
        await new Promise((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
          script.onload = resolve;
          document.head.appendChild(script);
        });
      }

      // Initialisation de la carte
      if (mapContainerRef.current && !mapRef.current) {
        // Calculer le centre du polygone
        const lats = coordinates.map(coord => coord[0]);
        const lngs = coordinates.map(coord => coord[1]);
        const centerLat = (Math.max(...lats) + Math.min(...lats)) / 2;
        const centerLng = (Math.max(...lngs) + Math.min(...lngs)) / 2;

        // Créer la carte
        mapRef.current = window.L.map(mapContainerRef.current).setView([centerLat, centerLng], zoomLevel);

        // Ajouter le layer de tuiles
      

        // Convertir les coordonnées [lng, lat] en [lat, lng] pour Leaflet
        const leafletCoords = coordinates.map(coord => [coord[1], coord[0]]);

        // Créer le polygone
        const polygon = window.L.polygon(leafletCoords, {
          color: polygonColor,
          fillColor: polygonFillColor,
          fillOpacity: polygonFillOpacity,
          opacity: polygonOpacity,
          weight: 10
        }).addTo(mapRef.current);

        // Ajuster la vue pour inclure tout le polygone
        mapRef.current.fitBounds(polygon.getBounds(), { padding: [20, 20] });
      }
    };

    loadLeaflet();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [coordinates, polygonColor, polygonFillColor, polygonOpacity, polygonFillOpacity, zoomLevel]);

  return (
    <div 
      ref={mapContainerRef}
      style={{ 
        height: mapHeight, 
        width: '100%'
      }}
    />
  );
};

// IMPORTANT: Export par défaut
export default LeafletPolygonMap;

// OU si vous préférez l'export nommé, utilisez:
// export { LeafletPolygonMap };
// Et dans votre page: import { LeafletPolygonMap } from "@/components/LeafletPolygonMap"