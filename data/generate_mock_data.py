import json
import random
from datetime import datetime, timedelta

random.seed(42)

BRANDS = ["Safari", "Skybags", "American Tourister", "VIP", "Aristocrat", "Nasher Miles"]

PRODUCTS = {
    "Safari": [
        {"name": "Safari Polycarbonate 55 cm Cabin Trolley", "category": "Cabin", "size": "Small", "mrp": 6999, "price": 3499},
        {"name": "Safari Polycarbonate 65 cm Check-in Trolley", "category": "Check-in", "size": "Medium", "mrp": 8999, "price": 4299},
        {"name": "Safari Polycarbonate 75 cm Large Trolley", "category": "Check-in", "size": "Large", "mrp": 10999, "price": 5499},
        {"name": "Safari Spinner 55 cm Hardside Cabin Bag", "category": "Cabin", "size": "Small", "mrp": 5999, "price": 2999},
        {"name": "Safari Trolley Bag Set of 3 (55+65+75 cm)", "category": "Set", "size": "Set", "mrp": 19999, "price": 9999},
        {"name": "Safari Airpro 68 cm Check-in Luggage", "category": "Check-in", "size": "Medium", "mrp": 7999, "price": 3799},
        {"name": "Safari Blaze 77 cm Large Check-in Trolley", "category": "Check-in", "size": "Large", "mrp": 11999, "price": 5999},
        {"name": "Safari 20 inch Cabin Trolley Bag", "category": "Cabin", "size": "Small", "mrp": 4999, "price": 2499},
        {"name": "Safari Polycarbonate Hardsided Spinner 4W 65cm", "category": "Check-in", "size": "Medium", "mrp": 9499, "price": 4699},
        {"name": "Safari Thorium 55 cm TSA Lock Cabin Trolley", "category": "Cabin", "size": "Small", "mrp": 7499, "price": 3999},
    ],
    "Skybags": [
        {"name": "Skybags Bingo 55 cm Cabin Trolley Bag", "category": "Cabin", "size": "Small", "mrp": 5999, "price": 2699},
        {"name": "Skybags Cardiff 68 cm Check-in Luggage", "category": "Check-in", "size": "Medium", "mrp": 7499, "price": 3299},
        {"name": "Skybags Simba 75 cm Large Trolley", "category": "Check-in", "size": "Large", "mrp": 9999, "price": 4499},
        {"name": "Skybags Trooper 55 cm Hardside Cabin Bag", "category": "Cabin", "size": "Small", "mrp": 6499, "price": 2999},
        {"name": "Skybags Mirage 67 cm Check-in Trolley", "category": "Check-in", "size": "Medium", "mrp": 8499, "price": 3799},
        {"name": "Skybags Strolley Set 2pc (55+68 cm)", "category": "Set", "size": "Set", "mrp": 13999, "price": 5999},
        {"name": "Skybags 79 cm Large Hardside Luggage", "category": "Check-in", "size": "Large", "mrp": 10499, "price": 4699},
        {"name": "Skybags Hexa Cabin Trolley 55 cm", "category": "Cabin", "size": "Small", "mrp": 5499, "price": 2499},
        {"name": "Skybags Rubic 4W 68 cm Check-in Bag", "category": "Check-in", "size": "Medium", "mrp": 7999, "price": 3599},
        {"name": "Skybags Stratos 77 cm XL Trolley Bag", "category": "Check-in", "size": "Large", "mrp": 11499, "price": 5199},
    ],
    "American Tourister": [
        {"name": "American Tourister Trolley Spinner 55 cm", "category": "Cabin", "size": "Small", "mrp": 9999, "price": 5499},
        {"name": "American Tourister Curio 68 cm Check-in Bag", "category": "Check-in", "size": "Medium", "mrp": 12999, "price": 6999},
        {"name": "American Tourister Linex 79 cm Large Trolley", "category": "Check-in", "size": "Large", "mrp": 15999, "price": 8499},
        {"name": "American Tourister Kamiliant 55 cm Hardside", "category": "Cabin", "size": "Small", "mrp": 8499, "price": 4799},
        {"name": "American Tourister Splash2 Spinner 67 cm", "category": "Check-in", "size": "Medium", "mrp": 11499, "price": 6299},
        {"name": "American Tourister Trigard Cabin 55 cm TSA", "category": "Cabin", "size": "Small", "mrp": 10499, "price": 5999},
        {"name": "American Tourister Visby 75 cm 4-Wheel Spinner", "category": "Check-in", "size": "Large", "mrp": 14999, "price": 7999},
        {"name": "American Tourister Houston Trolley 55 cm", "category": "Cabin", "size": "Small", "mrp": 7999, "price": 4499},
        {"name": "American Tourister Sundial 68 cm Medium Trolley", "category": "Check-in", "size": "Medium", "mrp": 13499, "price": 7299},
        {"name": "American Tourister Bomba Spinner 77 cm", "category": "Check-in", "size": "Large", "mrp": 16999, "price": 9499},
    ],
    "VIP": [
        {"name": "VIP Maestro 55 cm Trolley Bag", "category": "Cabin", "size": "Small", "mrp": 6499, "price": 3199},
        {"name": "VIP Alfa 65 cm Check-in Luggage", "category": "Check-in", "size": "Medium", "mrp": 8499, "price": 3999},
        {"name": "VIP Skybolt 75 cm Hardside Large Trolley", "category": "Check-in", "size": "Large", "mrp": 10999, "price": 5199},
        {"name": "VIP Superlite 55 cm 4-Wheel Cabin Bag", "category": "Cabin", "size": "Small", "mrp": 5999, "price": 2799},
        {"name": "VIP Verve 67 cm Check-in Trolley Bag", "category": "Check-in", "size": "Medium", "mrp": 9499, "price": 4499},
        {"name": "VIP Trolley Set 3pc Combo (55+65+75 cm)", "category": "Set", "size": "Set", "mrp": 18999, "price": 8999},
        {"name": "VIP Odyssey 79 cm XL Trolley Bag", "category": "Check-in", "size": "Large", "mrp": 11999, "price": 5699},
        {"name": "VIP Centaur 55 cm Polycarbonate Cabin Bag", "category": "Cabin", "size": "Small", "mrp": 7499, "price": 3699},
        {"name": "VIP Pentagon 68 cm Check-in Luggage TSA", "category": "Check-in", "size": "Medium", "mrp": 9999, "price": 4799},
        {"name": "VIP Turbo 77 cm Hardsided Spinner", "category": "Check-in", "size": "Large", "mrp": 12499, "price": 5999},
    ],
    "Aristocrat": [
        {"name": "Aristocrat Polycarbonate 55 cm Cabin Trolley", "category": "Cabin", "size": "Small", "mrp": 4999, "price": 1999},
        {"name": "Aristocrat Neon 68 cm Check-in Luggage", "category": "Check-in", "size": "Medium", "mrp": 6499, "price": 2699},
        {"name": "Aristocrat Large 77 cm Trolley Bag", "category": "Check-in", "size": "Large", "mrp": 7999, "price": 3199},
        {"name": "Aristocrat Entice 55 cm 4W Cabin Bag", "category": "Cabin", "size": "Small", "mrp": 4499, "price": 1799},
        {"name": "Aristocrat Strolley 65 cm Check-in Bag", "category": "Check-in", "size": "Medium", "mrp": 5999, "price": 2499},
        {"name": "Aristocrat Combo Set 2pc (55+65 cm)", "category": "Set", "size": "Set", "mrp": 9999, "price": 3999},
        {"name": "Aristocrat Matrix 75 cm Large Hardside Bag", "category": "Check-in", "size": "Large", "mrp": 8499, "price": 3499},
        {"name": "Aristocrat Stellar 20 inch Cabin Trolley", "category": "Cabin", "size": "Small", "mrp": 3999, "price": 1599},
        {"name": "Aristocrat Crux 67 cm Spinner Luggage", "category": "Check-in", "size": "Medium", "mrp": 6999, "price": 2799},
        {"name": "Aristocrat Zip 79 cm XL Check-in Trolley", "category": "Check-in", "size": "Large", "mrp": 8999, "price": 3699},
    ],
    "Nasher Miles": [
        {"name": "Nasher Miles London 55 cm Cabin Trolley", "category": "Cabin", "size": "Small", "mrp": 7999, "price": 3799},
        {"name": "Nasher Miles Paris 68 cm Check-in Luggage", "category": "Check-in", "size": "Medium", "mrp": 10999, "price": 4999},
        {"name": "Nasher Miles Dubai 77 cm Large Trolley", "category": "Check-in", "size": "Large", "mrp": 13999, "price": 6499},
        {"name": "Nasher Miles Amsterdam 55 cm Hardside Cabin", "category": "Cabin", "size": "Small", "mrp": 8499, "price": 4099},
        {"name": "Nasher Miles Barcelona 67 cm Check-in Bag", "category": "Check-in", "size": "Medium", "mrp": 11499, "price": 5499},
        {"name": "Nasher Miles Tokyo Set 2pc (55+68 cm)", "category": "Set", "size": "Set", "mrp": 19999, "price": 8999},
        {"name": "Nasher Miles Sydney 79 cm XL Spinner", "category": "Check-in", "size": "Large", "mrp": 14999, "price": 6999},
        {"name": "Nasher Miles Vienna 20 inch Cabin Trolley TSA", "category": "Cabin", "size": "Small", "mrp": 8999, "price": 4299},
        {"name": "Nasher Miles Rome 68 cm Polycarbonate 4W", "category": "Check-in", "size": "Medium", "mrp": 12499, "price": 5999},
        {"name": "Nasher Miles Berlin 75 cm Spinner Luggage", "category": "Check-in", "size": "Large", "mrp": 14499, "price": 6799},
    ],
}

