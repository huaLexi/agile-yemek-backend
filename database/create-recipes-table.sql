-- Tarif tabloları — ekip şeması (schema.sql #1-#4) ile birebir aynı.
-- Backend'in eklediği diet_type / meal_type / allergens sütunları: backend-additions.sql

CREATE TABLE IF NOT EXISTS recipes (
    recipe_id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    prep_time_minutes INT DEFAULT 15,
    cook_time_minutes INT DEFAULT 25,
    servings VARCHAR(100) DEFAULT '4 Kişilik',
    difficulty VARCHAR(50) DEFAULT 'orta',
    cooking_method VARCHAR(100) DEFAULT 'Genel',
    total_calories INT DEFAULT 0,
    calories_per_serving INT DEFAULT 0,
    protein_g DECIMAL(6,1) DEFAULT 0.0,
    carbs_g DECIMAL(6,1) DEFAULT 0.0,
    fat_g DECIMAL(6,1) DEFAULT 0.0,
    instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredients (
    ingredient_id INT AUTO_INCREMENT PRIMARY KEY,
    ingredient_name VARCHAR(150) NOT NULL UNIQUE,
    category VARCHAR(100) DEFAULT 'Temel Gıda'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredient_nutrition (
    nutrition_id INT AUTO_INCREMENT PRIMARY KEY,
    ingredient_id INT NOT NULL UNIQUE,
    kcal_per_100g DECIMAL(6,1) NOT NULL DEFAULT 0.0,
    protein_g DECIMAL(5,1) DEFAULT 0.0,
    carb_g DECIMAL(5,1) DEFAULT 0.0,
    fat_g DECIMAL(5,1) DEFAULT 0.0,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(ingredient_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS recipe_ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    unit_amount VARCHAR(100),
    estimated_grams DECIMAL(7,1) DEFAULT NULL,
    calories_kcal DECIMAL(7,1) DEFAULT NULL,
    FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(ingredient_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
