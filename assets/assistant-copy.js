export const welcome = "Hello! 👋 I'm Rao's personal portfolio assistant. I can help you learn about his professional experience, technical expertise, previous projects, development services and availability. Are you looking to hire a developer, schedule an interview or discuss a project? How can I help you today?";

const en = {
  language: 'Language', close: 'Close', clear: 'Clear chat', cleared: 'Chat cleared.',
  intro: welcome, badge: 'Portfolio assistant', welcome: 'Welcome', content: 'Assistant topics and messages',
  privacy: 'Chat history stays in this browser. Keep private details out of chat.',
  history: 'Conversation', suggestions: 'Explore topics', actions: 'Contact and portfolio links',
  question: 'Your question', placeholder: 'Ask about Rao’s work…', send: 'Send', typing: 'Preparing a reply…',
  user: 'You', assistant: 'Portfolio assistant', empty: 'Enter a question.',
  search: 'Search questions', more: 'Show More Questions', fewer: 'Show Fewer Questions',
  missing: 'No matching questions. Try a different search or ask in chat.',
  related: 'Related questions', autocomplete: 'Suggested completions', profileLinks: 'Portfolio profiles',
  recruiter: 'I’m hiring a developer', client: 'I have a project', general: 'Explore Rao’s experience',
  minimize: 'Minimize', maximize: 'Maximize', restore: 'Restore size', newConversation: 'Start new conversation',
  unread: 'New reply', project: 'Project overview', caseStudy: 'Read case study', live: 'Visit project site',
};

const partial = {
  ur: { welcome: 'خوش آمدید', content: 'موضوعات اور گفتگو', language: 'زبان', close: 'بند کریں', clear: 'گفتگو صاف کریں', cleared: 'گفتگو صاف ہو گئی۔',
    intro: 'خوش آمدید! راؤ کے تجربے، مہارتوں، پروجیکٹس، خدمات یا دستیابی کے بارے میں پوچھیں۔',
    privacy: 'گفتگو اسی براؤزر میں محفوظ رہتی ہے۔ براہ کرم نجی معلومات درج نہ کریں۔',
    history: 'گفتگو', suggestions: 'یہ سوال پوچھیں', actions: 'رابطے اور پورٹ فولیو کے لنکس',
    question: 'آپ کا سوال', placeholder: 'راؤ کے کام کے بارے میں پوچھیں…', send: 'بھیجیں', typing: 'جواب تیار ہو رہا ہے…',
    user: 'آپ', assistant: 'پورٹ فولیو معاون', empty: 'سوال درج کریں۔', search: 'سوال تلاش کریں', more: 'مزید سوالات', fewer: 'کم سوالات', related: 'متعلقہ سوالات' },
  es: { welcome: 'Bienvenida', content: 'Temas y conversación', language: 'Idioma', close: 'Cerrar', clear: 'Borrar chat', cleared: 'Chat borrado.',
    intro: '¡Hola! Pregunta por la experiencia, los servicios, los proyectos y la disponibilidad de Rao.',
    privacy: 'El historial se queda en este navegador. Evita los datos privados.',
    history: 'Conversación', suggestions: 'Explorar temas', question: 'Tu pregunta', placeholder: 'Pregunta por el trabajo de Rao…',
    send: 'Enviar', typing: 'Preparando la respuesta…', user: 'Tú', assistant: 'Asistente del portafolio',
    empty: 'Escribe una pregunta.', search: 'Buscar preguntas', more: 'Ver más preguntas', fewer: 'Ver menos preguntas', related: 'Preguntas relacionadas' },
  de: { welcome: 'Willkommen', content: 'Themen und Gespräch', language: 'Sprache', close: 'Schließen', clear: 'Chat löschen', cleared: 'Chat gelöscht.',
    intro: 'Hallo! Fragen Sie nach Raos Erfahrung, Leistungen, Projekten oder Verfügbarkeit.',
    privacy: 'Der Chatverlauf bleibt in diesem Browser. Bitte keine privaten Angaben eingeben.',
    history: 'Gespräch', suggestions: 'Themen entdecken', question: 'Ihre Frage', placeholder: 'Fragen Sie nach Raos Arbeit…',
    send: 'Senden', typing: 'Antwort wird vorbereitet…', user: 'Sie', assistant: 'Portfolio-Assistent',
    empty: 'Geben Sie eine Frage ein.', search: 'Fragen suchen', more: 'Mehr Fragen anzeigen', fewer: 'Weniger Fragen anzeigen', related: 'Ähnliche Fragen' },
  fr: { welcome: 'Bienvenue', content: 'Sujets et conversation', language: 'Langue', close: 'Fermer', clear: 'Effacer la discussion', cleared: 'Discussion effacée.',
    intro: 'Bonjour ! Posez vos questions sur l’expérience, les services, les projets ou la disponibilité de Rao.',
    privacy: 'L’historique reste dans ce navigateur. Évitez les informations privées.',
    history: 'Conversation', suggestions: 'Explorer les sujets', question: 'Votre question', placeholder: 'Posez une question sur Rao…',
    send: 'Envoyer', typing: 'Préparation de la réponse…', user: 'Vous', assistant: 'Assistant du portfolio',
    empty: 'Saisissez une question.', search: 'Rechercher des questions', more: 'Afficher plus de questions', fewer: 'Afficher moins de questions', related: 'Questions connexes' },
  ar: { welcome: 'مرحباً', content: 'المواضيع والمحادثة', language: 'اللغة', close: 'إغلاق', clear: 'مسح المحادثة', cleared: 'تم مسح المحادثة.',
    intro: 'مرحباً! اسأل عن خبرة راؤ أو خدماته أو مشاريعه أو توفره للعمل.',
    privacy: 'يبقى سجل المحادثة في هذا المتصفح. يرجى تجنّب المعلومات الخاصة.',
    history: 'المحادثة', suggestions: 'استكشف المواضيع', question: 'سؤالك', placeholder: 'اسأل عن أعمال راؤ…',
    send: 'إرسال', typing: 'جارٍ إعداد الرد…', user: 'أنت', assistant: 'مساعد ملف الأعمال',
    empty: 'اكتب سؤالاً.', search: 'ابحث عن أسئلة', more: 'عرض أسئلة أخرى', fewer: 'عرض أسئلة أقل', related: 'أسئلة ذات صلة' },
};

