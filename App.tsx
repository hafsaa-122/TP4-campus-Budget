
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

// ETAPE 2 : Modèle de données

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const depensesInitiales: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {

  // ETAPE 3 : Etats

  const [depenses, setDepenses] = useState<Depense[]>(depensesInitiales);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');

  // ETAPE 4 : Validation

  const [erreur, setErreur] = useState('');
  const [prochainId, setProchainId] = useState(5);

  const validerFormulaire = () => {
    if (libelle.trim() === '') {
      setErreur('Veuillez saisir un libellé.');
      return false;
    }

    const valeur = montant.trim().replace(',', '.');
    const nombre = Number(valeur);

    if (valeur === '' || !Number.isFinite(nombre) || nombre <= 0) {
      setErreur('Veuillez saisir un montant positif.');
      return false;
    }

    if (!/^\d+([.,]\d{1,2})?$/.test(montant.trim())) {
      setErreur('Maximum deux chiffres après la virgule.');
      return false;
    }

    setErreur('');
    return true;
  };

  // Ajouter une dépense

  const ajouterDepense = () => {
    if (!validerFormulaire()) return;

    const nouvelleDepense: Depense = {
      id: prochainId,
      libelle: libelle.trim(),
      montant: Number(montant.trim().replace(',', '.')),
      categorie: categorie,
      validee: false,
    };

    setDepenses([...depenses, nouvelleDepense]);
    setProchainId(prochainId + 1);

    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  // ETAPE 5 : Statistiques

  const budget = 200;

  const total = depenses.reduce(
    (somme, depense) => somme + depense.montant,
    0
  );

  const validees = depenses.filter(
    (depense) => depense.validee
  ).length;

  const enAttente = depenses.filter(
    (depense) => !depense.validee
  ).length;

  const restant = budget - total;

  // ETAPE 8 : Modification

  const [idModification, setIdModification] = useState<number | null>(null);
  const [modeModification, setModeModification] = useState(false);

  const modifierDepense = (depense: Depense) => {
    setLibelle(depense.libelle);
    setMontant(depense.montant.toString());
    setCategorie(depense.categorie);
    setIdModification(depense.id);
    setModeModification(true);
    setErreur('');
  };

  const annulerModification = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setIdModification(null);
    setModeModification(false);
    setErreur('');
  };

  const enregistrerModification = () => {
    if (!validerFormulaire()) return;

    const nouvelleListe = depenses.map((depense) => {
      if (depense.id === idModification) {
        return {
          ...depense,
          libelle: libelle.trim(),
          montant: Number(montant.trim().replace(',', '.')),
          categorie: categorie,
        };
      }

      return depense;
    });

    setDepenses(nouvelleListe);
    annulerModification();
  };

  // ETAPE 6 : Validation d'une dépense

  const changerEtat = (id: number) => {
    const nouvelleListe = depenses.map((depense) => {
      if (depense.id === id) {
        return {
          ...depense,
          validee: !depense.validee,
        };
      }

      return depense;
    });

    setDepenses(nouvelleListe);
  };

  // ETAPE 7 : Suppression

  const supprimerDepense = (id: number) => {
    const nouvelleListe = depenses.filter(
      (depense) => depense.id !== id
    );

    setDepenses(nouvelleListe);

    if (id === idModification) {
      annulerModification();
    }
  };

  // ETAPE 9 : Filtrage

  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  const depensesFiltrees = depenses.filter((depense) => {
    if (filtre === 'En attente') {
      return depense.validee === false;
    }

    return true;
  });

  // AFFICHAGE

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>
        Suivi des dépenses étudiantes
      </Text>

      {/* Formulaire */}

      <View style={styles.section}>
        <Text style={styles.titreSection}>
          {modeModification ? 'Modifier une dépense' : 'Ajouter une dépense'}
        </Text>

        <Text>Libellé</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Cahier"
          value={libelle}
          onChangeText={setLibelle}
        />

        <Text>Montant (DH)</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : 50"
          value={montant}
          onChangeText={setMontant}
          keyboardType="decimal-pad"
        />

        <Text>Catégorie</Text>

        <View style={styles.ligne}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategorie(cat)}
              style={[
                styles.boutonCategorie,
                categorie === cat && styles.selectionne,
              ]}
            >
              <Text>{cat}</Text>
            </Pressable>
          ))}
        </View>

        {erreur !== '' && (
          <Text style={styles.erreur}>{erreur}</Text>
        )}

        {modeModification ? (
          <View>
            <Pressable
              style={styles.bouton}
              onPress={enregistrerModification}
            >
              <Text style={styles.texteBlanc}>Enregistrer</Text>
            </Pressable>

            <Pressable
              style={styles.boutonAnnuler}
              onPress={annulerModification}
            >
              <Text>Annuler</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={styles.bouton}
            onPress={ajouterDepense}
          >
            <Text style={styles.texteBlanc}>Ajouter</Text>
          </Pressable>
        )}
      </View>

      {/* ETAPE 5 : Statistiques */}

      <View style={styles.section}>
        <Text style={styles.titreSection}>Statistiques</Text>

        <Text>Budget : {budget} DH</Text>
        <Text>Total des dépenses : {total} DH</Text>
        <Text>Dépenses validées : {validees}</Text>
        <Text>Dépenses en attente : {enAttente}</Text>

        <Text>
          {restant >= 0
            ? `Budget restant : ${restant} DH`
            : `Dépassement : ${Math.abs(restant)} DH`}
        </Text>
      </View>

      {/* ETAPE 9 : Filtrage */}

      <View style={styles.section}>
        <Text style={styles.titreSection}>Liste des dépenses</Text>

        <View style={styles.ligne}>
          <Pressable
            onPress={() => setFiltre('Toutes')}
            style={[
              styles.boutonCategorie,
              filtre === 'Toutes' && styles.selectionne,
            ]}
          >
            <Text>Toutes</Text>
          </Pressable>

          <Pressable
            onPress={() => setFiltre('En attente')}
            style={[
              styles.boutonCategorie,
              filtre === 'En attente' && styles.selectionne,
            ]}
          >
            <Text>En attente</Text>
          </Pressable>
        </View>

        {depensesFiltrees.length === 0 ? (
          <Text>Aucune dépense disponible</Text>
        ) : (
          depensesFiltrees.map((depense) => (
            <View key={depense.id} style={styles.carte}>

              <Text style={styles.nom}>
                {depense.libelle}
              </Text>

              <Text>Montant : {depense.montant} MAD</Text>
              <Text>Catégorie : {depense.categorie}</Text>

              <Text>
                {depense.validee ? 'Validée' : 'En attente'}
              </Text>

              <Pressable
                style={styles.boutonPetit}
                onPress={() => changerEtat(depense.id)}
              >
                <Text>
                  {depense.validee ? 'Annuler validation' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.boutonModifier}
                onPress={() => modifierDepense(depense)}
              >
                <Text>Modifier</Text>
              </Pressable>

              <Pressable
                style={styles.boutonSupprimer}
                onPress={() => supprimerDepense(depense.id)}
              >
                <Text>Supprimer</Text>
              </Pressable>

            </View>
          ))
        )}
      </View>

    </ScrollView>
  );
}

