import { InfoPageContent } from './info-pages';
import { REPOSITORY } from './repository';

export const FRENCH_PAGES: readonly InfoPageContent[] = [
  {
    path: 'a-propos',
    title: 'À propos',
    house: 'corner',
    intro:
      'Une application pour poser une question à un endroit, et recevoir la réponse des personnes qui en sont proches.',
    sections: [
      {
        title: "D'où vient l'idée",
        paragraphs: [
          "Amine vient d'arriver dans une nouvelle ville. Il cherche une pharmacie de nuit, un plombier, un café calme. Les personnes du quartier connaissent déjà la réponse, mais il ne les connaît pas encore.",
          'Chaque question porte une plaque de rue, et la distance décide qui peut répondre.',
        ],
      },
      {
        title: "Qui l'a faite",
        paragraphs: [
          "Je m'appelle Marouane Daouki. Je suis en Master 2 d'intelligence artificielle à Casablanca. J'ai réalisé ce projet pour un exercice technique.",
        ],
        link: { label: 'Voir le code sur GitHub', url: REPOSITORY },
      },
      {
        title: 'Comment elle est faite',
        paragraphs: [
          "Le serveur utilise Ruby on Rails et MongoDB, qui trie les questions par distance. L'interface utilise Angular et Bootstrap. Les cartes viennent d'OpenStreetMap.",
          "Un service facultatif compare le sens des textes, même entre deux langues. Il sert à la recherche, et à montrer les questions qui existent déjà près d'ici.",
        ],
      },
    ],
  },
  {
    path: 'questions-frequentes',
    title: 'Questions fréquentes',
    house: 'shop',
    intro: 'Les réponses aux questions sur le site lui-même.',
    folded: true,
    sections: [
      {
        title: 'Pourquoi suis-je trop loin pour répondre\u00a0?',
        paragraphs: [
          "La personne qui pose une question choisit sa portée : 1, 3 ou 10\u00a0km autour du lieu. Au-delà, vous pouvez lire la question et l'ajouter à vos favoris, mais pas y répondre.",
        ],
      },
      {
        title: 'Dois-je donner ma position\u00a0?',
        paragraphs: [
          'Non. Vous pouvez choisir un quartier dans la liste, ou toucher un point sur la carte.',
        ],
      },
      {
        title: 'Les autres voient-ils où je suis\u00a0?',
        paragraphs: [
          'Non. Quand vous répondez, les autres voient seulement votre distance à la question, arrondie à 100\u00a0m. Quand vous posez une question, le lieu que vous choisissez est public : évitez votre adresse exacte.',
        ],
      },
      {
        title: 'Faut-il un compte\u00a0?',
        paragraphs: [
          'Pas pour lire. Il en faut un pour poser une question, répondre et garder des favoris. Un email et un mot de passe suffisent.',
        ],
      },
      {
        title: "J'ai oublié mon mot de passe, que faire\u00a0?",
        paragraphs: [
          "Il ne peut pas être retrouvé pour le moment : le site n'envoie pas d'email. Il faut créer un autre compte.",
        ],
      },
      {
        title: 'Puis-je modifier ou supprimer une question\u00a0?',
        paragraphs: ['Pas encore. Relisez-la avant de la publier.'],
      },
      {
        title: 'Le temps de marche est-il exact\u00a0?',
        paragraphs: [
          "Non, c'est une estimation : la distance à vol d'oiseau, multipliée par 1,3 parce que les rues tournent, à 5\u00a0km/h.",
        ],
      },
    ],
  },
  {
    path: 'contact',
    title: 'Contact',
    house: 'medina',
    intro: 'Pour signaler un problème ou proposer une idée.',
    sections: [
      {
        title: 'Un problème sur le site',
        paragraphs: [
          "Dites ce que vous vouliez faire, ce qui s'est passé, et sur quel appareil. Une capture d'écran aide beaucoup. N'écrivez jamais votre mot de passe.",
        ],
        link: { label: 'Écrire sur GitHub', url: `${REPOSITORY}/issues` },
      },
      {
        title: 'Une question sur la ville',
        paragraphs: [
          'Posez-la directement sur le site : les personnes proches du lieu la verront.',
        ],
      },
    ],
  },
  {
    path: 'confidentialite',
    title: 'Confidentialité',
    house: 'flats',
    intro:
      'Ce que le site enregistre, ce que les autres voient, et ce qui reste dans votre navigateur.',
    sections: [
      {
        title: 'Ce qui est enregistré',
        paragraphs: [
          'Votre email, votre mot de passe sous une forme chiffrée qui ne permet pas de le relire, et votre prénom ou pseudo si vous en donnez un.',
          'Vos questions avec leur lieu, vos réponses, et vos favoris.',
          "Le journal technique de l'application garde les pages demandées et les adresses IP. Les emails, les mots de passe, les positions et les recherches en sont retirés.",
        ],
      },
      {
        title: 'Où sont les données',
        paragraphs: [
          'En ligne, sur houma-six.vercel.app, le site est hébergé par Vercel, et les données sont dans une base MongoDB Atlas à Francfort, en Allemagne.',
          "Vercel reçoit chaque demande avec son adresse IP. Il garde aussi, pendant une heure, l'adresse complète des demandes, qui contient la position utilisée pour trier les questions et les mots d'une recherche.",
          'Quand une personne lance le site sur son propre ordinateur, les données et le journal restent sur cet ordinateur.',
        ],
      },
      {
        title: 'Votre position',
        paragraphs: [
          "Elle est envoyée au serveur pour trier les questions et vérifier que vous êtes assez proche pour répondre. Elle n'est pas enregistrée dans la base de données. Avec une réponse, le serveur garde seulement la distance, arrondie à 100\u00a0m.",
        ],
      },
      {
        title: 'Ce que les autres voient',
        paragraphs: [
          "Vos questions et vos réponses, avec votre prénom ou pseudo. Votre email n'est jamais montré.",
        ],
      },
      {
        title: 'Dans votre navigateur',
        paragraphs: [
          "Un seul cookie, nécessaire pour rester connecté. Le navigateur garde aussi le lieu choisi, vos préférences et le brouillon de votre question. Il n'y a ni publicité, ni mesure d'audience.",
        ],
      },
      {
        title: 'Les cartes',
        paragraphs: [
          "Les images des cartes viennent directement des serveurs d'OpenStreetMap, qui reçoivent donc votre adresse IP et la zone affichée.",
        ],
        link: {
          label: "Confidentialité d'OpenStreetMap",
          url: 'https://osmfoundation.org/wiki/Privacy_Policy',
        },
      },
      {
        title: 'Supprimer vos données',
        paragraphs: [
          'Le site ne permet pas encore de supprimer un compte, en ligne comme sur un ordinateur. Sur votre propre ordinateur, vous pouvez effacer toutes les données avec la commande donnée dans le README.',
        ],
      },
    ],
  },
  {
    path: 'conditions',
    title: "Conditions d'utilisation",
    house: 'tower',
    intro: 'Les règles simples pour que les réponses restent utiles.',
    sections: [
      {
        title: 'Ce que vous publiez',
        paragraphs: [
          "Vos questions et vos réponses sont publiques. Vous en êtes responsable. N'écrivez pas l'adresse, le téléphone ou le nom complet de quelqu'un d'autre.",
        ],
      },
      {
        title: "Ce qui n'est pas accepté",
        paragraphs: [
          'Les insultes, les menaces, la publicité, les arnaques et tout contenu interdit par la loi.',
        ],
      },
      {
        title: 'Les réponses des voisins',
        paragraphs: [
          "Elles viennent d'autres personnes et peuvent contenir des erreurs. Pour une question de santé, de droit ou d'argent, demandez à un professionnel. En cas d'urgence, appelez les secours.",
        ],
      },
      {
        title: 'Un projet de démonstration',
        paragraphs: [
          "Le site est fourni tel quel, sans garantie. Il peut s'arrêter et ses données peuvent être effacées à tout moment.",
        ],
      },
    ],
  },
  {
    path: 'mentions-legales',
    title: 'Mentions légales',
    house: 'corner',
    intro: 'Qui fait le site, où il se trouve, et à qui appartiennent les images et les outils.',
    sections: [
      {
        title: 'Éditeur',
        paragraphs: ['Marouane Daouki, Casablanca. Projet personnel, sans activité commerciale.'],
      },
      {
        title: 'Hébergement',
        paragraphs: [
          'La version en ligne, houma-six.vercel.app, est hébergée par Vercel. Ses données sont sur MongoDB Atlas, à Francfort, en Allemagne.',
          'Le code est public : chacun peut aussi lancer le site sur son propre ordinateur. Il fonctionne alors sur cet ordinateur, avec ses propres données, sans Vercel ni MongoDB Atlas.',
        ],
      },
      {
        title: 'Cartes et lieux',
        paragraphs: [
          'Les données et les images des cartes appartiennent aux contributeurs OpenStreetMap, sous licence ODbL.',
        ],
        link: { label: "Licence d'OpenStreetMap", url: 'https://www.openstreetmap.org/copyright' },
      },
      {
        title: 'Illustrations',
        paragraphs: [
          "Les maisons ont été générées avec un outil d'intelligence artificielle, puis découpées et assemblées pour ce site. Le taxi, les plaques et les motifs sont dessinés dans le code.",
        ],
      },
      {
        title: "Questions d'exemple",
        paragraphs: [
          'Les questions et les personnes présentes au démarrage sont inventées. Les lieux existent.',
        ],
      },
    ],
  },
];
