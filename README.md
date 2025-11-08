# Projet R3.01 - Radar Avions par Pays

## Informations étudiant

- **Nom :** ERCAN
- **Prénom :** Saban
- **Mail universitaire :** saban-can.ERCAN@etu.univ-amu.fr

---

## Description du projet

Application web de suivi d'avions en temps réel par pays. L'utilisateur saisit un nom de pays, et l'application affiche tous les avions actuellement en vol pour ce pays sur une carte interactive OpenStreetMap. En sélectionnant un avion (via la liste ou la carte), on accède à ses détails techniques (altitude, vitesse, cap, position GPS) et on peut déclencher une seconde requête pour obtenir les informations du pays d'origine (drapeau, capitale, population, langues, etc.).

**Objectif pédagogique :** Mettre en pratique la programmation orientée objet en JavaScript, les requêtes asynchrones avec XMLHttpRequest, le bundling avec Webpack, et l'intégration de bibliothèques tierces.

---

## Fonctionnalités principales

### 1. Recherche d'avions par pays

Barre de recherche avec validation en trois niveaux :
- Champ non vide
- Minimum 2 caractères
- Caractères valides uniquement (lettres, accents, espaces, tirets)

Regex utilisée : `/^[a-zA-ZÀ-ÿ\s\-]+$/`

Affichage du nombre de résultats et liste cliquable des avions au format "CALLSIGN - COUNTRY". Recherche flexible avec `.includes()` permettant les recherches partielles (ex: "unit" trouve United States, United Kingdom, United Arab Emirates).

### 2. Carte interactive

Carte Leaflet avec tuiles OpenStreetMap affichant tous les avions trouvés. Marqueurs personnalisés (32x32px) avec rotation selon le cap de l'avion. Interactions : zoom/déplacement, clic sur marqueur pour sélection, tooltip au survol, centrage automatique sur la zone des avions après recherche.

### 3. Détails de l'avion

Panneau affichant :
- Immatriculation (callsign) et code ICAO24
- Pays d'origine
- Altitude en pieds
- Vitesse en km/h (convertie depuis m/s)
- Cap en degrés
- Position GPS (latitude, longitude)
- Boutons "Centrer sur la carte" et "Infos du pays"

Gestion des valeurs manquantes avec affichage de tirets pour éviter "null" ou "undefined".

### 4. Informations du pays (seconde requête)

Bouton déclenchant une requête vers l'API REST Countries pour afficher :
- Drapeau (40px)
- Nom du pays
- Capitale et population (formatée avec espaces)
- Région et sous-région
- Superficie en km²
- Langues parlées
- Monnaie(s)

Messages de chargement et gestion d'erreurs inclus.

---

## Architecture orientée objet - 6 classes

### 1. Aircraft (Aircraft.js)

Classe modèle représentant un avion.

**Attributs :** icao24, callsign, country, lat, lon, alt, velocity, heading

**Méthodes :**
- `getDisplayName()` : Retourne callsign ou icao24 en fallback
- `hasValidPosition()` : Vérifie validité des coordonnées GPS
- `getSpeedKmh()` : Convertit vitesse m/s en km/h
- `getId()` : Retourne identifiant unique

### 2. ApiService (ApiService.js)

Service gérant les appels API via XMLHttpRequest (méthodes statiques).

**Méthodes :**
- `fetchAircraftsByCountry(country, onSuccess, onError)` : Requête 1 vers OpenSky API, récupère tous les avions et filtre côté client par pays
- `fetchCountryInfo(countryName, onSuccess, onError)` : Requête 2 vers REST Countries API, récupère infos détaillées du pays

### 3. MapController (MapController.js)

Gère la carte Leaflet et les marqueurs.

**Attributs :** map, markersLayer, planeIcon

**Méthodes :**
- `init()` : Initialise carte centrée sur Paris, zoom 5
- `addMarkers(aircrafts, onClickCallback)` : Ajoute marqueurs pour tous les avions avec tooltips et événements click
- `focusOn(lat, lon)` : Centre la carte sur une position (zoom 7)

### 4. AircraftList (AircraftList.js)

Gère l'affichage de la liste d'avions.

**Attributs :** listEl, countEl, selectedId

**Méthodes :**
- `render(aircrafts, onClickCallback)` : Affiche liste avec surlignage de l'avion sélectionné
- `showLoading()` : Message de chargement
- `showError(message)` : Affiche erreur
- `resetSelection()` : Réinitialise sélection

### 5. DetailsPanel (DetailsPanel.js)

Gère le panneau de détails à droite.

