window.MOUBADARA_CONFIG = {
  STORAGE_KEYS: {
    DATA: 'moubadara_data_v1',
    SESSION: 'moubadara_session_v1',
    LANG: 'moubadara_lang_v1',
    WEATHER: 'moubadara_weather_v1',
    USERS: 'moubadara_users_v1'
  },
  DEFAULT_LANG: 'fr',
  SUPPORTED_LANGS: ['fr', 'ar', 'en'],
  CITIES: ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tangier', 'Agadir'],
  INITIATIVE_STATUSES: ['active', 'completed', 'planned', 'cancelled'],
  PAYMENT_STATUSES: ['completed', 'pending', 'failed'],
  PARTICIPATION_STATUSES: ['pending', 'accepted', 'refused'],
  TRAINING_FORMATS: ['in_person', 'online'],
  TRAINING_STATUSES: ['open', 'full', 'completed'],
  DOCUMENT_CATEGORIES: ['cin', 'cv', 'other'],
  UPLOAD_RULES: {
    MAX_SIZE_BYTES: 2 * 1024 * 1024,
    ALLOWED_TYPES: ['application/pdf', 'image/jpeg', 'image/png']
  },
  USERS: [
    {
      email: 'admin@app.com',
      password: 'admin123',
      name: 'Salma El Idrissi',
      role: 'admin',
      initials: 'SE'
    },
    {
      email: 'user@app.com',
      password: 'user123',
      name: 'Youssef Benali',
      role: 'user',
      initials: 'YB'
    }
  ],
  PUBLIC_API_URL: 'https://api.open-meteo.com/v1/forecast?latitude=33.5731&longitude=-7.5898&current=temperature_2m',
  CHART_COLORS: [
    '#1B4332',
    '#C25E3E',
    '#2D6A4F',
    '#D49A42',
    '#4A6B5D',
    '#8B5E3C'
  ],
  FALLBACK_SEED: {
    categories: [
      { id: 'cat-1', name: 'Environnement & Propreté', description: 'Campagnes de nettoyage des quartiers, plages et espaces publics.' },
      { id: 'cat-2', name: 'Solidarité Alimentaire', description: "Distribution de paniers alimentaires, repas chauds et aide d'urgence." },
      { id: 'cat-3', name: 'Éducation & Jeunesse', description: 'Soutien scolaire gratuit, ateliers numériques et bibliothèques de quartier.' },
      { id: 'cat-4', name: 'Reboisement & Écologie', description: "Plantation d'arbres, jardins partagés et sensibilisation climatique." },
      { id: 'cat-5', name: 'Santé & Entraide', description: 'Caravanes médicales, dons de sang et accompagnement des personnes âgées.' },
      { id: 'cat-6', name: 'Culture & Patrimoine', description: 'Valorisation du patrimoine local, fresques murales et rencontres citoyennes.' }
    ],
    organizers: [
      { id: 'org-1', name: 'Youssef El Amrani', email: 'youssef@daralbidaverte.ma', organization: 'Association Dar Al Bida Verte', city: 'Casablanca' },
      { id: 'org-2', name: 'Salma Bennani', email: 'salma@rabatsolidaire.ma', organization: 'Collectif Rabat Solidaire', city: 'Rabat' },
      { id: 'org-3', name: 'Karim Tazi', email: 'karim@atlasespoir.ma', organization: 'Fondation Atlas Espoir', city: 'Marrakech' },
      { id: 'org-4', name: 'Nadia Chraibi', email: 'nadia@clubfes.ma', organization: 'Club Éducation Fès', city: 'Fès' },
      { id: 'org-5', name: 'Omar Fassi-Fihri', email: 'omar@tangerlittoral.ma', organization: 'Réseau Tanger Littoral', city: 'Tangier' },
      { id: 'org-6', name: 'Khadija Alaoui', email: 'khadija@soussinit.ma', organization: 'Souss Initiative Durable', city: 'Agadir' },
      { id: 'org-7', name: 'Mehdi Benjelloun', email: 'mehdi@anfa-jeunes.ma', organization: 'Mouvement Jeunesse Anfa', city: 'Casablanca' },
      { id: 'org-8', name: 'Fatima-Zahra Idrissi', email: 'fatima@medina-culture.ma', organization: 'Maison de la Culture Médina', city: 'Fès' }
    ],
    initiatives: [
      { id: 'ini-1', title: 'Nettoyage de la Corniche Ain Diab', description: 'Mobilisation citoyenne pour collecter les déchets plastiques le long de la plage.', categoryId: 'cat-1', city: 'Casablanca', date: '2026-12-13', status: 'active', organizerId: 'org-1' },
      { id: 'ini-2', title: 'Paniers Solidaires Hiver Atlas', description: 'Distribution de denrées alimentaires de base aux familles des zones rurales voisines.', categoryId: 'cat-2', city: 'Marrakech', date: '2026-12-12', status: 'active', organizerId: 'org-3' },
      { id: 'ini-3', title: 'Soutien Scolaire Collège Hassan', description: 'Séances hebdomadaires de mathématiques et langues animées par des bénévoles.', categoryId: 'cat-3', city: 'Rabat', date: '2026-12-10', status: 'active', organizerId: 'org-2' },
      { id: 'ini-4', title: 'Plantation 500 Arganiers Souss', description: "Opération de reboisement participatif et sensibilisation à la gestion de l'eau.", categoryId: 'cat-4', city: 'Agadir', date: '2026-12-05', status: 'planned', organizerId: 'org-6' },
      { id: 'ini-5', title: 'Caravane Don de Sang Cap Spartel', description: 'Collecte mobile en partenariat avec les équipes médicales régionales.', categoryId: 'cat-5', city: 'Tangier', date: '2026-12-02', status: 'completed', organizerId: 'org-5' },
      { id: 'ini-6', title: 'Fresques Murales Quartier Batha', description: 'Embellissement des ruelles de la médina avec de jeunes artistes locaux.', categoryId: 'cat-6', city: 'Fès', date: '2026-11-21', status: 'completed', organizerId: 'org-8' },
      { id: 'ini-7', title: 'Atelier Codage Jeunes Hay Hassani', description: 'Initiation gratuite aux outils numériques pour les lycéens du quartier.', categoryId: 'cat-3', city: 'Casablanca', date: '2026-11-12', status: 'active', organizerId: 'org-7' },
      { id: 'ini-8', title: 'Jardin Partagé Agdal', description: "Création d'un espace vert éducatif entretenu par les habitants du quartier.", categoryId: 'cat-4', city: 'Rabat', date: '2026-10-18', status: 'completed', organizerId: 'org-2' },
      { id: 'ini-9', title: 'Table du Soir Bab Doukkala', description: 'Préparation et distribution de repas chauds pour les travailleurs précaires.', categoryId: 'cat-2', city: 'Marrakech', date: '2026-09-24', status: 'completed', organizerId: 'org-3' },
      { id: 'ini-10', title: 'Plage Propre Achakkar', description: 'Tri sélectif et installation de panneaux de sensibilisation sur le littoral.', categoryId: 'cat-1', city: 'Tangier', date: '2026-08-14', status: 'completed', organizerId: 'org-5' },
      { id: 'ini-11', title: 'Bibliothèque Ouverte Oued Fès', description: "Collecte de manuels et création d'un coin lecture ouvert le week-end.", categoryId: 'cat-3', city: 'Fès', date: '2026-06-08', status: 'completed', organizerId: 'org-4' },
      { id: 'ini-12', title: 'Visite Solidaire Maison de Retraite', description: 'Accompagnement médical léger et après-midi convivial avec les résidents.', categoryId: 'cat-5', city: 'Agadir', date: '2026-04-19', status: 'cancelled', organizerId: 'org-6' },
      { id: 'ini-13', title: 'Rénovation Terrain Sportif Maarif', description: 'Peinture des lignes et pose de filets neufs par les jeunes du quartier.', categoryId: 'cat-6', city: 'Casablanca', date: '2026-12-13', status: 'planned', organizerId: 'org-1' },
      { id: 'ini-14', title: 'Reboisement Ceinture Verte Fès', description: "Plantation d'oliviers et cyprès le long des axes périurbains.", categoryId: 'cat-4', city: 'Fès', date: '2026-02-27', status: 'completed', organizerId: 'org-4' }
    ],
    participants: [
      { id: 'par-1', fullName: 'Hamza Berrada', email: 'hamza.berrada@gmail.com', city: 'Casablanca', phone: '+212 661-234510', registrationDate: '2026-12-13' },
      { id: 'par-2', fullName: 'Amina Ouazzani', email: 'amina.ouazzani@outlook.com', city: 'Rabat', phone: '+212 662-889104', registrationDate: '2026-12-12' },
      { id: 'par-3', fullName: 'Rachid El Mansouri', email: 'rachid.mansouri@gmail.com', city: 'Marrakech', phone: '+212 663-441290', registrationDate: '2026-12-09' },
      { id: 'par-4', fullName: 'Imane Lahlou', email: 'imane.lahlou@yahoo.fr', city: 'Fès', phone: '+212 664-772133', registrationDate: '2026-12-04' },
      { id: 'par-5', fullName: 'Tarik Ziani', email: 'tarik.ziani@gmail.com', city: 'Tangier', phone: '+212 665-309812', registrationDate: '2026-11-28' },
      { id: 'par-6', fullName: 'Meryem Benali', email: 'meryem.benali@gmail.com', city: 'Agadir', phone: '+212 666-912450', registrationDate: '2026-11-15' },
      { id: 'par-7', fullName: 'Othmane Kabbaj', email: 'othmane.kabbaj@gmail.com', city: 'Casablanca', phone: '+212 667-510293', registrationDate: '2026-10-22' },
      { id: 'par-8', fullName: 'Soukaina El Kettani', email: 'soukaina.kettani@gmail.com', city: 'Rabat', phone: '+212 668-140982', registrationDate: '2026-09-19' },
      { id: 'par-9', fullName: 'Adil Sefrioui', email: 'adil.sefrioui@gmail.com', city: 'Marrakech', phone: '+212 669-823411', registrationDate: '2026-08-05' },
      { id: 'par-10', fullName: 'Houda Benkirane', email: 'houda.benkirane@outlook.com', city: 'Fès', phone: '+212 670-619204', registrationDate: '2026-07-11' },
      { id: 'par-11', fullName: 'Anas El Ghazali', email: 'anas.ghazali@gmail.com', city: 'Tangier', phone: '+212 671-402918', registrationDate: '2026-05-17' },
      { id: 'par-12', fullName: 'Zineb Tounsi', email: 'zineb.tounsi@gmail.com', city: 'Agadir', phone: '+212 672-338190', registrationDate: '2026-04-02' },
      { id: 'par-13', fullName: 'Badr Eddine Cherkaoui', email: 'badr.cherkaoui@gmail.com', city: 'Casablanca', phone: '+212 673-901245', registrationDate: '2026-12-13' },
      { id: 'par-14', fullName: 'Ghita Berrada', email: 'ghita.berrada@gmail.com', city: 'Rabat', phone: '+212 674-552019', registrationDate: '2026-03-14' },
      { id: 'par-15', fullName: 'Nabil El Hachimi', email: 'nabil.hachimi@gmail.com', city: 'Marrakech', phone: '+212 675-119402', registrationDate: '2026-01-25' }
    ],
    donations: [
      { id: 'don-1', donor: 'Société Atlas Logistique', initiativeId: 'ini-2', amount: 4500, date: '2026-12-13', paymentStatus: 'completed' },
      { id: 'don-2', donor: 'Driss Benmoussa', initiativeId: 'ini-1', amount: 800, date: '2026-12-12', paymentStatus: 'completed' },
      { id: 'don-3', donor: 'Librairie Al Maarif', initiativeId: 'ini-3', amount: 1500, date: '2026-12-10', paymentStatus: 'completed' },
      { id: 'don-4', donor: 'Samira El Fassi', initiativeId: 'ini-4', amount: 1200, date: '2026-12-06', paymentStatus: 'pending' },
      { id: 'don-5', donor: 'Coopérative Argan Souss', initiativeId: 'ini-4', amount: 3200, date: '2026-12-03', paymentStatus: 'completed' },
      { id: 'don-6', donor: 'Khalid Filali', initiativeId: 'ini-5', amount: 600, date: '2026-11-28', paymentStatus: 'completed' },
      { id: 'don-7', donor: 'Atelier Zellige Fès', initiativeId: 'ini-6', amount: 2200, date: '2026-11-18', paymentStatus: 'completed' },
      { id: 'don-8', donor: 'Noura Chbani', initiativeId: 'ini-7', amount: 950, date: '2026-10-29', paymentStatus: 'completed' },
      { id: 'don-9', donor: 'Yassine El Kadiri', initiativeId: 'ini-8', amount: 1100, date: '2026-09-14', paymentStatus: 'completed' },
      { id: 'don-10', donor: 'Fondation Tamazight', initiativeId: 'ini-9', amount: 5000, date: '2026-08-22', paymentStatus: 'completed' },
      { id: 'don-11', donor: 'Hicham Ouahbi', initiativeId: 'ini-10', amount: 400, date: '2026-07-09', paymentStatus: 'failed' },
      { id: 'don-12', donor: 'Imprimerie Saiss', initiativeId: 'ini-11', amount: 1800, date: '2026-05-25', paymentStatus: 'completed' },
      { id: 'don-13', donor: 'Amine Lahbabi', initiativeId: 'ini-13', amount: 2400, date: '2026-12-13', paymentStatus: 'pending' },
      { id: 'don-14', donor: 'Pépinière Moyen Atlas', initiativeId: 'ini-14', amount: 2750, date: '2026-02-18', paymentStatus: 'completed' }
    ],
    trainings: [
      {
        id: 'trn-1',
        title: 'Initiation au Développement Web & Outils Numériques',
        description: 'Formation pratique gratuite sur HTML, CSS, JavaScript et la création de sites web pour les jeunes chercheurs d’emploi.',
        categoryId: 'cat-3',
        city: 'Casablanca',
        date: '2026-12-20',
        duration: '4 semaines',
        format: 'in_person',
        instructor: 'Mehdi Benjelloun',
        capacity: 30,
        status: 'open'
      },
      {
        id: 'trn-2',
        title: 'Gestion de Projet Associatif & Impact Local',
        description: 'Apprenez à structurer une initiative citoyenne, gérer un budget transparent et mobiliser des bénévoles.',
        categoryId: 'cat-3',
        city: 'Rabat',
        date: '2026-12-22',
        duration: '2 semaines',
        format: 'online',
        instructor: 'Salma Bennani',
        capacity: 50,
        status: 'open'
      },
      {
        id: 'trn-3',
        title: 'Entrepreneuriat Social & Coopératives Durables',
        description: 'Accompagnement à la création de coopératives locales, modèle économique solidaire et accès au marché.',
        categoryId: 'cat-4',
        city: 'Agadir',
        date: '2026-12-28',
        duration: '3 semaines',
        format: 'in_person',
        instructor: 'Khadija Alaoui',
        capacity: 25,
        status: 'open'
      },
      {
        id: 'trn-4',
        title: 'Premiers Secours & Prévention Sanitaire Communautaire',
        description: 'Gestes qui sauvent, hygiène préventive et organisation de campagnes de sensibilisation dans les quartiers.',
        categoryId: 'cat-5',
        city: 'Marrakech',
        date: '2027-01-05',
        duration: '5 jours',
        format: 'in_person',
        instructor: 'Dr. Karim Tazi',
        capacity: 20,
        status: 'open'
      },
      {
        id: 'trn-5',
        title: 'Communication Professionnelle & Préparation à l’Emploi',
        description: 'Rédaction de CV, simulation d’entretien et prise de parole en public en français et en arabe.',
        categoryId: 'cat-3',
        city: 'Fès',
        date: '2027-01-10',
        duration: '2 semaines',
        format: 'online',
        instructor: 'Nadia Chraibi',
        capacity: 40,
        status: 'open'
      }
    ],
    participations: [
      {
        id: 'ptp-1',
        type: 'initiative',
        targetId: 'ini-1',
        userEmail: 'user@app.com',
        fullName: 'Youssef Benali',
        email: 'user@app.com',
        phone: '+212 661-445566',
        city: 'Casablanca',
        motivation: 'Je souhaite contribuer au nettoyage du littoral et sensibiliser les jeunes de mon quartier.',
        documents: [],
        status: 'accepted',
        createdAt: '2026-12-10'
      },
      {
        id: 'ptp-2',
        type: 'training',
        targetId: 'trn-1',
        userEmail: 'user@app.com',
        fullName: 'Youssef Benali',
        email: 'user@app.com',
        phone: '+212 661-445566',
        city: 'Casablanca',
        motivation: 'Je veux acquérir des compétences numériques pour trouver un emploi dans le secteur tech.',
        documents: [],
        status: 'pending',
        createdAt: '2026-12-13'
      }
    ],
    notifications: [
      {
        id: 'not-1',
        userEmail: 'user@app.com',
        titleKey: 'notifAcceptedTitle',
        message: 'Votre participation à "Nettoyage de la Corniche Ain Diab" a été acceptée.',
        type: 'status_change',
        read: false,
        createdAt: '2026-12-11T10:30:00Z'
      },
      {
        id: 'not-2',
        userEmail: 'user@app.com',
        titleKey: 'notifRegisteredTitle',
        message: 'Votre inscription à "Initiation au Développement Web & Outils Numériques" est en attente de validation.',
        type: 'registration',
        read: false,
        createdAt: '2026-12-13T14:15:00Z'
      }
    ],
    profiles: [
      {
        email: 'user@app.com',
        fullName: 'Youssef Benali',
        phone: '+212 661-445566',
        city: 'Casablanca',
        bio: 'Citoyen engagé pour l’inclusion numérique et l’environnement.',
        skills: 'Bénévolat, Bureautique, Animation jeunesse',
        documents: []
      }
    ]
  }
};
