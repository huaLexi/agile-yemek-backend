-- user_preferences — ekip şeması (database/user_preferences.sql) ile birebir aynı.
-- Backend'in eklediği gender / activity_level sütunları: backend-additions.sql
CREATE TABLE IF NOT EXISTS user_preferences (
    preference_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    age INT DEFAULT NULL,
    height_cm DECIMAL(5,1) DEFAULT NULL,
    weight_kg DECIMAL(5,1) DEFAULT NULL,
    daily_calorie_goal INT DEFAULT 2000,
    diet_type ENUM('hepsi', 'etli', 'vejetaryen', 'vegan', 'pesketaryen') DEFAULT 'hepsi',
    allergies VARCHAR(255) DEFAULT NULL COMMENT 'Virgulle ayrilmis alerjen kodlari: gluten,sut,yumurta,kuruyemis,susam,deniz_urunu,soya,hardal',
    disliked_ingredients TEXT DEFAULT NULL COMMENT 'Virgulle ayrilmis istenmeyen malzeme adlari',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
