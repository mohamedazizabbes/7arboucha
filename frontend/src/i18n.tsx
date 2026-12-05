import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * English, French and Arabic for the patient side (welcome page, view switcher, patient phone).
 * The family and doctor views use dash-i18n.ts. Arabic is written right to left.
 */
export type Lang = 'en' | 'fr' | 'ar'

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'fr', label: 'FR' },
  { id: 'ar', label: 'عربي' },
]

type Entry = Record<Lang, string>

const STR = {
  language: { en: 'Language', fr: 'Langue', ar: 'اللغة' },
  brand: { en: 'Harboucha', fr: 'Harboucha', ar: 'حربوشة' },
  welcome1: { en: 'Welcome', fr: 'Bienvenue', ar: 'مرحبا بك' },
  welcome2: { en: 'to Harboucha', fr: 'sur Harboucha', ar: 'في حربوشة' },
  who: { en: 'Who are you?', fr: 'Qui êtes-vous ?', ar: 'من أنت؟' },
  'role.patient': { en: 'Patient', fr: 'Patient', ar: 'المريض' },
  'role.family': { en: 'Family', fr: 'Famille', ar: 'العائلة' },
  'role.doctor': { en: 'Doctor', fr: 'Médecin', ar: 'الطبيب' },
  viewAs: { en: 'View as', fr: 'Voir comme', ar: 'العرض حسب' },
  yourName: { en: 'Your name', fr: 'Votre nom', ar: 'اسمك' },
  relation: { en: 'Your relation to the patient', fr: 'Votre lien avec le patient', ar: 'صلتك بالمريض' },
  'rel.daughter': { en: 'Daughter or son', fr: 'Fille ou fils', ar: 'ابنة أو ابن' },
  'rel.spouse': { en: 'Spouse', fr: 'Conjoint', ar: 'زوج أو زوجة' },
  'rel.other': { en: 'Other family', fr: 'Autre proche', ar: 'قريب آخر' },
  specialty: { en: 'Specialty', fr: 'Spécialité', ar: 'الاختصاص' },
  'spec.endo': { en: 'Endocrinology', fr: 'Endocrinologie', ar: 'طب الغدد' },
  'spec.gp': { en: 'General practice', fr: 'Médecine générale', ar: 'طب عام' },
  'spec.nurse': { en: 'Nurse', fr: 'Infirmier', ar: 'ممرض' },
  'spec.obgyn': { en: 'Obstetrics', fr: 'Obstétrique', ar: 'طب التوليد' },
  age: { en: 'Age', fr: 'Âge', ar: 'العمر' },
  yourDoctor: { en: 'Your doctor', fr: 'Votre médecin', ar: 'طبيبك' },
  doctorFull: { en: 'Your doctor, first and last name', fr: 'Votre médecin, prénom et nom', ar: 'طبيبك، الاسم واللقب' },
  fullName: { en: 'First and last name', fr: 'Prénom et nom', ar: 'الاسم واللقب' },
  whichDoctor: { en: 'Which doctor are you?', fr: 'Quel médecin êtes-vous ?', ar: 'من أنت من الأطباء؟' },
  years: { en: '{n} years', fr: '{n} ans', ar: '{n} سنة' },
  continue: { en: 'Continue', fr: 'Continuer', ar: 'متابعة' },
  back: { en: 'Back', fr: 'Retour', ar: 'رجوع' },
  changeRole: { en: 'Change role', fr: 'Changer de rôle', ar: 'تغيير الدور' },
  hello: { en: 'Hello', fr: 'Bonjour', ar: 'مرحبا' },
  demoNote: {
    en: 'Demo: your name stays on this device. All patients are fictional. This is not a real login.',
    fr: 'Démo : votre nom reste sur cet appareil. Tous les patients sont fictifs. Ce n’est pas une vraie connexion.',
    ar: 'نسخة تجريبية: اسمك يبقى على هذا الجهاز. كل المرضى خياليون. هذا ليس تسجيل دخول حقيقي.',
  },

  and: { en: ' and ', fr: ' et ', ar: ' و' },
  to: { en: 'to', fr: 'au', ar: 'إلى' },
  ofN: { en: '{a} of {b}', fr: '{a} sur {b}', ar: '{a} من {b}' },
  units: { en: '{n} units', fr: '{n} unités', ar: '{n} وحدة' },
  unitsInjected: { en: 'Units I am injecting', fr: 'Unités que j’injecte', ar: 'قدّاش من وحدة باش نضرب' },
  unitsPlan: { en: 'Your plan: {n} units', fr: 'Votre plan : {n} unités', ar: 'الموصوف: {n} وحدة' },
  unitsOver: { en: 'More than your plan. Check the number before you inject.', fr: 'Plus que votre plan. Vérifiez le chiffre avant d’injecter.', ar: 'أكثر من الموصوف. ثبّت في الرقم قبل ما تضرب.' },
  simulated: { en: 'Simulated', fr: 'Simulé', ar: 'محاكاة' },
  yes: { en: 'Yes', fr: 'Oui', ar: 'نعم' },
  no: { en: 'No', fr: 'Non', ar: 'لا' },
  save: { en: 'Save', fr: 'Enregistrer', ar: 'حفظ' },
  alerts: { en: 'Alerts', fr: 'Alertes', ar: 'التنبيهات' },
  alertsN: { en: '{n} alerts', fr: '{n} alertes', ar: '{n} تنبيهات' },
  doctorName: { en: 'Dr. Trabelsi', fr: 'Dr Trabelsi', ar: 'الدكتور الطرابلسي' },

  'tab.today': { en: 'Today', fr: "Aujourd'hui", ar: 'اليوم' },
  'tab.insulin': { en: 'Insulin', fr: 'Insuline', ar: 'الأنسولين' },
  'tab.meal': { en: 'Meal', fr: 'Repas', ar: 'الوجبة' },
  'tab.ask': { en: 'Ask', fr: 'Demander', ar: 'اسأل' },

  'status.ok': { en: 'Taken', fr: 'Pris', ar: 'تم أخذه' },
  'status.family': { en: 'Confirmed by family', fr: 'Confirmé par la famille', ar: 'أكدته العائلة' },
  'status.missed': { en: 'Not taken', fr: 'Non pris', ar: 'لم يؤخذ' },
  'status.due': { en: 'Due', fr: 'À prendre', ar: 'في الانتظار' },
  'status.pen': { en: 'Logged by pen cap', fr: 'Enregistré par le stylo', ar: 'سجّله القلم' },

  'med.Metformin': { en: 'Metformin', fr: 'Metformine', ar: 'ميتفورمين' },
  'med.Prednisone': { en: 'Prednisone', fr: 'Prednisone', ar: 'بريدنيزون' },
  'med.Insulin glargine': { en: 'Insulin glargine', fr: 'Insuline glargine', ar: 'أنسولين غلارجين' },

  'zone.armR': { en: 'Right arm', fr: 'Bras droit', ar: 'الذراع اليمنى' },
  'zone.armL': { en: 'Left arm', fr: 'Bras gauche', ar: 'الذراع اليسرى' },
  'zone.bellyR': { en: 'Right belly', fr: 'Ventre droit', ar: 'يمين البطن' },
  'zone.bellyL': { en: 'Left belly', fr: 'Ventre gauche', ar: 'يسار البطن' },
  'zone.thighR': { en: 'Right thigh', fr: 'Cuisse droite', ar: 'الفخذ الأيمن' },
  'zone.thighL': { en: 'Left thigh', fr: 'Cuisse gauche', ar: 'الفخذ الأيسر' },
  'body.front': { en: 'Front', fr: 'Devant', ar: 'الأمام' },
  'body.back': { en: 'Back', fr: 'Dos', ar: 'الخلف' },
  'body.pick': { en: 'Injection zones, front and back', fr: 'Zones d’injection, devant et dos', ar: 'مناطق الحقن، من الأمام والخلف' },

  dinnerQ: { en: 'Did you eat dinner?', fr: 'Avez-vous dîné ?', ar: 'هل تناولت العشاء؟' },
  dinnerSub: { en: 'You took your insulin at 21:02.', fr: 'Vous avez pris votre insuline à 21:02.', ar: 'أخذت الأنسولين على الساعة 21:02.' },

  checksTitle: { en: 'Sugar checks today', fr: 'Glycémies du jour', ar: 'قياسات السكر اليوم' },
  done: { en: 'Done', fr: 'Fait', ar: 'تم' },
  next: { en: 'Next', fr: 'Prochain', ar: 'التالي' },
  sugarNow: { en: 'My sugar now', fr: 'Ma glycémie maintenant', ar: 'سكري الآن' },
  sugarUnit: { en: 'Unit on my meter', fr: 'Unité de mon lecteur', ar: 'وحدة جهازي' },
  sugarError: {
    en: 'Enter the number on your meter and pick its unit (20 to 600 mg/dL, 0.2 to 6 g/L, 1.1 to 33 mmol/L).',
    fr: 'Entrez le chiffre de votre lecteur et choisissez son unité (20 à 600 mg/dL, 0,2 à 6 g/L, 1,1 à 33 mmol/L).',
    ar: 'أدخل الرقم الظاهر على جهازك واختر وحدته (20 إلى 600 ملغ/دل، 0.2 إلى 6 غ/ل، 1.1 إلى 33 ملمول/ل).',
  },
  simLow: { en: 'Simulate: low sugar reading', fr: 'Simulation : glycémie basse', ar: 'محاكاة: قراءة سكر منخفضة' },

  'check.fasting': { en: 'Fasting, before eating anything', fr: 'À jeun, avant de manger quoi que ce soit', ar: 'على الريق، قبل ما تاكل حتى شي' },
  'check.after-breakfast': { en: '2 hours after breakfast', fr: '2 heures après le petit-déjeuner', ar: 'ساعتين بعد فطور الصباح' },
  'check.after-lunch': { en: '2 hours after lunch', fr: '2 heures après le déjeuner', ar: 'ساعتين بعد الغداء' },
  'check.after-dinner': { en: '2 hours after dinner', fr: '2 heures après le dîner', ar: 'ساعتين بعد العشاء' },
  'check.recheck-low': { en: '15 minutes after the low', fr: '15 minutes après l’hypo', ar: '15 دقيقة بعد هبوط السكر' },
  'check.recheck-high': { en: '2 hours after the very high reading', fr: '2 heures après la glycémie très haute', ar: 'ساعتين بعد القراءة المرتفعة جدا' },
  checksCycle: {
    en: 'Follow the cycle {doc} gave you: before eating anything in the morning, then 2 hours after each meal.',
    fr: 'Suivez le cycle que {doc} vous a donné : à jeun le matin, puis 2 heures après chaque repas.',
    ar: 'اتبع الدورة اللي عطاك {doc}: على الريق الصباح، ومن بعد ساعتين بعد كل ماكلة.',
  },
  'check.night': { en: 'In the night, after more insulin than prescribed', fr: 'La nuit, après plus d’insuline que prévu', ar: 'في الليل، بعد أنسولين أكثر من الموصوف' },
  'check.bedtime': {
    en: 'Before bed, after insulin with little or no dinner',
    fr: 'Avant le coucher, après l’insuline avec peu ou pas de dîner',
    ar: 'قبل النوم، بعد الأنسولين مع عشاء قليل أو بدون عشاء',
  },

  'risk.very-low.title': { en: 'Very low sugar: {v} mg/dL', fr: 'Glycémie très basse : {v} mg/dL', ar: 'السكر منخفض جدا: {v} ملغ/دل' },
  'risk.very-low.patient': {
    en: 'Take 3 sugar cubes or half a glass of juice now. Sit down and ask someone near you for help.',
    fr: 'Prenez 3 morceaux de sucre ou un demi-verre de jus maintenant. Asseyez-vous et demandez de l’aide à quelqu’un près de vous.',
    ar: 'خذ 3 قطع سكر أو نصف كأس عصير الآن. اجلس واطلب المساعدة من شخص قريب منك.',
  },
  'risk.low.title': { en: 'Low sugar: {v} mg/dL', fr: 'Glycémie basse : {v} mg/dL', ar: 'السكر منخفض: {v} ملغ/دل' },
  'risk.low.patient': {
    en: "Your doctor's plan: take 3 sugar cubes or half a glass of juice now. Check again in 15 minutes.",
    fr: 'Le plan de votre médecin : prenez 3 morceaux de sucre ou un demi-verre de jus maintenant. Contrôlez à nouveau dans 15 minutes.',
    ar: 'خطة طبيبك: خذ 3 قطع سكر أو نصف كأس عصير الآن. أعد القياس بعد 15 دقيقة.',
  },
  'risk.very-high.title': { en: 'Very high sugar: {v} mg/dL', fr: 'Glycémie très haute : {v} mg/dL', ar: 'السكر مرتفع جدا: {v} ملغ/دل' },
  'risk.very-high.patient': {
    en: 'Drink water and check again in 2 hours. If you feel unwell, call {doc}.',
    fr: 'Buvez de l’eau et contrôlez à nouveau dans 2 heures. Si vous ne vous sentez pas bien, appelez le {doc}.',
    ar: 'اشرب الماء وأعد القياس بعد ساعتين. إذا شعرت بتوعك، اتصل بـ{doc}.',
  },
  'risk.high.title': { en: 'High sugar: {v} mg/dL', fr: 'Glycémie haute : {v} mg/dL', ar: 'السكر مرتفع: {v} ملغ/دل' },
  'risk.high.patient': {
    en: 'Above your target. Check again before your next meal.',
    fr: 'Au-dessus de votre objectif. Contrôlez à nouveau avant votre prochain repas.',
    ar: 'أعلى من هدفك. أعد القياس قبل وجبتك القادمة.',
  },
  'risk.no-dinner.title': { en: 'Insulin taken, no dinner', fr: 'Insuline prise, pas de dîner', ar: 'أخذت الأنسولين بدون عشاء' },
  'risk.no-dinner.patient': {
    en: 'You took insulin without dinner. Eat something now, like bread or a fruit, and check your sugar at 22:30.',
    fr: 'Vous avez pris l’insuline sans dîner. Mangez quelque chose maintenant, du pain ou un fruit, et contrôlez votre glycémie à 22:30.',
    ar: 'أخذت الأنسولين بدون عشاء. كل شيئا الآن، مثل الخبز أو فاكهة، وقس السكر على الساعة 22:30.',
  },
  'risk.small-dinner.title': { en: 'Small dinner after insulin', fr: 'Petit dîner après l’insuline', ar: 'عشاء قليل بعد الأنسولين' },
  'risk.small-dinner.patient': {
    en: 'Small dinner tonight. Check your sugar at 22:30, before bed.',
    fr: 'Petit dîner ce soir. Contrôlez votre glycémie à 22:30, avant le coucher.',
    ar: 'عشاء قليل الليلة. قس السكر على الساعة 22:30، قبل النوم.',
  },
  'risk.missed-metformin.title': { en: 'Morning metformin missed', fr: 'Metformine du matin oubliée', ar: 'فاتك الميتفورمين الصباحي' },
  'risk.missed-metformin.patient': {
    en: 'You missed your morning metformin. Check your sugar at 12:30.',
    fr: 'Vous avez oublié la metformine du matin. Contrôlez votre glycémie à 12:30.',
    ar: 'فاتك الميتفورمين الصباحي. قس السكر على الساعة 12:30.',
  },
  'risk.vomiting.title': { en: 'Vomiting or not eating, on insulin', fr: 'Vomissements ou pas d’appétit, sous insuline', ar: 'تقيؤ أو عدم الأكل مع الأنسولين' },
  'risk.vomiting.patient': {
    en: 'You are on insulin and cannot eat. Drink water in small sips, check your sugar now, and call {doc} today.',
    fr: 'Vous êtes sous insuline et vous ne pouvez pas manger. Buvez de l’eau par petites gorgées, contrôlez votre glycémie maintenant et appelez {doc} aujourd’hui.',
    ar: 'أنت تأخذ الأنسولين ولا تستطيع الأكل. اشرب الماء جرعات صغيرة، قس السكر الآن، واتصل بـ{doc} اليوم.',
  },
  'risk.fever.title': { en: 'Fever today', fr: 'Fièvre aujourd’hui', ar: 'حمى اليوم' },
  'risk.fever.patient': {
    en: 'Fever can raise your sugar. Drink water and check your sugar at 16:00. If it stays high, call {doc}.',
    fr: 'La fièvre peut faire monter votre glycémie. Buvez de l’eau et contrôlez votre glycémie à 16:00. S’il reste haut, appelez {doc}.',
    ar: 'الحمى قد ترفع السكر. اشرب الماء وقس السكر على الساعة 16:00. إذا بقي مرتفعا، اتصل بـ{doc}.',
  },
  'risk.fasting-day.title': { en: 'Fasting today, on insulin', fr: 'Jeûne aujourd’hui, sous insuline', ar: 'صيام اليوم مع الأنسولين' },
  'risk.fasting-day.patient': {
    en: 'You are fasting and you use insulin. Follow the fasting plan from {doc}. If your sugar is low or you feel unwell, break your fast now.',
    fr: 'Vous jeûnez et vous prenez de l’insuline. Suivez le plan de jeûne de {doc}. Si votre glycémie est basse ou si vous vous sentez mal, rompez le jeûne maintenant.',
    ar: 'أنت صائم وتأخذ الأنسولين. اتبع خطة الصيام من {doc}. إذا كان السكر منخفضا أو شعرت بتعب، أفطر الآن.',
  },
  'risk.hard-activity.title': { en: 'Long effort today, then insulin', fr: 'Gros effort aujourd’hui, puis insuline', ar: 'مجهود كبير اليوم ثم الأنسولين' },
  'risk.hard-activity.patient': {
    en: 'You made a big effort today. Your sugar can drop tonight. Eat your dinner and check at 22:30.',
    fr: 'Vous avez fait un gros effort aujourd’hui. Votre glycémie peut baisser cette nuit. Mangez votre dîner et contrôlez à 22:30.',
    ar: 'قمت بمجهود كبير اليوم. قد ينخفض السكر الليلة. تعش وقس السكر على الساعة 22:30.',
  },
  'risk.alcohol.title': { en: 'Alcohol tonight, with insulin', fr: 'Alcool ce soir, avec l’insuline', ar: 'كحول الليلة مع الأنسولين' },
  'risk.alcohol.patient': {
    en: 'Alcohol with insulin can bring your sugar down in the night. Eat something with it and check at 22:30.',
    fr: 'L’alcool avec l’insuline peut faire baisser votre glycémie la nuit. Mangez quelque chose et contrôlez à 22:30.',
    ar: 'الكحول مع الأنسولين قد يخفض السكر في الليل. كل شيئا معه وقس السكر على الساعة 22:30.',
  },
  'risk.few-meals.title': { en: 'Little food today, on insulin', fr: 'Peu mangé aujourd’hui, sous insuline', ar: 'ماكلة قليلة اليوم، والأنسولين' },
  'risk.few-meals.patient': {
    en: 'You ate little today and you use insulin. Eat your dinner, and check your sugar before bed.',
    fr: 'Vous avez peu mangé et vous prenez de l’insuline. Mangez votre dîner et mesurez votre glycémie avant de dormir.',
    ar: 'كليت قليل اليوم وإنت تستعمل الأنسولين. كول عشاك، وقيس السكر قبل ما ترقد.',
  },
  'risk.extra-dose.title': { en: 'You injected {v} units', fr: 'Vous avez injecté {v} unités', ar: 'ضربت {v} وحدة' },
  'risk.extra-dose.patient': {
    en: 'That is more than your plan. Eat your dinner, keep sugar or juice next to your bed, check your sugar at 22:30 and 03:00, and call {doc} now.',
    fr: 'C’est plus que votre plan. Mangez votre dîner, gardez du sucre ou du jus près du lit, mesurez votre glycémie à 22:30 et à 03:00, et appelez {doc} maintenant.',
    ar: 'هذا أكثر من اللي موصوفلك. كول عشاك، خلّي سكر ولا عصير قدام فرشك، قيس السكر في 22:30 و03:00، وكلّم {doc} توّا.',
  },
  'risk.second-dose.title': { en: 'Insulin injected {v} times today', fr: 'Insuline injectée {v} fois aujourd’hui', ar: 'ضربت الأنسولين {v} مرات اليوم' },
  'risk.second-dose.patient': {
    en: 'Your plan is once a day. Do not inject again. Eat, keep sugar or juice next to your bed, check your sugar at 22:30 and 03:00, and call {doc} now.',
    fr: 'Votre plan est une fois par jour. Ne vous injectez plus. Mangez, gardez du sucre ou du jus près du lit, mesurez votre glycémie à 22:30 et à 03:00, et appelez {doc} maintenant.',
    ar: 'الموصوف مرة في النهار. ما تضربش مرة أخرى. كول، خلّي سكر ولا عصير قدام فرشك، قيس السكر في 22:30 و03:00، وكلّم {doc} توّا.',
  },
  'risk.short-sleep.title': { en: 'Short night', fr: 'Nuit courte', ar: 'نوم قليل' },
  'risk.short-sleep.patient': {
    en: 'You slept little. Your sugar may be higher today. Check before lunch.',
    fr: 'Vous avez peu dormi. Votre glycémie peut être plus haute aujourd’hui. Contrôlez avant le déjeuner.',
    ar: 'نمت قليلا. قد يكون السكر أعلى اليوم. قس قبل الغداء.',
  },
  'risk.stress.title': { en: 'Stressful day', fr: 'Journée stressante', ar: 'يوم متعب نفسيا' },
  'risk.stress.patient': {
    en: 'Stress can raise your sugar. A short walk and a check before dinner can help.',
    fr: 'Le stress peut faire monter votre glycémie. Une petite marche et un contrôle avant le dîner peuvent aider.',
    ar: 'التوتر قد يرفع السكر. مشي قصير وقياس قبل العشاء قد يساعدان.',
  },
  'check.after-short-night': { en: 'Before lunch, after a short night', fr: 'Avant le déjeuner, après une nuit courte', ar: 'قبل الغداء، بعد نوم قليل' },
  'check.sick': { en: 'Sick today', fr: 'Malade aujourd’hui', ar: 'مريض اليوم' },
  'check.fasting-noon': { en: 'Midday, while fasting', fr: 'À midi, pendant le jeûne', ar: 'منتصف النهار، أثناء الصيام' },
  'life.title': { en: 'My day', fr: 'Ma journée', ar: 'نهاري' },
  'life.why': {
    en: 'Sleep, effort, illness and fasting change your sugar. Your answers plan your checks.',
    fr: 'Le sommeil, l’effort, la maladie et le jeûne changent votre glycémie. Vos réponses planifient vos contrôles.',
    ar: 'النوم والمجهود والمرض والصيام تغير السكر. إجاباتك تحدد أوقات القياس.',
  },
  'life.sleep': { en: 'Hours I slept last night', fr: 'Heures dormies cette nuit', ar: 'قدّاش من ساعة رقدت البارح' },
  'life.activity': { en: 'Minutes I walked, worked or trained today', fr: 'Minutes de marche, travail ou sport aujourd’hui', ar: 'قدّاش من دقيقة مشيت، خدمت ولا عملت رياضة اليوم' },
  'life.meals': { en: 'Meals I ate today', fr: 'Repas mangés aujourd’hui', ar: 'قدّاش من ماكلة كليت اليوم' },
  'life.unit.h': { en: 'hours', fr: 'heures', ar: 'ساعات' },
  'life.unit.min': { en: 'minutes', fr: 'minutes', ar: 'دقائق' },
  'life.unit.meals': { en: 'meals', fr: 'repas', ar: 'ماكلات' },
  'life.sick': { en: 'I feel', fr: 'Je me sens', ar: 'أحس روحي' },
  'life.sick.no': { en: 'Well', fr: 'Bien', ar: 'لاباس' },
  'life.sick.fever': { en: 'Fever', fr: 'Fièvre', ar: 'سخانة' },
  'life.sick.vomiting': { en: 'Vomiting, cannot eat', fr: 'Vomissements, je ne mange pas', ar: 'نتقيأ، ما نجمش ناكل' },
  'life.fasting': { en: 'I am fasting today', fr: 'Je jeûne aujourd’hui', ar: 'صايم اليوم' },
  'life.alcohol': { en: 'Alcohol tonight', fr: 'Alcool ce soir', ar: 'كحول الليلة' },
  'life.stress': { en: 'A stressful day', fr: 'Une journée stressante', ar: 'نهار فيه توتر' },
  seenByDoctor: { en: '{doc} has seen this alert ({t}).', fr: '{doc} a vu cette alerte ({t}).', ar: '{doc} شاف هذا التنبيه ({t}).' },
  waitingDoctor: { en: 'Waiting for {doc} to confirm.', fr: 'En attente de la confirmation de {doc}.', ar: 'في انتظار تأكيد {doc}.' },
  canSee: {
    en: 'Your daughter and Dr. Trabelsi can see this alert.',
    fr: 'Votre fille et le Dr Trabelsi voient cette alerte.',
    ar: 'ابنتك والدكتور الطرابلسي يرون هذا التنبيه.',
  },

  today: { en: 'Today', fr: "Aujourd'hui", ar: 'اليوم' },
  medsTaken: { en: 'medicines taken', fr: 'médicaments pris', ar: 'أدوية تم أخذها' },
  sugarAt: { en: 'Sugar at {t}', fr: 'Glycémie à {t}', ar: 'السكر على {t}' },
  'note.low': { en: 'mg/dL, too low', fr: 'mg/dL, trop bas', ar: 'ملغ/دل، منخفض جدا' },
  'note.high': { en: 'mg/dL, above your target', fr: 'mg/dL, au-dessus de l’objectif', ar: 'ملغ/دل، أعلى من هدفك' },
  'note.ok': { en: 'mg/dL, in your target', fr: 'mg/dL, dans l’objectif', ar: 'ملغ/دل، ضمن هدفك' },

  morning: { en: '08:00, morning', fr: '08:00, matin', ar: '08:00، صباحا' },
  tookIt: { en: 'I took it', fr: 'Je l’ai pris', ar: 'أخذته' },
  remindAt: { en: 'Reminder at 08:25', fr: 'Rappel à 08:25', ar: 'تذكير على 08:25' },
  remind15: { en: 'Remind me in 15 min', fr: 'Rappel dans 15 min', ar: 'ذكّرني بعد 15 دقيقة' },
  cantTake: { en: "I can't take it", fr: 'Je ne peux pas', ar: 'لا أستطيع أخذه' },
  morningMissed: { en: 'Morning pills not taken', fr: 'Médicaments du matin non pris', ar: 'لم تؤخذ أدوية الصباح' },
  daughterSees: { en: 'Your daughter can see this.', fr: 'Votre fille le voit.', ar: 'ابنتك ترى هذا.' },
  morningTaken: { en: 'Morning pills taken', fr: 'Médicaments du matin pris', ar: 'تم أخذ أدوية الصباح' },
  nextMet: { en: 'Next: Metformin at 20:00', fr: 'Prochain : Metformine à 20:00', ar: 'التالي: ميتفورمين على 20:00' },
  taperTitle: { en: 'Prednisone this week', fr: 'Prednisone cette semaine', ar: 'البريدنيزون هذا الأسبوع' },
  taperStep: { en: 'Step {n} of {m}, {days}', fr: 'Étape {n} sur {m}, {days}', ar: 'المرحلة {n} من {m}، {days}' },
  taperFrom: { en: 'From {d}: {dose}', fr: 'À partir du {d} : {dose}', ar: 'ابتداء من {d}: {dose}' },
  medicines: { en: 'Medicines', fr: 'Médicaments', ar: 'الأدوية' },

  insulinTitle: { en: 'Insulin, 21:00', fr: 'Insuline, 21:00', ar: 'الأنسولين، 21:00' },
  capOff: { en: 'Pen cap off. Tap where you inject.', fr: 'Capuchon retiré. Touchez l’endroit où vous piquez.', ar: 'الغطاء مفتوح. المس مكان الحقن.' },
  capOn: { en: 'Pen cap on', fr: 'Capuchon en place', ar: 'الغطاء مغلق' },
  sameZone: {
    en: 'Same zone as last time. Next time, inject a finger width away from the last spot, or use the {zone}.',
    fr: 'Même zone que la dernière fois. La prochaine fois, piquez à un doigt de l’ancien point, ou dans la zone {zone}.',
    ar: 'نفس المنطقة مثل المرة السابقة. في المرة القادمة، احقن بعيدا بعرض إصبع عن المكان السابق، أو استعمل {zone}.',
  },
  zoneSaved: { en: 'Saved. A different zone from last time.', fr: 'Enregistré. Une zone différente de la dernière fois.', ar: 'تم الحفظ. منطقة مختلفة عن المرة السابقة.' },
  nextZone: { en: 'Next:', fr: 'Prochaine :', ar: 'التالية:' },
  lastZone: { en: 'Last time: {zone}', fr: 'Dernière fois : {zone}', ar: 'المرة السابقة: {zone}' },
  simCapBack: { en: 'Simulate: put pen cap back', fr: 'Simulation : remettre le capuchon', ar: 'محاكاة: إعادة الغطاء' },
  simCapOff: { en: 'Simulate: take pen cap off', fr: 'Simulation : retirer le capuchon', ar: 'محاكاة: نزع الغطاء' },
  howTo: { en: 'How to inject', fr: 'Comment piquer', ar: 'كيف تحقن' },
  how1: { en: 'Use the zone shown above.', fr: 'Utilisez la zone indiquée plus haut.', ar: 'استعمل المنطقة المبينة أعلاه.' },
  how2: {
    en: 'Inject at least a finger width away from the last spot.',
    fr: 'Piquez à au moins un doigt de l’ancien point.',
    ar: 'احقن بعيدا بعرض إصبع على الأقل عن المكان السابق.',
  },
  how3: {
    en: 'Do not inject into lumps or hard skin. Show them to your doctor.',
    fr: 'Ne piquez pas dans les boules ou la peau dure. Montrez-les à votre médecin.',
    ar: 'لا تحقن في الكتل أو الجلد الصلب. أرها لطبيبك.',
  },
  how4: {
    en: 'After pressing the button, count slowly to 10, then take the needle out.',
    fr: 'Après avoir appuyé sur le bouton, comptez lentement jusqu’à 10, puis retirez l’aiguille.',
    ar: 'بعد الضغط على الزر، عدّ ببطء إلى 10، ثم أخرج الإبرة.',
  },
  how5: { en: 'Use a new needle each time.', fr: 'Utilisez une nouvelle aiguille à chaque fois.', ar: 'استعمل إبرة جديدة في كل مرة.' },

  askTitle: { en: 'Ask about your treatment', fr: 'Questions sur votre traitement', ar: 'اسأل عن علاجك' },
  speak: { en: 'Speak', fr: 'Parler', ar: 'تكلّم' },
  stop: { en: 'Stop', fr: 'Arrêter', ar: 'إيقاف' },
  transcribing: { en: 'Writing it down', fr: 'Transcription', ar: 'جاري الكتابة' },
  heard: { en: 'I heard:', fr: 'J’ai entendu :', ar: 'سمعت:' },
  askThis: { en: 'Yes, ask this', fr: 'Oui, demander', ar: 'نعم، اسأل' },
  tryAgain: { en: 'No, try again', fr: 'Non, réessayer', ar: 'لا، أعد المحاولة' },
  typeQ: { en: 'Or type your question', fr: 'Ou écrivez votre question', ar: 'أو اكتب سؤالك' },
  send: { en: 'Ask', fr: 'Demander', ar: 'اسأل' },
  asrOff: {
    en: 'Speech is not available right now. Type your question or tap one below.',
    fr: 'La voix n’est pas disponible pour le moment. Écrivez votre question ou touchez-en une.',
    ar: 'الصوت غير متاح الآن. اكتب سؤالك أو اختر واحدا.',
  },
  asrEmpty: { en: 'I did not hear anything. Speak again, closer to the phone.', fr: 'Je n’ai rien entendu. Parlez encore, plus près du téléphone.', ar: 'لم أسمع شيئا. تكلّم مرة أخرى، قرب الهاتف.' },
  micDenied: {
    en: 'The app cannot use the microphone. Allow it in the browser settings.',
    fr: 'L’application ne peut pas utiliser le micro. Autorisez-le dans les réglages du navigateur.',
    ar: 'التطبيق لا يستطيع استعمال الميكروفون. اسمح به في إعدادات المتصفح.',
  },
  fromRecord: { en: 'From your record, checked by Dr. Trabelsi', fr: 'D’après votre dossier, vérifié par le Dr Trabelsi', ar: 'من ملفك، راجعه الدكتور الطرابلسي' },
  chipAllergy: { en: 'My allergies', fr: 'Mes allergies', ar: 'الحساسية عندي' },
  chipVisit: { en: 'My next visit', fr: 'Mon prochain rendez-vous', ar: 'موعدي القادم' },
  chipInsulin: { en: 'My insulin', fr: 'Mon insuline', ar: 'الأنسولين الخاص بي' },
  chipLow: { en: 'If my sugar is low', fr: 'Si ma glycémie est basse', ar: 'إذا انخفض السكر' },
  callDoc: { en: 'Call Dr. Trabelsi', fr: 'Appeler le Dr Trabelsi', ar: 'اتصل بالدكتور الطرابلسي' },

  dinner: { en: 'Dinner', fr: 'Dîner', ar: 'العشاء' },
  beforeEat: { en: 'Before you eat.', fr: 'Avant de manger.', ar: 'قبل أن تأكل.' },
  takePhoto: { en: 'Take photo', fr: 'Prendre une photo', ar: 'التقط صورة' },
  dinnerAt: { en: 'Dinner, {t}', fr: 'Dîner, {t}', ar: 'العشاء، {t}' },
  mealName: {
    en: 'Couscous with lamb and vegetables, bread',
    fr: 'Couscous à l’agneau et aux légumes, pain',
    ar: 'كسكسي بلحم العلوش والخضر، خبز',
  },
  howMuch: { en: 'How much did you eat?', fr: 'Combien avez-vous mangé ?', ar: 'كم أكلت؟' },
  portion: { en: 'Portion', fr: 'Portion', ar: 'الكمية' },
  'portion.small': { en: 'Less', fr: 'Moins', ar: 'أقل' },
  'portion.normal': { en: 'Normal', fr: 'Normal', ar: 'عادي' },
  'portion.large': { en: 'More', fr: 'Plus', ar: 'أكثر' },
  carbs: { en: 'Carbohydrates', fr: 'Glucides', ar: 'النشويات' },
  aboutG: { en: 'about {n} g', fr: 'environ {n} g', ar: 'حوالي {n} غ' },
  mostly: { en: 'Mostly {x}', fr: 'Surtout {x}', ar: 'أغلبها من {x}' },
  'food.Couscous': { en: 'couscous', fr: 'le couscous', ar: 'الكسكسي' },
  'food.Bread, half a loaf': { en: 'bread', fr: 'le pain', ar: 'الخبز' },
  'food.Lamb and vegetable sauce': { en: 'lamb and vegetable sauce', fr: 'la sauce', ar: 'المرقة' },
  salt: { en: 'Salt (sodium)', fr: 'Sel (sodium)', ar: 'الملح (الصوديوم)' },
  aboutMg: { en: 'about {n} mg', fr: 'environ {n} mg', ar: 'حوالي {n} ملغ' },
  saltShare: {
    en: '{p}% of the {l} mg daily limit, mostly the sauce and bread',
    fr: '{p} % de la limite de {l} mg par jour, surtout la sauce et le pain',
    ar: '{p}% من الحد اليومي {l} ملغ، أغلبه من المرقة والخبز',
  },
  calories: { en: 'Calories', fr: 'Calories', ar: 'السعرات' },
  about: { en: 'about {n}', fr: 'environ {n}', ar: 'حوالي {n}' },
  mealNote: {
    en: 'Your sugar may be higher tonight. Your evening reading will show it, and your doctor sees this meal.',
    fr: 'Votre glycémie peut être plus haute ce soir. La mesure du soir le montrera, et votre médecin voit ce repas.',
    ar: 'قد يكون السكر أعلى الليلة. قياس المساء سيبيّن ذلك، وطبيبك يرى هذه الوجبة.',
  },
  savedDiary: { en: 'Saved to your diary', fr: 'Enregistré dans votre journal', ar: 'تم الحفظ في مذكرتك' },
  retake: { en: 'Retake', fr: 'Reprendre', ar: 'أعد التصوير' },
  'mood.greet': {
    en: 'Good evening, {name}. How are you feeling today?',
    fr: 'Bonsoir {name}. Comment vous sentez-vous aujourd’hui ?',
    ar: 'مساء الخير يا {name}. كيف حالك اليوم؟',
  },
  'mood.good': { en: 'Good', fr: 'Bien', ar: 'بخير' },
  'mood.okay': { en: 'Okay', fr: 'Ça va', ar: 'عادي' },
  'mood.tired': { en: 'Tired', fr: 'Fatigue', ar: 'تعب' },
  'mood.down': { en: 'Down', fr: 'Moral bas', ar: 'حزن' },
  'mood.worryQ': {
    en: 'Thank you for telling me. What weighs on you most?',
    fr: 'Merci de me le dire. Qu’est-ce qui vous pèse le plus ?',
    ar: 'شكرا لأنك أخبرتني. ما الذي يثقل عليك أكثر؟',
  },
  'worry.sugar': { en: 'My sugar', fr: 'Ma glycémie', ar: 'السكر' },
  'worry.injections': { en: 'The injections', fr: 'Les piqûres', ar: 'الحقن' },
  'worry.alone': { en: 'Feeling alone', fr: 'La solitude', ar: 'الوحدة' },
  'worry.other': { en: 'Something else', fr: 'Autre chose', ar: 'شيء آخر' },
  'mood.callQ': {
    en: 'Do you want your daughter to call you tonight?',
    fr: 'Voulez-vous que votre fille vous appelle ce soir ?',
    ar: 'هل تريد أن تتصل بك ابنتك الليلة؟',
  },
  'mood.thanksGood': {
    en: 'I am glad. Your medicines and sugar checks for today are ready.',
    fr: 'Tant mieux. Vos médicaments et vos contrôles du jour sont prêts.',
    ar: 'يسعدني ذلك. أدويتك وقياسات السكر لليوم جاهزة.',
  },
  'mood.thanksLow': {
    en: 'Thank you. Dr. Trabelsi can see your answer before your visit on Friday.',
    fr: 'Merci. Le Dr Trabelsi peut voir votre réponse avant votre rendez-vous de vendredi.',
    ar: 'شكرا. الدكتور الطرابلسي يمكنه رؤية إجابتك قبل موعدك يوم الجمعة.',
  },
  'mood.thanksCall': {
    en: 'Your daughter can see that you want a call. Dr. Trabelsi can see your answer too.',
    fr: 'Votre fille voit que vous souhaitez un appel. Le Dr Trabelsi voit aussi votre réponse.',
    ar: 'ابنتك ترى أنك تريد مكالمة. والدكتور الطرابلسي يرى إجابتك أيضا.',
  },
  'mood.privacy': {
    en: 'Your answers go to Dr. Trabelsi, not to your family.',
    fr: 'Vos réponses vont au Dr Trabelsi, pas à votre famille.',
    ar: 'إجاباتك تصل إلى الدكتور الطرابلسي، وليس إلى عائلتك.',
  },
  'mood.greetAfterLow': {
    en: 'Good evening, {name}. Yesterday you did not feel well, because of {worry}. How are you today?',
    fr: 'Bonsoir {name}. Hier, vous ne vous sentiez pas bien, à cause de {worry}. Comment allez-vous aujourd’hui ?',
    ar: 'مساء الخير يا {name}. البارحة لم تكوني بخير بسبب {worry}. كيف حالك اليوم؟',
  },
  'worryOf.sugar': { en: 'your sugar', fr: 'votre glycémie', ar: 'السكر' },
  'worryOf.injections': { en: 'the injections', fr: 'les piqûres', ar: 'الحقن' },
  'worryOf.alone': { en: 'feeling alone', fr: 'la solitude', ar: 'الوحدة' },
  'phq.1': {
    en: 'In the last two weeks, how often did you have little interest or pleasure in doing things?',
    fr: 'Ces deux dernières semaines, combien de fois avez-vous eu peu d’intérêt ou de plaisir à faire les choses ?',
    ar: 'في الجمعتين اللي فاتو، قدّاش من مرة ما كانش عندك خاطر ولا فرحة باش تعمل الحاجات؟',
  },
  'phq.2': {
    en: 'In the last two weeks, how often did you feel down, sad or without hope?',
    fr: 'Ces deux dernières semaines, combien de fois vous êtes-vous senti triste, déprimé ou sans espoir ?',
    ar: 'في الجمعتين اللي فاتو، قدّاش من مرة حسّيت روحك حزين، مقلّق ولا ما عندكش أمل؟',
  },
  'phq.0': { en: 'Never', fr: 'Jamais', ar: 'أبدا' },
  'phq.a1': { en: 'Some days', fr: 'Plusieurs jours', ar: 'كم من نهار' },
  'phq.a2': { en: 'Most days', fr: 'Plus de la moitié des jours', ar: 'أكثر من نص الأيام' },
  'phq.a3': { en: 'Nearly every day', fr: 'Presque tous les jours', ar: 'تقريب كل يوم' },
  'voice.ask': { en: 'Tell me more, with your voice', fr: 'Racontez-moi, avec votre voix', ar: 'احكيلي أكثر بصوتك' },
  'voice.q': {
    en: 'Tell me in your own words how you feel. Only Dr. Trabelsi will read it.',
    fr: 'Dites-moi avec vos mots comment vous vous sentez. Seul le Dr Trabelsi le lira.',
    ar: 'احكيلي بكلامك كيفاش تحس روحك. الدكتور الطرابلسي برك اللي باش يقراه.',
  },
  'voice.write': { en: 'Or write it here', fr: 'Ou écrivez-le ici', ar: 'ولا اكتبو هوني' },
  'voice.send': { en: 'Send to my doctor', fr: 'Envoyer à mon médecin', ar: 'ابعثو للطبيب' },
  'voice.thanks': {
    en: 'Thank you for telling me. Dr. Trabelsi will read it.',
    fr: 'Merci de me l’avoir dit. Le Dr Trabelsi va le lire.',
    ar: 'يعيشك على كلامك. الدكتور الطرابلسي باش يقراه.',
  },
  'voice.crisis': {
    en: 'Thank you for telling me. You are not alone. Dr. Trabelsi has been told and will call you. If you think of hurting yourself, call 190 now.',
    fr: 'Merci de me l’avoir dit. Vous n’êtes pas seul. Le Dr Trabelsi est prévenu et va vous appeler. Si vous pensez à vous faire du mal, appelez le 190 maintenant.',
    ar: 'يعيشك على كلامك. إنت موش وحدك. الدكتور الطرابلسي تعلم وباش يكلمك. كان تخمم باش تؤذي روحك، كلّم 190 توّا.',
  },
  'voice.call190': { en: 'Call 190', fr: 'Appeler le 190', ar: 'كلّم 190' },
  'voice.callFamily': { en: 'Ask my daughter to call me', fr: 'Demander à ma fille de m’appeler', ar: 'نطلب من بنتي تكلمني' },
  'watch.title': { en: 'My watch', fr: 'Ma montre', ar: 'ساعتي' },
  'watch.help': {
    en: 'Your heart rate goes to your doctor. On your watch, turn on "Broadcast heart rate" first.',
    fr: 'Votre pouls est envoyé à votre médecin. Sur votre montre, activez d’abord « Diffuser la fréquence cardiaque ».',
    ar: 'نبضات قلبك توصل لطبيبك. في الساعة، شعّل «بث نبضات القلب» قبل.',
  },
  'watch.pair': { en: 'Pair my watch', fr: 'Connecter ma montre', ar: 'نربط ساعتي' },
  'watch.waiting': { en: 'Connected to {name}. Waiting for your heart rate.', fr: 'Connectée à {name}. En attente de votre pouls.', ar: 'مربوطة بـ {name}. نستناو نبضات قلبك.' },
  'watch.on': { en: '{name}: {bpm} beats per minute', fr: '{name} : {bpm} battements par minute', ar: '{name}: {bpm} نبضة في الدقيقة' },
  'watch.stop': { en: 'Disconnect', fr: 'Déconnecter', ar: 'نفصل' },
  'watch.unsupported': {
    en: 'This browser cannot connect to a watch. Use Chrome on an Android phone or a computer.',
    fr: 'Ce navigateur ne peut pas se connecter à une montre. Utilisez Chrome sur un téléphone Android ou un ordinateur.',
    ar: 'هالمتصفح ما ينجمش يتربط بساعة. استعمل Chrome على تليفون أندرويد ولا حاسوب.',
  },
  'watch.error': { en: 'The watch did not connect. Check that Bluetooth is on and try again.', fr: 'La montre ne s’est pas connectée. Vérifiez que le Bluetooth est activé et réessayez.', ar: 'الساعة ما تربطتش. ثبت إلي البلوتوث مشعّل وعاود.' },
  'consent.title': { en: 'Before we start', fr: 'Avant de commencer', ar: 'قبل ما نبداو' },
  'consent.intro': {
    en: 'Harboucha keeps your health data: medicines, sugar, injections and your answers. You choose who sees them, and you can change it at any time.',
    fr: 'Harboucha garde vos données de santé : médicaments, glycémie, injections et vos réponses. Vous choisissez qui les voit, et vous pouvez changer à tout moment.',
    ar: 'حربوشة تحفظ معطياتك الصحية: الدواء، السكر، الحقن وإجاباتك. إنت تختار شكون يشوفهم، وتنجم تبدّل وقتلي تحب.',
  },
  'consent.doctor': {
    en: 'My doctor sees my data and my alerts. The app needs this to work.',
    fr: 'Mon médecin voit mes données et mes alertes. L’application en a besoin pour fonctionner.',
    ar: 'طبيبي يشوف معطياتي وتنبيهاتي. التطبيق يستحقها باش يخدم.',
  },
  'consent.family': {
    en: 'My family gets my alerts: low or high sugar, missed medicines, injections.',
    fr: 'Ma famille reçoit mes alertes : glycémie basse ou haute, médicaments oubliés, injections.',
    ar: 'عائلتي توصلها تنبيهاتي: السكر طايح ولا طالع، دواء منسي، الحقن.',
  },
  'consent.mental': {
    en: 'A daily question about how I feel, and voice notes for my doctor.',
    fr: 'Une question chaque jour sur mon moral, et des notes vocales pour mon médecin.',
    ar: 'سؤال كل نهار على حالتي، ورسائل صوتية لطبيبي.',
  },
  'consent.mentalFamily': {
    en: 'My family also sees worrying words from my voice notes.',
    fr: 'Ma famille voit aussi les mots inquiétants de mes notes vocales.',
    ar: 'عائلتي تشوف زادة الكلمات المقلقة من رسائلي الصوتية.',
  },
  'consent.law': {
    en: 'In this demo your data stays on this phone. Your health data is protected by Organic Law No. 2004-63 of 27 July 2004 on the protection of personal data (Tunisia). The national authority is the INPDP.',
    fr: 'Dans cette démo, vos données restent sur ce téléphone. Vos données de santé sont protégées par la loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel. L’autorité nationale est l’INPDP.',
    ar: 'في هالنسخة التجريبية، معطياتك تقعد في هالتليفون. معطياتك الصحية محمية بالقانون الأساسي عدد 63 لسنة 2004 المؤرخ في 27 جويلية 2004 المتعلق بحماية المعطيات الشخصية. الهيئة الوطنية لحماية المعطيات الشخصية تراقب تطبيقه.',
  },
  'consent.agree': { en: 'I agree', fr: 'J’accepte', ar: 'موافق' },
  'consent.refuse': { en: 'I do not agree', fr: 'Je refuse', ar: 'موش موافق' },
  'consent.offTitle': { en: 'Harboucha is off', fr: 'Harboucha est arrêtée', ar: 'حربوشة موقفة' },
  'consent.offText': {
    en: 'Without your agreement, nothing is saved or shared. Your doctor and your family see nothing.',
    fr: 'Sans votre accord, rien n’est gardé ni partagé. Votre médecin et votre famille ne voient rien.',
    ar: 'بلاش موافقتك، حتى شيء ما يتسجّل وما يتبعث. طبيبك وعائلتك ما يشوفو شيء.',
  },
  'consent.again': { en: 'Read again', fr: 'Relire', ar: 'اقرا مرة أخرى' },
  'consent.mine': { en: 'My consent', fr: 'Mon consentement', ar: 'موافقتي' },
  'consent.givenAt': { en: 'Given today at {t}.', fr: 'Donné aujourd’hui à {t}.', ar: 'أعطيتها اليوم على {t}.' },
  'consent.save': { en: 'Save my choices', fr: 'Enregistrer mes choix', ar: 'سجّل اختياراتي' },
  'consent.withdraw': { en: 'Withdraw my consent', fr: 'Retirer mon consentement', ar: 'نسحب موافقتي' },
  'rem.title': { en: 'Reminders', fr: 'Rappels', ar: 'التذكيرات' },
  'rem.offNote': {
    en: 'Medicines, sugar checks, and at 20:30 a few questions about your day.',
    fr: 'Médicaments, contrôles de glycémie, et à 20:30 quelques questions sur votre journée.',
    ar: 'الدواء، قيس السكر، وفي 20:30 شوية أسئلة على نهارك.',
  },
  'rem.onNote': {
    en: 'On. They arrive while the app is open on this phone.',
    fr: 'Activés. Ils arrivent tant que l’application est ouverte sur ce téléphone.',
    ar: 'مفعّلة. توصل وقت التطبيق محلول على هالتليفون.',
  },
  'rem.on': { en: 'Turn on reminders', fr: 'Activer les rappels', ar: 'فعّل التذكيرات' },
  'rem.off': { en: 'Turn off', fr: 'Désactiver', ar: 'أوقف' },
  'rem.test': { en: 'Try one', fr: 'Essayer', ar: 'جرّب' },
  'rem.blocked': {
    en: 'Notifications are blocked. Allow them in the browser settings.',
    fr: 'Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur.',
    ar: 'الإشعارات مسكّرة. حلّها من إعدادات المتصفح.',
  },
  'rem.meds': { en: 'Time for your medicine', fr: 'C’est l’heure de votre médicament', ar: 'وقت الدواء' },
  'rem.sugar': { en: 'Time to check your sugar', fr: 'C’est l’heure de mesurer votre glycémie', ar: 'وقت قيس السكر' },
  'rem.day': { en: 'How was your day?', fr: 'Comment s’est passée votre journée ?', ar: 'كيفاش كان نهارك؟' },
  'rem.dayBody': {
    en: 'How long did you sleep? Did you move or train? What did you eat? Did you take your medicines? How do you feel?',
    fr: 'Combien avez-vous dormi ? Avez-vous bougé ? Qu’avez-vous mangé ? Avez-vous pris vos médicaments ? Comment vous sentez-vous ?',
    ar: 'قدّاش رقدت؟ تحرّكت ولا عملت رياضة؟ شنوّة كليت؟ خذيت دواك؟ كيفاش تحس روحك؟',
  },
  'mood.better': { en: 'I am glad you feel better than yesterday.', fr: 'Je suis heureux que vous alliez mieux qu’hier.', ar: 'يسعدني أنك أفضل من البارحة.' },
  'tip.sugar': { en: 'Your sugar checks for today are on the Today tab.', fr: 'Vos contrôles de glycémie du jour sont dans l’onglet Aujourd’hui.', ar: 'قياسات السكر لليوم موجودة في صفحة اليوم.' },
  'tip.injections': { en: 'The Insulin tab shows where to inject tonight.', fr: 'L’onglet Insuline montre où piquer ce soir.', ar: 'صفحة الأنسولين تبيّن أين تحقنين الليلة.' },
  notNow: { en: 'Not now', fr: 'Pas maintenant', ar: 'ليس الآن' },
  seeDay: { en: 'See my day', fr: 'Voir ma journée', ar: 'عرض يومي' },
  readAloud: { en: 'Read aloud', fr: 'Lecture à voix haute', ar: 'القراءة بصوت' },
  'mobileScan.title': { en: 'Scan the paper record', fr: 'Photographiez le dossier papier', ar: 'صوّر الملف الورقي' },
  'mobileScan.instruction': {
    en: 'Place the full page in good light, keep it flat, and take one clear photo.',
    fr: 'Placez toute la page sous une bonne lumière, à plat, puis prenez une photo nette.',
    ar: 'ضع الصفحة كاملة في إضاءة جيدة وعلى سطح مستوٍ، ثم التقط صورة واضحة.',
  },
  'mobileScan.takePhoto': { en: 'Take a photo', fr: 'Prendre une photo', ar: 'التقط صورة' },
  'mobileScan.retake': { en: 'Retake photo', fr: 'Reprendre la photo', ar: 'أعد التصوير' },
  'mobileScan.send': { en: 'Send to the doctor’s computer', fr: 'Envoyer à l’ordinateur du médecin', ar: 'أرسل إلى حاسوب الطبيب' },
  'mobileScan.uploading': { en: 'Sending photo to the clinic computer…', fr: 'Envoi de la photo à l’ordinateur du cabinet…', ar: 'جارٍ إرسال الصورة إلى حاسوب العيادة…' },
  'mobileScan.processing': { en: 'Photo received. The computer is reading it. Keep this page open.', fr: 'Photo reçue. L’ordinateur la lit. Gardez cette page ouverte.', ar: 'وصلت الصورة. الحاسوب يقرأها. أبقِ هذه الصفحة مفتوحة.' },
  'mobileScan.done': { en: 'Done. The doctor can review the scan on the computer.', fr: 'Terminé. Le médecin peut vérifier le dossier sur l’ordinateur.', ar: 'تم. يمكن للطبيب مراجعة الصورة على الحاسوب.' },
  'mobileScan.expired': { en: 'This scan link expired. Ask the doctor to show a new QR code.', fr: 'Ce lien a expiré. Demandez au médecin d’afficher un nouveau code QR.', ar: 'انتهت صلاحية الرابط. اطلب من الطبيب عرض رمز QR جديد.' },
  'mobileScan.checking': { en: 'Connecting to the doctor’s computer…', fr: 'Connexion à l’ordinateur du médecin…', ar: 'جارٍ الاتصال بحاسوب الطبيب…' },
  'mobileScan.connection': { en: 'Cannot reach the computer. Check the Wi-Fi connection; this page will keep trying.', fr: 'Ordinateur inaccessible. Vérifiez le Wi-Fi ; cette page réessaiera.', ar: 'تعذر الاتصال بالحاسوب. تحقق من شبكة Wi-Fi؛ ستعيد الصفحة المحاولة.' },
} satisfies Record<string, Entry>

