-- meal_records + v_daily_calorie_summary — ekip şeması (database/meal_records.sql) ile birebir aynı
CREATE TABLE IF NOT EXISTS meal_records (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recipe_id INT DEFAULT NULL,
    custom_meal_name VARCHAR(255) DEFAULT NULL COMMENT 'Veritabaninda olmayan ozel yemek adi (recipe_id NULL ise)',
    meal_type ENUM('kahvalti', 'ogle', 'aksam', 'ara_ogun') NOT NULL,
    portion_multiplier DECIMAL(4,2) NOT NULL DEFAULT 1.00 COMMENT 'Ornegin 0.5, 1.0, 1.5, 2.0 porsiyon',
    calories_kcal INT NOT NULL DEFAULT 0,
    protein_g DECIMAL(6,1) DEFAULT 0.0,
    carbs_g DECIMAL(6,1) DEFAULT 0.0,
    fat_g DECIMAL(6,1) DEFAULT 0.0,
    consumed_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_meal_user_date (user_id, consumed_date),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW v_daily_calorie_summary AS
SELECT
    m.user_id,
    m.consumed_date,
    COUNT(*) AS meal_count,
    SUM(m.calories_kcal) AS total_calories_kcal,
    ROUND(SUM(m.protein_g), 1) AS total_protein_g,
    ROUND(SUM(m.carbs_g), 1) AS total_carbs_g,
    ROUND(SUM(m.fat_g), 1) AS total_fat_g,
    COALESCE(up.daily_calorie_goal, 2000) AS daily_calorie_goal,
    COALESCE(up.daily_calorie_goal, 2000) - SUM(m.calories_kcal) AS remaining_calories_kcal
FROM meal_records m
LEFT JOIN user_preferences up ON m.user_id = up.user_id
GROUP BY m.user_id, m.consumed_date, up.daily_calorie_goal;
