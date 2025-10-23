import { useState, useEffect } from "react";
import "./App.css";
import confetti from "canvas-confetti";

function App() {
  // 🔹 ÉTATS
  const [pageOnboarding, setPageOnboarding] = useState(0);
  const [reponses, setReponses] = useState({
    nom: "",
    objectif: "",
  });
  const [taches, setTaches] = useState(() => {
    const saved = localStorage.getItem("taches");
    return saved ? JSON.parse(saved) : [];
  });
  const [nouvelleTache, setNouvelleTache] = useState("");
  const [categorie, setCategorie] = useState("perso");
  const [citation, setCitation] = useState("");

  // 🔹 Catégories fixes
  const categories = [
    { id: "perso", nom: "Perso", couleur: "#ffb6c1" },
    { id: "etudes", nom: "Études", couleur: "#d8b4fe" },
    { id: "travail", nom: "Travail", couleur: "#a5d8ff" },
  ];

  // 🔹 Citations motivantes
  const citations = [
    "Tu es capable de grandes choses ✨",
    "Chaque petite action compte 💪",
    "Continue, tu es sur la bonne voie 🌸",
    "Crois en toi, toujours 💖",
    "Les rêves deviennent réalité avec de l’organisation 🌷",
  ];

  const genererCitation = () => {
    const random = Math.floor(Math.random() * citations.length);
    setCitation(citations[random]);
  };

  // 🔹 Sauvegarde
  useEffect(() => {
    localStorage.setItem("taches", JSON.stringify(taches));
  }, [taches]);

  useEffect(() => {
    const data = localStorage.getItem("reponses");
    if (data) {
      setReponses(JSON.parse(data));
      setPageOnboarding(2);
    }
  }, []);

  // 🔹 Fonctions d’onboarding
  const changerReponse = (champ, valeur) => {
    setReponses((prev) => ({ ...prev, [champ]: valeur }));
  };

  const pageSuivante = () => setPageOnboarding((p) => p + 1);
  const pagePrecedente = () => setPageOnboarding((p) => p - 1);

  const terminerOnboarding = () => {
    localStorage.setItem("reponses", JSON.stringify(reponses));
    setPageOnboarding(2);
  };

  // 🔹 Fonctions de tâches
  const ajouterTache = () => {
    if (!nouvelleTache.trim()) return;
    const nouvelle = {
      id: Date.now(),
      texte: nouvelleTache,
      terminee: false,
      categorie,
    };
    setTaches([...taches, nouvelle]);
    setNouvelleTache("");
    genererCitation();
  };

  const toggleTache = (id) => {
    setTaches(
      taches.map((t) =>
        t.id === id ? { ...t, terminee: !t.terminee } : t
      )
    );
    genererCitation();

    const t = taches.find((t) => t.id === id);
    if (t && !t.terminee) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#ffb6c1", "#ffc0cb", "#ffe4e1", "#dda0dd"],
      });
    }
  };

  const supprimerTache = (id) =>
    setTaches(taches.filter((t) => t.id !== id));

  const supprimerTachesTerminees = () =>
    setTaches(taches.filter((t) => !t.terminee));

  // 🔹 Barre de progression
  const total = taches.length;
  const terminees = taches.filter((t) => t.terminee).length;
  const progression = total ? Math.round((terminees / total) * 100) : 0;


  // 🔹 Pages d’onboarding
  if (pageOnboarding === 0) {
    return (
      <div className="onboarding">
        <h1>🌸 Bienvenue sur ta To-Do List Girly 🌸</h1>
        <p>Un petit pas chaque jour mène loin 💖</p>
        <button className="bouton-primaire" onClick={pageSuivante}>
          Commencer
        </button>
      </div>
    );
  }

  if (pageOnboarding === 1) {
    return (
      <div className="onboarding">
        <h2>Comment tu t’appelles ? 💕</h2>
        <input
          type="text"
          value={reponses.nom}
          onChange={(e) => changerReponse("nom", e.target.value)}
          placeholder="Ton prénom..."
          className="champ-texte"
        />
        <h3>Quel est ton objectif du jour ? 🎯</h3>
        <input
          type="text"
          value={reponses.objectif}
          onChange={(e) => changerReponse("objectif", e.target.value)}
          placeholder="Ex : Finir mon projet React"
          className="champ-texte"
        />
        <div className="boutons-navigation">
          <button className="bouton-secondaire" onClick={pagePrecedente}>
            Retour
          </button>
          <button
            className="bouton-primaire"
            onClick={terminerOnboarding}
            disabled={!reponses.nom.trim() || !reponses.objectif.trim()}
          >
            Terminer
          </button>
        </div>
      </div>
    );
  }

  // 🔹 PAGE PRINCIPALE
  return (
    <div className="App">
      <header className="en-tete-personnalise">
        <h1>📝 Liste de {reponses.nom}</h1>
        <p>Objectif du jour : {reponses.objectif}</p>
        <div className="progression">
          <div className="barre" style={{ width: `${progression}%` }}></div>
        </div>
        <p>{progression}% accompli 🌷</p>
      </header>
        {/* 🎉 Message de félicitations */}
    {taches.length > 0 && taches.every(t => t.terminee) && (
      <div className="felicitations">
        🎉 Félicitations {reponses.nom} ! Tu as terminé toutes tes tâches 💖
      </div>
    )}

      {/* Sélecteur de catégorie */}
      <div className="selection-categorie">
        <label>Catégorie :</label>
        <select
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
          className="select-categorie"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nom}
            </option>
          ))}
        </select>
      </div>

      {/* Ajout de tâche */}
      <div className="ajout-tache">
        <input
          type="text"
          value={nouvelleTache}
          onChange={(e) => setNouvelleTache(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && ajouterTache()}
          placeholder="Nouvelle tâche..."
          className="champ-saisie"
        />
        <button onClick={ajouterTache} className="bouton-ajouter">
          +
        </button>
      </div>

      {citation && <p className="citation">💫 {citation}</p>}

      {/* Liste des tâches */}
      <div className="liste-taches">
        {taches.length === 0 ? (
          <p className="message-vide">Aucune tâche ajoutée 🩷</p>
        ) : (
          taches.map((tache) => {
            const cat = categories.find((c) => c.id === tache.categorie);
            return (
              <div
                key={tache.id}
                className={`tache ${tache.terminee ? "terminee" : ""}`}
              >
                <span
                  className="texte-tache"
                  onClick={() => toggleTache(tache.id)}
                >
                  <span
                    className="badge-categorie"
                    style={{ backgroundColor: cat?.couleur }}
                  >
                    {cat?.nom}
                  </span>{" "}
                  {tache.terminee ? "✅" : "⭕"} {tache.texte}
                </span>
                <button
                  onClick={() => supprimerTache(tache.id)}
                  className="bouton-supprimer"
                >
                  ✕
                </button>
              </div>
            );
          })
        )}
      </div>

      {taches.some((t) => t.terminee) && (
        <button onClick={supprimerTachesTerminees} className="bouton-nettoyer">
          🧹 Supprimer les tâches terminées
        </button>
      )}
    </div>
  );
}

export default App;
