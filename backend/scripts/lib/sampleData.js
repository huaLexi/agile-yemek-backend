// Testler ve demo için 8 örnek tarif — ekip veri formatında (recipes_with_calories.json + recipes-final.csv etiketleri)
const m = (isim, miktar, birim, tahmini_gram, kalori_kcal) => ({ isim, miktar, birim, tahmini_gram, kalori_kcal });

const recipes = [
  { tarif_adi: 'Menemen', kategori: 'kahvaltı', porsiyon: '2 Kişilik', hazirlik_suresi_dk: 5, pisirme_suresi_dk: 10, zorluk: 'kolay', pisirme_yontemi: 'tava',
    malzemeler: [m('yumurta', 3, 'adet', 150, 233), m('domates', 2, 'adet', 240, 43), m('sivri biber', 2, 'adet', 40, 8), m('zeytinyağı', 1, 'yemek kaşığı', 13, 115), m('tuz', 1, 'çay kaşığı', 3, 0)],
    yapilis_adimlari: ['Biberleri kavurun.', 'Domatesi ekleyin.', 'Yumurtaları kırıp karıştırın.'],
    toplam_kalori_kcal: 520, porsiyon_basi_kalori_kcal: 260, porsiyon_basi_protein_g: 14, porsiyon_basi_karbonhidrat_g: 9, porsiyon_basi_yag_g: 18 },
  { tarif_adi: 'Mercimek Çorbası', kategori: 'çorba', porsiyon: '4 Kişilik', hazirlik_suresi_dk: 10, pisirme_suresi_dk: 25, zorluk: 'kolay', pisirme_yontemi: 'tencere',
    malzemeler: [m('kırmızı mercimek', 1, 'su bardağı', 200, 690), m('soğan', 1, 'adet', 110, 44), m('havuç', 1, 'adet', 70, 29), m('zeytinyağı', 2, 'yemek kaşığı', 26, 230), m('su', 6, 'su bardağı', 1200, 0)],
    yapilis_adimlari: ['Soğan ve havucu kavurun.', 'Mercimek ve suyu ekleyip pişirin.', 'Blenderdan geçirin.'],
    toplam_kalori_kcal: 840, porsiyon_basi_kalori_kcal: 210, porsiyon_basi_protein_g: 11, porsiyon_basi_karbonhidrat_g: 30, porsiyon_basi_yag_g: 5 },
  { tarif_adi: 'Tavuk Sote', kategori: 'ana yemek', porsiyon: '3 Kişilik', hazirlik_suresi_dk: 10, pisirme_suresi_dk: 20, zorluk: 'kolay', pisirme_yontemi: 'tava',
    malzemeler: [m('tavuk göğsü', 500, 'gr', 500, 825), m('sivri biber', 2, 'adet', 40, 8), m('domates', 2, 'adet', 240, 43), m('soğan', 1, 'adet', 110, 44), m('tuz', 1, 'çay kaşığı', 3, 0)],
    yapilis_adimlari: ['Tavukları soteleyin.', 'Sebzeleri ekleyip pişirin.'],
    toplam_kalori_kcal: 1020, porsiyon_basi_kalori_kcal: 340, porsiyon_basi_protein_g: 38, porsiyon_basi_karbonhidrat_g: 10, porsiyon_basi_yag_g: 15 },
  { tarif_adi: 'Fırında Makarna', kategori: 'ana yemek', porsiyon: '6 Kişilik', hazirlik_suresi_dk: 15, pisirme_suresi_dk: 30, zorluk: 'orta', pisirme_yontemi: 'fırın',
    malzemeler: [m('makarna', 500, 'gr', 500, 1855), m('süt', 500, 'ml', 515, 314), m('un', 2, 'yemek kaşığı', 20, 73), m('kaşar peyniri', 150, 'gr', 150, 555), m('tereyağı', 2, 'yemek kaşığı', 30, 215)],
    yapilis_adimlari: ['Makarnayı haşlayın.', 'Beşamel hazırlayın.', 'Kaşarla fırınlayın.'],
    toplam_kalori_kcal: 3120, porsiyon_basi_kalori_kcal: 520, porsiyon_basi_protein_g: 20, porsiyon_basi_karbonhidrat_g: 65, porsiyon_basi_yag_g: 20 },
  { tarif_adi: 'Nohutlu Kinoa Salatası', kategori: 'salata', porsiyon: '3 Kişilik', hazirlik_suresi_dk: 15, pisirme_suresi_dk: 15, zorluk: 'kolay', pisirme_yontemi: 'haşlama',
    malzemeler: [m('kinoa', 1, 'su bardağı', 170, 626), m('nohut', 1, 'su bardağı', 160, 262), m('salatalık', 1, 'adet', 150, 23), m('domates', 1, 'adet', 120, 22), m('limon', 1, 'adet', 60, 17)],
    yapilis_adimlari: ['Kinoayı haşlayın.', 'Sebzeleri doğrayıp karıştırın.'],
    toplam_kalori_kcal: 930, porsiyon_basi_kalori_kcal: 310, porsiyon_basi_protein_g: 12, porsiyon_basi_karbonhidrat_g: 45, porsiyon_basi_yag_g: 8 },
  { tarif_adi: 'Fıstıklı Yulaf Kasesi', kategori: 'kahvaltı', porsiyon: '1 Kişilik', hazirlik_suresi_dk: 5, pisirme_suresi_dk: 5, zorluk: 'kolay', pisirme_yontemi: 'tencere',
    malzemeler: [m('yulaf', 60, 'gr', 60, 233), m('süt', 200, 'ml', 206, 126), m('muz', 1, 'adet', 120, 107), m('fıstık ezmesi', 1, 'yemek kaşığı', 16, 94)],
    yapilis_adimlari: ['Yulafı sütle pişirin.', 'Muz ve fıstık ezmesi ekleyin.'],
    toplam_kalori_kcal: 450, porsiyon_basi_kalori_kcal: 450, porsiyon_basi_protein_g: 16, porsiyon_basi_karbonhidrat_g: 60, porsiyon_basi_yag_g: 16 },
  { tarif_adi: 'Izgara Somon', kategori: 'ana yemek', porsiyon: '1 Kişilik', hazirlik_suresi_dk: 5, pisirme_suresi_dk: 15, zorluk: 'kolay', pisirme_yontemi: 'ızgara',
    malzemeler: [m('somon', 200, 'gr', 200, 416), m('brokoli', 200, 'gr', 200, 68), m('limon', 1, 'adet', 60, 17), m('zeytinyağı', 1, 'tatlı kaşığı', 5, 44)],
    yapilis_adimlari: ['Somonu ızgarada pişirin.', 'Brokoliyi buharda haşlayın.'],
    toplam_kalori_kcal: 480, porsiyon_basi_kalori_kcal: 480, porsiyon_basi_protein_g: 42, porsiyon_basi_karbonhidrat_g: 10, porsiyon_basi_yag_g: 30 },
  { tarif_adi: 'Zeytinyağlı Taze Fasulye', kategori: 'ana yemek', porsiyon: '4 Kişilik', hazirlik_suresi_dk: 15, pisirme_suresi_dk: 35, zorluk: 'kolay', pisirme_yontemi: 'tencere',
    malzemeler: [m('taze fasulye', 500, 'gr', 500, 155), m('domates', 2, 'adet', 240, 43), m('soğan', 1, 'adet', 110, 44), m('zeytinyağı', 3, 'yemek kaşığı', 39, 345), m('tuz', 1, 'çay kaşığı', 3, 0)],
    yapilis_adimlari: ['Soğanı kavurun.', 'Fasulye ve domatesi ekleyin.', 'Kısık ateşte pişirin.'],
    toplam_kalori_kcal: 720, porsiyon_basi_kalori_kcal: 180, porsiyon_basi_protein_g: 4, porsiyon_basi_karbonhidrat_g: 18, porsiyon_basi_yag_g: 10 },
];

const tags = new Map([
  ['Menemen', { diet_type: 'vejetaryen', meal_type: 'kahvalti', allergens: 'yumurta' }],
  ['Mercimek Çorbası', { diet_type: 'vegan', meal_type: 'ogle_aksam', allergens: 'yok' }],
  ['Tavuk Sote', { diet_type: 'etli', meal_type: 'ogle_aksam', allergens: 'yok' }],
  ['Fırında Makarna', { diet_type: 'vejetaryen', meal_type: 'ogle_aksam', allergens: 'gluten, sut' }],
  ['Nohutlu Kinoa Salatası', { diet_type: 'vegan', meal_type: 'ara_ogun', allergens: 'yok' }],
  ['Fıstıklı Yulaf Kasesi', { diet_type: 'vejetaryen', meal_type: 'kahvalti', allergens: 'gluten, kuruyemis, sut' }],
  ['Izgara Somon', { diet_type: 'pesketaryen', meal_type: 'ogle_aksam', allergens: 'deniz_urunu' }],
  ['Zeytinyağlı Taze Fasulye', { diet_type: 'vegan', meal_type: 'ogle_aksam', allergens: 'yok' }],
]);

module.exports = { recipes, tags };