REVIEW_TEMPLATES = {
    "Safari": {
        "positive": [
            "Very sturdy build quality, the polycarbonate shell is tough and handled airport rough handling well.",
            "Smooth 360-degree spinner wheels, glides effortlessly even on rough floors.",
            "Great value for the price, quality is comparable to international brands.",
            "TSA approved lock works perfectly, no issues at international airports.",
            "The zipper is robust and hasn't shown any wear after multiple trips.",
            "Lightweight despite the hard shell, helped me pack more within airline limits.",
            "The interior organization pockets are thoughtfully designed.",
            "Good capacity, fits a week's worth of clothes comfortably.",
            "Expandable feature is very useful for the return journey when I shop.",
            "The telescoping handle locks smoothly at multiple heights.",
        ],
        "negative": [
            "The handle wobbles slightly after extended use, seems like a minor quality control issue.",
            "Color faded after a few trips, not as vibrant as shown in the listing photos.",
            "One wheel started making a squeaking noise after 3 months of regular use.",
            "The combination lock is a bit stiff and hard to reset.",
            "Inner lining feels cheap compared to the outer shell quality.",
            "Got a small scratch on the first flight, the material isn't scratch resistant.",
            "The zipper pulls could be more robust, feel slightly flimsy.",
            "Slightly heavier than expected, leaving less room for clothes on strict airlines.",
        ],
        "aspects": {"wheels": 0.7, "handle": 0.6, "material": 0.8, "zipper": 0.65, "size": 0.75, "durability": 0.72}
    },
    "Skybags": {
        "positive": [
            "Stylish design, got a lot of compliments at the airport.",
            "The dual combination lock provides good security.",
            "Lightweight and easy to carry, perfect for short trips.",
            "Affordable price with decent quality for the budget segment.",
            "The spinner wheels are smooth and quiet.",
            "Interior has good pockets and a shoe bag which is handy.",
            "Fits in overhead cabin bin perfectly without any issues.",
            "The hard shell protects contents well, no dents from handling.",
            "Compact yet spacious, well-designed use of space.",
            "Vibrant color options, looks great on the baggage belt.",
        ],
        "negative": [
            "The zipper broke after just 5-6 trips, very disappointed.",
            "Handle height adjustment is limited, not ideal for tall people.",
            "One wheel came off after 8 months of use.",
            "The material shows scratches very easily, looks worn out quickly.",
            "The lock feels cheap and flimsy, not very secure.",
            "Lining inside started peeling after a few months.",
            "Not as durable as expected for the price, feel it won't last long.",
            "The expandable section doesn't close properly when fully expanded.",
            "Customer service was unhelpful when I reported the zipper issue.",
            "Feels okay for 1-2 trips but won't hold up for frequent travelers.",
        ],
        "aspects": {"wheels": 0.55, "handle": 0.5, "material": 0.5, "zipper": 0.35, "size": 0.7, "durability": 0.45}
    },
    "American Tourister": {
        "positive": [
            "Premium quality, worth every rupee spent.",
            "The polycarbonate shell is incredibly light yet very strong.",
            "Spinner wheels are buttery smooth, one of the best I've used.",
            "TSA lock is well-built and easy to use.",
            "Excellent build quality, feels like it'll last many years.",
            "The telescoping handle is very sturdy with no wobble.",
            "Stylish design that looks premium and professional.",
            "Warranty service is excellent, they replaced the wheel promptly.",
            "The expandable feature adds significant extra space.",
            "Glides beautifully even on uneven surfaces.",
        ],
        "negative": [
            "Expensive compared to Indian brands, tough to justify the price difference.",
            "The hard shell picked up small scratches even on the first trip.",
            "Slightly heavier than competitor products at the same price point.",
            "The inner divider could be more robust.",
            "Limited color options compared to budget brands.",
            "The zipper feels a bit stiff initially.",
        ],
        "aspects": {"wheels": 0.92, "handle": 0.9, "material": 0.85, "zipper": 0.82, "size": 0.8, "durability": 0.9}
    },
    "VIP": {
        "positive": [
            "Classic Indian brand, trusted quality for decades.",
            "Decent build quality at a reasonable price.",
            "Smooth wheels and sturdy handle.",
            "Good capacity and lightweight design.",
            "The brand has been reliable for our family for years.",
            "Reasonably priced with features comparable to premium brands.",
            "Holds up well to regular domestic travel.",
            "The combination lock is easy to use.",
            "Interior pockets are practical and well-placed.",
            "Lightweight with a spacious interior.",
        ],
        "negative": [
            "Quality has declined compared to older VIP bags I've owned.",
            "The spinner wheels are good but not as smooth as American Tourister.",
            "Handle started wobbling after moderate use.",
            "Zipper quality could be improved.",
            "The design looks a bit dated compared to newer brands.",
            "Inner lining feels cheap for the price they charge.",
            "One wheel developed a flat spot after airport use.",
            "The polycarbonate feels thinner than expected.",
        ],
        "aspects": {"wheels": 0.65, "handle": 0.6, "material": 0.62, "zipper": 0.6, "size": 0.72, "durability": 0.62}
    },
    "Aristocrat": {
        "positive": [
            "Best budget option available, great value for money.",
            "Surprisingly decent quality for the price.",
            "Works perfectly for occasional travel, good enough for the price.",
            "Light and easy to carry, good for short trips.",
            "Gets the job done without breaking the bank.",
            "Good enough for domestic travel.",
            "The lock works fine and is easy to use.",
            "Spacious for its size, fits more than expected.",
        ],
        "negative": [
            "Cheap zipper broke within 3 months of purchase.",
            "The wheels are very noisy and one stopped spinning freely.",
            "The plastic feels very thin and brittle, worried it'll crack.",
            "The handle extension mechanism feels very flimsy.",
            "The color started peeling after the first wash.",
            "Lining inside looks and feels like very cheap plastic.",
            "Not suitable for frequent travel, more of a one-time use product.",
            "The lock combination is difficult to change and reset.",
            "One wheel fell off during transit, very embarrassing.",
            "The frame bent slightly when over-packed.",
        ],
        "aspects": {"wheels": 0.35, "handle": 0.38, "material": 0.32, "zipper": 0.3, "size": 0.65, "durability": 0.3}
    },
    "Nasher Miles": [
        # different format below
    ],
}

