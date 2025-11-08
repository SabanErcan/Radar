// --- DetailsPanel.js ---
// Classe qui gère l'affichage des détails (POO)

export class DetailsPanel {
  constructor(elementId) {
    // on récupère l'élément HTML pour les détails
    this.element = document.querySelector('#' + elementId);
  }

  // fonction utilitaire pour créer une ligne de détail
  createDetailLine(label, value) {
  
    const p = document.createElement('p');
    // on crée un élément strong pour le label
    const strong = document.createElement('strong');
    // on met le texte du label avec les deux points
    strong.textContent = label + ' : ';
    // on ajoute le strong dans le paragraphe
    p.appendChild(strong);
    // on ajoute la valeur après le label (ou un tiret si vide)
    p.appendChild(document.createTextNode(value || '-'));
    // on retourne le paragraphe complet
    return p;
  }

  // affiche tous les détails d'un avion sélectionné
  showAircraft(aircraft) {
    // on vide complètement l'élément
    while (this.element.firstChild) {
      this.element.removeChild(this.element.firstChild);
    }

    // on ajoute chaque ligne de détail une par une
    this.element.appendChild(this.createDetailLine('Immatriculation', aircraft.callsign));
    this.element.appendChild(this.createDetailLine('ICAO24', aircraft.icao24));
    this.element.appendChild(this.createDetailLine('Pays', aircraft.country));
    
    // pour l'altitude on ajoute l'unité ft si elle existe
    const altValue = aircraft.alt != null ? aircraft.alt + ' ft' : '—';
    this.element.appendChild(this.createDetailLine('Altitude', altValue));
    
    // pour la vitesse on la convertit en km/h
    const speedValue = aircraft.getSpeedKmh() != null ? aircraft.getSpeedKmh() + ' km/h' : '—';
    this.element.appendChild(this.createDetailLine('Vitesse', speedValue));
    
    // le cap avec le symbole degré
    const headingValue = aircraft.heading != null ? aircraft.heading + '°' : '—';
    this.element.appendChild(this.createDetailLine('Cap', headingValue));
    
    // position GPS avec latitude et longitude
    const posValue = (aircraft.lat ?? '—') + ', ' + (aircraft.lon ?? '—');
    this.element.appendChild(this.createDetailLine('Position', posValue));

    // on crée un bouton pour centrer sur la carte
    const focusBtn = document.createElement('button');
    focusBtn.id = 'focus-btn'; // on lui donne un id
    focusBtn.type = 'button'; // c'est un bouton normal
    focusBtn.textContent = 'Centrer sur la carte'; // le texte du bouton
    this.element.appendChild(focusBtn); // on l'ajoute

    // on crée un bouton pour les infos du pays
    const countryBtn = document.createElement('button');
    countryBtn.id = 'country-btn'; // son id
    countryBtn.type = 'button'; // type bouton
    countryBtn.textContent = 'Infos du pays'; // le texte
    this.element.appendChild(countryBtn); // on l'ajoute

    // on prépare une div pour afficher les infos du pays plus tard
    const countryDiv = document.createElement('div');
    countryDiv.id = 'country-info'; // son id pour le retrouver
    this.element.appendChild(countryDiv); // on l'ajoute vide pour l'instant
  }