**Méthodes :**
- `createDetailLine(label, value)` : Crée une ligne de détail formatée
- `showAircraft(aircraft)` : Affiche les 7 détails + 2 boutons
- `showCountryInfo(countryData)` : Affiche infos pays avec drapeau
- `showCountryLoading()` / `showCountryError(message)` : Gestion états
- `clear()` : Réinitialise panneau

### 6. App (app.js)

Classe principale coordonnant toute l'application.

**Attributs :** mapController, aircraftList, detailsPanel, allAircrafts, currentAircraft

**Méthodes :**
- `init()` : Lance l'application
- `setupSearchForm()` : Configure événements formulaire
- `searchAircrafts(country)` : Effectue recherche avec validation + requête 1
- `onAircraftSelected(aircraft)` : Gère sélection avion
- `setupDetailButtons()` : Configure boutons détails
- `fetchCountryInfoForCurrentAircraft()` : Lance requête 2

**Diagramme UML :** Fourni dans `diagramme_de_classe_SabanERCAN.png`

---

## Deux requêtes XHR strictement dépendantes

### Pourquoi XMLHttpRequest ?

Choix d'XMLHttpRequest plutôt que Fetch pour :
- Compatibilité étendue avec navigateurs anciens
- Gestion explicite des événements (onload/onerror séparés)
- Contrôle précis sur les requêtes


### Flux de dépendance

```
1. Utilisateur recherche "France"
   ↓
2. Requête 1 → OpenSky API (https://opensky-network.org/api/states/all)
   Retourne TOUS les avions 
   Filtrage client : garde uniquement avions français
   ↓
3. Affichage liste + carte (~100 avions français)
   ↓
4. Utilisateur sélectionne un avion
   Mémorisation du pays (ex: "France")
   ↓
5. Utilisateur clique "Infos du pays"
   ↓
6. Requête 2 → REST Countries API (https://restcountries.com/v3.1/name/France)
   Utilise le pays de l'avion sélectionné
   ↓
7. Affichage infos pays (drapeau, capitale, etc.)
```

**Dépendance stricte :** La requête 2 est impossible sans la requête 1 car :
- Besoin de récupérer d'abord les avions
- Sélection d'un avion spécifique nécessaire
- Le pays de cet avion devient paramètre obligatoire de la requête 2

Code de vérification :
```javascript
fetchCountryInfoForCurrentAircraft() {
  if (!this.currentAircraft || !this.currentAircraft.country) return;
  ApiService.fetchCountryInfo(this.currentAircraft.country, ...);
}
```

---

## APIs utilisées

### OpenSky Network API
- **URL :** https://opensky-network.org/api/states/all
- **Type :** API REST publique, gratuite, sans authentification
- **Données :** Position GPS, altitude, vitesse, cap, pays d'origine, callsign
- **Format :** JSON 
- **Latence :** 300-800ms

### REST Countries API
- **URL :** https://restcountries.com/v3.1/name/{country}
- **Type :** API REST publique, gratuite, sans authentification
- **Données :** Drapeau, capitale, population, région, superficie, langues, monnaies
- **Format :** JSON
- **Latence :** 100-300ms

---

## Limitation technique : Filtrage côté client

L'API OpenSky ne propose pas de paramètre pour filtrer par pays d'origine. Elle permet uniquement :
- Filtrage géographique (coordonnées latitude/longitude)
- Filtrage par identifiants ICAO24 spécifiques

Aucun ne correspond au besoin : je veux les avions D'ORIGINE d'un pays, pas les avions AU-DESSUS d'une zone.

**Solution implémentée :**
1. Récupération de TOUS les avions du monde 
2. Filtrage client avec `.filter()` pour garder uniquement le pays recherché

```javascript
const aircrafts = states
  .map(data => new Aircraft(data))
  .filter(a => a.lat && a.lon)
  .filter(a => a.country.toLowerCase().includes(wanted));
```

**Conséquences :**
- Bande passante : télécharge ~100-200 KB même pour 100 avions voulus
- Temps : 300-800ms au lieu de potentiellement moins
- Avantage : recherche flexible avec `.includes()` ("unit" trouve 3 pays)

---

## Respect des contraintes

### Programmation Orientée Objet
- 6 classes ES6+ avec export/import
- Séparation des responsabilités (modèle, services, contrôleurs, app)
- Encapsulation des données et méthodes

### Webpack
Configuration en 3 fichiers (common, dev, prod) :
- Toutes dépendances via npm/webpack (pas de CDN)
- Compilation SCSS, transpilation Babel
- Minification en production (Terser)

### Compatibilité navigateurs
- Babel transpile ES6+ → ES5
- Cible : `last 3 versions`
- PostCSS avec Autoprefixer

