// --- Aircraft.js ---
// Classe qui représente un avion (POO)

export class Aircraft {
  constructor(data) {
    // on stocke les données de l'avion depuis l'API
    this.icao24 = data[0] || ''; // identifiant unique de l'avion
    this.callsign = (data[1] || '').trim(); // nom de vol, on enlève les espaces
    this.country = data[2] || ''; // pays d'origine
    this.lon = data[5]; // longitude pour la position
    this.lat = data[6]; // latitude pour la position  
    this.alt = data[7]; // altitude en pieds
    this.velocity = data[9]; // vitesse en mètres par seconde
    this.heading = data[10]; // direction de vol en degrés
  }

  // fonction pour avoir le nom à afficher dans l'interface
  getDisplayName() {
    // on prend le callsign en priorité, sinon l'icao, sinon N/A
    return this.callsign || this.icao24 || 'N/A';
  }

  // on vérifie que l'avion a bien une position GPS valide
  hasValidPosition() {
    // les deux coordonnées doivent exister
    return this.lat != null && this.lon != null;
  }

  // convertit la vitesse de m/s en km/h pour l'affichage
  getSpeedKmh() {
    // si pas de vitesse on retourne null
    if (this.velocity == null) return null;
    // conversion : multiplier par 3.6 et arrondir
    return Math.round(this.velocity * 3.6);
  }

  // génère un identifiant unique pour chaque avion
  getId() {
    // on prend l'icao en priorité car c'est unique
    return this.icao24 || this.callsign || '';
  }
}