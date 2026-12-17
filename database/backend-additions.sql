-- Backend'in ekip şemasına eklediği sütunlar ve indeksler.
-- Neden: Alerjen, beslenme türü ve öğün türü şu an sadece CSV dosyalarında (data/final-dataset/recipes-final.csv).
-- Veritabanında olmadıkça backend bunlara göre filtreleyemez.
-- Her ifade ayrı çalıştırılır; sütun/indeks zaten varsa (1060/1061 hatası) atlanır (scripts/db-setup.js).
-- Veri ekibi bu sütunları kendi schema.sql dosyasına alırsa bu dosya boşaltılabilir.

-- recipes: etiketler (değerler recipes-final.csv ile aynı)
ALTER TABLE recipes ADD COLUMN diet_type VARCHAR(20) DEFAULT NULL COMMENT 'etli, vejetaryen, vegan, pesketaryen';
ALTER TABLE recipes ADD COLUMN meal_type VARCHAR(20) DEFAULT NULL COMMENT 'kahvalti, ogle_aksam, ara_ogun';
ALTER TABLE recipes ADD COLUMN allergens VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Virgulle ayrilmis, bosluksuz: gluten,sut,... (alerjen yoksa bos)';
ALTER TABLE recipes ADD INDEX idx_recipes_diet (diet_type);
ALTER TABLE recipes ADD INDEX idx_recipes_kcal (calories_per_serving);
ALTER TABLE recipes ADD INDEX idx_recipes_name (recipe_name);
ALTER TABLE recipe_ingredients ADD INDEX idx_ri_recipe (recipe_id, ingredient_id);

-- user_preferences: BMR/TDEE hesabı için gerekli iki alan
ALTER TABLE user_preferences ADD COLUMN gender ENUM('kadin', 'erkek') DEFAULT NULL;
ALTER TABLE user_preferences ADD COLUMN activity_level ENUM('sedanter', 'hafif', 'orta', 'yuksek', 'cok_yuksek') DEFAULT NULL;

-- revoked_tokens: çıkış yapılan (iptal edilen) JWT'ler. POST /api/auth/logout buraya yazar,
-- auth middleware her istekte kontrol eder. Süresi dolan kayıtlar çıkış sırasında silinir.
CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti CHAR(36) NOT NULL PRIMARY KEY,
    user_id INT NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_revoked_expires (expires_at),
    CONSTRAINT fk_revoked_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
