import { useLang } from './i18n'
import type { Lang } from './i18n'

/**
 * French and Arabic for the family and doctor views. Keys are the English text, so a string
 * with no entry stays in English instead of breaking. Medicine names, doses and units stay as written.
 */
type FrAr = { fr: string; ar: string }

const DICT: Record<string, FrAr> = {
  // family
  'Emergency card': { fr: "Carte d'urgence", ar: 'بطاقة الطوارئ' },
  "Mum's care": { fr: 'Les soins de maman', ar: 'رعاية أمي' },
  '{age} years, blood group {g}': { fr: '{age} ans, groupe sanguin {g}', ar: '{age} سنة، فصيلة الدم {g}' },
  Conditions: { fr: 'Maladies', ar: 'الأمراض' },
  Allergies: { fr: 'Allergies', ar: 'الحساسية' },
  Medicines: { fr: 'Médicaments', ar: 'الأدوية' },
  'Call SAMU 190': { fr: 'Appeler le SAMU 190', ar: 'اتصل بالإسعاف 190' },
  'Fatma approved sharing this card with her family and emergency services on {d}. It holds no other records.': {
    fr: "Fatma a accepté de partager cette carte avec sa famille et les secours le {d}. Elle ne contient aucun autre dossier.",
    ar: 'وافقت فاطمة على مشاركة هذه البطاقة مع عائلتها وخدمات الطوارئ يوم {d}. لا تحتوي على أي سجل آخر.',
  },
  Back: { fr: 'Retour', ar: 'رجوع' },
  Today: { fr: "Aujourd'hui", ar: 'اليوم' },
  '{a} of {b}': { fr: '{a} sur {b}', ar: '{a} من {b}' },
  'medicines taken': { fr: 'médicaments pris', ar: 'أدوية مأخوذة' },
  'Last sugar': { fr: 'Dernier sucre', ar: 'آخر قياس للسكر' },
  'mg/dL at {t}': { fr: 'mg/dL à {t}', ar: 'mg/dL على الساعة {t}' },
  Alerts: { fr: 'Alertes', ar: 'التنبيهات' },
  'No alerts.': { fr: 'Aucune alerte.', ar: 'لا توجد تنبيهات.' },
  'I saw her take them': { fr: 'Je l’ai vue les prendre', ar: 'رأيتها تأخذها' },
  'Call her': { fr: 'L’appeler', ar: 'اتصل بها' },

  // doctor header and lists
  'Wednesday 9 December, 21:30': { fr: 'Mercredi 9 décembre, 21:30', ar: 'الأربعاء 9 ديسمبر، 21:30' },
  'Good evening, Dr. Trabelsi': { fr: 'Bonsoir, Dr Trabelsi', ar: 'مساء الخير، الدكتور الطرابلسي' },
  'Search patients': { fr: 'Chercher un patient', ar: 'ابحث عن مريض' },
  'Need review': { fr: 'À revoir', ar: 'تحتاج مراجعة' },
  'of {n} patients': { fr: 'sur {n} patients', ar: 'من {n} مرضى' },
  'Doses reported': { fr: 'Doses déclarées', ar: 'الجرعات المسجلة' },
  'average, last 7 days': { fr: 'moyenne, 7 derniers jours', ar: 'المعدل، آخر 7 أيام' },
  'Evening readings above target': { fr: 'Mesures du soir au-dessus de la cible', ar: 'قياسات المساء فوق الهدف' },
  'last 7 days': { fr: '7 derniers jours', ar: 'آخر 7 أيام' },
  'No alerts tonight.': { fr: 'Aucune alerte ce soir.', ar: 'لا توجد تنبيهات الليلة.' },
  'Open her file': { fr: 'Ouvrir son dossier', ar: 'افتح ملفها' },
  Patients: { fr: 'Patients', ar: 'المرضى' },
  Patient: { fr: 'Patient', ar: 'المريض' },
  Status: { fr: 'Statut', ar: 'الحالة' },
  'Next visit': { fr: 'Prochaine visite', ar: 'الزيارة القادمة' },
  'Doses (7 d)': { fr: 'Doses (7 j)', ar: 'الجرعات (7 أيام)' },
  'Evening glucose': { fr: 'Glycémie du soir', ar: 'سكر المساء' },
  '{n} years': { fr: '{n} ans', ar: '{n} سنة' },
  'No patient matches "{q}".': { fr: 'Aucun patient ne correspond à « {q} ».', ar: 'لا يوجد مريض يطابق "{q}".' },
  'Blood pressure {v} mmHg, {w}': { fr: 'Tension {v} mmHg, {w}', ar: 'ضغط الدم {v} mmHg، {w}' },
  'Glucose, last 14 days (mg/dL)': { fr: 'Glycémie, 14 derniers jours (mg/dL)', ar: 'السكر، آخر 14 يوما (mg/dL)' },
  'Pre-visit summary': { fr: 'Résumé avant la visite', ar: 'ملخص قبل الزيارة' },
  'Drafted automatically from the logs. Check before use.': {
    fr: 'Rédigé automatiquement à partir des journaux. À vérifier avant usage.',
    ar: 'صيغ تلقائيا من السجلات. تحقق منه قبل الاستعمال.',
  },
  'Doses, last 7 days': { fr: 'Doses, 7 derniers jours', ar: 'الجرعات، آخر 7 أيام' },
  'Injection sites, last 14 days': { fr: "Sites d'injection, 14 derniers jours", ar: 'مواضع الحقن، آخر 14 يوما' },
  'No insulin in this care plan.': { fr: "Pas d'insuline dans ce plan de soins.", ar: 'لا يوجد أنسولين في خطة العلاج هذه.' },
  'Activity and stress, last 7 days': { fr: 'Activité et stress, 7 derniers jours', ar: 'النشاط والتوتر، آخر 7 أيام' },
  'Steps per day': { fr: 'Pas par jour', ar: 'خطوات في اليوم' },
  'Resting heart rate': { fr: 'Pouls au repos', ar: 'نبض القلب في الراحة' },
  'High-stress days, estimated from heart rate variability': {
    fr: 'Jours de stress élevé, estimés par la variabilité cardiaque',
    ar: 'أيام التوتر المرتفع، مقدرة من تقلب نبض القلب',
  },
  'Prednisone taper': { fr: 'Décroissance de prednisone', ar: 'تخفيض البريدنيزون' },
  ' (now)': { fr: ' (en cours)', ar: ' (الآن)' },
  'Her questions': { fr: 'Ses questions', ar: 'أسئلتها' },
  Appointments: { fr: 'Rendez-vous', ar: 'المواعيد' },
  'December 2026': { fr: 'Décembre 2026', ar: 'ديسمبر 2026' },
  'Tomorrow, Thursday {d}': { fr: 'Demain, jeudi {d}', ar: 'غدا، الخميس {d}' },
  '{kind}, until {end}': { fr: "{kind}, jusqu'à {end}", ar: '{kind}، حتى {end}' },
  'Tomorrow, {t}': { fr: 'Demain, {t}', ar: 'غدا، {t}' },
  Clinic: { fr: 'Cabinet', ar: 'العيادة' },
  'Video call': { fr: 'Appel vidéo', ar: 'مكالمة فيديو' },
  'Phone call': { fr: 'Appel téléphonique', ar: 'مكالمة هاتفية' },
  Mon: { fr: 'Lun', ar: 'الإثنين' },
  Tue: { fr: 'Mar', ar: 'الثلاثاء' },
  Wed: { fr: 'Mer', ar: 'الأربعاء' },
  Thu: { fr: 'Jeu', ar: 'الخميس' },
  Fri: { fr: 'Ven', ar: 'الجمعة' },
  Sat: { fr: 'Sam', ar: 'السبت' },
  Sun: { fr: 'Dim', ar: 'الأحد' },

  // patient data shown to the doctor
  'Type 2 diabetes on insulin, hypertension, polymyalgia on prednisone taper': {
    fr: 'Diabète de type 2 sous insuline, hypertension, pseudo-polyarthrite sous prednisone en décroissance',
    ar: 'سكري النوع 2 تحت الأنسولين، ارتفاع ضغط الدم، ألم العضلات الروماتيزمي مع تخفيض البريدنيزون',
  },
  'Type 1 diabetes, pregnant (24 weeks)': { fr: 'Diabète de type 1, enceinte (24 semaines)', ar: 'سكري النوع 1، حامل (24 أسبوعا)' },
  'Type 2 diabetes, high cholesterol': { fr: 'Diabète de type 2, cholestérol élevé', ar: 'سكري النوع 2، ارتفاع الكوليسترول' },
  'Type 2 diabetes, rheumatoid arthritis': { fr: 'Diabète de type 2, polyarthrite rhumatoïde', ar: 'سكري النوع 2، التهاب المفاصل الروماتويدي' },
  'Evening glucose high': { fr: 'Glycémie du soir élevée', ar: 'سكر المساء مرتفع' },
  'Pregnancy targets': { fr: 'Cibles de grossesse', ar: 'أهداف الحمل' },
  'Missed doses': { fr: 'Doses oubliées', ar: 'جرعات فائتة' },
  'On track': { fr: 'Stable', ar: 'مستقر' },
  'Tue 08:10, home monitor': { fr: 'Mar 08:10, tensiomètre à domicile', ar: 'الثلاثاء 08:10، جهاز منزلي' },
  'her obstetrician': { fr: 'son obstétricien·ne', ar: 'طبيب التوليد' },
  'Dr. Trabelsi': { fr: 'Dr Trabelsi', ar: 'الدكتور الطرابلسي' },
  'Nour, daughter': { fr: 'Nour, sa fille', ar: 'نور، ابنتها' },
  'Takes insulin: check blood sugar if confused or drowsy.': {
    fr: 'Sous insuline : mesurer le sucre si elle est confuse ou somnolente.',
    ar: 'تأخذ الأنسولين: قس السكر إذا كانت مشوشة أو نعسانة.',
  },
  'Takes prednisone daily: do not stop it suddenly.': {
    fr: 'Prend de la prednisone chaque jour : ne pas l’arrêter brusquement.',
    ar: 'تأخذ البريدنيزون يوميا: لا توقفه فجأة.',
  },
  Metformin: { fr: 'Metformine', ar: 'ميتفورمين' },
  Prednisone: { fr: 'Prednisone', ar: 'بريدنيزون' },
  'Insulin glargine': { fr: 'Insuline glargine', ar: 'أنسولين غلارجين' },
  'Insulin aspart': { fr: 'Insuline asparte', ar: 'أنسولين أسبارت' },
  '18 units': { fr: '18 unités', ar: '18 وحدة' },
  'per plan': { fr: 'selon le plan', ar: 'حسب الخطة' },
  'Right arm': { fr: 'Bras droit', ar: 'الذراع اليمنى' },
  'Left arm': { fr: 'Bras gauche', ar: 'الذراع اليسرى' },
  'Right belly': { fr: 'Ventre droit', ar: 'يمين البطن' },
  'Left belly': { fr: 'Ventre gauche', ar: 'يسار البطن' },
  'Right thigh': { fr: 'Cuisse droite', ar: 'الفخذ الأيمن' },
  'Left thigh': { fr: 'Cuisse gauche', ar: 'الفخذ الأيسر' },
  points: { fr: 'points', ar: 'نقاط' },
  surface: { fr: 'surface', ar: 'سطح' },
  'mg/dL, {r} per minute': { fr: 'mg/dL, {r} par minute', ar: 'mg/dL، {r} في الدقيقة' },
  '14 days ago': { fr: 'Il y a 14 jours', ar: 'قبل 14 يوما' },
  '7 days ago': { fr: 'Il y a 7 jours', ar: 'قبل 7 أيام' },
  'Prednisone 20 mg': { fr: 'Prednisone 20 mg', ar: 'بريدنيزون 20 مغ' },
  Penicillin: { fr: 'Pénicilline', ar: 'البنسلين' },

  // alerts (store and rules)
  'Morning pills not confirmed': { fr: 'Comprimés du matin non confirmés', ar: 'أدوية الصباح غير مؤكدة' },
  'Metformin and prednisone were due at 08:00. Two reminders sent.': {
    fr: 'Metformine et prednisone prévues à 08:00. Deux rappels envoyés.',
    ar: 'كان موعد الميتفورمين والبريدنيزون على الساعة 08:00. أرسل تذكيران.',
  },
  'Evening Metformin not confirmed': { fr: 'Metformine du soir non confirmée', ar: 'ميتفورمين المساء غير مؤكد' },
  'No reply to two reminders.': { fr: 'Pas de réponse à deux rappels.', ar: 'لا رد على تذكيرين.' },
  'Fatma asked for a call': { fr: 'Fatma demande un appel', ar: 'فاطمة طلبت مكالمة' },
  'She asked you to call her tonight.': { fr: 'Elle demande que vous l’appeliez ce soir.', ar: 'طلبت أن تتصل بها الليلة.' },
  'Morning pills not taken': { fr: 'Comprimés du matin non pris', ar: 'أدوية الصباح لم تؤخذ' },
  'She pressed "I can\'t take it". Call her to find out why.': {
    fr: 'Elle a appuyé sur « Je ne peux pas le prendre ». Appelez-la pour savoir pourquoi.',
    ar: 'ضغطت على "لا أستطيع أخذه". اتصل بها لتعرف السبب.',
  },
  'Same injection zone again': { fr: "Même zone d'injection encore", ar: 'نفس موضع الحقن مرة أخرى' },
  'Insulin taken, no dinner': { fr: 'Insuline prise, pas de dîner', ar: 'أخذت الأنسولين دون عشاء' },
  'She said she did not eat after her evening insulin. Risk of a low tonight. Call her.': {
    fr: "Elle dit ne pas avoir mangé après l'insuline du soir. Risque d'hypo cette nuit. Appelez-la.",
    ar: 'قالت إنها لم تأكل بعد أنسولين المساء. خطر هبوط السكر الليلة. اتصل بها.',
  },
  'Small dinner after insulin': { fr: "Petit dîner après l'insuline", ar: 'عشاء قليل بعد الأنسولين' },
  'Risk of a low tonight. A sugar check before bed is planned.': {
    fr: "Risque d'hypo cette nuit. Un contrôle avant le coucher est prévu.",
    ar: 'خطر هبوط السكر الليلة. قياس قبل النوم مبرمج.',
  },
  'Morning metformin missed': { fr: 'Metformine du matin oubliée', ar: 'فاتت ميتفورمين الصباح' },
  'Sugar may run higher today. A check before lunch is planned.': {
    fr: 'Le sucre peut être plus haut aujourd’hui. Un contrôle avant le déjeuner est prévu.',
    ar: 'قد يرتفع السكر اليوم. قياس قبل الغداء مبرمج.',
  },
  'Risk of a low tonight': { fr: "Risque d'hypo cette nuit", ar: 'خطر هبوط السكر الليلة' },
  'Risk of a high in the next 12 hours': { fr: "Risque d'hyper dans les 12 heures", ar: 'خطر ارتفاع السكر خلال 12 ساعة' },

  // summary sources
  'CGM (simulated), trend rule': { fr: 'CGM (simulé), règle de tendance', ar: 'المستشعر (محاكاة)، قاعدة الاتجاه' },
  'Glucose log, alert rule': { fr: 'Journal glycémique, règle d’alerte', ar: 'سجل السكر، قاعدة التنبيه' },
  'Dose and meal logs, risk rule': { fr: 'Journaux doses et repas, règle de risque', ar: 'سجلات الجرعات والوجبات، قاعدة الخطر' },
  'Glucose log, check plan': { fr: 'Journal glycémique, plan de contrôles', ar: 'سجل السكر، خطة القياس' },
  'Risk model': { fr: 'Modèle de risque', ar: 'نموذج الخطر' },
  'Risk model, weights not trained yet': { fr: 'Modèle de risque, poids pas encore entraînés', ar: 'نموذج الخطر، الأوزان غير مدربة بعد' },
  'Daily check-in, mood rule': { fr: 'Bilan du jour, règle d’humeur', ar: 'المتابعة اليومية، قاعدة المزاج' },
  'Glucose log, taper plan': { fr: 'Journal glycémique, plan de décroissance', ar: 'سجل السكر، خطة التخفيض' },
  'Glucose log': { fr: 'Journal glycémique', ar: 'سجل السكر' },
  'Dose log': { fr: 'Journal des doses', ar: 'سجل الجرعات' },
  'Pen cap and site log': { fr: 'Capuchon et journal des sites', ar: 'غطاء القلم وسجل المواضع' },
  'Meal log (simulated)': { fr: 'Journal des repas (simulé)', ar: 'سجل الوجبات (محاكاة)' },
  'Question log': { fr: 'Journal des questions', ar: 'سجل الأسئلة' },
  'Care plan': { fr: 'Plan de soins', ar: 'خطة العلاج' },
  'All logs': { fr: 'Tous les journaux', ar: 'كل السجلات' },

  // summary lines
  'CGM falling {r} mg/dL per minute, now {now}. Under {h} in about {m} min at this rate.': {
    fr: 'CGM en baisse de {r} mg/dL par minute, à {now}. Sous {h} dans environ {m} min à ce rythme.',
    ar: 'المستشعر ينخفض {r} mg/dL في الدقيقة، الآن {now}. تحت {h} خلال {m} دقيقة تقريبا بهذا المعدل.',
  },
  '{title} at {time}. {text}': { fr: '{title} à {time}. {text}', ar: '{title} على الساعة {time}. {text}' },
  'Sugar checks today: {d} of {p} done': { fr: 'Contrôles du jour : {d} sur {p} faits', ar: 'قياسات اليوم: {d} من {p} تمت' },
  ', latest {v} mg/dL at {t}': { fr: ', dernier {v} mg/dL à {t}', ar: '، آخرها {v} mg/dL على الساعة {t}' },
  '{label}: {p}%. {drivers}.': { fr: '{label} : {p} %. {drivers}.', ar: '{label}: {p}٪. {drivers}.' },
  'Evening glucose above {h} on {n} of 14 days': { fr: 'Glycémie du soir au-dessus de {h} sur {n} des 14 jours', ar: 'سكر المساء فوق {h} في {n} من 14 يوما' },
  ', highest during the 20 mg prednisone days': { fr: ', plus haute pendant les jours à 20 mg de prednisone', ar: '، وأعلاه في أيام البريدنيزون 20 مغ' },
  'Fasting glucose above {h} on {n} of 14 days.': { fr: 'Glycémie à jeun au-dessus de {h} sur {n} des 14 jours.', ar: 'سكر الصيام فوق {h} في {n} من 14 يوما.' },
  '{n} missed doses in 7 days.': { fr: '{n} doses oubliées en 7 jours.', ar: '{n} جرعات فائتة في 7 أيام.' },
  '{n} doses taken: {pen} verified by pen cap, {self} self-reported, {fam} confirmed by family.': {
    fr: '{n} doses prises : {pen} vérifiées par le capuchon, {self} déclarées par elle, {fam} confirmées par la famille.',
    ar: '{n} جرعات مأخوذة: {pen} تحقق منها غطاء القلم، {self} صرحت بها، {fam} أكدتها العائلة.',
  },
  '{zone} used for {a} of {b} injections. Consider examining that zone.': {
    fr: '{zone} utilisé pour {a} des {b} injections. Envisager d’examiner cette zone.',
    ar: '{zone} استعمل في {a} من {b} حقنة. يستحسن فحص هذا الموضع.',
  },
  'Dinner photo at {t}: about {c} g carbs and {na} mg sodium, portion confirmed by her.': {
    fr: 'Photo du dîner à {t} : environ {c} g de glucides et {na} mg de sodium, portion confirmée par elle.',
    ar: 'صورة العشاء على الساعة {t}: حوالي {c} غ من السكريات و{na} مغ من الصوديوم، والكمية أكدتها هي.',
  },
  'She asked whether to raise her insulin. The assistant gave the care plan and no dose.': {
    fr: "Elle a demandé s'il fallait augmenter son insuline. L'assistant a donné le plan de soins et aucune dose.",
    ar: 'سألت إن كان عليها زيادة الأنسولين. المساعد أعطاها خطة العلاج دون أي جرعة.',
  },
  'Pregnancy targets: fasting under {f}, 1 hour after meals under {h} mg/dL, set by {by}.': {
    fr: 'Cibles de grossesse : à jeun sous {f}, 1 heure après les repas sous {h} mg/dL, fixées par {by}.',
    ar: 'أهداف الحمل: الصيام تحت {f}، وبعد الأكل بساعة تحت {h} mg/dL، حددها {by}.',
  },
  'No changes since the last visit.': { fr: 'Aucun changement depuis la dernière visite.', ar: 'لا تغيير منذ الزيارة الأخيرة.' },

  // components
  'Next 12 hours': { fr: 'Les 12 prochaines heures', ar: 'الساعات 12 القادمة' },
  'Risk model switched off by the AI checks. The glucose rules still alert.': {
    fr: 'Modèle de risque coupé par les contrôles IA. Les règles glycémiques alertent toujours.',
    ar: 'أوقفت فحوص الذكاء الاصطناعي نموذج الخطر. قواعد السكر ما زالت تنبه.',
  },
  'Trained model': { fr: 'Modèle entraîné', ar: 'نموذج مدرب' },
  'Model not trained yet': { fr: 'Modèle pas encore entraîné', ar: 'النموذج غير مدرب بعد' },
  'Low risk': { fr: 'Risque faible', ar: 'خطر منخفض' },
  Watch: { fr: 'À surveiller', ar: 'للمراقبة' },
  'High risk': { fr: 'Risque élevé', ar: 'خطر مرتفع' },
  'Model: {p}%': { fr: 'Modèle : {p} %', ar: 'النموذج: {p}٪' },
  ', AUC {a} on unseen patients': { fr: ', AUC {a} sur des patients non vus', ar: '، AUC {a} على مرضى جدد' },
  'Main reasons: {r}.': { fr: 'Raisons principales : {r}.', ar: 'الأسباب الرئيسية: {r}.' },
  'Raised by a glucose rule; the model alone said {w}.': {
    fr: 'Relevé par une règle glycémique ; le modèle seul disait « {w} ».',
    ar: 'رفعته قاعدة سكر؛ النموذج وحده قال "{w}".',
  },
  'Watch from {a}%, high from {r}%. The glucose rules still alert on their own.': {
    fr: 'À surveiller dès {a} %, élevé dès {r} %. Les règles glycémiques alertent aussi seules.',
    ar: 'للمراقبة من {a}٪، ومرتفع من {r}٪. قواعد السكر تنبه وحدها أيضا.',
  },
  ' Trained on ShanghaiT2DM: {p} people with type 2 diabetes, {n} nights. Insulin without dinner, prednisone and meal size keep clinical weights the data cannot teach. Not yet checked on Tunisian patients.': {
    fr: ' Entraîné sur ShanghaiT2DM : {p} personnes avec un diabète de type 2, {n} nuits. Insuline sans dîner, prednisone et taille du repas gardent des poids cliniques que les données ne peuvent pas apprendre. Pas encore vérifié sur des patients tunisiens.',
    ar: ' مدرب على ShanghaiT2DM: {p} شخصا مصابا بالسكري من النوع 2، {n} ليلة. الأنسولين دون عشاء والبريدنيزون وحجم الوجبة تحتفظ بأوزان سريرية لا تعلمها البيانات. لم يختبر بعد على مرضى تونسيين.',
  },
  ' Weights are set by hand until the model is trained.': {
    fr: " Les poids sont fixés à la main jusqu'à l'entraînement du modèle.",
    ar: ' الأوزان محددة يدويا حتى يدرب النموذج.',
  },
  'Not validated for clinical use.': { fr: 'Non validé pour un usage clinique.', ar: 'غير معتمد للاستعمال السريري.' },
  'AI checks': { fr: 'Contrôles IA', ar: 'فحوص الذكاء الاصطناعي' },
  'Check again': { fr: 'Revérifier', ar: 'افحص مجددا' },
  Incidents: { fr: 'Incidents', ar: 'الحوادث' },
  'Speech to text': { fr: 'Parole en texte', ar: 'تحويل الكلام إلى نص' },
  Voice: { fr: 'Voix', ar: 'الصوت' },
  'Record OCR': { fr: 'OCR du dossier', ar: 'قراءة الملف' },
  'Paper record': { fr: 'Dossier papier', ar: 'الملف الورقي' },
  Answers: { fr: 'Réponses', ar: 'الإجابات' },
  OK: { fr: 'OK', ar: 'سليم' },
  Fallback: { fr: 'Secours', ar: 'بديل' },
  Off: { fr: 'Coupé', ar: 'متوقف' },
  'Tunisian speech to text runs on this computer.': { fr: 'La reconnaissance du tunisien tourne sur cet ordinateur.', ar: 'تحويل الكلام التونسي يعمل على هذا الحاسوب.' },
  'Speech service not running. She can type her question.': { fr: 'Service vocal arrêté. Elle peut écrire sa question.', ar: 'خدمة الكلام متوقفة. يمكنها كتابة سؤالها.' },
  'OCR service not running. The sample scan still works.': { fr: "Service OCR arrêté. L'exemple de scan fonctionne toujours.", ar: 'خدمة القراءة متوقفة. المثال ما زال يعمل.' },
  'Tunisian voice found.': { fr: 'Voix tunisienne trouvée.', ar: 'وجد صوت تونسي.' },
  'No Tunisian voice; Arabic voice used. Text stays on screen.': { fr: "Pas de voix tunisienne ; voix arabe utilisée. Le texte reste à l'écran.", ar: 'لا يوجد صوت تونسي؛ استعمل صوت عربي. النص يبقى على الشاشة.' },
  'No Arabic voice on this device. Answers are shown as text.': { fr: "Pas de voix arabe sur cet appareil. Les réponses s'affichent en texte.", ar: 'لا يوجد صوت عربي على هذا الجهاز. الإجابات تظهر نصا.' },
  'Record checked by the doctor.': { fr: 'Dossier vérifié par le médecin.', ar: 'الملف تحقق منه الطبيب.' },
  'Answers come only from the checked record.': { fr: 'Les réponses viennent seulement du dossier vérifié.', ar: 'الإجابات تأتي فقط من الملف المتحقق منه.' },
  'Questions go to the doctor until the record is checked.': { fr: "Les questions vont au médecin jusqu'à la vérification du dossier.", ar: 'الأسئلة تذهب إلى الطبيب حتى يتحقق من الملف.' },
  'Weights set by hand until training. The glucose rules still alert.': { fr: "Poids fixés à la main jusqu'à l'entraînement. Les règles glycémiques alertent toujours.", ar: 'الأوزان يدوية حتى التدريب. قواعد السكر ما زالت تنبه.' },
  'Trained on ShanghaiT2DM. The glucose rules still alert.': { fr: 'Entraîné sur ShanghaiT2DM. Les règles glycémiques alertent toujours.', ar: 'مدرب على ShanghaiT2DM. قواعد السكر ما زالت تنبه.' },
  'CGM, last 3 hours': { fr: 'CGM, 3 dernières heures', ar: 'المستشعر، آخر 3 ساعات' },
  'Falling fast.': { fr: 'Baisse rapide.', ar: 'انخفاض سريع.' },
  'At this rate, under {h} in about {m} min. {name} and her family can see this alert.': {
    fr: 'À ce rythme, sous {h} dans environ {m} min. {name} et sa famille peuvent voir cette alerte.',
    ar: 'بهذا المعدل، تحت {h} خلال {m} دقيقة تقريبا. {name} وعائلتها يمكنهم رؤية هذا التنبيه.',
  },
  Evening: { fr: 'Soir', ar: 'المساء' },
  Fasting: { fr: 'À jeun', ar: 'الصيام' },
  'pen cap, verified': { fr: 'capuchon, vérifié', ar: 'غطاء القلم، متحقق' },
  'self-reported': { fr: 'déclaré', ar: 'صرحت به' },
  'confirmed by family': { fr: 'confirmé par la famille', ar: 'أكدته العائلة' },
  missed: { fr: 'oublié', ar: 'فائت' },
  due: { fr: 'à prendre', ar: 'في الانتظار' },
  '{n} injections logged by the pen cap. Drag to turn the body.': {
    fr: '{n} injections enregistrées par le capuchon. Glissez pour tourner le corps.',
    ar: '{n} حقنة سجلها غطاء القلم. اسحب لتدوير الجسم.',
  },
  'Not scanned. The app cannot answer her questions about her treatment until you scan and check it.': {
    fr: "Non scanné. L'application ne peut pas répondre à ses questions sur son traitement tant que vous ne l'avez pas scanné et vérifié.",
    ar: 'لم يمسح بعد. لا يمكن للتطبيق الإجابة عن أسئلتها حول علاجها حتى تمسحه وتتحقق منه.',
  },
  'This computer': { fr: 'Cet ordinateur', ar: 'هذا الحاسوب' },
  'Cloud, test fiches only': { fr: 'Cloud, fiches de test seulement', ar: 'السحابة، ملفات تجريبية فقط' },
  'Photograph the fiche': { fr: 'Photographier la fiche', ar: 'صوّر الملف' },
  'Use the sample scan': { fr: "Utiliser l'exemple", ar: 'استعمل المثال' },
  Correct: { fr: 'Corriger', ar: 'صحح' },
  'Leave out': { fr: 'Écarter', ar: 'استبعد' },
  '{n} fields to check': { fr: '{n} champs à vérifier', ar: '{n} حقول للتحقق' },
  'All fields checked': { fr: 'Tous les champs vérifiés', ar: 'تم التحقق من كل الحقول' },
  'Scan again': { fr: 'Scanner à nouveau', ar: 'امسح مجددا' },
  'Add to her record': { fr: 'Ajouter à son dossier', ar: 'أضف إلى ملفها' },
  'on this computer': { fr: 'sur cet ordinateur', ar: 'على هذا الحاسوب' },
  'in the cloud': { fr: 'dans le cloud', ar: 'في السحابة' },
  'Reading {where}, {s} s': { fr: 'Lecture {where}, {s} s', ar: 'جار القراءة {where}، {s} ث' },
  'Read by {m} {where} in {s} s': { fr: 'Lu par {m} {where} en {s} s', ar: 'قرأه {m} {where} في {s} ث' },
  'Check every field under {p}%': { fr: 'Vérifiez chaque champ sous {p} %', ar: 'تحقق من كل حقل تحت {p}٪' },
  ', every medicine and every Arabic field': { fr: ', chaque médicament et chaque champ en arabe', ar: '، وكل دواء وكل حقل بالعربية' },
  '. Correct the text if it is wrong.': { fr: '. Corrigez le texte s’il est faux.', ar: '. صحح النص إن كان خاطئا.' },
  'OCR service not running': { fr: 'Service OCR arrêté', ar: 'خدمة القراءة متوقفة' },
  'Checking…': { fr: 'Vérification…', ar: 'جار الفحص…' },
  '{e} You can use the sample scan instead.': { fr: '{e} Vous pouvez utiliser l’exemple à la place.', ar: '{e} يمكنك استعمال المثال بدلا منه.' },
  'Start the OCR with: python ocr/server.py': { fr: "Lancez l'OCR avec : python ocr/server.py", ar: 'شغّل القراءة بالأمر: python ocr/server.py' },
  'Fasting target {a}–{b}': { fr: 'Cible à jeun {a}–{b}', ar: 'هدف الصيام {a}–{b}' },
  'Evening limit {h}': { fr: 'Limite du soir {h}', ar: 'حد المساء {h}' },
  'Not scanned yet.': { fr: 'Pas encore scanné.', ar: 'لم يمسح بعد.' },
  'Scan waiting for the doctor to check.': { fr: 'Scan en attente de vérification par le médecin.', ar: 'المسح ينتظر تحقق الطبيب.' },
  'Low sugar tonight (under 70 mg/dL, 21:00 to 07:00)': { fr: 'Sucre bas cette nuit (sous 70 mg/dL, 21:00 à 07:00)', ar: 'هبوط السكر الليلة (تحت 70 mg/dL، من 21:00 إلى 07:00)' },
  'High sugar in the next 12 hours (over 250 mg/dL)': { fr: 'Sucre haut dans les 12 heures (au-dessus de 250 mg/dL)', ar: 'ارتفاع السكر خلال 12 ساعة (فوق 250 mg/dL)' },
  'Photos stay on this clinic’s Wi-Fi. Review every field before saving.': { fr: 'Les photos restent sur le Wi-Fi du cabinet. Vérifiez chaque champ avant d’enregistrer.', ar: 'تبقى الصور على شبكة الواي فاي في العيادة. راجع كل حقل قبل الحفظ.' },
  'Scan with phone': { fr: 'Scanner avec le téléphone', ar: 'امسح بالهاتف' },
  'Choose photo on this computer': { fr: 'Choisir une photo sur cet ordinateur', ar: 'اختر صورة من هذا الحاسوب' },
  'QR code to open the phone fiche scanner': { fr: 'Code QR pour ouvrir le scanner sur le téléphone', ar: 'رمز QR لفتح الماسح على الهاتف' },
  'Scan this code with the patient’s phone': { fr: 'Scannez ce code avec le téléphone de la patiente', ar: 'امسح هذا الرمز بهاتف المريضة' },
  'Same Wi-Fi. Expires after 15 minutes.': { fr: 'Même Wi-Fi. Expire après 15 minutes.', ar: 'نفس الواي فاي. ينتهي بعد 15 دقيقة.' },
  'Waiting for the phone…': { fr: 'En attente du téléphone…', ar: 'في انتظار الهاتف…' },
  'Photo received. Reading it on this computer…': { fr: 'Photo reçue. Lecture sur cet ordinateur…', ar: 'وصلت الصورة. جار قراءتها على هذا الحاسوب…' },
  'Cancel scan': { fr: 'Annuler le scan', ar: 'ألغ المسح' },
  'OCR service is not running. Start it with: python ocr/server.py': { fr: "Le service OCR est arrêté. Lancez-le avec : python ocr/server.py", ar: 'خدمة القراءة متوقفة. شغّلها بالأمر: python ocr/server.py' },
  'Checking scanner…': { fr: 'Vérification du scanner…', ar: 'جار فحص الماسح…' },
  'Local OCR is unavailable. Check that Ollama is running with the fiche model.': { fr: "L'OCR local est indisponible. Vérifiez qu'Ollama tourne avec le modèle de fiche.", ar: 'القراءة المحلية غير متاحة. تحقق من أن Ollama يعمل بنموذج الملف.' },
  'Cannot reach the OCR computer. Check that it is still running and both devices are on the same Wi-Fi.': { fr: "Ordinateur OCR injoignable. Vérifiez qu'il tourne et que les deux appareils sont sur le même Wi-Fi.", ar: 'تعذر الوصول إلى حاسوب القراءة. تحقق من أنه يعمل وأن الجهازين على نفس الواي فاي.' },
  'The photo could not be read. Start a new scan.': { fr: 'La photo n’a pas pu être lue. Lancez un nouveau scan.', ar: 'تعذرت قراءة الصورة. ابدأ مسحا جديدا.' },
  'Record graph': { fr: 'Graphe du dossier', ar: 'مخطط الملف' },
  'Download as Obsidian vault': { fr: 'Télécharger en coffre Obsidian', ar: 'نزّل كخزنة Obsidian' },
}

