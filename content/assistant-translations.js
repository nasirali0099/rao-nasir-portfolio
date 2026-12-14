// es, de, fr, ar. Untranslated specialist answers use the reviewed English answer.
const rows = {
  experience: [
    'Rao es desarrollador sénior full-stack en Lahore, Pakistán. Tiene más de siete años de experiencia con PHP y Laravel, además de trabajo con Vue.js, pagos y aplicaciones SaaS.',
    'Rao ist Senior Full-Stack-Entwickler in Lahore, Pakistan. Er hat mehr als sieben Jahre Erfahrung mit PHP und Laravel sowie Projekterfahrung mit Vue.js, Zahlungen und SaaS.',
    'Rao est développeur full-stack senior à Lahore, au Pakistan. Il a plus de sept ans d’expérience en PHP et Laravel et travaille aussi avec Vue.js, les paiements et le SaaS.',
    'راؤ مطوّر برمجيات متكامل أول في لاهور، باكستان. لديه أكثر من سبع سنوات من الخبرة في PHP وLaravel، وعمل مع Vue.js وأنظمة الدفع وتطبيقات SaaS.',
  ],
  skills: [
    'Rao trabaja con PHP, Laravel, Vue.js, API REST, MySQL y Redis. Su portafolio documenta pagos, webhooks y optimización de bases de datos.',
    'Rao arbeitet mit PHP, Laravel, Vue.js, REST-APIs, MySQL und Redis. Sein Portfolio zeigt Zahlungssysteme, Webhooks und Datenbankoptimierung.',
    'Rao travaille avec PHP, Laravel, Vue.js, les API REST, MySQL et Redis. Son portfolio présente des paiements, des webhooks et de l’optimisation de bases de données.',
    'يعمل راؤ باستخدام PHP وLaravel وVue.js وواجهات REST وMySQL وRedis. وتوثّق أعماله أنظمة الدفع وwebhooks وتحسين قواعد البيانات.',
  ],
  services: [
    'Rao ofrece desarrollo con Laravel y Vue.js, API, pagos, SaaS, optimización de bases de datos, automatización e integración de IA.',
    'Rao bietet Laravel- und Vue.js-Entwicklung, APIs, Zahlungsintegration, SaaS, Datenbankoptimierung, Automatisierung und KI-Integration an.',
    'Rao propose du développement Laravel et Vue.js, des API, l’intégration de paiements, du SaaS, l’optimisation de bases de données, l’automatisation et l’intégration de l’IA.',
    'يقدّم راؤ تطوير Laravel وVue.js وواجهات API وتكامل المدفوعات وتطبيقات SaaS وتحسين قواعد البيانات والأتمتة وتكامل الذكاء الاصطناعي.',
  ],
  ai: [
    'Rao diseña integraciones de IA y funciones con modelos de lenguaje, salidas estructuradas, validación, revisión humana y alternativas deterministas. Workflow Router es una demostración en el navegador.',
    'Rao plant KI-Integrationen mit Sprachmodellen, strukturierten Ausgaben, Validierung, menschlicher Prüfung und deterministischen Alternativen. Workflow Router ist eine Browser-Demo.',
    'Rao conçoit des intégrations IA avec modèles de langage, sorties structurées, validation, contrôle humain et solutions de repli déterministes. Workflow Router est une démo dans le navigateur.',
    'يصمّم راؤ تكاملات الذكاء الاصطناعي مع نماذج اللغة والمخرجات المنظّمة والتحقق والمراجعة البشرية ومسار بديل حتمي. Workflow Router عرض تجريبي يعمل في المتصفح.',
  ],
  automation: [
    'Rao automatiza con Laravel tareas de captura de datos, informes, trabajo programado y traspasos entre equipos.',
    'Rao automatisiert mit Laravel Dateneingaben, Berichte, geplante Aufgaben und Übergaben zwischen Teams.',
    'Rao automatise avec Laravel la saisie, les rapports, les tâches planifiées et les transferts entre équipes.',
    'يساعد راؤ في أتمتة إدخال البيانات والتقارير والمهام المجدولة وتسليم العمل بين الفرق باستخدام Laravel.',
  ],
  payments: [
    'Rao integra pasarelas de pago con Laravel, webhooks verificados, reembolsos y conciliación. CardEye es un ejemplo documentado.',
    'Rao integriert Zahlungssysteme in Laravel, mit geprüften Webhooks, Erstattungen und Abgleich. CardEye ist ein dokumentiertes Beispiel.',
    'Rao intègre des passerelles de paiement dans Laravel avec vérification des webhooks, remboursements et rapprochement. CardEye est un exemple documenté.',
    'يدمج راؤ بوابات الدفع مع Laravel ويعمل على التحقق من webhooks والاسترداد والتسوية. مشروع CardEye مثال موثّق.',
  ],
  projects: [
    'CardEye muestra integraciones de pagos y RepairDesk documenta API y paneles para un sistema de punto de venta. Los casos explican el aporte de Rao.',
    'CardEye zeigt Zahlungsintegrationen. RepairDesk dokumentiert APIs und Dashboards für ein Kassensystem. Die Fallstudien zeigen Raos Beitrag.',
    'CardEye présente des intégrations de paiement et RepairDesk des API et tableaux de bord pour un logiciel de point de vente. Les études détaillent les contributions de Rao.',
    'يوثّق CardEye تكاملات الدفع، ويوثّق RepairDesk واجهات API ولوحات لنظام نقاط البيع. توضّح دراسات الحالة مساهمة راؤ.',
  ],
  hire: [
    'Rao combina Laravel, Vue.js e integraciones de producción. Consulta CardEye y RepairDesk para evaluar sus contribuciones y comparte los detalles del puesto.',
    'Rao verbindet Laravel, Vue.js und produktive Integrationen. CardEye und RepairDesk zeigen seine Beiträge. Teilen Sie die Anforderungen der Stelle mit.',
    'Rao combine Laravel, Vue.js et des intégrations en production. CardEye et RepairDesk illustrent ses contributions. Présentez-lui le poste pour discuter de l’adéquation.',
    'يجمع راؤ بين Laravel وVue.js وتكاملات أنظمة الإنتاج. توضّح دراستا CardEye وRepairDesk مساهماته. أرسل تفاصيل الوظيفة لمناقشة الملاءمة.',
  ],
  cv: ['Descarga el CV actualizado de Rao.', 'Laden Sie Raos aktuellen Lebenslauf herunter.', 'Téléchargez le CV actuel de Rao.', 'نزّل السيرة الذاتية الحالية لراؤ.'],
  contact: ['Puedes contactar con Rao por correo, WhatsApp o mediante el formulario del portafolio.', 'Sie erreichen Rao per E-Mail, WhatsApp oder über das Kontaktformular.', 'Contactez Rao par e-mail, WhatsApp ou via le formulaire du portfolio.', 'يمكن التواصل مع راؤ عبر البريد الإلكتروني أو واتساب أو نموذج التواصل في ملف الأعمال.'],
  interview: ['Comparte la descripción del puesto y los datos de tu empresa. Puedes consultar su CV y LinkedIn antes de solicitar una entrevista.', 'Teilen Sie Stellenbeschreibung und Firma mit. Lebenslauf und LinkedIn helfen bei der Vorbereitung eines Gesprächs.', 'Partagez le poste et le nom de l’entreprise. Consultez le CV et LinkedIn avant de demander un entretien.', 'شارك تفاصيل الوظيفة واسم الشركة. يمكنك مراجعة السيرة الذاتية ولينكدإن قبل طلب مقابلة.'],
  quote: ['Comparte el alcance, las tecnologías, el presupuesto y el plazo para pedir una estimación.', 'Nennen Sie Umfang, Technologien, Budget und Zeitplan für ein Angebot.', 'Indiquez le périmètre, les technologies, le budget et le calendrier pour demander un devis.', 'شارك نطاق المشروع والتقنيات والميزانية والموعد المطلوب لطلب عرض سعر.'],
  fallback: ['No encontré una respuesta verificada en el portafolio. Puedes preguntarle directamente a Rao.', 'Im Portfolio gibt es keine bestätigte Antwort. Fragen Sie Rao direkt.', 'Je n’ai pas trouvé de réponse vérifiée dans le portfolio. Contactez Rao directement.', 'لم أجد إجابة موثّقة في ملف الأعمال. يمكنك سؤال راؤ مباشرة.'],
};

export const answerTranslations = Object.fromEntries(Object.entries(rows).map(([id, [es, de, fr, ar]]) => [id, { es, de, fr, ar }]));
