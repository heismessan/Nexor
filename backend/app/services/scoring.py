# from typing import dict as Dict

def calculate_score(product: dict) -> float:
    score = 0.0

    # Ventes (max 30 pts)
    sales = product.get("sales_count", 0)
    if sales >= 10000:   score += 30
    elif sales >= 5000:  score += 25
    elif sales >= 2000:  score += 20
    elif sales >= 1000:  score += 15
    elif sales >= 500:   score += 10
    elif sales >= 100:   score += 5

    # Tendance (max 25 pts)
    trend_pct = product.get("trend_pct", 0)
    if trend_pct >= 200:   score += 25
    elif trend_pct >= 100: score += 20
    elif trend_pct >= 50:  score += 15
    elif trend_pct >= 20:  score += 10
    elif trend_pct >= 0:   score += 5

    # Prix (max 20 pts — prix entre 10 et 50$ = meilleure marge)
    price = product.get("price", 0) or 0
    if 10 <= price <= 50:    score += 20
    elif 5 <= price <= 100:  score += 15
    elif price <= 200:       score += 10
    else:                    score += 5

    # Note (max 15 pts)
    rating = product.get("rating") or 0
    if rating >= 4.5:   score += 15
    elif rating >= 4.0: score += 12
    elif rating >= 3.5: score += 8
    elif rating >= 3.0: score += 4

    # Marge estimée (max 10 pts)
    margin = product.get("margin_estimate") or estimate_margin(price)
    if margin >= 60:   score += 10
    elif margin >= 40: score += 7
    elif margin >= 20: score += 4

    return round(min(score, 100), 1)


def estimate_margin(price: float) -> float:
    if not price or price <= 0:
        return 0.0
    if price <= 10:   return 70.0
    if price <= 20:   return 60.0
    if price <= 50:   return 50.0
    if price <= 100:  return 40.0
    if price <= 200:  return 30.0
    return 20.0