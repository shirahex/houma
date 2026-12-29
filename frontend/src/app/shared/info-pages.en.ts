import { InfoPageContent } from './info-pages';
import { REPOSITORY } from './repository';

export const ENGLISH_PAGES: readonly InfoPageContent[] = [
  {
    path: 'a-propos',
    title: 'About',
    house: 'corner',
    intro: 'An app to ask a question about a place, and get answers from the people close to it.',
    sections: [
      {
        title: 'Where the idea comes from',
        paragraphs: [
          'Amine has just arrived in a new city. He is looking for a pharmacy open at night, a plumber, a quiet café. The people of the neighbourhood already know the answer, but he does not know them yet.',
          'Each question has a street plate, and the distance decides who can answer.',
        ],
      },
      {
        title: 'Who made it',
        paragraphs: [
          'My name is Marouane Daouki. I am in the second year of a Master in Artificial Intelligence in Casablanca. I made this project for a technical exercise.',
        ],
        link: { label: 'See the code on GitHub', url: REPOSITORY },
      },
      {
        title: 'How it is made',
        paragraphs: [
          'The server uses Ruby on Rails and MongoDB, which sorts the questions by distance. The interface uses Angular and Bootstrap. The maps come from OpenStreetMap.',
          'An optional service compares the meaning of texts, even between two languages. It is used by the search, and to show the questions that already exist nearby.',
        ],
      },
    ],
  },
  {
    path: 'questions-frequentes',
    title: 'Frequent questions',
    house: 'shop',
    intro: 'The answers to the questions about the site itself.',
    folded: true,
    sections: [
      {
        title: 'Why am I too far to answer?',
        paragraphs: [
          'The person who asks a question chooses its reach: 1, 3 or 10\u00a0km around the place. Beyond it, you can read the question and add it to your favorites, but not answer it.',
        ],
      },
      {
        title: 'Do I have to give my position?',
        paragraphs: ['No. You can choose a district in the list, or touch a point on the map.'],
      },
      {
        title: 'Can other people see where I am?',
        paragraphs: [
          'No. When you answer, they only see your distance to the question, rounded to 100\u00a0m. When you ask a question, the place you choose is public: avoid your exact address.',
        ],
      },
      {
        title: 'Do I need an account?',
        paragraphs: [
          'Not to read. You need one to ask, answer and keep favorites. An email and a password are enough.',
        ],
      },
      {
        title: 'I forgot my password, what can I do?',
        paragraphs: [
          'It cannot be recovered for now: the site does not send emails. You have to create another account.',
        ],
      },
      {
        title: 'Can I change or delete a question?',
        paragraphs: ['Not yet. Read it again before you publish it.'],
      },
      {
        title: 'Is the walking time exact?',
        paragraphs: [
          'No, it is an estimate: the straight distance, multiplied by 1.3 because streets turn, at 5\u00a0km/h.',
        ],
      },
    ],
  },
  {
    path: 'contact',
    title: 'Contact',
    house: 'medina',
    intro: 'To report a problem or suggest an idea.',
    sections: [
      {
        title: 'A problem on the site',
        paragraphs: [
          'Say what you wanted to do, what happened, and on which device. A screenshot helps a lot. Never write your password.',
        ],
        link: { label: 'Write on GitHub', url: `${REPOSITORY}/issues` },
      },
      {
        title: 'A question about the city',
        paragraphs: ['Ask it on the site: the people close to the place will see it.'],
      },
    ],
  },
  {
    path: 'confidentialite',
    title: 'Privacy',
    house: 'flats',
    intro: 'What the site stores, what other people see, and what stays in your browser.',
    sections: [
      {
        title: 'What is stored',
        paragraphs: [
          'Your email, your password in an encrypted form that cannot be read back, and your first name or nickname if you give one.',
          'Your questions with their place, your answers, and your favorites.',
          'The technical log of the application keeps the pages requested and the IP addresses. Emails, passwords, positions and searches are removed from it.',
        ],
      },
      {
        title: 'Where the data is',
        paragraphs: [
          'Online, at houma-six.vercel.app, the site is hosted by Vercel, and the data is in a MongoDB Atlas database in Frankfurt, Germany.',
          'Vercel receives each request with its IP address. It also keeps, for one hour, the complete address of the requests, which contains the position used to sort the questions and the words of a search.',
          'When somebody starts the site on their own computer, the data and the log stay on this computer.',
        ],
      },
      {
        title: 'Your position',
        paragraphs: [
          'It is sent to the server to sort the questions and check that you are close enough to answer. It is not stored in the database. With an answer, the server only keeps the distance, rounded to 100\u00a0m.',
        ],
      },
      {
        title: 'What other people see',
        paragraphs: [
          'Your questions and your answers, with your first name or nickname. Your email is never shown.',
        ],
      },
      {
        title: 'In your browser',
        paragraphs: [
          'One cookie, needed to stay signed in. The browser also keeps the chosen place, your preferences and the draft of your question. There is no advertising and no audience measurement.',
        ],
      },
      {
        title: 'The maps',
        paragraphs: [
          'The images of the maps come directly from the servers of OpenStreetMap, which therefore receive your IP address and the area shown.',
        ],
        link: {
          label: 'Privacy at OpenStreetMap',
          url: 'https://osmfoundation.org/wiki/Privacy_Policy',
        },
      },
      {
        title: 'Deleting your data',
        paragraphs: [
          'The site does not let you delete an account yet, online or on a computer. On your own computer, you can erase all the data with the command given in the README.',
        ],
      },
    ],
  },
  {
    path: 'conditions',
    title: 'Terms of use',
    house: 'tower',
    intro: 'The simple rules that keep the answers useful.',
    sections: [
      {
        title: 'What you publish',
        paragraphs: [
          "Your questions and your answers are public. You are responsible for them. Do not write someone else's address, phone number or full name.",
        ],
      },
      {
        title: 'What is not accepted',
        paragraphs: ['Insults, threats, advertising, scams and anything forbidden by law.'],
      },
      {
        title: 'The answers of the neighbours',
        paragraphs: [
          'They come from other people and can contain mistakes. For a question about health, law or money, ask a professional. In an emergency, call the emergency services.',
        ],
      },
      {
        title: 'A demonstration project',
        paragraphs: [
          'The site is provided as it is, without a guarantee. It can stop and its data can be erased at any time.',
        ],
      },
    ],
  },
  {
    path: 'mentions-legales',
    title: 'Legal notice',
    house: 'corner',
    intro: 'Who makes the site, where it is, and who owns the images and the tools.',
    sections: [
      {
        title: 'Publisher',
        paragraphs: ['Marouane Daouki, Casablanca. Personal project, without commercial activity.'],
      },
      {
        title: 'Hosting',
        paragraphs: [
          'The online version, houma-six.vercel.app, is hosted by Vercel. Its data is on MongoDB Atlas, in Frankfurt, Germany.',
          'The code is public, so anybody can also start the site on their own computer. It then runs on this computer, with its own data, and without Vercel or MongoDB Atlas.',
        ],
      },
      {
        title: 'Maps and places',
        paragraphs: [
          'The data and the images of the maps belong to the OpenStreetMap contributors, under the ODbL licence.',
        ],
        link: {
          label: 'Licence of OpenStreetMap',
          url: 'https://www.openstreetmap.org/copyright',
        },
      },
      {
        title: 'Illustrations',
        paragraphs: [
          'The houses were generated with an artificial intelligence tool, then cut out and assembled for this site. The taxi, the plates and the patterns are drawn in the code.',
        ],
      },
      {
        title: 'Example questions',
        paragraphs: [
          'The questions and the people present at the start are invented. The places exist.',
        ],
      },
    ],
  },
];