NASHER_MILES_TEMPLATES = {
    "positive": [
        "Excellent build quality, comparable to international luxury brands.",
        "The spinner wheels are incredibly smooth, best I've ever experienced.",
        "Premium polycarbonate shell with beautiful finish, truly stands out.",
        "TSA locks are top-notch, easy to use and very secure.",
        "Fantastic carrying experience, the balance and weight distribution is perfect.",
        "The interior is thoughtfully organized with quality materials.",
        "Lightweight yet incredibly sturdy, flexes without cracking.",
        "Great warranty support, quick resolution to my minor issue.",
        "The telescoping handle is super smooth and locks perfectly at any height.",
        "Worth the premium price, noticeably better quality than mid-range brands.",
    ],
    "negative": [
        "Expensive for an Indian brand, though quality is very good.",
        "Limited availability in offline stores, mostly online only.",
        "The hard shell shows fingerprints easily, needs frequent wiping.",
        "Slightly heavy for its size compared to some international brands.",
        "The color options are limited for some sizes.",
        "Corner protectors could be more robust.",
    ],
    "aspects": {"wheels": 0.9, "handle": 0.88, "material": 0.87, "zipper": 0.85, "size": 0.82, "durability": 0.88}
}
REVIEW_TEMPLATES["Nasher Miles"] = NASHER_MILES_TEMPLATES

