// --- MapController.js ---
// Classe qui gère la carte Leaflet et les marqueurs d'avions

import L from 'leaflet';
// on importe l'image de l'avion qu'on va utiliser comme icône
import airplaneIcon from '../images/7893979.png';

export class MapController {
  constructor(elementId) {
    // on stocke les propriétés de la carte
    this.map = null; // la carte leaflet
    this.markersLayer = null; // le groupe qui contient tous les marqueurs
    this.elementId = elementId; // l'id de la div de la carte
    
    // on va stocker notre icône personnalisée
    this.planeIcon = null; // icône pour tous les avions
  }

  // initialise la carte au démarrage
  init() {
    // on crée la carte centrée sur Paris avec un zoom de 5
    this.map = L.map(this.elementId).setView([48.86, 2.35], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
    this.markersLayer = L.layerGroup().addTo(this.map);
    
    // on crée l'icône pour les avions
    this.planeIcon = L.icon({
      iconUrl: airplaneIcon, // l'image de l'avion
      iconSize: [32, 32], // taille de l'icône
      iconAnchor: [16, 16], // point d'ancrage au centre
      popupAnchor: [0, -16], // où le tooltip apparaît
      className: 'plane-icon' // classe CSS pour appliquer le style
    });
  }

  // ajoute les marqueurs pour tous les avions sur la carte
  addMarkers(aircrafts, onClickCallback) {
    // on efface tous les anciens marqueurs de la carte
    this.markersLayer.clearLayers();

    // pour chaque avion on crée un marqueur avec l'icône d'avion
    aircrafts.forEach(aircraft => {
      // on crée un marqueur à la position de l'avion
      const marker = L.marker([aircraft.lat, aircraft.lon], {
        icon: this.planeIcon, // on utilise l'icône
        rotationAngle: aircraft.heading || 0 // rotation selon le cap de l'avion
      });
      
      // quand on passe la souris sur l'avion on voit son nom
      marker.bindTooltip(aircraft.getDisplayName());
      // quand on clique sur le marqueur on appelle la fonction de callback
      marker.on('click', () => onClickCallback(aircraft));
      // on ajoute le marqueur au groupe sur la carte
      marker.addTo(this.markersLayer);
    });
  }

  // centre la carte sur une position spécifique
  focusOn(lat, lon) {
    // si pas de coordonnées on fait rien
    if (!lat || !lon) return;

    // on centre la carte sur cette position avec un zoom de 7
    this.map.setView([lat, lon], 7);
  }
}