// STYLE

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 18,
    paddingTop: 45,
  },

  titre: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#263B50',
  },

  sousTitre: {
    color: '#777777',
    marginTop: 5,
  },

  section: {
    backgroundColor: 'white',
    padding: 15,
    marginTop: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },

  titreSection: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#263B50',
  },

  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    padding: 10,
    marginTop: 5,
    marginBottom: 10,
    borderRadius: 5,
  },

  ligne: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },

  boutonCategorie: {
    backgroundColor: '#EEEEEE',
    padding: 10,
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 5,
  },

  selectionne: {
    backgroundColor: '#C8DFF2',
  },

  bouton: {
    backgroundColor: '#497DA5',
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
    borderRadius: 5,
  },

  texteBlanc: {
    color: 'white',
    fontWeight: 'bold',
  },

  boutonAnnuler: {
    backgroundColor: '#EEEEEE',
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
    borderRadius: 5,
  },

  erreur: {
    color: 'red',
    marginTop: 8,
  },

  carte: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    padding: 12,
    marginTop: 10,
    borderRadius: 5,
  },

  nom: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#263B50',
  },

  boutonPetit: {
    backgroundColor: '#EEEEEE',
    padding: 9,
    marginTop: 8,
    borderRadius: 5,
  },

  boutonModifier: {
    backgroundColor: '#DCEAF5',
    padding: 9,
    marginTop: 6,
    borderRadius: 5,
  },

  boutonSupprimer: {
    backgroundColor: '#F5DDDD',
    padding: 9,
    marginTop: 6,
    borderRadius: 5,
  },
});