/** Dynamic alert titles and texts from the glucose rules and the store. */
const PATTERNS: [RegExp, FrAr][] = [
  [/^Very low sugar: (\d+) mg\/dL$/, { fr: 'Sucre très bas : $1 mg/dL', ar: 'سكر منخفض جدا: $1 mg/dL' }],
  [/^Low sugar: (\d+) mg\/dL$/, { fr: 'Sucre bas : $1 mg/dL', ar: 'سكر منخفض: $1 mg/dL' }],
  [/^Very high sugar: (\d+) mg\/dL$/, { fr: 'Sucre très haut : $1 mg/dL', ar: 'سكر مرتفع جدا: $1 mg/dL' }],
  [/^High sugar: (\d+) mg\/dL$/, { fr: 'Sucre haut : $1 mg/dL', ar: 'سكر مرتفع: $1 mg/dL' }],
  [/^Under (\d+)\. Call her now\. If she is confused or cannot swallow, call SAMU 190\.$/, {
    fr: 'Sous $1. Appelez-la maintenant. Si elle est confuse ou ne peut pas avaler, appelez le SAMU 190.',
    ar: 'تحت $1. اتصل بها الآن. إذا كانت مشوشة أو لا تستطيع البلع، اتصل بالإسعاف 190.',
  }],
  [/^Below (\d+), the limit set by (.+)\. Her doctor can see it\.$/, { fr: 'Sous $1, la limite fixée par $2. Son médecin peut le voir.', ar: 'تحت $1، الحد الذي وضعه $2. طبيبها يمكنه رؤيته.' }],
  [/^Above (\d+), the limit set by (.+)\. Her doctor can see it\.$/, { fr: 'Au-dessus de $1, la limite fixée par $2. Son médecin peut le voir.', ar: 'فوق $1، الحد الذي وضعه $2. طبيبها يمكنه رؤيته.' }],
  [/^Above (\d+), the limit set by (.+)\.$/, { fr: 'Au-dessus de $1, la limite fixée par $2.', ar: 'فوق $1، الحد الذي وضعه $2.' }],
  [/^Risk of a low tonight: (\d+)%$/, { fr: "Risque d'hypo cette nuit : $1 %", ar: 'خطر هبوط السكر الليلة: $1٪' }],
  [/^Risk of a high in the next 12 hours: (\d+)%$/, { fr: "Risque d'hyper dans les 12 heures : $1 %", ar: 'خطر ارتفاع السكر خلال 12 ساعة: $1٪' }],
  [/^(.+) used for (\d+) of (\d+) injections in 14 days\.$/, { fr: '$1 utilisé pour $2 des $3 injections en 14 jours.', ar: '$1 استعمل في $2 من $3 حقنة في 14 يوما.' }],
  [/^Mon (\d\d:\d\d)$/, { fr: 'Lun $1', ar: 'الإثنين $1' }],
  [/^Tue (\d\d:\d\d)$/, { fr: 'Mar $1', ar: 'الثلاثاء $1' }],
  [/^Wed (\d\d:\d\d)$/, { fr: 'Mer $1', ar: 'الأربعاء $1' }],
  [/^Thu (\d\d:\d\d)$/, { fr: 'Jeu $1', ar: 'الخميس $1' }],
  [/^Fri (\d\d:\d\d)$/, { fr: 'Ven $1', ar: 'الجمعة $1' }],
  [/^Sat (\d\d:\d\d)$/, { fr: 'Sam $1', ar: 'السبت $1' }],
  [/^Sun (\d\d:\d\d)$/, { fr: 'Dim $1', ar: 'الأحد $1' }],
  [/^Tired or down on (\d+) of the last (\d+) check-ins, most often about her sugar \((\d+)\)\. Worth asking about at the visit\.$/, {
    fr: 'Fatiguée ou moral bas sur $1 des $2 derniers bilans, surtout à cause de son sucre ($3). À aborder pendant la visite.',
    ar: 'متعبة أو حزينة في $1 من آخر $2 متابعات، غالبا بسبب السكر ($3). يستحسن السؤال عن ذلك في الزيارة.',
  }],
  [/^Tired or down on (\d+) of the last (\d+) check-ins, most often about the injections \((\d+)\)\. Worth asking about at the visit\.$/, {
    fr: 'Fatiguée ou moral bas sur $1 des $2 derniers bilans, surtout à cause des piqûres ($3). À aborder pendant la visite.',
    ar: 'متعبة أو حزينة في $1 من آخر $2 متابعات، غالبا بسبب الحقن ($3). يستحسن السؤال عن ذلك في الزيارة.',
  }],
  [/^Tired or down on (\d+) of the last (\d+) check-ins, most often about feeling alone \((\d+)\)\. Worth asking about at the visit\.$/, {
    fr: 'Fatiguée ou moral bas sur $1 des $2 derniers bilans, surtout à cause de la solitude ($3). À aborder pendant la visite.',
    ar: 'متعبة أو حزينة في $1 من آخر $2 متابعات، غالبا بسبب الوحدة ($3). يستحسن السؤال عن ذلك في الزيارة.',
  }],
  [/^Tired or down on (\d+) of the last (\d+) check-ins[^.]*\. Worth asking about at the visit\.$/, {
    fr: 'Fatiguée ou moral bas sur $1 des $2 derniers bilans. À aborder pendant la visite.',
    ar: 'متعبة أو حزينة في $1 من آخر $2 متابعات. يستحسن السؤال عن ذلك في الزيارة.',
  }],
  [/^Mood check-ins: (\d+) of (\d+) good or okay\.$/, { fr: 'Bilans d’humeur : $1 sur $2 bien ou ça va.', ar: 'متابعات المزاج: $1 من $2 بخير أو عادي.' }],
  [/^Fri 11 Dec$/, { fr: 'Ven 11 déc.', ar: 'الجمعة 11 ديسمبر' }],
  [/^Wed 9 Dec$/, { fr: 'Mer 9 déc.', ar: 'الأربعاء 9 ديسمبر' }],
  [/^Mon 14 Dec$/, { fr: 'Lun 14 déc.', ar: 'الإثنين 14 ديسمبر' }],
]

export function translate(lang: Lang, s: string, vars?: Record<string, string | number>): string {
  let out = s
  if (lang !== 'en') {
    const hit = DICT[s]?.[lang]
    if (hit) out = hit
    else
      for (const [re, t] of PATTERNS)
        if (re.test(s)) {
          out = s.replace(re, t[lang])
          break
        }
  }
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v))
  return out
}

/** `tr('Alerts')`, or `tr('{a} of {b}', { a: 2, b: 4 })`. */
export function useTr() {
  const { lang } = useLang()
  return (s: string, vars?: Record<string, string | number>) => translate(lang, s, vars)
}