RATING_DISTRIBUTIONS = {
    "Safari":             [0.05, 0.08, 0.17, 0.38, 0.32],
    "Skybags":            [0.08, 0.12, 0.20, 0.35, 0.25],
    "American Tourister": [0.02, 0.04, 0.10, 0.32, 0.52],
    "VIP":                [0.06, 0.10, 0.18, 0.37, 0.29],
    "Aristocrat":         [0.14, 0.18, 0.22, 0.28, 0.18],
    "Nasher Miles":       [0.02, 0.03, 0.08, 0.28, 0.59],
}

def generate_rating(brand):
    dist = RATING_DISTRIBUTIONS[brand]
    r = random.random()
    cumulative = 0
    for i, p in enumerate(dist):
        cumulative += p
        if r <= cumulative:
            return i + 1
    return 5

def generate_review_text(brand, rating):
    templates = REVIEW_TEMPLATES[brand]
    if rating >= 4:
        base = random.choice(templates["positive"])
        if rating == 4 and random.random() < 0.4:
            minor = random.choice(templates["negative"])
            base += f" However, {minor.lower()}"
    elif rating == 3:
        pos = random.choice(templates["positive"])
        neg = random.choice(templates["negative"])
        base = f"{pos} On the flip side, {neg.lower()}"
    else:
        base = random.choice(templates["negative"])
        if rating == 2 and random.random() < 0.3:
            minor_pos = random.choice(templates["positive"])
            base += f" The only saving grace is that {minor_pos.lower()}"
    return base

