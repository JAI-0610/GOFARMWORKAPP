"""
Go Farm Work - Seed data for Karnataka
"""
from datetime import datetime, timezone

KARNATAKA_DISTRICTS = [
    {
        "name": "Bengaluru Urban",
        "taluks": [
            {"name": "Bengaluru North", "villages": ["Yelahanka", "Hebbal", "Jakkur"]},
            {"name": "Bengaluru South", "villages": ["Kanakapura Road", "Jayanagar", "JP Nagar"]},
            {"name": "Bengaluru East", "villages": ["Whitefield", "KR Puram", "Mahadevapura"]},
        ],
    },
    {
        "name": "Mysuru",
        "taluks": [
            {"name": "Mysuru", "villages": ["Srirangapatna", "Nanjangud", "Bogadi"]},
            {"name": "Hunsur", "villages": ["Bilikere", "Hanagodu", "Ravandur"]},
            {"name": "K.R. Nagar", "villages": ["Saligrama", "Mirle", "Hosahalli"]},
        ],
    },
    {
        "name": "Mandya",
        "taluks": [
            {"name": "Mandya", "villages": ["Keragodu", "Duddagere", "Halagur"]},
            {"name": "Maddur", "villages": ["Shivapura", "Koppa", "Basaralu"]},
            {"name": "Malavalli", "villages": ["Kirugavalu", "Halaguru", "Shivanasamudra"]},
        ],
    },
    {
        "name": "Tumakuru",
        "taluks": [
            {"name": "Tumakuru", "villages": ["Gubbi", "Hebbur", "Kora"]},
            {"name": "Tiptur", "villages": ["Nonavinakere", "Banasandra", "Maralahalli"]},
            {"name": "Sira", "villages": ["Kallambella", "Hulikunte", "Madalur"]},
        ],
    },
    {
        "name": "Hassan",
        "taluks": [
            {"name": "Hassan", "villages": ["Shantigrama", "Kattaya", "Dudda"]},
            {"name": "Channarayapatna", "villages": ["Shravanabelagola", "Nuggehalli", "Hirisave"]},
            {"name": "Arsikere", "villages": ["Banavara", "Javagallu", "Gandasi"]},
        ],
    },
    {
        "name": "Belagavi",
        "taluks": [
            {"name": "Belagavi", "villages": ["Hudli", "Kakati", "Uchagaon"]},
            {"name": "Bailhongal", "villages": ["Sampagaon", "Rayabag", "Amatur"]},
            {"name": "Saundatti", "villages": ["Yaragatti", "Munvalli", "Navalgund"]},
        ],
    },
    {
        "name": "Dharwad",
        "taluks": [
            {"name": "Dharwad", "villages": ["Garag", "Narendra", "Kalaghatagi"]},
            {"name": "Hubli", "villages": ["Adaragunchi", "Kusugal", "Nulavi"]},
        ],
    },
    {
        "name": "Davanagere",
        "taluks": [
            {"name": "Davanagere", "villages": ["Anaji", "Kakkaragolla", "Kundwad"]},
            {"name": "Harihara", "villages": ["Banuvalli", "Kondajji", "Malebennur"]},
        ],
    },
    {
        "name": "Ballari",
        "taluks": [
            {"name": "Ballari", "villages": ["Moka", "Kurugodu", "Sanapura"]},
            {"name": "Hospet", "villages": ["Kamalapur", "Mariyammanahalli", "Mundargi"]},
        ],
    },
    {
        "name": "Shivamogga",
        "taluks": [
            {"name": "Shivamogga", "villages": ["Ayanur", "Kumsi", "Holalur"]},
            {"name": "Bhadravathi", "villages": ["Holehonnur", "Arasalu", "Nidige"]},
        ],
    },
]

JOB_CATEGORIES = [
    {"id": "land_preparation", "name": "Land Preparation", "icon": "tractor"},
    {"id": "sowing", "name": "Sowing", "icon": "sprout"},
    {"id": "transplanting", "name": "Transplanting", "icon": "sprout"},
    {"id": "harvesting", "name": "Harvesting", "icon": "wheat"},
    {"id": "sugarcane_cutting", "name": "Sugarcane Cutting", "icon": "scissors"},
    {"id": "coconut_climbing", "name": "Coconut Climbing", "icon": "tree-palm"},
    {"id": "weeding", "name": "Weeding", "icon": "leaf"},
    {"id": "pruning", "name": "Pruning", "icon": "scissors"},
    {"id": "fencing", "name": "Fencing", "icon": "fence"},
    {"id": "irrigation_setup", "name": "Irrigation Setup", "icon": "droplets"},
    {"id": "drip_maintenance", "name": "Drip Maintenance", "icon": "droplet"},
    {"id": "borewell_support", "name": "Borewell Support", "icon": "waves"},
    {"id": "pesticide_spraying", "name": "Pesticide Spraying", "icon": "spray-can"},
    {"id": "fertilizer_application", "name": "Fertilizer Application", "icon": "flask-conical"},
    {"id": "drone_spraying", "name": "Drone Spraying", "icon": "plane"},
    {"id": "tractor_services", "name": "Tractor Services", "icon": "tractor"},
    {"id": "rotavator_services", "name": "Rotavator/Tiller", "icon": "cog"},
    {"id": "harvester_services", "name": "Harvester Services", "icon": "truck"},
    {"id": "orchard_work", "name": "Orchard Work", "icon": "apple"},
    {"id": "plantation_maintenance", "name": "Plantation Maintenance", "icon": "trees"},
    {"id": "dairy_support", "name": "Dairy Support", "icon": "milk"},
    {"id": "poultry_support", "name": "Poultry Support", "icon": "bird"},
    {"id": "warehouse_loading", "name": "Warehouse/Loading", "icon": "package"},
    {"id": "farm_transport", "name": "Farm Transport", "icon": "truck"},
    {"id": "soil_testing", "name": "Soil Testing", "icon": "test-tube"},
    {"id": "agri_advisory", "name": "Agri Advisory", "icon": "book-open"},
    {"id": "organic_farming", "name": "Organic Farming", "icon": "leaf"},
    {"id": "nursery_work", "name": "Nursery Work", "icon": "flower"},
    {"id": "machinery_maintenance", "name": "Machinery Maintenance", "icon": "wrench"},
]

