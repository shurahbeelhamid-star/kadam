// Ready-made habits and challenges, named in all 10 app languages.
// Order of names: en, ur, hi, ar, es, id, pt, fr, tr, bn (same as LANGS).
import type { Category, HabitKind, Lang, Schedule } from '../lib/types';
import { LANGS } from '../lib/types';

type Names = [string, string, string, string, string, string, string, string, string, string];

export type Template = {
  id: string;
  category: Category;
  icon: string;
  kind: HabitKind;
  target?: number;
  unit?: string;
  timerMin?: number;
  schedule?: Schedule;
  names: Names;
};

export function pick(names: Names, lang: Lang): string {
  return names[LANGS.indexOf(lang)] || names[0];
}

export const TEMPLATES: Template[] = [
  // ---------- General ----------
  { id: 'wake_early', category: 'general', icon: 'sunny-outline', kind: 'do',
    names: ['Wake up early', 'جلدی اٹھیں', 'जल्दी उठें', 'الاستيقاظ مبكرًا', 'Levantarse temprano', 'Bangun pagi', 'Acordar cedo', 'Se lever tôt', 'Erken kalk', 'ভোরে উঠুন'] },
  { id: 'exercise', category: 'general', icon: 'bicycle-outline', kind: 'do', timerMin: 30,
    names: ['Exercise', 'ورزش کریں', 'व्यायाम करें', 'ممارسة الرياضة', 'Hacer ejercicio', 'Olahraga', 'Fazer exercício', 'Faire du sport', 'Egzersiz yap', 'ব্যায়াম করুন'] },
  { id: 'walk', category: 'general', icon: 'walk-outline', kind: 'do', timerMin: 30,
    names: ['Walk 30 minutes', '30 منٹ پیدل چلیں', '30 मिनट टहलें', 'المشي 30 دقيقة', 'Caminar 30 minutos', 'Jalan kaki 30 menit', 'Caminhar 30 minutos', 'Marcher 30 minutes', '30 dakika yürü', '30 মিনিট হাঁটুন'] },
  { id: 'read', category: 'general', icon: 'book-outline', kind: 'count', target: 10, unit: 'pages',
    names: ['Read', 'مطالعہ کریں', 'पढ़ें', 'القراءة', 'Leer', 'Membaca', 'Ler', 'Lire', 'Kitap oku', 'পড়ুন'] },
  { id: 'make_bed', category: 'general', icon: 'bed-outline', kind: 'do',
    names: ['Make your bed', 'اپنا بستر ٹھیک کریں', 'अपना बिस्तर ठीक करें', 'ترتيب السرير', 'Hacer la cama', 'Merapikan tempat tidur', 'Arrumar a cama', 'Faire son lit', 'Yatağını topla', 'বিছানা গোছান'] },
  { id: 'plan_day', category: 'general', icon: 'list-outline', kind: 'do',
    names: ['Plan your day', 'دن کا منصوبہ بنائیں', 'दिन की योजना बनाएं', 'خطط ليومك', 'Planificar el día', 'Rencanakan hari', 'Planejar o dia', 'Planifier sa journée', 'Gününü planla', 'দিনের পরিকল্পনা করুন'] },
  { id: 'learn', category: 'general', icon: 'bulb-outline', kind: 'do', timerMin: 20,
    names: ['Learn something new', 'کچھ نیا سیکھیں', 'कुछ नया सीखें', 'تعلّم شيئًا جديدًا', 'Aprender algo nuevo', 'Belajar hal baru', 'Aprender algo novo', 'Apprendre quelque chose', 'Yeni bir şey öğren', 'নতুন কিছু শিখুন'] },
  { id: 'pray', category: 'general', icon: 'moon-outline', kind: 'do',
    names: ['Pray', 'عبادت کریں', 'प्रार्थना करें', 'الصلاة', 'Rezar', 'Berdoa / Ibadah', 'Rezar', 'Prier', 'Dua / İbadet', 'প্রার্থনা করুন'] },
  { id: 'call_family', category: 'general', icon: 'call-outline', kind: 'do',
    names: ['Call family', 'گھر والوں کو فون کریں', 'परिवार को फ़ोन करें', 'الاتصال بالعائلة', 'Llamar a la familia', 'Telepon keluarga', 'Ligar para a família', 'Appeler sa famille', 'Aileni ara', 'পরিবারকে ফোন করুন'] },
  { id: 'save_money', category: 'general', icon: 'wallet-outline', kind: 'do',
    names: ['Save money', 'پیسے بچائیں', 'पैसे बचाएं', 'ادّخار المال', 'Ahorrar dinero', 'Menabung', 'Economizar dinheiro', 'Épargner', 'Para biriktir', 'টাকা জমান'] },
  { id: 'no_smoking', category: 'general', icon: 'ban-outline', kind: 'avoid',
    names: ['No smoking', 'سگریٹ نہیں', 'धूम्रपान नहीं', 'لا تدخين', 'No fumar', 'Tidak merokok', 'Não fumar', 'Pas de cigarette', 'Sigara yok', 'ধূমপান নয়'] },

  // ---------- Men's health (testosterone) ----------
  { id: 'sleep_8', category: 'testo', icon: 'moon-outline', kind: 'do',
    names: ['Sleep 7–9 hours', '7 سے 9 گھنٹے نیند', '7–9 घंटे की नींद', 'النوم 7–9 ساعات', 'Dormir 7–9 horas', 'Tidur 7–9 jam', 'Dormir 7–9 horas', 'Dormir 7 à 9 heures', '7–9 saat uyu', '7–9 ঘণ্টা ঘুম'] },
  { id: 'strength', category: 'testo', icon: 'barbell-outline', kind: 'do', timerMin: 30, schedule: { type: 'perWeek', times: 3 },
    names: ['Strength training', 'طاقت کی ورزش', 'स्ट्रेंथ ट्रेनिंग', 'تمارين القوة', 'Entrenamiento de fuerza', 'Latihan kekuatan', 'Treino de força', 'Musculation', 'Kuvvet antrenmanı', 'শক্তির ব্যায়াম'] },
  { id: 'sunlight', category: 'testo', icon: 'partly-sunny-outline', kind: 'do', timerMin: 15,
    names: ['15 minutes of morning sun', 'صبح 15 منٹ دھوپ', 'सुबह 15 मिनट धूप', '15 دقيقة من شمس الصباح', '15 minutos de sol matutino', '15 menit sinar matahari pagi', '15 minutos de sol da manhã', '15 minutes de soleil le matin', 'Sabah 15 dakika güneş', 'সকালে 15 মিনিট রোদ'] },
  { id: 'no_sugar', category: 'testo', icon: 'cube-outline', kind: 'avoid',
    names: ['No added sugar', 'اضافی چینی نہیں', 'अतिरिक्त चीनी नहीं', 'بدون سكر مضاف', 'Sin azúcar añadido', 'Tanpa gula tambahan', 'Sem açúcar adicionado', 'Pas de sucre ajouté', 'Ekstra şeker yok', 'বাড়তি চিনি নয়'] },
  { id: 'no_junk', category: 'testo', icon: 'fast-food-outline', kind: 'avoid',
    names: ['No junk food', 'جنک فوڈ نہیں', 'जंक फ़ूड नहीं', 'لا وجبات سريعة', 'Sin comida chatarra', 'Tanpa makanan cepat saji', 'Sem junk food', 'Pas de malbouffe', 'Abur cubur yok', 'জাঙ্ক ফুড নয়'] },
  { id: 'no_plastic', category: 'testo', icon: 'flask-outline', kind: 'avoid',
    names: ['No plastic for hot food & drinks', 'گرم کھانے پینے میں پلاسٹک نہیں', 'गर्म खाने-पीने में प्लास्टिक नहीं', 'لا بلاستيك للطعام والمشروبات الساخنة', 'Sin plástico para comida y bebida caliente', 'Tanpa plastik untuk makanan & minuman panas', 'Sem plástico para comida e bebida quente', 'Pas de plastique pour le chaud', 'Sıcak yiyecek ve içecekte plastik yok', 'গরম খাবার ও পানীয়তে প্লাস্টিক নয়'] },
  { id: 'screen_free', category: 'testo', icon: 'phone-portrait-outline', kind: 'avoid',
    names: ['No phone 1 hour before bed', 'سونے سے 1 گھنٹہ پہلے فون نہیں', 'सोने से 1 घंटा पहले फ़ोन नहीं', 'لا هاتف قبل النوم بساعة', 'Sin móvil 1 hora antes de dormir', 'Tanpa ponsel 1 jam sebelum tidur', 'Sem celular 1 hora antes de dormir', "Pas de téléphone 1 h avant de dormir", 'Uyumadan 1 saat önce telefon yok', 'ঘুমের 1 ঘণ্টা আগে ফোন নয়'] },
  { id: 'protein', category: 'testo', icon: 'egg-outline', kind: 'do',
    names: ['Protein with every meal', 'ہر کھانے میں پروٹین', 'हर भोजन में प्रोटीन', 'بروتين مع كل وجبة', 'Proteína en cada comida', 'Protein di setiap makan', 'Proteína em toda refeição', 'Des protéines à chaque repas', 'Her öğünde protein', 'প্রতি বেলায় প্রোটিন'] },
  { id: 'steps', category: 'testo', icon: 'footsteps-outline', kind: 'do',
    names: ['Walk 8,000 steps', '8000 قدم چلیں', '8,000 कदम चलें', 'المشي 8000 خطوة', 'Caminar 8.000 pasos', 'Jalan 8.000 langkah', 'Caminhar 8.000 passos', 'Marcher 8 000 pas', '8.000 adım yürü', '8,000 কদম হাঁটুন'] },
  { id: 'no_alcohol', category: 'testo', icon: 'wine-outline', kind: 'avoid',
    names: ['No alcohol', 'شراب نہیں', 'शराब नहीं', 'لا كحول', 'Sin alcohol', 'Tanpa alkohol', 'Sem álcool', "Pas d'alcool", 'Alkol yok', 'মদ নয়'] },

  // ---------- Mind & calm ----------
  { id: 'meditate', category: 'mind', icon: 'flower-outline', kind: 'do', timerMin: 10,
    names: ['Meditate', 'مراقبہ کریں', 'ध्यान करें', 'التأمل', 'Meditar', 'Meditasi', 'Meditar', 'Méditer', 'Meditasyon yap', 'ধ্যান করুন'] },
  { id: 'breathe', category: 'mind', icon: 'leaf-outline', kind: 'do', timerMin: 5,
    names: ['Deep breathing', 'گہری سانس کی مشق', 'गहरी साँस का अभ्यास', 'التنفس العميق', 'Respiración profunda', 'Napas dalam', 'Respiração profunda', 'Respiration profonde', 'Derin nefes', 'গভীর শ্বাস'] },
  { id: 'gratitude', category: 'mind', icon: 'heart-outline', kind: 'do',
    names: ['Write 3 things you are grateful for', '3 باتیں لکھیں جن کا شکر ہے', '3 बातें लिखें जिनके लिए आभारी हैं', 'اكتب 3 أشياء تشكر عليها', 'Escribir 3 cosas por las que agradeces', 'Tulis 3 hal yang disyukuri', 'Escrever 3 coisas pelas quais é grato', 'Noter 3 gratitudes', 'Minnettar olduğun 3 şeyi yaz', 'কৃতজ্ঞতার 3টি বিষয় লিখুন'] },
  { id: 'journal', category: 'mind', icon: 'create-outline', kind: 'do',
    names: ['Write a journal', 'ڈائری لکھیں', 'डायरी लिखें', 'كتابة اليوميات', 'Escribir un diario', 'Menulis jurnal', 'Escrever um diário', 'Tenir un journal', 'Günlük yaz', 'ডায়েরি লিখুন'] },
  { id: 'social_limit', category: 'mind', icon: 'phone-landscape-outline', kind: 'avoid',
    names: ['Social media under 1 hour', 'سوشل میڈیا 1 گھنٹے سے کم', 'सोशल मीडिया 1 घंटे से कम', 'وسائل التواصل أقل من ساعة', 'Redes sociales menos de 1 hora', 'Media sosial kurang dari 1 jam', 'Redes sociais menos de 1 hora', 'Réseaux sociaux moins d’1 h', 'Sosyal medya 1 saatten az', 'সোশ্যাল মিডিয়া 1 ঘণ্টার কম'] },
  { id: 'bed_on_time', category: 'mind', icon: 'bed-outline', kind: 'do',
    names: ['Go to bed on time', 'وقت پر سوئیں', 'समय पर सोएं', 'النوم في الوقت المحدد', 'Acostarse a tiempo', 'Tidur tepat waktu', 'Dormir no horário', "Se coucher à l'heure", 'Zamanında yat', 'সময়মতো ঘুমান'] },
  { id: 'nature', category: 'mind', icon: 'trail-sign-outline', kind: 'do',
    names: ['Time in nature', 'فطرت میں وقت گزاریں', 'प्रकृति में समय बिताएं', 'وقت في الطبيعة', 'Tiempo en la naturaleza', 'Waktu di alam', 'Tempo na natureza', 'Du temps dans la nature', 'Doğada vakit geçir', 'প্রকৃতিতে সময় কাটান'] },
  { id: 'kindness', category: 'mind', icon: 'happy-outline', kind: 'do',
    names: ['Do one kind thing', 'ایک نیکی کریں', 'एक नेक काम करें', 'افعل شيئًا لطيفًا', 'Hacer algo amable', 'Lakukan satu kebaikan', 'Fazer uma gentileza', 'Faire une bonne action', 'Bir iyilik yap', 'একটি ভালো কাজ করুন'] },

  // ---------- Healthy eating ----------
  { id: 'water', category: 'food', icon: 'water-outline', kind: 'count', target: 8, unit: 'glasses',
    names: ['Drink water', 'پانی پئیں', 'पानी पिएं', 'شرب الماء', 'Beber agua', 'Minum air', 'Beber água', "Boire de l'eau", 'Su iç', 'পানি পান করুন'] },
  { id: 'fruit', category: 'food', icon: 'nutrition-outline', kind: 'do',
    names: ['Eat fruit', 'پھل کھائیں', 'फल खाएं', 'تناول الفاكهة', 'Comer fruta', 'Makan buah', 'Comer fruta', 'Manger un fruit', 'Meyve ye', 'ফল খান'] },
  { id: 'veggies', category: 'food', icon: 'leaf-outline', kind: 'do',
    names: ['Eat vegetables', 'سبزیاں کھائیں', 'सब्ज़ियाँ खाएं', 'تناول الخضروات', 'Comer verduras', 'Makan sayur', 'Comer legumes', 'Manger des légumes', 'Sebze ye', 'সবজি খান'] },
  { id: 'no_soda', category: 'food', icon: 'pint-outline', kind: 'avoid',
    names: ['No sugary drinks', 'میٹھے مشروبات نہیں', 'मीठे पेय नहीं', 'لا مشروبات سكرية', 'Sin bebidas azucaradas', 'Tanpa minuman manis', 'Sem bebidas açucaradas', 'Pas de boissons sucrées', 'Şekerli içecek yok', 'মিষ্টি পানীয় নয়'] },
  { id: 'home_food', category: 'food', icon: 'restaurant-outline', kind: 'do',
    names: ['Eat home-cooked food', 'گھر کا کھانا کھائیں', 'घर का खाना खाएं', 'تناول طعامًا منزليًا', 'Comer comida casera', 'Makan masakan rumah', 'Comer comida caseira', 'Manger fait maison', 'Ev yemeği ye', 'ঘরের খাবার খান'] },
  { id: 'breakfast', category: 'food', icon: 'cafe-outline', kind: 'do',
    names: ['Healthy breakfast', 'صحت مند ناشتہ', 'सेहतमंद नाश्ता', 'فطور صحي', 'Desayuno saludable', 'Sarapan sehat', 'Café da manhã saudável', 'Petit-déjeuner sain', 'Sağlıklı kahvaltı', 'স্বাস্থ্যকর নাশতা'] },
  { id: 'no_late_food', category: 'food', icon: 'time-outline', kind: 'avoid',
    names: ['No eating after 9 pm', 'رات 9 بجے کے بعد کھانا نہیں', 'रात 9 बजे के बाद खाना नहीं', 'لا طعام بعد 9 مساءً', 'No comer después de las 21 h', 'Tidak makan setelah jam 9 malam', 'Não comer depois das 21h', 'Pas de repas après 21 h', 'Saat 21’den sonra yemek yok', 'রাত 9টার পর খাবার নয়'] },
  { id: 'no_fast_food', category: 'food', icon: 'pizza-outline', kind: 'avoid',
    names: ['No fried food', 'تلی ہوئی چیزیں نہیں', 'तली हुई चीज़ें नहीं', 'لا أطعمة مقلية', 'Sin frituras', 'Tanpa gorengan', 'Sem frituras', 'Pas de friture', 'Kızartma yok', 'ভাজাপোড়া নয়'] },
];