### XMLHttpRequest
```javascript
const xhr = new XMLHttpRequest();
xhr.open('GET', url, true);
xhr.onload = function() { /* ... */ };
xhr.onerror = () => { /* ... */ };
xhr.send();
```

---

## Installation et lancement

### Prérequis
- Node.js version 14+
- npm version 6+

### Installation
```bash
npm install
```

### Mode développement
```bash
npm start
```
Ouvre http://localhost:3000 avec hot reload

### Build production
```bash
npm run build
```
Génère dossier `dist/` avec fichiers optimisés

---

## Structure du projet

```
projet/
├── src/
│   ├── scripts/
│   │   ├── app.js                # Classe principale
│   │   ├── Aircraft.js           # Modèle avion
│   │   ├── ApiService.js         # Service API (2 requêtes)
│   │   ├── MapController.js      # Contrôleur carte
│   │   ├── AircraftList.js       # Contrôleur liste
│   │   └── DetailsPanel.js       # Contrôleur détails
│   ├── stylesheets/
│   │   └── style.scss            # Styles SCSS
│   ├── images/
│   │   ├── 7893979.png           # Icône avion
│   │   └── favicon.ico           # Favicon
│   ├── index.html                # Page HTML
│   └── index.js                  # Point d'entrée webpack
├── webpack.common.js             # Config webpack commune
├── webpack.dev.js                # Config webpack dev
├── webpack.prod.js               # Config webpack prod
├── babel.config.json             # Config Babel
├── postcss.config.js             # Config PostCSS
├── package.json                  # Dépendances npm
└── README.md                     # Documentation
```

---

## Guide d'utilisation

### Recherche
1. Saisir nom de pays (ex: "France", "USA", "Turkey")
2. Cliquer "Rechercher" ou Entrée
3. Résultats : compteur, liste à gauche, marqueurs sur carte

### Sélection
- Cliquer avion dans liste OU marqueur sur carte
- Avion surligné en bleu, détails affichés à droite

### Détails
- Bouton "Centrer sur la carte" : recentre vue
- Bouton "Infos du pays" : lance requête 2, affiche drapeau + 6 infos

### Exemples
- "France" → ~100 avions
- "USA" → ~7500 avions
- "unit" → 3 pays

---

## Validation des entrées

Trois niveaux de validation avant recherche :

1. **Champ vide** → "Veuillez entrer un nom de pays"
2. **Longueur < 2** → "Nom du pays trop court (minimum 2 caractères)"
3. **Caractères invalides** → Regex `/^[a-zA-ZÀ-ÿ\s\-]+$/`
   - Accepte : lettres, accents, espaces, tirets
   - Refuse : chiffres, symboles

---

## Technologies

**Frontend :** JavaScript ES6+, HTML5, SCSS  
**Build :** Webpack 5, Babel 7, Core-js 3, Terser, PostCSS  
**Bibliothèques :** Leaflet 1.9.4, OpenStreetMap  
**Dev tools :** webpack-dev-server, sass-loader, babel-loader, html-webpack-plugin

---

## Améliorations possibles

1. **Cache localStorage** : Stocker résultats avec timestamp (5 min), éviter requêtes répétées
2. **Historique** : Liste des 10 derniers pays recherchés, relance en 1 clic
3. **Filtre altitude** : Champ "altitude minimum" pour filtrer avions en croisière

---

## Problèmes connus

**1. Délai API**  
Requête OpenSky : 500ms-1s selon charge serveur  
Solution : message "Chargement..." + compteur à "-"

**2. Avions sans callsign**  
Certains avions sans nom de vol  
Solution : fallback sur ICAO24 via `getDisplayName()`

**3. Orthographes multiples**  
Solution : regex accepte accents + `.includes()` flexible

---

## Tests effectués

**Validation :** Champ vide ✓, 1 caractère ✓, "France123" ✓  
**Recherches :** France (~100) ✓, USA (~7500) ✓, Turkey (~50) ✓, Wakanda (0) ✓  
**Sélection :** Clic liste ✓, clic carte ✓, surlignage ✓  
**Fonctionnalités :** Centrer ✓, Infos pays ✓, drapeau affiché ✓  
**Build :** npm install ✓, npm start ✓, npm run build ✓  
**Navigateurs :** Chrome 120 ✓, Firefox 121 ✓, Safari 17 ✓, Edge 120 ✓

---

## Auteur

**Saban ERCAN**  
Étudiant BUT Informatique 2ème année - IUT Aix-Marseille  
Module R3.01 - Développement Web - 2024/2025