export type Key = keyof typeof STR

const MONTHS: Record<string, number> = { Nov: 10, Dec: 11 }

interface LangCtx {
  lang: Lang
  dir: 'ltr' | 'rtl'
  setLang: (l: Lang) => void
  t: (key: Key, vars?: Record<string, string | number>) => string
  /** "Dec 9 to 15" from the care plan, in the current language */
  days: (s: string) => string
}

function make(lang: Lang, setLang: (l: Lang) => void): LangCtx {
  const t: LangCtx['t'] = (key, vars) => {
    let s: string = STR[key]?.[lang] ?? String(key)
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
    return s
  }
  const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-TN-u-nu-latn' : 'fr-FR', { day: 'numeric', month: 'long' })
  const days = (s: string) => {
    if (lang === 'en') return s
    let month = 11
    return s
      .split(' to ')
      .map((part) => {
        const m = part.match(/^(\w{3}) (\d+)$/)
        if (m) month = MONTHS[m[1]] ?? month
        return fmt.format(new Date(2026, month, Number(m ? m[2] : part)))
      })
      .join(` ${t('to')} `)
  }
  return { lang, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang, t, days }
}

const Ctx = createContext<LangCtx>(make('en', () => {}))

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lang') as Lang) || 'en')
  useEffect(() => {
    localStorage.setItem('lang', lang)
    document.documentElement.lang = lang
  }, [lang])
  return <Ctx.Provider value={make(lang, setLang)}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)

export function LangSwitch() {
  const { lang, setLang, t } = useLang()
  return (
    <div role="group" aria-label={t('language')} className="flex items-center gap-1 rounded-full bg-white p-1" dir="ltr">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          onClick={() => setLang(l.id)}
          aria-pressed={lang === l.id}
          className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${lang === l.id ? 'bg-forest text-white' : 'text-forest hover:bg-mint'}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
