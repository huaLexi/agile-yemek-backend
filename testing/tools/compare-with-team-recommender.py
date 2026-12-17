# Ekip Python öneri motoru (scripts/recommender.py) ile Node API sonuçlarını karşılaştırır.
# Kullanım: API çalışırken (ekip verisi içe aktarılmış)  python3 compare-with-team-recommender.py <ekip-repo-klasörü>
import json, sys, urllib.request
repo = sys.argv[1]
sys.path.insert(0, repo + '/scripts')
from recommender import RecipeRecommender
eng = RecipeRecommender(repo + '/data/recipes_with_calories.json')
cases = json.load(open(repo + '/data/recommender_test_cases.json', encoding='utf-8'))
MAP = {'user_ingredients':'availableIngredients','diet_type':'dietType','excluded_allergens':'allergies','disliked_ingredients':'excludedIngredients',
       'category':'category','meal_type':'mealType','difficulty':'difficulty','max_cook_time':'maxCookTime','max_prep_time':'maxPrepTime',
       'cooking_method':'cookingMethod','min_calories':'minCalories','max_calories':'maxCalories','min_match':'minMatch','top_k':'limit'}
ok = 0
for tc in cases:
    inp = tc['inputs']
    py = [r['tarif_adi'] for r in eng.recommend(**inp)]
    body = {MAP[k]: v for k, v in inp.items() if k in MAP}
    unmapped = [k for k in inp if k not in MAP]
    if not inp.get('user_ingredients'):
        body.pop('availableIngredients', None)
    req = urllib.request.Request('http://localhost:3000/api/recommendations', data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    try:
        res = json.load(urllib.request.urlopen(req))
        js = [r['title'] for r in res['data']['recipes']]
    except urllib.error.HTTPError as e:
        js = 'HTTP %d %s' % (e.code, e.read().decode()[:200])
    same = py == js
    ok += same
    print(tc['id'], 'AYNI' if same else 'FARKLI', 'py=%d' % len(py), 'node=%s' % (len(js) if isinstance(js, list) else js), unmapped or '')
    if not same:
        print('   py  :', py[:6]); print('   node:', js[:6] if isinstance(js, list) else js)
print('%d/%d' % (ok, len(cases)))
