// --- AircraftList.js ---
// Classe qui gère l'affichage de la liste d'avions 

export class AircraftList {
  constructor(listElementId, countElementId) {
    // on récupère les éléments HTML avec querySelector
    this.listEl = document.querySelector('#' + listElementId); // la liste ul
    this.countEl = document.querySelector('#' + countElementId); // le compteur span
    this.selectedId = null; // pour savoir quel avion est sélectionné
  }

  // méthode principale pour afficher la liste des avions
  render(aircrafts, onClickCallback) {
    // on vide complètement la liste avant de la remplir
    while (this.listEl.firstChild) {
      this.listEl.removeChild(this.listEl.firstChild);
    }

    // si il y a pas d'avions on affiche un message
    if (!aircrafts || aircrafts.length === 0) {
      // on met le compteur à zéro
      this.countEl.textContent = '0';
      // on crée un élément pour dire qu'il n'y a rien
      const li = document.createElement('li');
      li.textContent = 'Aucun résultat';
      this.listEl.appendChild(li);
      return; // on arrête la fonction ici
    }

    // pour chaque avion on crée un élément de liste
    aircrafts.forEach(aircraft => {
      // création de l'élément li
      const li = document.createElement('li');
      // on met le nom et le pays dedans
      li.textContent = `${aircraft.getDisplayName()} - ${aircraft.country}`;

      // si c'est l'avion sélectionné on le met en surbrillance
      if (this.selectedId && this.selectedId === aircraft.getId()) {
        // couleur de fond bleu clair
        li.style.background = '#e8f3ff';
        // bordure bleue
        li.style.borderColor = '#90caf9';
        // texte en gras
        li.style.fontWeight = 'bold';
      }

      // quand on clique sur un avion
      li.addEventListener('click', () => {
        // on mémorise lequel est sélectionné
        this.selectedId = aircraft.getId();
        // on appelle la fonction de callback si elle existe
        if (onClickCallback) onClickCallback(aircraft);
      });

      // on ajoute le li dans la liste
      this.listEl.appendChild(li);
    });

    // on met à jour le compteur avec le nombre d'avions
    this.countEl.textContent = String(aircrafts.length);
  }

  // affiche un message pendant le chargement
  showLoading() {
    // on vide d'abord la liste
    while (this.listEl.firstChild) {
      this.listEl.removeChild(this.listEl.firstChild);
    }
    // on crée un message de chargement
    const li = document.createElement('li');
    li.textContent = 'Chargement...';
    this.listEl.appendChild(li);
    // le compteur affiche un tiret pendant le chargement
    this.countEl.textContent = '-';
  }

  // affiche un message d'erreur si quelque chose va pas
  showError(message) {
    // on vide la liste
    while (this.listEl.firstChild) {
      this.listEl.removeChild(this.listEl.firstChild);
    }
    // on affiche l'erreur
    const li = document.createElement('li');
    li.textContent = 'Erreur : ' + message;
    this.listEl.appendChild(li);
    // compteur à zéro en cas d'erreur
    this.countEl.textContent = '0';
  }

  // remet à zéro la sélection
  resetSelection() {
    // on oublie quel avion était sélectionné
    this.selectedId = null;
  }
}