def generate_review(brand, product_id, review_id):
    rating = generate_rating(brand)
    date = datetime.now() - timedelta(days=random.randint(1, 730))
    verified = random.random() < 0.82
    helpful_votes = random.randint(0, 47) if rating in [1, 2, 5] else random.randint(0, 15)
    titles = {
        5: ["Excellent purchase!", "Highly recommend!", "Best luggage ever!", "Superb quality!", "Worth every penny!", "Amazing product!"],
        4: ["Good buy", "Pretty satisfied", "Nice product", "Good value", "Decent quality", "Would recommend"],
        3: ["Average product", "Okay for the price", "Mixed feelings", "Decent but could be better", "Not bad, not great"],
        2: ["Disappointed", "Not worth it", "Expected better", "Quality issues", "Regret buying"],
        1: ["Terrible quality", "Complete waste of money", "Very disappointed", "Do not buy", "Broke within months"],
    }
    return {
        "review_id": f"R{review_id:06d}",
        "product_id": product_id,
        "brand": brand,
        "rating": rating,
        "title": random.choice(titles[rating]),
        "body": generate_review_text(brand, rating),
        "date": date.strftime("%Y-%m-%d"),
        "verified_purchase": verified,
        "helpful_votes": helpful_votes,
    }

def compute_aspect_scores(brand):
    base = REVIEW_TEMPLATES[brand]["aspects"]
    noise = {k: round(min(1.0, max(0.0, v + random.uniform(-0.05, 0.05))), 2) for k, v in base.items()}
    return noise

