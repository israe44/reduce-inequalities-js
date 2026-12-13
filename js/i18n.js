(function () {
  const { STORAGE_KEYS, DEFAULT_LANG, SUPPORTED_LANGS } = window.MOUBADARA_CONFIG;

  const TRANSLATIONS = {
    fr: {
      appTagline: 'Initiatives Citoyennes au Maroc',
      civicPlatform: 'Maroc Citoyen',
      loginHeroTitle: 'Construisons ensemble des quartiers plus solidaires.',
      loginHeroSubtitle: 'Découvrez, organisez et suivez les actions locales partout au Maroc : environnement, éducation, solidarité et vie culturelle.',
      loginStatCities: 'Villes actives',
      loginStatLocal: 'Impact local',
      loginStatTransparent: 'Suivi transparent',
      loginTitle: 'Connexion',
      loginSubtitle: 'Accédez à votre espace de gestion communautaire.',
      emailLabel: 'Adresse e-mail',
      passwordLabel: 'Mot de passe',
      loginButton: 'Se connecter',
      demoAccountsTitle: 'Comptes de démonstration',
      loginInvalid: 'E-mail ou mot de passe incorrect.',
      loginRequired: 'Veuillez saisir votre e-mail et votre mot de passe.',
      loginSuccess: 'Bienvenue sur Moubadara.',
      logoutSuccess: 'Vous êtes déconnecté.',
      logout: 'Déconnexion',
      resetData: 'Réinitialiser les données',
      resetConfirmTitle: 'Réinitialiser les données',
      resetConfirmMsg: 'Toutes vos modifications locales seront remplacées par les données marocaines initiales. Continuer ?',
      resetSuccess: 'Les données initiales ont été restaurées.',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      save: 'Enregistrer',
      close: 'Fermer',
      delete: 'Supprimer',
      edit: 'Modifier',
      view: 'Détails',
      actions: 'Actions',
      add: 'Ajouter',
      exportCsv: 'Exporter CSV',
      searchPlaceholder: 'Rechercher...',
      clearFilters: 'Réinitialiser filtres',
      all: 'Tous',
      noResults: 'Aucun élément trouvé.',
      showingRange: 'Affichage {start}–{end} sur {total}',
      perPage: 'Par page',
      prev: 'Précédent',
      next: 'Suivant',
      requiredMark: '*',
      navDashboard: 'Tableau de bord',
      navInitiatives: 'Initiatives',
      navParticipants: 'Participants',
      navOrganizers: 'Organisateurs',
      navDonations: 'Dons',
      navCategories: 'Catégories',
      roleAdmin: 'Administrateur',
      roleUser: 'Membre Citoyen',
      periodDay: 'Jour',
      periodWeek: 'Semaine',
      periodMonth: 'Mois',
      periodYear: 'Année',
      filterCategory: 'Catégorie',
      kpiTotalInitiatives: 'Total des initiatives',
      kpiActiveInitiatives: 'Initiatives actives',
      kpiCompletedInitiatives: 'Initiatives terminées',
      kpiTotalParticipants: 'Total des participants',
      kpiTotalOrganizers: 'Total des organisateurs',
      kpiTotalDonations: 'Total des dons (MAD)',
      kpiSubCities: 'Sur 6 villes marocaines',
      kpiSubInProgress: 'Actions en cours',
      kpiSubAchieved: 'Actions finalisées',
      kpiSubCitizens: 'Citoyens inscrits',
      kpiSubAssociations: 'Associations & porteurs',
      kpiSubCompletedDonations: 'Dons validés',
      chartByCategory: 'Initiatives par catégorie',
      chartByStatus: 'Répartition par statut',
      chartByCity: 'Initiatives & Participants par ville',
      chartTrend: 'Évolution des initiatives & inscriptions',
      chartDonationsArea: 'Volume des dons (MAD) dans le temps',
      chartDatasetInitiatives: 'Initiatives',
      chartDatasetParticipants: 'Participants',
      chartDatasetDonations: 'Dons (MAD)',
      weatherLabel: 'Casablanca · Météo locale',
      fieldTitle: 'Titre',
      fieldDescription: 'Description',
      fieldCategory: 'Catégorie',
      fieldCity: 'Ville',
      fieldDate: 'Date',
      fieldStatus: 'Statut',
      fieldOrganizer: 'Organisateur',
      fieldFullName: 'Nom complet',
      fieldEmail: 'E-mail',
      fieldPhone: 'Téléphone',
      fieldRegistrationDate: "Date d'inscription",
      fieldName: 'Nom',
      fieldOrganization: 'Organisation',
      fieldInitiativesCount: "Nombre d'initiatives",
      fieldDonor: 'Donateur',
      fieldInitiative: 'Initiative',
      fieldAmount: 'Montant (MAD)',
      fieldPaymentStatus: 'Statut du paiement',
      fieldCategoryName: 'Nom de la catégorie',
      statusActive: 'Active',
      statusCompleted: 'Terminée',
      statusPlanned: 'Planifiée',
      statusCancelled: 'Annulée',
      payCompleted: 'Validé',
      payPending: 'En attente',
      payFailed: 'Échoué',
      filterStatus: 'Statut',
      filterCity: 'Ville',
      filterPeriod: 'Période',
      filterThisMonth: 'Ce mois',
      filterOlder: 'Mois précédents',
      filterActivity: 'Activité',
      filterWithInitiatives: 'Avec initiatives',
      filterNoInitiatives: 'Sans initiative',
      filterTwoPlus: '2+ initiatives',
      filterOnePlus: '1+ initiative',
      filterThreePlus: '3+ initiatives',
      filterPaymentStatus: 'Statut paiement',
      filterInitiative: 'Initiative',
      modalCreateTitle: 'Ajouter : {entity}',
      modalEditTitle: 'Modifier : {entity}',
      modalViewTitle: 'Détails : {entity}',
      modalDeleteTitle: 'Confirmer la suppression',
      modalDeleteMsg: 'Voulez-vous vraiment supprimer « {name} » ? Cette action est irréversible.',
      linkedInitiativesTitle: 'Initiatives associées',
      noLinkedInitiatives: 'Aucune initiative associée pour le moment.',
      msgCreated: 'Élément ajouté avec succès.',
      msgUpdated: 'Modifications enregistrées.',
      msgDeleted: 'Élément supprimé avec succès.',
      msgExported: 'Export CSV généré.',
      errRequired: 'Ce champ est obligatoire.',
      errEmail: 'Adresse e-mail invalide.',
      errPhone: 'Numéro marocain invalide (ex. +212 661-234510 ou 0661234510).',
      errAmount: 'Le montant doit être supérieur à 0.',
      errMinLength: 'Minimum {min} caractères requis.',
      errDeleteLinkedCategory: 'Impossible de supprimer cette catégorie car {count} initiative(s) y sont liées.',
      errDeleteLinkedOrganizer: 'Impossible de supprimer cet organisateur car {count} initiative(s) lui sont rattachées.',
      errDeleteLinkedInitiative: 'Impossible de supprimer cette initiative car {count} don(s) y sont associés.',
      errLoadData: 'Chargement local activé (mode hors ligne).',
      currencyUnit: 'MAD'
    },
    ar: {
      appTagline: 'مبادرات مواطنة في المغرب',
      civicPlatform: 'المغرب المواطن',
      loginHeroTitle: 'لنبني معاً أحياء أكثر تضامناً وحيوية.',
      loginHeroSubtitle: 'اكتشف ونظم وتابع المبادرات المحلية في مختلف مدن المغرب: البيئة، التعليم، التضامن والثقافة.',
      loginStatCities: 'مدن نشطة',
      loginStatLocal: 'أثر محلي',
      loginStatTransparent: 'تتبع شفاف',
      loginTitle: 'تسجيل الدخول',
      loginSubtitle: 'ادخل إلى فضاء تدبير المبادرات المجتمعية.',
      emailLabel: 'البريد الإلكتروني',
      passwordLabel: 'كلمة المرور',
      loginButton: 'دخول',
      demoAccountsTitle: 'حسابات تجريبية',
      loginInvalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      loginRequired: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.',
      loginSuccess: 'مرحباً بك في منصة مبادرة.',
      logoutSuccess: 'تم تسجيل الخروج بنجاح.',
      logout: 'تسجيل الخروج',
      resetData: 'إعادة ضبط البيانات',
      resetConfirmTitle: 'إعادة ضبط البيانات',
      resetConfirmMsg: 'سيتم استبدال جميع التعديلات المحلية بالبيانات المغربية الافتراضية. هل تريد المتابعة؟',
      resetSuccess: 'تمت استعادة البيانات الافتراضية.',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      save: 'حفظ',
      close: 'إغلاق',
      delete: 'حذف',
      edit: 'تعديل',
      view: 'تفاصيل',
      actions: 'إجراءات',
      add: 'إضافة',
      exportCsv: 'تصدير CSV',
      searchPlaceholder: 'بحث...',
      clearFilters: 'مسح الفلاتر',
      all: 'الكل',
      noResults: 'لم يتم العثور على أي نتائج.',
      showingRange: 'عرض {start}–{end} من أصل {total}',
      perPage: 'لكل صفحة',
      prev: 'السابق',
      next: 'التالي',
      requiredMark: '*',
      navDashboard: 'لوحة القيادة',
      navInitiatives: 'المبادرات',
      navParticipants: 'المشاركون',
      navOrganizers: 'المنظمون',
      navDonations: 'التبرعات',
      navCategories: 'الفئات',
      roleAdmin: 'مدير المنصة',
      roleUser: 'عضو مواطن',
      periodDay: 'يوم',
      periodWeek: 'أسبوع',
      periodMonth: 'شهر',
      periodYear: 'سنة',
      filterCategory: 'الفئة',
      kpiTotalInitiatives: 'إجمالي المبادرات',
      kpiActiveInitiatives: 'المبادرات النشطة',
      kpiCompletedInitiatives: 'المبادرات المنجزة',
      kpiTotalParticipants: 'إجمالي المشاركين',
      kpiTotalOrganizers: 'إجمالي المنظمين',
      kpiTotalDonations: 'إجمالي التبرعات (درهم)',
      kpiSubCities: 'عبر 6 مدن مغربية',
      kpiSubInProgress: 'مبادرات قيد التنفيذ',
      kpiSubAchieved: 'مبادرات مكتملة',
      kpiSubCitizens: 'مواطنون مسجلون',
      kpiSubAssociations: 'جمعيات ومنسقون',
      kpiSubCompletedDonations: 'تبرعات مؤكدة',
      chartByCategory: 'المبادرات حسب الفئة',
      chartByStatus: 'توزيع المبادرات حسب الحالة',
      chartByCity: 'المبادرات والمشاركون حسب المدينة',
      chartTrend: 'تطور المبادرات والتسجيلات',
      chartDonationsArea: 'حجم التبرعات (درهم) عبر الزمن',
      chartDatasetInitiatives: 'المبادرات',
      chartDatasetParticipants: 'المشاركون',
      chartDatasetDonations: 'التبرعات (درهم)',
      weatherLabel: 'الدار البيضاء · الطقس المحلي',
      fieldTitle: 'العنوان',
      fieldDescription: 'الوصف',
      fieldCategory: 'الفئة',
      fieldCity: 'المدينة',
      fieldDate: 'التاريخ',
      fieldStatus: 'الحالة',
      fieldOrganizer: 'المنظم',
      fieldFullName: 'الاسم الكامل',
      fieldEmail: 'البريد الإلكتروني',
      fieldPhone: 'رقم الهاتف',
      fieldRegistrationDate: 'تاريخ التسجيل',
      fieldName: 'الاسم',
      fieldOrganization: 'المنظمة / الجمعية',
      fieldInitiativesCount: 'عدد المبادرات',
      fieldDonor: 'المتبرع',
      fieldInitiative: 'المبادرة',
      fieldAmount: 'المبلغ (درهم)',
      fieldPaymentStatus: 'حالة الدفع',
      fieldCategoryName: 'اسم الفئة',
      statusActive: 'نشطة',
      statusCompleted: 'منجزة',
      statusPlanned: 'مخططة',
      statusCancelled: 'ملغاة',
      payCompleted: 'مكتمل',
      payPending: 'قيد الانتظار',
      payFailed: 'فشل',
      filterStatus: 'الحالة',
      filterCity: 'المدينة',
      filterPeriod: 'الفترة',
      filterThisMonth: 'هذا الشهر',
      filterOlder: 'أشهر سابقة',
      filterActivity: 'النشاط',
      filterWithInitiatives: 'لديها مبادرات',
      filterNoInitiatives: 'بدون مبادرات',
      filterTwoPlus: 'مبادرتان أو أكثر',
      filterOnePlus: 'مبادرة فأكثر',
      filterThreePlus: '3 مبادرات فأكثر',
      filterPaymentStatus: 'حالة الدفع',
      filterInitiative: 'المبادرة',
      modalCreateTitle: 'إضافة : {entity}',
      modalEditTitle: 'تعديل : {entity}',
      modalViewTitle: 'تفاصيل : {entity}',
      modalDeleteTitle: 'تأكيد الحذف',
      modalDeleteMsg: 'هل أنت متأكد من حذف « {name} »؟ لا يمكن التراجع عن هذا الإجراء.',
      linkedInitiativesTitle: 'المبادرات المرتبطة',
      noLinkedInitiatives: 'لا توجد مبادرات مرتبطة حالياً.',
      msgCreated: 'تمت الإضافة بنجاح.',
      msgUpdated: 'تم حفظ التعديلات بنجاح.',
      msgDeleted: 'تم الحذف بنجاح.',
      msgExported: 'تم تصدير ملف CSV بنجاح.',
      errRequired: 'هذا الحقل مطلوب.',
      errEmail: 'صيغة البريد الإلكتروني غير صحيحة.',
      errPhone: 'رقم هاتف مغربي غير صحيح (مثال: 0661234510 أو 212661234510+).',
      errAmount: 'يجب أن يكون المبلغ أكبر من 0.',
      errMinLength: 'يجب إدخال {min} أحرف على الأقل.',
      errDeleteLinkedCategory: 'تعذر حذف هذه الفئة لوجود {count} مبادرة مرتبطة بها.',
      errDeleteLinkedOrganizer: 'تعذر حذف هذا المنظم لوجود {count} مبادرة مرتبطة به.',
      errDeleteLinkedInitiative: 'تعذر حذف هذه المبادرة لوجود {count} تبرع مرتبط بها.',
      errLoadData: 'تم تفعيل البيانات المحلية (وضع غير متصل).',
      currencyUnit: 'درهم'
    },
    en: {
      appTagline: 'Civic Initiatives in Morocco',
      civicPlatform: 'Civic Morocco',
      loginHeroTitle: 'Building stronger, more solidary neighborhoods together.',
      loginHeroSubtitle: 'Discover, organize, and track local actions across Morocco: environment, education, solidarity, and cultural heritage.',
      loginStatCities: 'Active cities',
      loginStatLocal: 'Local impact',
      loginStatTransparent: 'Transparent tracking',
      loginTitle: 'Sign In',
      loginSubtitle: 'Access your community management workspace.',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      loginButton: 'Sign in',
      demoAccountsTitle: 'Demo accounts',
      loginInvalid: 'Invalid email or password.',
      loginRequired: 'Please enter both your email and password.',
      loginSuccess: 'Welcome to Moubadara.',
      logoutSuccess: 'You have been signed out.',
      logout: 'Logout',
      resetData: 'Reset Data',
      resetConfirmTitle: 'Reset Demo Data',
      resetConfirmMsg: 'All local changes will be replaced with the original Moroccan sample dataset. Continue?',
      resetSuccess: 'Initial sample data restored.',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      close: 'Close',
      delete: 'Delete',
      edit: 'Edit',
      view: 'Details',
      actions: 'Actions',
      add: 'Add',
      exportCsv: 'Export CSV',
      searchPlaceholder: 'Search...',
      clearFilters: 'Clear filters',
      all: 'All',
      noResults: 'No records found.',
      showingRange: 'Showing {start}–{end} of {total}',
      perPage: 'Per page',
      prev: 'Previous',
      next: 'Next',
      requiredMark: '*',
      navDashboard: 'Dashboard',
      navInitiatives: 'Initiatives',
      navParticipants: 'Participants',
      navOrganizers: 'Organizers',
      navDonations: 'Donations',
      navCategories: 'Categories',
      roleAdmin: 'Administrator',
      roleUser: 'Citizen Member',
      periodDay: 'Day',
      periodWeek: 'Week',
      periodMonth: 'Month',
      periodYear: 'Year',
      filterCategory: 'Category',
      kpiTotalInitiatives: 'Total initiatives',
      kpiActiveInitiatives: 'Active initiatives',
      kpiCompletedInitiatives: 'Completed initiatives',
      kpiTotalParticipants: 'Total participants',
      kpiTotalOrganizers: 'Total organizers',
      kpiTotalDonations: 'Total donations (MAD)',
      kpiSubCities: 'Across 6 Moroccan cities',
      kpiSubInProgress: 'Ongoing actions',
      kpiSubAchieved: 'Delivered actions',
      kpiSubCitizens: 'Registered citizens',
      kpiSubAssociations: 'Associations & leads',
      kpiSubCompletedDonations: 'Verified donations',
      chartByCategory: 'Initiatives by Category',
      chartByStatus: 'Initiatives by Status',
      chartByCity: 'Initiatives & Participants by City',
      chartTrend: 'Initiatives & Registrations Trend',
      chartDonationsArea: 'Donation Volume (MAD) Over Time',
      chartDatasetInitiatives: 'Initiatives',
      chartDatasetParticipants: 'Participants',
      chartDatasetDonations: 'Donations (MAD)',
      weatherLabel: 'Casablanca · Local Weather',
      fieldTitle: 'Title',
      fieldDescription: 'Description',
      fieldCategory: 'Category',
      fieldCity: 'City',
      fieldDate: 'Date',
      fieldStatus: 'Status',
      fieldOrganizer: 'Organizer',
      fieldFullName: 'Full name',
      fieldEmail: 'Email',
      fieldPhone: 'Phone',
      fieldRegistrationDate: 'Registration date',
      fieldName: 'Name',
      fieldOrganization: 'Organization',
      fieldInitiativesCount: 'Number of initiatives',
      fieldDonor: 'Donor',
      fieldInitiative: 'Initiative',
      fieldAmount: 'Amount (MAD)',
      fieldPaymentStatus: 'Payment status',
      fieldCategoryName: 'Category name',
      statusActive: 'Active',
      statusCompleted: 'Completed',
      statusPlanned: 'Planned',
      statusCancelled: 'Cancelled',
      payCompleted: 'Completed',
      payPending: 'Pending',
      payFailed: 'Failed',
      filterStatus: 'Status',
      filterCity: 'City',
      filterPeriod: 'Period',
      filterThisMonth: 'This month',
      filterOlder: 'Earlier months',
      filterActivity: 'Activity',
      filterWithInitiatives: 'With initiatives',
      filterNoInitiatives: 'No initiatives',
      filterTwoPlus: '2+ initiatives',
      filterOnePlus: '1+ initiative',
      filterThreePlus: '3+ initiatives',
      filterPaymentStatus: 'Payment status',
      filterInitiative: 'Initiative',
      modalCreateTitle: 'Create {entity}',
      modalEditTitle: 'Edit {entity}',
      modalViewTitle: '{entity} Details',
      modalDeleteTitle: 'Confirm Deletion',
      modalDeleteMsg: 'Are you sure you want to delete "{name}"? This action cannot be undone.',
      linkedInitiativesTitle: 'Linked Initiatives',
      noLinkedInitiatives: 'No linked initiatives yet.',
      msgCreated: 'Record created successfully.',
      msgUpdated: 'Changes saved successfully.',
      msgDeleted: 'Record deleted successfully.',
      msgExported: 'CSV file exported.',
      errRequired: 'This field is required.',
      errEmail: 'Please enter a valid email address.',
      errPhone: 'Invalid Moroccan phone number (e.g. +212 661-234510 or 0661234510).',
      errAmount: 'Amount must be greater than 0.',
      errMinLength: 'Minimum {min} characters required.',
      errDeleteLinkedCategory: 'Cannot delete this category because {count} initiative(s) depend on it.',
      errDeleteLinkedOrganizer: 'Cannot delete this organizer because {count} initiative(s) depend on it.',
      errDeleteLinkedInitiative: 'Cannot delete this initiative because {count} donation(s) depend on it.',
      errLoadData: 'Using local Moroccan dataset (offline mode).',
      currencyUnit: 'MAD'
    }
  };

  let currentLang = DEFAULT_LANG;

  const getLang = () => currentLang;

  const setLanguage = (lang = DEFAULT_LANG) => {
    const nextLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    currentLang = nextLang;
    localStorage.setItem(STORAGE_KEYS.LANG, nextLang);
    const dir = nextLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('lang', nextLang);
    document.documentElement.setAttribute('dir', dir);
    applyDomTranslations();
  };

  const init = () => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    setLanguage(saved || DEFAULT_LANG);
  };

  const t = (key, params = {}) => {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS[DEFAULT_LANG];
    let text = dict[key] || TRANSLATIONS[DEFAULT_LANG][key] || key;
    Object.keys(params).forEach((paramKey) => {
      text = text.replace(`{${paramKey}}`, params[paramKey]);
    });
    return text;
  };

  const applyDomTranslations = () => {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const btnLang = btn.getAttribute('data-lang-btn');
      const isActive = btnLang === currentLang;
      btn.className = isActive
        ? 'lang-switch-btn px-2.5 py-1 text-xs font-semibold rounded bg-forest text-white transition-colors'
        : 'lang-switch-btn px-2.5 py-1 text-xs font-semibold rounded text-ink-muted hover:text-ink transition-colors';
    });
  };

  const formatCurrency = (amount = 0) => {
    const locale = currentLang === 'ar' ? 'ar-MA' : currentLang === 'en' ? 'en-US' : 'fr-FR';
    return `${new Intl.NumberFormat(locale).format(Number(amount) || 0)} ${t('currencyUnit')}`;
  };

  const formatDate = (dateStr = '') => {
    if (!dateStr) return '—';
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    const locale = currentLang === 'ar' ? 'ar-MA' : currentLang === 'en' ? 'en-GB' : 'fr-FR';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(parsed);
  };

  const CATEGORY_TRANSLATIONS = {
    'Environnement & Propreté': { ar: 'البيئة والنظافة', en: 'Environment & Clean-up' },
    'Solidarité Alimentaire': { ar: 'التضامن الغذائي', en: 'Food Solidarity' },
    'Éducation & Jeunesse': { ar: 'التعليم والشباب', en: 'Education & Youth' },
    'Reboisement & Écologie': { ar: 'التشجير والإيكولوجيا', en: 'Tree Planting & Ecology' },
    'Santé & Entraide': { ar: 'الصحة والتآزر', en: 'Health & Mutual Aid' },
    'Culture & Patrimoine': { ar: 'الثقافة والتراث', en: 'Culture & Heritage' }
  };

  const CITY_TRANSLATIONS = {
    Casablanca: { fr: 'Casablanca', ar: 'الدار البيضاء', en: 'Casablanca' },
    Rabat: { fr: 'Rabat', ar: 'الرباط', en: 'Rabat' },
    Marrakech: { fr: 'Marrakech', ar: 'مراكش', en: 'Marrakech' },
    Fès: { fr: 'Fès', ar: 'فاس', en: 'Fes' },
    Tangier: { fr: 'Tanger', ar: 'طنجة', en: 'Tangier' },
    Agadir: { fr: 'Agadir', ar: 'أكادير', en: 'Agadir' }
  };

  const localizeCategory = (name = '') => {
    if (currentLang === 'fr') return name;
    const entry = CATEGORY_TRANSLATIONS[name];
    return entry && entry[currentLang] ? entry[currentLang] : name;
  };

  const localizeCity = (city = '') => {
    const entry = CITY_TRANSLATIONS[city];
    return entry && entry[currentLang] ? entry[currentLang] : city;
  };

  const statusLabel = (status) => {
    const map = {
      active: 'statusActive',
      completed: 'statusCompleted',
      planned: 'statusPlanned',
      cancelled: 'statusCancelled'
    };
    return t(map[status] || status);
  };

  const paymentStatusLabel = (status) => {
    const map = {
      completed: 'payCompleted',
      pending: 'payPending',
      failed: 'payFailed'
    };
    return t(map[status] || status);
  };

  window.i18n = {
    init,
    getLang,
    setLanguage,
    t,
    applyDomTranslations,
    formatCurrency,
    formatDate,
    localizeCategory,
    localizeCity,
    statusLabel,
    paymentStatusLabel
  };
})();
