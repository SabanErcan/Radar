// --- app.js ---
// Application principale qui coordonne tout 

import { ApiService } from './ApiService.js';
import { MapController } from './MapController.js';
import { AircraftList } from './AircraftList.js';
import { DetailsPanel } from './DetailsPanel.js';

class App {
  constructor() {
    // on crée tous les contrôleurs dont on a besoin
    this.mapController = new MapController('map'); // pour gérer la carte
    this.aircraftList = new AircraftList('aircraft-list', 'result-count'); // pour la liste
    this.detailsPanel = new DetailsPanel('aircraft-details'); // pour les détails
    
    // on stocke les données
    this.allAircrafts = []; // tous les avions trouvés
    this.currentAircraft = null; // l'avion sélectionné actuellement
  }

  // lance l'application au démarrage
  init() {
    // on initialise la carte
    this.mapController.init();
    // on configure le formulaire de recherche
    this.setupSearchForm();
    // on affiche une liste vide au début
    this.aircraftList.render([]);
  }

  // configure le formulaire pour la recherche
  setupSearchForm() {
    // on récupère le formulaire et le champ de texte
    const form = document.querySelector('#search-form');
    const input = document.querySelector('#country-input');

    // quand on soumet le formulaire
    form.addEventListener('submit', (e) => {
      // on empêche le rechargement de la page
      e.preventDefault();
      // on lance la recherche avec le pays tapé
      this.searchAircrafts(input.value);
    });
  }

  // ETAPE 1 : recherche des avions d'un pays (première requête XHR)
  searchAircrafts(country) {
    // on nettoie l'input (enlever espaces avant/après)
    const trimmed = country.trim();
    
    // VALIDATION 1 : vérifier que c'est pas vide
    if (trimmed.length === 0) {
      this.aircraftList.showError('Veuillez entrer un nom de pays');
      return; // on arrête la fonction ici
    }
    
    // VALIDATION 2 : minimum 2 caractères
    if (trimmed.length < 2) {
      this.aircraftList.showError('Nom du pays trop court (minimum 2 caractères)');
      return;
    }
    
    // VALIDATION 3 : vérifier qu'il y a que des lettres, espaces et tirets
    // regex qui accepte les lettres avec accents, espaces et tirets
    const regex = /^[a-zA-ZÀ-ÿ\s\-]+$/;
    if (!regex.test(trimmed)) {
      this.aircraftList.showError('Le nom du pays contient des caractères invalides');
      return;
    }
    
    // si tout est bon, on continue normalement
    // on affiche le chargement dans la liste
    this.aircraftList.showLoading();
    // on vide les détails
    this.detailsPanel.clear();

    // REQUETE 1 : on appelle l'API pour avoir les avions
    ApiService.fetchAircraftsByCountry(
      trimmed, // on utilise la version nettoyée
      (aircrafts) => {
        // quand ça marche on reçoit les avions
        
        // on enlève les doublons (parfois ya le même avion plusieurs fois)
        const seen = new Set(); // pour mémoriser ceux qu'on a déjà vus
        this.allAircrafts = aircrafts.filter(a => {
          const key = a.getId(); // on prend l'id unique
          // si on l'a déjà vu on le garde pas
          if (seen.has(key)) return false;
          // sinon on le mémorise et on le garde
          seen.add(key);
          return true;
        });

        // on reset la sélection précédente
        this.aircraftList.resetSelection();
        // on affiche la nouvelle liste avec un callback pour les clics
        this.aircraftList.render(this.allAircrafts, (aircraft) => {
          // quand on clique sur un avion dans la liste
          this.onAircraftSelected(aircraft);
        });

        // on ajoute aussi les marqueurs sur la carte
        this.mapController.addMarkers(this.allAircrafts, (aircraft) => {
          // quand on clique sur un marqueur
          this.onAircraftSelected(aircraft);
        });

        // si on a trouvé au moins un avion
        if (this.allAircrafts[0]) {
          // on centre la carte sur le premier
          this.mapController.focusOn(
            this.allAircrafts[0].lat, 
            this.allAircrafts[0].lon
          );
        }
      },
      (error) => {
        // si ça marche pas on affiche l'erreur
        this.allAircrafts = []; // on vide le tableau
        this.aircraftList.showError(error); // on affiche l'erreur
      }
    );
  }


  // ETAPE 2 : quand un avion est sélectionné
  onAircraftSelected(aircraft) {
    // on mémorise l'avion sélectionné
    this.currentAircraft = aircraft;
    // on affiche ses détails dans le panneau
    this.aircraftList.selectedId = aircraft.getId();
    
    this.detailsPanel.showAircraft(aircraft);
    // on centre la carte dessus
    this.mapController.focusOn(aircraft.lat, aircraft.lon);

    // on rafraîchit la liste pour montrer la sélection
    this.aircraftList.render(this.allAircrafts, (a) => {
      // on garde le même callback pour les clics
      this.onAircraftSelected(a);
    });

    // on configure les boutons qui viennent d'apparaître
    this.setupDetailButtons();
  }

  // configure les événements des boutons dans les détails
  setupDetailButtons() {
    // on récupère les boutons avec querySelector
    const focusBtn = document.querySelector('#focus-btn');
    const countryBtn = document.querySelector('#country-btn');

    // si le bouton centrer existe et qu'on a un avion
    if (focusBtn && this.currentAircraft) {
      // quand on clique dessus
      focusBtn.addEventListener('click', () => {
        // on recentre la carte sur l'avion
        this.mapController.focusOn(
          this.currentAircraft.lat, 
          this.currentAircraft.lon
        );
      });
    }

    // si le bouton infos pays existe et qu'on a un avion
    if (countryBtn && this.currentAircraft) {
      // quand on clique dessus
      countryBtn.addEventListener('click', () => {
        // on lance la récupération des infos du pays
        this.fetchCountryInfoForCurrentAircraft();
      });
    }
  }

  // ETAPE 3 : récupère les infos du pays (deuxième requête XHR qui dépend de la première)
  fetchCountryInfoForCurrentAircraft() {
    // on vérifie qu'on a bien un avion et un pays
    if (!this.currentAircraft || !this.currentAircraft.country) return;

    // on affiche le chargement
    this.detailsPanel.showCountryLoading();

    // REQUETE 2 : on appelle l'API des pays (dépend de l'avion sélectionné)
    ApiService.fetchCountryInfo(
      this.currentAircraft.country, // le pays de l'avion sélectionné
      (countryData) => {
        // quand on reçoit les données du pays
        // on les affiche dans le panneau
        this.detailsPanel.showCountryInfo(countryData);
      },
      (error) => {
        // si ça marche pas on affiche l'erreur
        this.detailsPanel.showCountryError(error);
      }
    );
  }
}

// quand la page est complètement chargée
document.addEventListener('DOMContentLoaded', () => {
  // on crée notre application
  const app = new App();
  // on la lance
  app.init();
});