export function templateById(id?: string): Template | undefined {
  return id ? TEMPLATES.find((t) => t.id === id) : undefined;
}

export type Challenge = {
  id: string;
  days: number;
  icon: string;
  category: Category;
  habits: string[];
  title: Names;
  about: Names;
};

export const CHALLENGES: Challenge[] = [
  { id: 'mens_health_30', days: 30, icon: 'barbell-outline', category: 'testo',
    habits: ['sleep_8', 'strength', 'sunlight', 'no_sugar', 'screen_free', 'protein'],
    title: ["30-Day Men's Health Reset", '30 دن: مردانہ صحت کا ری سیٹ', '30 दिन: पुरुष स्वास्थ्य रीसेट', '30 يومًا: إعادة ضبط صحة الرجل', '30 días: reinicio de salud masculina', '30 Hari: Reset Kesehatan Pria', '30 dias: reset da saúde masculina', '30 jours : santé masculine', '30 Gün: Erkek Sağlığı Sıfırlama', '30 দিন: পুরুষের স্বাস্থ্য রিসেট'],
    about: ['Sleep, strength, morning sun and cleaner food: daily habits that support healthy testosterone and energy.', 'نیند، ورزش، صبح کی دھوپ اور صاف کھانا: روز کی وہ عادتیں جو صحت مند ٹیسٹوسٹیرون اور توانائی میں مدد دیتی ہیں۔', 'नींद, व्यायाम, सुबह की धूप और साफ़ खाना: रोज़ की आदतें जो स्वस्थ टेस्टोस्टेरोन और ऊर्जा में मदद करती हैं।', 'النوم والقوة وشمس الصباح وطعام أنظف: عادات يومية تدعم مستوى تستوستيرون صحيًا وطاقة أفضل.', 'Sueño, fuerza, sol por la mañana y comida más limpia: hábitos diarios que apoyan una testosterona y energía saludables.', 'Tidur, latihan kekuatan, matahari pagi, dan makanan lebih bersih: kebiasaan harian yang mendukung testosteron dan energi yang sehat.', 'Sono, força, sol da manhã e comida mais limpa: hábitos diários que apoiam testosterona e energia saudáveis.', 'Sommeil, musculation, soleil du matin et alimentation plus saine : des habitudes qui soutiennent une testostérone et une énergie saines.', 'Uyku, kuvvet, sabah güneşi ve temiz beslenme: sağlıklı testosteron ve enerjiyi destekleyen günlük alışkanlıklar.', 'ঘুম, শক্তির ব্যায়াম, সকালের রোদ আর পরিষ্কার খাবার: সুস্থ টেস্টোস্টেরন ও শক্তির জন্য প্রতিদিনের অভ্যাস।'] },
  { id: 'sleep_21', days: 21, icon: 'moon-outline', category: 'mind',
    habits: ['bed_on_time', 'screen_free', 'no_late_food', 'breathe'],
    title: ['21-Day Better Sleep', '21 دن: بہتر نیند', '21 दिन: बेहतर नींद', '21 يومًا: نوم أفضل', '21 días: dormir mejor', '21 Hari: Tidur Lebih Baik', '21 dias: dormir melhor', '21 jours : mieux dormir', '21 Gün: Daha İyi Uyku', '21 দিন: ভালো ঘুম'],
    about: ['Same bedtime, no phone before sleep, light evenings and calm breathing.', 'ایک ہی وقت پر سونا، سونے سے پہلے فون نہیں، رات کو ہلکا کھانا اور سکون سے سانس۔', 'एक ही समय पर सोना, सोने से पहले फ़ोन नहीं, हल्की शाम और शांत साँसें।', 'موعد نوم ثابت، لا هاتف قبل النوم، مساء خفيف وتنفس هادئ.', 'Misma hora de dormir, sin móvil antes de acostarse, noches ligeras y respiración tranquila.', 'Jam tidur yang sama, tanpa ponsel sebelum tidur, malam yang ringan, dan napas tenang.', 'Mesmo horário de dormir, sem celular antes de deitar, noites leves e respiração calma.', 'Même heure de coucher, pas de téléphone avant de dormir, soirées légères et respiration calme.', 'Aynı saatte yatmak, yatmadan önce telefonsuz, hafif akşamlar ve sakin nefes.', 'একই সময়ে ঘুম, ঘুমের আগে ফোন নয়, হালকা সন্ধ্যা আর শান্ত শ্বাস।'] },
  { id: 'calm_30', days: 30, icon: 'flower-outline', category: 'mind',
    habits: ['meditate', 'gratitude', 'journal', 'nature'],
    title: ['30-Day Calm Mind', '30 دن: پرسکون ذہن', '30 दिन: शांत मन', '30 يومًا: عقل هادئ', '30 días: mente en calma', '30 Hari: Pikiran Tenang', '30 dias: mente calma', '30 jours : esprit calme', '30 Gün: Sakin Zihin', '30 দিন: শান্ত মন'],
    about: ['A few quiet minutes every day: meditation, gratitude, writing and time outside.', 'روزانہ چند پرسکون منٹ: مراقبہ، شکرگزاری، لکھنا اور باہر کچھ وقت۔', 'रोज़ कुछ शांत मिनट: ध्यान, आभार, लिखना और बाहर कुछ समय।', 'دقائق هادئة كل يوم: تأمل وامتنان وكتابة ووقت في الخارج.', 'Unos minutos tranquilos cada día: meditación, gratitud, escritura y tiempo al aire libre.', 'Beberapa menit tenang setiap hari: meditasi, syukur, menulis, dan waktu di luar.', 'Alguns minutos tranquilos por dia: meditação, gratidão, escrita e tempo ao ar livre.', 'Quelques minutes de calme chaque jour : méditation, gratitude, écriture et temps dehors.', 'Her gün birkaç sakin dakika: meditasyon, şükran, yazmak ve dışarıda vakit.', 'প্রতিদিন কয়েক মিনিটের শান্তি: ধ্যান, কৃতজ্ঞতা, লেখা আর বাইরে সময়।'] },
  { id: 'no_sugar_21', days: 21, icon: 'cube-outline', category: 'food',
    habits: ['no_sugar', 'no_soda', 'fruit', 'water'],
    title: ['21-Day No Sugar', '21 دن: چینی سے پاک', '21 दिन: बिना चीनी', '21 يومًا: بدون سكر', '21 días sin azúcar', '21 Hari Tanpa Gula', '21 dias sem açúcar', '21 jours sans sucre', '21 Gün Şekersiz', '21 দিন: চিনি ছাড়া'],
    about: ['Cut added sugar and sweet drinks. Fruit and water help with the cravings.', 'اضافی چینی اور میٹھے مشروبات چھوڑیں۔ پھل اور پانی میٹھے کی طلب کم کرتے ہیں۔', 'अतिरिक्त चीनी और मीठे पेय छोड़ें। फल और पानी मीठे की तलब कम करते हैं।', 'تخلّص من السكر المضاف والمشروبات المحلاة. الفاكهة والماء يخففان الرغبة في السكر.', 'Deja el azúcar añadido y las bebidas dulces. La fruta y el agua ayudan con los antojos.', 'Kurangi gula tambahan dan minuman manis. Buah dan air membantu meredakan keinginan.', 'Corte o açúcar adicionado e as bebidas doces. Fruta e água ajudam na vontade.', 'Arrêtez le sucre ajouté et les boissons sucrées. Fruits et eau aident contre les envies.', 'Ekstra şekeri ve tatlı içecekleri bırak. Meyve ve su tatlı isteğine yardımcı olur.', 'বাড়তি চিনি ও মিষ্টি পানীয় বাদ দিন। ফল আর পানি মিষ্টির টান কমায়।'] },
  { id: 'morning_30', days: 30, icon: 'sunny-outline', category: 'general',
    habits: ['wake_early', 'water', 'make_bed', 'exercise', 'plan_day'],
    title: ['30-Day Morning Routine', '30 دن: صبح کا معمول', '30 दिन: सुबह की दिनचर्या', '30 يومًا: روتين الصباح', '30 días: rutina matutina', '30 Hari: Rutinitas Pagi', '30 dias: rotina matinal', '30 jours : routine du matin', '30 Gün: Sabah Rutini', '30 দিন: সকালের রুটিন'],
    about: ['Start every day the same strong way: up early, water, bed made, move, plan.', 'ہر دن ایک ہی مضبوط انداز سے شروع کریں: جلدی اٹھنا، پانی، بستر، ورزش اور منصوبہ۔', 'हर दिन एक ही मज़बूत तरीके से शुरू करें: जल्दी उठना, पानी, बिस्तर, व्यायाम और योजना।', 'ابدأ كل يوم بالطريقة القوية نفسها: استيقاظ مبكر، ماء، سرير مرتب، حركة، وتخطيط.', 'Empieza cada día igual de fuerte: temprano, agua, cama hecha, movimiento y plan.', 'Mulai setiap hari dengan cara kuat yang sama: bangun pagi, air, kasur rapi, bergerak, rencana.', 'Comece todo dia do mesmo jeito forte: cedo, água, cama arrumada, movimento e plano.', 'Commencez chaque jour de la même façon : tôt, eau, lit fait, bouger, planifier.', 'Her güne aynı güçlü şekilde başla: erken kalk, su, yatak, hareket, plan.', 'প্রতিদিন একইভাবে শুরু করুন: ভোরে ওঠা, পানি, বিছানা, ব্যায়াম, পরিকল্পনা।'] },
  { id: 'eating_30', days: 30, icon: 'nutrition-outline', category: 'food',
    habits: ['water', 'breakfast', 'veggies', 'fruit', 'home_food'],
    title: ['30-Day Healthy Eating', '30 دن: صحت مند کھانا', '30 दिन: सेहतमंद खाना', '30 يومًا: أكل صحي', '30 días: comer sano', '30 Hari: Makan Sehat', '30 dias: alimentação saudável', '30 jours : manger sain', '30 Gün: Sağlıklı Beslenme', '30 দিন: স্বাস্থ্যকর খাবার'],
    about: ['Simple food habits: water, a good breakfast, fruit and vegetables, home cooking.', 'کھانے کی آسان عادتیں: پانی، اچھا ناشتہ، پھل اور سبزیاں، گھر کا کھانا۔', 'खाने की आसान आदतें: पानी, अच्छा नाश्ता, फल और सब्ज़ियाँ, घर का खाना।', 'عادات أكل بسيطة: ماء، فطور جيد، فاكهة وخضروات، وطبخ منزلي.', 'Hábitos sencillos: agua, buen desayuno, fruta y verdura, comida casera.', 'Kebiasaan makan sederhana: air, sarapan baik, buah dan sayur, masakan rumah.', 'Hábitos simples: água, bom café da manhã, frutas e legumes, comida caseira.', 'Des habitudes simples : eau, bon petit-déjeuner, fruits et légumes, fait maison.', 'Basit beslenme alışkanlıkları: su, iyi kahvaltı, meyve-sebze, ev yemeği.', 'সহজ খাওয়ার অভ্যাস: পানি, ভালো নাশতা, ফল ও সবজি, ঘরের খাবার।'] },
  { id: 'detox_14', days: 14, icon: 'phone-portrait-outline', category: 'mind',
    habits: ['social_limit', 'screen_free', 'read', 'nature'],
    title: ['14-Day Digital Detox', '14 دن: ڈیجیٹل ڈیٹاکس', '14 दिन: डिजिटल डिटॉक्स', '14 يومًا: تخلّص رقمي', '14 días: desintoxicación digital', '14 Hari: Detoks Digital', '14 dias: detox digital', '14 jours : détox numérique', '14 Gün: Dijital Detoks', '14 দিন: ডিজিটাল ডিটক্স'],
    about: ['Less scrolling, more life: limit social media and fill the time with reading and the outdoors.', 'کم اسکرولنگ، زیادہ زندگی: سوشل میڈیا کم کریں اور وقت مطالعے اور باہر گزاریں۔', 'कम स्क्रॉलिंग, ज़्यादा ज़िंदगी: सोशल मीडिया कम करें और समय पढ़ने और बाहर बिताएं।', 'تصفّح أقل وحياة أكثر: قلّل وسائل التواصل واملأ الوقت بالقراءة والخروج.', 'Menos scroll, más vida: limita las redes y llena el tiempo con lectura y aire libre.', 'Lebih sedikit scroll, lebih banyak hidup: batasi media sosial, isi waktu dengan membaca dan alam.', 'Menos rolagem, mais vida: limite as redes e preencha o tempo com leitura e ar livre.', 'Moins de scroll, plus de vie : limitez les réseaux et lisez ou sortez.', 'Daha az kaydırma, daha çok hayat: sosyal medyayı azalt, zamanı okuma ve doğayla doldur.', 'কম স্ক্রল, বেশি জীবন: সোশ্যাল মিডিয়া কমান, সময় কাটান পড়া আর বাইরে।'] },
  { id: 'fit_30', days: 30, icon: 'walk-outline', category: 'general',
    habits: ['walk', 'exercise', 'water', 'sleep_8'],
    title: ['30-Day Fitness Starter', '30 دن: فٹنس کا آغاز', '30 दिन: फ़िटनेस की शुरुआत', '30 يومًا: بداية اللياقة', '30 días: empezar a ponerse en forma', '30 Hari: Awal Kebugaran', '30 dias: começo fitness', '30 jours : se remettre en forme', '30 Gün: Formda Başlangıç', '30 দিন: ফিটনেসের শুরু'],
    about: ['Easy start: a daily walk, some exercise, enough water and good sleep.', 'آسان آغاز: روزانہ چہل قدمی، تھوڑی ورزش، مناسب پانی اور اچھی نیند۔', 'आसान शुरुआत: रोज़ सैर, थोड़ा व्यायाम, पर्याप्त पानी और अच्छी नींद।', 'بداية سهلة: مشي يومي، بعض التمارين، ماء كافٍ ونوم جيد.', 'Inicio fácil: caminar a diario, algo de ejercicio, agua suficiente y buen sueño.', 'Awal yang mudah: jalan kaki harian, sedikit olahraga, cukup air, dan tidur nyenyak.', 'Começo fácil: caminhada diária, um pouco de exercício, água e bom sono.', 'Départ facile : marche quotidienne, un peu de sport, assez d’eau et bon sommeil.', 'Kolay başlangıç: günlük yürüyüş, biraz egzersiz, yeterli su ve iyi uyku.', 'সহজ শুরু: প্রতিদিন হাঁটা, কিছু ব্যায়াম, পর্যাপ্ত পানি আর ভালো ঘুম।'] },
];

export function challengeById(id?: string): Challenge | undefined {
  return id ? CHALLENGES.find((c) => c.id === id) : undefined;
}
