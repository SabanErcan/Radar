// --- ApiService.js ---
// Classe qui gère les appels API

import { Aircraft } from './Aircraft.js';

export class ApiService {
  
  // Requête 1 : récupère tous les avions et filtre par pays
  // Note: l'API OpenSky ne permet pas de filtrer côté serveur par pays
  // On doit donc récupérer tous les avions et filtrer en JavaScript
  static fetchAircraftsByCountry(country, onSuccess, onError) {
    // on prépare la requête HTTP
    const xhr = new XMLHttpRequest();
    // on configure pour récupérer tous les avions
    xhr.open('GET', 'https://opensky-network.org/api/states/all', true);
    
    // quand la réponse arrive
    xhr.onload = function() {
      // si tout va bien (code 200)
      if (xhr.status === 200) {
        // on convertit le texte en objet JSON
        const json = JSON.parse(xhr.responseText);
        // on récupère le tableau des avions ou un tableau vide
        const states = json.states || [];
        // on met le pays recherché en minuscules pour comparer
        const wanted = country.toLowerCase();
        
        // on transforme les données en objets Aircraft et on filtre
        const aircrafts = states
          .map(data => new Aircraft(data)) // chaque ligne devient un objet Aircraft
          .filter(a => a.lat && a.lon) // on garde que ceux qui ont une position
          .filter(a => a.country.toLowerCase().includes(wanted)); // on garde que le pays demandé
        
        // on appelle la fonction de succès avec les avions trouvés
        onSuccess(aircrafts);
      } else {
        // si le serveur répond pas bien
        onError('Erreur HTTP');
      }
    };
    
    // si il y a un problème de réseau
    xhr.onerror = () => onError('Erreur réseau');
    // on envoie la requête
    xhr.send();
  }

  // récupère les infos détaillées d'un pays
  static fetchCountryInfo(countryName, onSuccess, onError) {
    // on construit l'URL de l'API des pays
    const url = 'https://restcountries.com/v3.1/name/' + countryName;
    // nouvelle requête HTTP
    const xhr = new XMLHttpRequest();
    // on prépare la requête GET
    xhr.open('GET', url, true);
    
    // quand on reçoit la réponse
    xhr.onload = function() {
      // si c'est ok (200)
      if (xhr.status === 200) {
        // on parse le JSON
        const countries = JSON.parse(xhr.responseText);
        // si on a trouvé au moins un pays
        if (countries.length > 0) {
          // on prend le premier résultat
          onSuccess(countries[0]);
        } else {
          // sinon erreur
          onError('Pays non trouvé');
        }
      } else {
        // problème avec le serveur
        onError('Infos pays indisponibles');
      }
    };
    
    // problème de connexion
    xhr.onerror = () => onError('Erreur réseau');
    // on lance la requête
    xhr.send();
  }
}