  // affiche les informations détaillées du pays (après la 2ème requête)
  showCountryInfo(countryData) {
    // on récupère la div des infos pays
    const countryDiv = document.querySelector('#country-info');
    // si elle existe pas on arrête
    if (!countryDiv) return;

    // on la vide complètement
    while (countryDiv.firstChild) {
      countryDiv.removeChild(countryDiv.firstChild);
    }

    // on met une ligne de séparation
    const hr = document.createElement('hr');
    hr.style.margin = '12px 0'; // avec des marges
    countryDiv.appendChild(hr);

    // on crée un header avec le drapeau et le nom
    const headerDiv = document.createElement('div');
    headerDiv.style.display = 'flex'; // on met en ligne
    headerDiv.style.alignItems = 'center'; // centré verticalement
    headerDiv.style.gap = '10px'; // espace entre les éléments
    headerDiv.style.marginBottom = '10px'; // marge en bas

    // on récupère le nom et le drapeau depuis les données
    const name = countryData.name?.common || '—';
    const flag = countryData.flags?.png || '';
    
    // si ya un drapeau on l'affiche
    if (flag) {
      const img = document.createElement('img');
      img.src = flag; // l'URL du drapeau
      img.alt = name; // texte alternatif
      img.style.width = '40px'; // largeur fixe
      img.style.height = 'auto'; // hauteur automatique
      img.style.borderRadius = '4px'; // coins arrondis
      headerDiv.appendChild(img); // on l'ajoute
    }

    // on met le nom du pays en gras
    const nameP = document.createElement('p');
    nameP.style.margin = '0'; // pas de marge
    const nameBold = document.createElement('strong');
    nameBold.textContent = ' ' + name; // le nom
    nameP.appendChild(nameBold); // on met le strong dans le p
    headerDiv.appendChild(nameP); // on ajoute le p
    countryDiv.appendChild(headerDiv); // on ajoute tout le header

    // on prépare toutes les infos du pays
    const capital = countryData.capital?.[0] || '—'; // la capitale
    // la population avec des espaces pour les milliers
    const population = countryData.population 
      ? countryData.population.toLocaleString('fr-FR') + ' habitants'
      : '-';
    const region = countryData.region || '—'; // la région
    const subregion = countryData.subregion || '—'; // la sous-région
    // la superficie en km² avec formatage
    const area = countryData.area 
      ? countryData.area.toLocaleString('fr-FR') + ' km²'
      : '-';
    // les langues parlées (on les joint avec des virgules)
    const languages = countryData.languages 
      ? Object.values(countryData.languages).join(', ')
      : '-';
    // les monnaies utilisées
    const currencies = countryData.currencies
      ? Object.values(countryData.currencies).map(c => c.name).join(', ')
      : '-';

    // on ajoute toutes les lignes de détails
    countryDiv.appendChild(this.createDetailLine('Capitale', capital));
    countryDiv.appendChild(this.createDetailLine('Population', population));
    countryDiv.appendChild(this.createDetailLine('Région', region + ' (' + subregion + ')'));
    countryDiv.appendChild(this.createDetailLine('Superficie', area));
    countryDiv.appendChild(this.createDetailLine('Langues', languages));
    countryDiv.appendChild(this.createDetailLine('Monnaie', currencies));
  }

  // affiche un message pendant le chargement des infos pays
  showCountryLoading() {
    // on récupère la div
    const countryDiv = document.querySelector('#country-info');
    // si elle existe pas on fait rien
    if (!countryDiv) return;
    
    // on la vide
    while (countryDiv.firstChild) {
      countryDiv.removeChild(countryDiv.firstChild);
    }
    
    // on met un message de chargement en italique
    const p = document.createElement('p');
    const em = document.createElement('em');
    em.textContent = 'Chargement des infos du pays...';
    p.appendChild(em);
    countryDiv.appendChild(p);
  }

  // affiche une erreur si les infos du pays marchent pas
  showCountryError(message) {
    // on récupère la div
    const countryDiv = document.querySelector('#country-info');
    // si elle existe pas on arrête
    if (!countryDiv) return;
    
    // on la vide
    while (countryDiv.firstChild) {
      countryDiv.removeChild(countryDiv.firstChild);
    }
    
    // on met le message d'erreur en rouge
    const p = document.createElement('p');
    p.style.color = '#d32f2f'; // couleur rouge
    const em = document.createElement('em');
    em.textContent = message; // le message d'erreur
    p.appendChild(em);
    countryDiv.appendChild(p);
  }

  // efface tout le contenu et remet le message par défaut
  clear() {
    // on remet le texte initial
    this.element.textContent = 'Sélectionne un avion pour voir les détails.';
  }
}