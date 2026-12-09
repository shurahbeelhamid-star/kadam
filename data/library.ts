// Ready-made habits and challenges, named in all 10 app languages.
// Order of names: en, ur, hi, ar, es, id, pt, fr, tr, bn (same as LANGS).
import type { Category, HabitKind, Lang, Schedule } from '../lib/types';
import { LANGS } from '../lib/types';
import type { Region } from './countries';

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
  /** Shown only to people in this region (local food habits). Empty = everyone. */
  region?: Region;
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
    names: ['No food 3 hours before bed', 'سونے سے 3 گھنٹے پہلے کھانا نہیں', 'सोने से 3 घंटे पहले खाना नहीं', 'لا طعام قبل النوم بـ3 ساعات', 'No comer 3 horas antes de dormir', 'Tidak makan 3 jam sebelum tidur', 'Não comer 3 horas antes de dormir', 'Pas de repas 3 h avant le coucher', 'Yatmadan 3 saat önce yemek yok', 'ঘুমের 3 ঘণ্টা আগে খাবার নয়'] },
  { id: 'no_fast_food', category: 'food', icon: 'pizza-outline', kind: 'avoid',
    names: ['No fried food', 'تلی ہوئی چیزیں نہیں', 'तली हुई चीज़ें नहीं', 'لا أطعمة مقلية', 'Sin frituras', 'Tanpa gorengan', 'Sem frituras', 'Pas de friture', 'Kızartma yok', 'ভাজাপোড়া নয়'] },

  // ---------- Local food habits (shown only in that region) ----------
  { id: 'sa_less_oil', category: 'food', icon: 'flame-outline', kind: 'do', region: 'south_asia',
    names: ['Cook with less oil and ghee', 'کم تیل اور گھی میں پکائیں', 'कम तेल और घी में पकाएं', 'الطهي بزيت وسمن أقل', 'Cocinar con menos aceite y ghee', 'Masak dengan sedikit minyak dan ghee', 'Cozinhar com menos óleo e ghee', 'Cuisiner avec moins d’huile et de ghee', 'Daha az yağ ve ghee ile pişir', 'কম তেল ও ঘি দিয়ে রান্না করুন'] },
  { id: 'sa_tea_no_sugar', category: 'food', icon: 'cafe-outline', kind: 'do', region: 'south_asia',
    names: ['Tea without sugar', 'بغیر چینی کی چائے', 'बिना चीनी की चाय', 'شاي بلا سكر', 'Té sin azúcar', 'Teh tanpa gula', 'Chá sem açúcar', 'Thé sans sucre', 'Şekersiz çay', 'চিনি ছাড়া চা'] },
  { id: 'me_dates3', category: 'food', icon: 'nutrition-outline', kind: 'avoid', region: 'mena',
    names: ['No more than 3 dates a day', 'دن میں 3 سے زیادہ کھجوریں نہیں', 'दिन में 3 से ज़्यादा खजूर नहीं', 'لا أكثر من 3 تمرات في اليوم', 'No más de 3 dátiles al día', 'Tidak lebih dari 3 kurma sehari', 'No máximo 3 tâmaras por dia', 'Pas plus de 3 dattes par jour', 'Günde 3 hurmadan fazla yok', 'দিনে 3টির বেশি খেজুর নয়'] },
  { id: 'me_less_rice', category: 'food', icon: 'restaurant-outline', kind: 'do', region: 'mena',
    names: ['Smaller portion of rice and bread', 'چاول اور روٹی کی چھوٹی مقدار', 'चावल और रोटी की कम मात्रा', 'حصة أصغر من الأرز والخبز', 'Porción más pequeña de arroz y pan', 'Porsi nasi dan roti lebih kecil', 'Porção menor de arroz e pão', 'Moins de riz et de pain', 'Daha az pilav ve ekmek', 'ভাত ও রুটি কম পরিমাণে'] },
  { id: 'as_half_rice', category: 'food', icon: 'restaurant-outline', kind: 'do', region: 'asia',
    names: ['Half the white rice, more vegetables', 'سفید چاول آدھے، سبزی زیادہ', 'सफ़ेद चावल आधा, सब्ज़ी ज़्यादा', 'نصف الأرز الأبيض وخضار أكثر', 'La mitad de arroz blanco, más verduras', 'Nasi putih setengah, sayur lebih banyak', 'Metade do arroz branco, mais legumes', 'Moitié moins de riz blanc, plus de légumes', 'Yarım beyaz pirinç, daha çok sebze', 'সাদা ভাত অর্ধেক, সবজি বেশি'] },
  { id: 'as_no_sweet_tea', category: 'food', icon: 'cafe-outline', kind: 'avoid', region: 'asia',
    names: ['No sweet tea or bubble tea', 'میٹھی چائے یا ببل ٹی نہیں', 'मीठी चाय या बबल टी नहीं', 'لا شاي محلى ولا شاي الفقاعات', 'Sin té dulce ni bubble tea', 'Tanpa teh manis atau boba', 'Sem chá doce nem bubble tea', 'Pas de thé sucré ni de bubble tea', 'Şekerli çay ya da bubble tea yok', 'মিষ্টি চা বা বাবল টি নয়'] },
  { id: 'we_no_processed_meat', category: 'food', icon: 'ban-outline', kind: 'avoid', region: 'west',
    names: ['No processed meat (sausages, bacon, salami)', 'پروسیسڈ گوشت نہیں (ساسیج، بیکن، سلامی)', 'प्रोसेस्ड मीट नहीं (सॉसेज, बेकन, सलामी)', 'لا لحوم مصنعة (نقانق، لحم مقدد، سلامي)', 'Sin carne procesada (salchichas, beicon, salami)', 'Tanpa daging olahan (sosis, bacon, salami)', 'Sem carne processada (salsicha, bacon, salame)', 'Pas de viande transformée (saucisses, bacon, salami)', 'İşlenmiş et yok (sosis, pastırma, salam)', 'প্রক্রিয়াজাত মাংস নয় (সসেজ, বেকন, সালামি)'] },
  { id: 'we_no_sweet_snacks', category: 'food', icon: 'ice-cream-outline', kind: 'avoid', region: 'west',
    names: ['No cookies, chips or candy', 'بسکٹ، چپس یا ٹافیاں نہیں', 'बिस्किट, चिप्स या टॉफ़ी नहीं', 'لا بسكويت ولا رقائق بطاطس ولا حلوى', 'Sin galletas, patatas fritas de bolsa ni dulces', 'Tanpa kue kering, keripik, atau permen', 'Sem biscoitos, salgadinhos ou doces', 'Pas de biscuits, chips ni bonbons', 'Bisküvi, cips ya da şeker yok', 'বিস্কুট, চিপস বা ক্যান্ডি নয়'] },
  { id: 'la_beans', category: 'food', icon: 'nutrition-outline', kind: 'do', region: 'latam',
    names: ['Eat beans or lentils', 'لوبیا یا دال کھائیں', 'बीन्स या दाल खाएं', 'تناول الفاصوليا أو العدس', 'Comer frijoles o lentejas', 'Makan kacang merah atau lentil', 'Comer feijão ou lentilhas', 'Manger des haricots ou des lentilles', 'Fasulye ya da mercimek ye', 'শিম বা ডাল খান'] },
  { id: 'la_no_sweet_bread', category: 'food', icon: 'cafe-outline', kind: 'avoid', region: 'latam',
    names: ['No sweet bread or pastries', 'میٹھی بریڈ یا پیسٹری نہیں', 'मीठी ब्रेड या पेस्ट्री नहीं', 'لا خبز حلو ولا معجنات', 'Sin pan dulce ni bollería', 'Tanpa roti manis atau kue', 'Sem pão doce nem doces de padaria', 'Pas de pain sucré ni de viennoiseries', 'Tatlı ekmek ya da hamur işi yok', 'মিষ্টি রুটি বা পেস্ট্রি নয়'] },
  { id: 'af_greens', category: 'food', icon: 'leaf-outline', kind: 'do', region: 'africa',
    names: ['Eat leafy greens', 'ہرے پتوں والی سبزیاں کھائیں', 'हरी पत्तेदार सब्ज़ियाँ खाएं', 'تناول الخضار الورقية', 'Comer hojas verdes', 'Makan sayuran hijau', 'Comer folhas verdes', 'Manger des légumes-feuilles', 'Yeşil yapraklı sebze ye', 'সবুজ শাক খান'] },
  { id: 'af_less_starch', category: 'food', icon: 'restaurant-outline', kind: 'do', region: 'africa',
    names: ['Smaller portion of ugali, fufu or rice', 'اُگالی، فوفو یا چاول کی کم مقدار', 'उगाली, फ़ूफ़ू या चावल की कम मात्रा', 'حصة أصغر من الأوغالي أو الفوفو أو الأرز', 'Porción más pequeña de ugali, fufu o arroz', 'Porsi ugali, fufu, atau nasi lebih kecil', 'Porção menor de ugali, fufu ou arroz', 'Moins d’ugali, de foufou ou de riz', 'Daha az ugali, fufu ya da pilav', 'উগালি, ফুফু বা ভাত কম পরিমাণে'] },
];