export const chatCopy = Object.fromEntries(['en', 'ur', 'es', 'de', 'fr', 'ar'].map(locale => [locale, { ...en, ...partial[locale] }]));

export const topicLabels = {
  ur: ['مشہور سوالات', 'تعارف', 'پیشہ ورانہ تجربہ', 'تکنیکی مہارتیں', 'ملازمت اور بھرتی', 'ڈویلپمنٹ خدمات', 'AI اور آٹومیشن', 'فن ٹیک اور ادائیگیاں', 'پچھلے پروجیکٹس', 'قیمت اور فری لانس', 'رابطہ اور ملازمت'],
  es: ['Preguntas populares', 'Sobre Rao', 'Experiencia profesional', 'Habilidades técnicas', 'Empleo y selección', 'Servicios de desarrollo', 'IA y automatización', 'FinTech y pagos', 'Proyectos anteriores', 'Tarifas y freelance', 'Contacto y contratación'],
  de: ['Häufige Fragen', 'Über Rao', 'Berufserfahrung', 'Technische Fähigkeiten', 'Jobs und Recruiting', 'Entwicklungsleistungen', 'KI und Automatisierung', 'FinTech und Zahlungen', 'Bisherige Projekte', 'Preise und Aufträge', 'Kontakt und Beauftragung'],
  fr: ['Questions fréquentes', 'À propos de Rao', 'Expérience professionnelle', 'Compétences techniques', 'Emploi et recrutement', 'Services de développement', 'IA et automatisation', 'FinTech et paiements', 'Projets précédents', 'Tarifs et freelance', 'Contact et recrutement'],
  ar: ['أسئلة شائعة', 'عن راؤ', 'الخبرة المهنية', 'المهارات التقنية', 'التوظيف والوظائف', 'خدمات التطوير', 'الذكاء الاصطناعي والأتمتة', 'التقنيات المالية والدفع', 'المشاريع السابقة', 'الأسعار والعمل الحر', 'التواصل والتوظيف'],
};