CROPS = [
    "Rice/Paddy", "Ragi", "Jowar", "Maize", "Wheat", "Pulses (Toor/Chana)",
    "Sugarcane", "Cotton", "Groundnut", "Sunflower", "Soybean",
    "Coconut", "Arecanut", "Coffee", "Tea", "Cardamom", "Pepper",
    "Banana", "Mango", "Pomegranate", "Grapes", "Tomato", "Onion",
    "Potato", "Chilli", "Turmeric", "Ginger", "Mulberry (Silk)",
]

SKILLS = [
    "Plowing", "Sowing by hand", "Tractor driving", "Harvester operation",
    "Sugarcane cutting", "Coconut climbing", "Tree pruning", "Drip system setup",
    "Borewell/pump repair", "Pesticide spraying", "Drone piloting",
    "Cattle handling", "Milking", "Poultry feeding", "Fencing",
    "Loading/unloading", "Truck driving", "Organic composting", "Nursery care",
]


async def seed_database(db):
    """Idempotent seed. Creates reference data if missing."""
    # Districts/taluks/villages
    if await db.districts.count_documents({}) == 0:
        for d_idx, d in enumerate(KARNATAKA_DISTRICTS):
            district_id = f"dist_{d_idx+1:02d}"
            await db.districts.insert_one({"district_id": district_id, "name": d["name"], "state": "Karnataka"})
            for t_idx, t in enumerate(d["taluks"]):
                taluk_id = f"{district_id}_tal_{t_idx+1:02d}"
                await db.taluks.insert_one({
                    "taluk_id": taluk_id, "district_id": district_id, "name": t["name"],
                })
                for v_idx, v in enumerate(t["villages"]):
                    village_id = f"{taluk_id}_vil_{v_idx+1:02d}"
                    await db.villages.insert_one({
                        "village_id": village_id, "taluk_id": taluk_id,
                        "district_id": district_id, "name": v,
                    })
    # Categories
    if await db.job_categories.count_documents({}) == 0:
        for c in JOB_CATEGORIES:
            await db.job_categories.insert_one(c)
    # Crops
    if await db.crops.count_documents({}) == 0:
        for i, crop in enumerate(CROPS):
            await db.crops.insert_one({"crop_id": f"crop_{i+1:03d}", "name": crop})
    # Skills
    if await db.skills.count_documents({}) == 0:
        for i, skill in enumerate(SKILLS):
            await db.skills.insert_one({"skill_id": f"skill_{i+1:03d}", "name": skill})

    # Indexes
    await db.users.create_index("user_id", unique=True)
    await db.users.create_index("email", sparse=True)
    await db.user_sessions.create_index("session_token", unique=True)
    await db.user_sessions.create_index("user_id")
    await db.jobs.create_index("job_id", unique=True)
    await db.jobs.create_index("owner_user_id")
    await db.jobs.create_index("status")
    await db.proposals.create_index("proposal_id", unique=True)
    await db.proposals.create_index("job_id")
    await db.proposals.create_index("partner_user_id")
    await db.contracts.create_index("contract_id", unique=True)
    await db.messages.create_index([("thread_id", 1), ("created_at", 1)])
    await db.notifications.create_index([("user_id", 1), ("created_at", -1)])

    # Seed a demo admin account (if env flag)
    admin_email = "admin@gofarmwork.in"
    existing_admin = await db.users.find_one({"email": admin_email}, {"_id": 0})
    if not existing_admin:
        from auth import hash_password, new_user_id
        await db.users.insert_one({
            "user_id": new_user_id(),
            "email": admin_email,
            "password_hash": hash_password("Admin@123"),
            "full_name": "Go Farm Work Admin",
            "role": "admin",
            "auth_provider": "email",
            "preferred_language": "en",
            "onboarded": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