def build_dataset():
    products = []
    reviews = []
    product_counter = 1
    review_counter = 1

    for brand in BRANDS:
        brand_products = PRODUCTS[brand]
        for p in brand_products:
            pid = f"P{product_counter:04d}"
            discount_pct = round((p["mrp"] - p["price"]) / p["mrp"] * 100, 1)
            review_count = random.randint(180, 950)
            brand_reviews = [generate_review(brand, pid, review_counter + i) for i in range(review_count)]
            avg_rating = round(sum(r["rating"] for r in brand_reviews) / len(brand_reviews), 2)
            sentiment_score = round((avg_rating - 1) / 4, 2)

            product = {
                "product_id": pid,
                "brand": brand,
                "name": p["name"],
                "category": p["category"],
                "size": p["size"],
                "mrp": p["mrp"],
                "price": p["price"],
                "discount_pct": discount_pct,
                "avg_rating": avg_rating,
                "review_count": review_count,
                "sentiment_score": sentiment_score,
                "aspect_scores": compute_aspect_scores(brand),
            }
            products.append(product)
            reviews.extend(brand_reviews)
            review_counter += review_count
            product_counter += 1

    # Build brand summary
    brand_summaries = []
    for brand in BRANDS:
        bp = [p for p in products if p["brand"] == brand]
        br = [r for r in reviews if r["brand"] == brand]
        avg_price = round(sum(p["price"] for p in bp) / len(bp), 0)
        avg_mrp = round(sum(p["mrp"] for p in bp) / len(bp), 0)
        avg_discount = round(sum(p["discount_pct"] for p in bp) / len(bp), 1)
        avg_rating = round(sum(p["avg_rating"] for p in bp) / len(bp), 2)
        total_reviews = sum(p["review_count"] for p in bp)
        avg_sentiment = round(sum(p["sentiment_score"] for p in bp) / len(bp), 2)
        avg_aspects = {}
        for aspect in ["wheels", "handle", "material", "zipper", "size", "durability"]:
            avg_aspects[aspect] = round(sum(p["aspect_scores"][aspect] for p in bp) / len(bp), 2)
        
        pos_reviews = [r for r in br if r["rating"] >= 4]
        neg_reviews = [r for r in br if r["rating"] <= 2]

        top_pros = []
        top_cons = []
        templates = REVIEW_TEMPLATES[brand]
        for t in templates["positive"][:3]:
            top_pros.append(t[:80] + "..." if len(t) > 80 else t)
        for t in templates["negative"][:3]:
            top_cons.append(t[:80] + "..." if len(t) > 80 else t)

        price_band = "Premium" if avg_price > 5000 else ("Mid-range" if avg_price > 3000 else "Budget")

        brand_summaries.append({
            "brand": brand,
            "avg_price": avg_price,
            "avg_mrp": avg_mrp,
            "avg_discount_pct": avg_discount,
            "avg_rating": avg_rating,
            "total_products": len(bp),
            "total_reviews": total_reviews,
            "sentiment_score": avg_sentiment,
            "price_band": price_band,
            "aspect_scores": avg_aspects,
            "top_pros": top_pros,
            "top_cons": top_cons,
            "positive_review_pct": round(len(pos_reviews) / len(br) * 100, 1),
            "negative_review_pct": round(len(neg_reviews) / len(br) * 100, 1),
        })

    return {
        "brand_summaries": brand_summaries,
        "products": products,
        "reviews": reviews[:500],  # cap for file size, first 500
        "metadata": {
            "generated_at": datetime.now().isoformat(),
            "total_brands": len(BRANDS),
            "total_products": len(products),
            "total_reviews_sampled": min(500, len(reviews)),
            "note": "Mock data generated for internship assignment. Simulates realistic Amazon India luggage market data."
        }
    }

if __name__ == "__main__":
    data = build_dataset()
    with open("mock_data.json", "w") as f:
        json.dump(data, f, indent=2)
    print(f"Generated: {data['metadata']['total_brands']} brands, {data['metadata']['total_products']} products, {len(data['reviews'])} reviews (sampled)")
    print("Saved to mock_data.json")