/** Library habits for a region: everything general plus that region's local habits. */
export function templatesFor(region: Region): Template[] {
  return TEMPLATES.filter((tp) => !tp.region || tp.region === region);
}

/** Local food examples for some habits, so ideas fit what people eat in their country. */
const EXAMPLES: Record<string, Record<Region, Names>> = {
  breakfast: {
    south_asia: ['Boiled eggs, yogurt, daliya, or roti instead of paratha', 'ابلے انڈے، دہی، دلیہ، یا پراٹھے کی جگہ روٹی', 'उबले अंडे, दही, दलिया, या पराठे की जगह रोटी', 'بيض مسلوق، زبادي، عصيدة القمح (دليا) أو خبز الروتي بدل البراتا', 'Huevos cocidos, yogur, gachas de trigo (daliya) o roti en lugar de paratha', 'Telur rebus, yoghurt, bubur gandum (daliya), atau roti, bukan paratha', 'Ovos cozidos, iogurte, mingau de trigo (daliya) ou roti em vez de paratha', 'Œufs durs, yaourt, bouillie de blé (daliya) ou roti au lieu du paratha', 'Haşlanmış yumurta, yoğurt, buğday lapası (daliya) ya da paratha yerine roti', 'সেদ্ধ ডিম, দই, ডালিয়া, বা পরোটার বদলে রুটি'],
    mena: ['Eggs, labneh or white cheese, olives, cucumber, tomato and whole-grain bread', 'انڈے، لبنہ یا سفید پنیر، زیتون، کھیرا، ٹماٹر اور چوکر والی روٹی', 'अंडे, लबनेह या सफ़ेद पनीर, ज़ैतून, खीरा, टमाटर और चोकर वाली रोटी', 'بيض، لبنة أو جبنة بيضاء، زيتون، خيار، طماطم وخبز أسمر', 'Huevos, labneh o queso blanco, aceitunas, pepino, tomate y pan integral', 'Telur, labneh atau keju putih, zaitun, mentimun, tomat, dan roti gandum utuh', 'Ovos, labneh ou queijo branco, azeitonas, pepino, tomate e pão integral', 'Œufs, labneh ou fromage blanc, olives, concombre, tomate et pain complet', 'Yumurta, beyaz peynir, zeytin, salatalık, domates ve tam buğday ekmeği', 'ডিম, লাবনেহ বা সাদা পনির, জলপাই, শসা, টমেটো আর আটার রুটি'],
    asia: ['Eggs, tofu, plain rice porridge with vegetables, or unsweetened soy milk', 'انڈے، ٹوفو، سبزیوں والا سادہ چاول کا دلیہ، یا بغیر چینی سویا دودھ', 'अंडे, टोफ़ू, सब्ज़ियों वाला सादा चावल का दलिया, या बिना चीनी सोया दूध', 'بيض، توفو، عصيدة أرز سادة بالخضار، أو حليب صويا بلا سكر', 'Huevos, tofu, gachas de arroz (congee) con verduras o leche de soja sin azúcar', 'Telur, tahu atau tempe, bubur polos dengan sayur, atau susu kedelai tanpa gula', 'Ovos, tofu, mingau de arroz (congee) com legumes ou leite de soja sem açúcar', 'Œufs, tofu, congee nature aux légumes ou lait de soja sans sucre', 'Yumurta, tofu, sebzeli sade pirinç lapası ya da şekersiz soya sütü', 'ডিম, টোফু, সবজি দিয়ে সাদা ভাতের জাউ, বা চিনি ছাড়া সয়া দুধ'],
    west: ['Oats, Greek yogurt with berries, eggs, or whole-grain toast', 'جئی (اوٹس)، بیریوں کے ساتھ گاڑھا دہی، انڈے، یا براؤن بریڈ کا ٹوسٹ', 'ओट्स, बेरी के साथ गाढ़ा दही, अंडे, या होल-ग्रेन टोस्ट', 'شوفان، زبادي يوناني مع التوت، بيض، أو توست من الحبوب الكاملة', 'Avena, yogur griego con frutos rojos, huevos o tostada integral', 'Oatmeal, yoghurt Yunani dengan beri, telur, atau roti panggang gandum utuh', 'Aveia, iogurte grego com frutas vermelhas, ovos ou torrada integral', 'Flocons d’avoine, yaourt grec aux fruits rouges, œufs ou pain complet grillé', 'Yulaf, meyveli süzme yoğurt, yumurta ya da tam buğday tost', 'ওটস, বেরি দিয়ে গ্রিক দই, ডিম, বা হোল-গ্রেইন টোস্ট'],
    latam: ['Eggs with beans, fruit, plain yogurt, or oats instead of sweet bread', 'لوبیا کے ساتھ انڈے، پھل، سادہ دہی، یا میٹھی بریڈ کی جگہ جئی', 'बीन्स के साथ अंडे, फल, सादा दही, या मीठी ब्रेड की जगह ओट्स', 'بيض مع الفاصوليا، فاكهة، زبادي سادة، أو شوفان بدل الخبز الحلو', 'Huevos con frijoles, fruta, yogur natural o avena en lugar de pan dulce', 'Telur dengan kacang merah, buah, yoghurt tawar, atau oatmeal, bukan roti manis', 'Ovos com feijão, fruta, iogurte natural ou aveia em vez de pão doce', 'Œufs et haricots, fruit, yaourt nature ou avoine plutôt que du pain sucré', 'Fasulyeli yumurta, meyve, sade yoğurt ya da tatlı ekmek yerine yulaf', 'শিমের সাথে ডিম, ফল, টক দই, বা মিষ্টি রুটির বদলে ওটস'],
    africa: ['Eggs, beans, millet or sorghum porridge with little sugar, fruit', 'انڈے، لوبیا، کم چینی والا باجرے یا جوار کا دلیہ، پھل', 'अंडे, बीन्स, कम चीनी वाला बाजरे या ज्वार का दलिया, फल', 'بيض، فاصوليا، عصيدة الدخن أو الذرة الرفيعة بقليل من السكر، فاكهة', 'Huevos, frijoles, gachas de mijo o sorgo con poco azúcar, fruta', 'Telur, kacang-kacangan, bubur jewawut atau sorgum dengan sedikit gula, buah', 'Ovos, feijão, mingau de milheto ou sorgo com pouco açúcar, fruta', 'Œufs, haricots, bouillie de mil ou de sorgho peu sucrée, fruit', 'Yumurta, fasulye, az şekerli darı ya da sorgum lapası, meyve', 'ডিম, শিম, কম চিনিতে বাজরা বা জোয়ারের জাউ, ফল'],
  },
  fruit: {
    south_asia: ['Guava, banana, apple, papaya, kinnow, or mango in season', 'امرود، کیلا، سیب، پپیتا، کینو، یا موسم میں آم', 'अमरूद, केला, सेब, पपीता, किन्नू, या मौसम में आम', 'جوافة، موز، تفاح، بابايا، يوسفي (كينو) أو مانجو في موسمه', 'Guayaba, plátano, manzana, papaya, mandarina (kinnow) o mango de temporada', 'Jambu biji, pisang, apel, pepaya, jeruk kinnow, atau mangga saat musimnya', 'Goiaba, banana, maçã, mamão, tangerina (kinnow) ou manga na época', 'Goyave, banane, pomme, papaye, mandarine (kinnow) ou mangue en saison', 'Guava, muz, elma, papaya, mandalina (kinnow) ya da mevsiminde mango', 'পেয়ারা, কলা, আপেল, পেঁপে, কমলা, বা মৌসুমে আম'],
    mena: ['Oranges, pomegranate, apple, grapes, watermelon, or a few dates', 'مالٹا، انار، سیب، انگور، تربوز، یا چند کھجوریں', 'संतरा, अनार, सेब, अंगूर, तरबूज़, या कुछ खजूर', 'برتقال، رمان، تفاح، عنب، بطيخ، أو بضع تمرات', 'Naranjas, granada, manzana, uvas, sandía o unos pocos dátiles', 'Jeruk, delima, apel, anggur, semangka, atau beberapa butir kurma', 'Laranja, romã, maçã, uvas, melancia ou algumas tâmaras', 'Oranges, grenade, pomme, raisin, pastèque ou quelques dattes', 'Portakal, nar, elma, üzüm, karpuz ya da birkaç hurma', 'কমলা, ডালিম, আপেল, আঙুর, তরমুজ, বা কয়েকটি খেজুর'],
    asia: ['Papaya, banana, guava, oranges, pineapple, or dragon fruit', 'پپیتا، کیلا، امرود، مالٹا، انناس، یا ڈریگن فروٹ', 'पपीता, केला, अमरूद, संतरा, अनानास, या ड्रैगन फ्रूट', 'بابايا، موز، جوافة، برتقال، أناناس، أو فاكهة التنين', 'Papaya, plátano, guayaba, naranja, piña o pitahaya', 'Pepaya, pisang, jambu biji, jeruk, nanas, atau buah naga', 'Mamão, banana, goiaba, laranja, abacaxi ou pitaia', 'Papaye, banane, goyave, orange, ananas ou fruit du dragon', 'Papaya, muz, guava, portakal, ananas ya da ejder meyvesi', 'পেঁপে, কলা, পেয়ারা, কমলা, আনারস, বা ড্রাগন ফল'],
    west: ['Apple, berries, banana, pear, oranges, or kiwi', 'سیب، بیریاں، کیلا، ناشپاتی، مالٹا، یا کیوی', 'सेब, बेरी, केला, नाशपाती, संतरा, या कीवी', 'تفاح، توت، موز، كمثرى، برتقال، أو كيوي', 'Manzana, frutos rojos, plátano, pera, naranja o kiwi', 'Apel, beri, pisang, pir, jeruk, atau kiwi', 'Maçã, frutas vermelhas, banana, pera, laranja ou kiwi', 'Pomme, fruits rouges, banane, poire, orange ou kiwi', 'Elma, orman meyveleri, muz, armut, portakal ya da kivi', 'আপেল, বেরি, কলা, নাশপাতি, কমলা, বা কিউই'],
    latam: ['Papaya, mango, guava, banana, pineapple, or oranges', 'پپیتا، آم، امرود، کیلا، انناس، یا مالٹا', 'पपीता, आम, अमरूद, केला, अनानास, या संतरा', 'بابايا، مانجو، جوافة، موز، أناناس، أو برتقال', 'Papaya, mango, guayaba, plátano, piña o naranja', 'Pepaya, mangga, jambu biji, pisang, nanas, atau jeruk', 'Mamão, manga, goiaba, banana, abacaxi ou laranja', 'Papaye, mangue, goyave, banane, ananas ou orange', 'Papaya, mango, guava, muz, ananas ya da portakal', 'পেঁপে, আম, পেয়ারা, কলা, আনারস, বা কমলা'],
    africa: ['Banana, mango, pawpaw (papaya), oranges, pineapple, or watermelon', 'کیلا، آم، پپیتا، مالٹا، انناس، یا تربوز', 'केला, आम, पपीता, संतरा, अनानास, या तरबूज़', 'موز، مانجو، بابايا، برتقال، أناناس، أو بطيخ', 'Plátano, mango, papaya, naranja, piña o sandía', 'Pisang, mangga, pepaya, jeruk, nanas, atau semangka', 'Banana, manga, mamão, laranja, abacaxi ou melancia', 'Banane, mangue, papaye, orange, ananas ou pastèque', 'Muz, mango, papaya, portakal, ananas ya da karpuz', 'কলা, আম, পেঁপে, কমলা, আনারস, বা তরমুজ'],
  },
  veggies: {
    south_asia: ['Palak, bhindi, lauki, mixed sabzi, and salad with every meal', 'پالک، بھنڈی، لوکی، مکس سبزی، اور ہر کھانے کے ساتھ سلاد', 'पालक, भिंडी, लौकी, मिक्स सब्ज़ी, और हर खाने के साथ सलाद', 'سبانخ (بالاك)، بامية، قرع (لوكي)، خضار مشكلة، وسلطة مع كل وجبة', 'Espinaca (palak), okra, calabaza (lauki), verduras mixtas y ensalada en cada comida', 'Bayam (palak), okra, labu air (lauki), sayur campur, dan salad setiap makan', 'Espinafre (palak), quiabo, abóbora (lauki), legumes variados e salada em cada refeição', 'Épinards (palak), gombo, courge (lauki), légumes variés et salade à chaque repas', 'Ispanak (palak), bamya, su kabağı (lauki), karışık sebze ve her öğünde salata', 'পালং শাক, ঢেঁড়স, লাউ, মিশ্র সবজি, আর প্রতি বেলায় সালাদ'],
    mena: ['Salad with every meal, tabbouleh, okra, zucchini, spinach or molokhia', 'ہر کھانے کے ساتھ سلاد، تبولہ، بھنڈی، زوکینی، پالک یا ملوخیہ', 'हर खाने के साथ सलाद, तबूले, भिंडी, ज़ुकीनी, पालक या मुलूख़िया', 'سلطة مع كل وجبة، تبولة، بامية، كوسا، سبانخ أو ملوخية', 'Ensalada en cada comida, tabulé, okra, calabacín, espinaca o molojía', 'Salad setiap makan, tabbouleh, okra, zukini, bayam, atau mulukhiyah', 'Salada em toda refeição, tabule, quiabo, abobrinha, espinafre ou molokhia', 'Salade à chaque repas, taboulé, gombo, courgette, épinards ou mouloukhia', 'Her öğünde salata, tabule, bamya, kabak, ıspanak ya da molehiye', 'প্রতি বেলায় সালাদ, তাবুলে, ঢেঁড়স, জুকিনি, পালং বা মুলুখিয়া'],
    asia: ['Stir-fried greens (bok choy, kangkung, broccoli), vegetable soup, cucumber', 'ہلکی بھنی سبز سبزیاں (بوک چوائے، کنگکونگ، بروکلی)، سبزیوں کا سوپ، کھیرا', 'हल्की भुनी हरी सब्ज़ियाँ (बोक चॉय, कांगकुंग, ब्रोकली), सब्ज़ियों का सूप, खीरा', 'خضار ورقية مقلية قليلًا (بوك تشوي، كانكونغ، بروكلي)، شوربة خضار، خيار', 'Verduras salteadas (bok choy, kangkung, brócoli), sopa de verduras, pepino', 'Tumis sayur hijau (sawi, kangkung, brokoli), sup sayur, mentimun', 'Verduras salteadas (bok choy, kangkung, brócolis), sopa de legumes, pepino', 'Légumes verts sautés (bok choy, kangkong, brocoli), soupe de légumes, concombre', 'Az yağda sotelenmiş yeşillikler (bok choy, kangkung, brokoli), sebze çorbası, salatalık', 'হালকা ভাজা সবুজ শাক (বক চয়, কলমি শাক, ব্রকলি), সবজির স্যুপ, শসা'],
    west: ['Salad, broccoli, carrots, peppers, spinach, or a vegetable soup', 'سلاد، بروکلی، گاجر، شملہ مرچ، پالک، یا سبزیوں کا سوپ', 'सलाद, ब्रोकली, गाजर, शिमला मिर्च, पालक, या सब्ज़ियों का सूप', 'سلطة، بروكلي، جزر، فلفل رومي، سبانخ، أو شوربة خضار', 'Ensalada, brócoli, zanahoria, pimiento, espinaca o una sopa de verduras', 'Salad, brokoli, wortel, paprika, bayam, atau sup sayur', 'Salada, brócolis, cenoura, pimentão, espinafre ou uma sopa de legumes', 'Salade, brocoli, carottes, poivrons, épinards ou une soupe de légumes', 'Salata, brokoli, havuç, biber, ıspanak ya da sebze çorbası', 'সালাদ, ব্রকলি, গাজর, ক্যাপসিকাম, পালং, বা সবজির স্যুপ'],
    latam: ['Salad, nopales, squash, tomato, avocado, or vegetable soup', 'سلاد، نوپال (تھوہر کے پتے)، کدو، ٹماٹر، ایووکاڈو، یا سبزیوں کا سوپ', 'सलाद, नोपाल, कद्दू, टमाटर, एवोकाडो, या सब्ज़ियों का सूप', 'سلطة، نوبال (أوراق الصبار)، قرع، طماطم، أفوكادو، أو شوربة خضار', 'Ensalada, nopales, calabacita, tomate, aguacate o sopa de verduras', 'Salad, nopal (daun kaktus), labu, tomat, alpukat, atau sup sayur', 'Salada, nopal, abóbora, tomate, abacate ou sopa de legumes', 'Salade, nopal, courge, tomate, avocat ou soupe de légumes', 'Salata, nopal (kaktüs yaprağı), kabak, domates, avokado ya da sebze çorbası', 'সালাদ, নোপাল, কুমড়া, টমেটো, অ্যাভোকাডো, বা সবজির স্যুপ'],
    africa: ['Leafy greens (spinach, kale or sukuma, cassava leaves), okra, cabbage, tomato', 'ہرے پتوں والی سبزیاں (پالک، کیل یا سکوما، کساوا کے پتے)، بھنڈی، بند گوبھی، ٹماٹر', 'हरी पत्तेदार सब्ज़ियाँ (पालक, केल या सुकुमा, कसावा के पत्ते), भिंडी, पत्तागोभी, टमाटर', 'خضار ورقية (سبانخ، كرنب أجعد أو سوكوما، أوراق الكسافا)، بامية، ملفوف، طماطم', 'Hojas verdes (espinaca, col rizada o sukuma, hojas de yuca), okra, repollo, tomate', 'Sayur hijau (bayam, kale atau sukuma, daun singkong), okra, kubis, tomat', 'Folhas verdes (espinafre, couve ou sukuma, folhas de mandioca), quiabo, repolho, tomate', 'Légumes-feuilles (épinards, chou frisé ou sukuma, feuilles de manioc), gombo, chou, tomate', 'Yeşil yapraklılar (ıspanak, kara lahana ya da sukuma, manyok yaprağı), bamya, lahana, domates', 'সবুজ শাক (পালং, কেল বা সুকুমা, কাসাভা পাতা), ঢেঁড়স, বাঁধাকপি, টমেটো'],
  },
  protein: {
    south_asia: ['Daal, chana, eggs, chicken, fish, yogurt or paneer', 'دال، چنے، انڈے، مرغی، مچھلی، دہی یا پنیر', 'दाल, चना, अंडे, चिकन, मछली, दही या पनीर', 'عدس (دال)، حمص، بيض، دجاج، سمك، زبادي أو جبن البانير', 'Dal (lentejas), garbanzos, huevos, pollo, pescado, yogur o paneer', 'Dal (lentil), kacang arab, telur, ayam, ikan, yoghurt, atau paneer', 'Dal (lentilhas), grão-de-bico, ovos, frango, peixe, iogurte ou paneer', 'Dal (lentilles), pois chiches, œufs, poulet, poisson, yaourt ou paneer', 'Dal (mercimek), nohut, yumurta, tavuk, balık, yoğurt ya da paneer', 'ডাল, ছোলা, ডিম, মুরগি, মাছ, দই বা পনির'],
    mena: ['Eggs, chicken, fish, ful (fava beans), hummus, lentils or laban', 'انڈے، مرغی، مچھلی، فول (باقلا)، حمص، دال، یا لبن', 'अंडे, चिकन, मछली, फ़ूल (बाक़ला), हुमस, दाल, या लबन', 'بيض، دجاج، سمك، فول، حمص، عدس أو لبن', 'Huevos, pollo, pescado, ful (habas), hummus, lentejas o laban', 'Telur, ayam, ikan, ful (kacang fava), hummus, lentil, atau laban', 'Ovos, frango, peixe, ful (fava), homus, lentilhas ou laban', 'Œufs, poulet, poisson, foul (fèves), houmous, lentilles ou laban', 'Yumurta, tavuk, balık, bakla (ful), humus, mercimek ya da ayran', 'ডিম, মুরগি, মাছ, ফুল (ফাভা শিম), হুমাস, ডাল, বা লাবান'],
    asia: ['Eggs, tofu, tempeh, fish, chicken, or edamame', 'انڈے، ٹوفو، ٹیمپے، مچھلی، مرغی، یا ایڈامامے', 'अंडे, टोफ़ू, टेम्पे, मछली, चिकन, या एडामामे', 'بيض، توفو، تمبيه، سمك، دجاج، أو إدامامي', 'Huevos, tofu, tempeh, pescado, pollo o edamame', 'Telur, tahu, tempe, ikan, ayam, atau edamame', 'Ovos, tofu, tempeh, peixe, frango ou edamame', 'Œufs, tofu, tempeh, poisson, poulet ou edamame', 'Yumurta, tofu, tempeh, balık, tavuk ya da edamame', 'ডিম, টোফু, টেম্পে, মাছ, মুরগি, বা এডামামে'],
    west: ['Eggs, chicken, fish, Greek yogurt, cottage cheese, beans or lentils', 'انڈے، مرغی، مچھلی، گاڑھا دہی، کاٹیج چیز، لوبیا یا دال', 'अंडे, चिकन, मछली, गाढ़ा दही, कॉटेज चीज़, बीन्स या दाल', 'بيض، دجاج، سمك، زبادي يوناني، جبن قريش، فاصوليا أو عدس', 'Huevos, pollo, pescado, yogur griego, requesón, alubias o lentejas', 'Telur, ayam, ikan, yoghurt Yunani, keju cottage, kacang, atau lentil', 'Ovos, frango, peixe, iogurte grego, queijo cottage, feijão ou lentilhas', 'Œufs, poulet, poisson, yaourt grec, cottage cheese, haricots ou lentilles', 'Yumurta, tavuk, balık, süzme yoğurt, lor peyniri, fasulye ya da mercimek', 'ডিম, মুরগি, মাছ, গ্রিক দই, কটেজ চিজ, শিম বা ডাল'],
    latam: ['Beans, eggs, chicken, fish, lentils, or fresh cheese', 'لوبیا، انڈے، مرغی، مچھلی، دال، یا تازہ پنیر', 'बीन्स, अंडे, चिकन, मछली, दाल, या ताज़ा पनीर', 'فاصوليا، بيض، دجاج، سمك، عدس، أو جبن طازج', 'Frijoles, huevos, pollo, pescado, lentejas o queso fresco', 'Kacang merah, telur, ayam, ikan, lentil, atau keju segar', 'Feijão, ovos, frango, peixe, lentilhas ou queijo fresco', 'Haricots, œufs, poulet, poisson, lentilles ou fromage frais', 'Fasulye, yumurta, tavuk, balık, mercimek ya da taze peynir', 'শিম, ডিম, মুরগি, মাছ, ডাল, বা তাজা পনির'],
    africa: ['Beans, groundnuts, eggs, fish, chicken, or lentils', 'لوبیا، مونگ پھلی، انڈے، مچھلی، مرغی، یا دال', 'बीन्स, मूँगफली, अंडे, मछली, चिकन, या दाल', 'فاصوليا، فول سوداني، بيض، سمك، دجاج، أو عدس', 'Frijoles, cacahuetes, huevos, pescado, pollo o lentejas', 'Kacang-kacangan, kacang tanah, telur, ikan, ayam, atau lentil', 'Feijão, amendoim, ovos, peixe, frango ou lentilhas', 'Haricots, arachides, œufs, poisson, poulet ou lentilles', 'Fasulye, yer fıstığı, yumurta, balık, tavuk ya da mercimek', 'শিম, চিনাবাদাম, ডিম, মাছ, মুরগি, বা ডাল'],
  },
};

/** "For example" text for a library habit in the user's region, if there is one. */
export function exampleFor(templateId: string | undefined, region: Region, lang: Lang): string | undefined {
  const ex = templateId ? EXAMPLES[templateId]?.[region] : undefined;
  return ex ? pick(ex, lang) : undefined;
}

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
