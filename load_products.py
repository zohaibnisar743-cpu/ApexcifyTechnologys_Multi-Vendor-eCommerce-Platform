import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'nexus_backend.settings')
django.setup()

from api.models import Product, User

def load_data():
    # 1. Create a dummy vendor/admin user if one doesn't exist
    user, created = User.objects.get_or_create(
        username='admin@nexus.com',
        email='admin@nexus.com',
        defaults={'role': 'admin', 'name': 'Admin User'}
    )
    if created:
        user.set_password('adminpass')
        user.save()
        print("Created admin user: admin@nexus.com (password: adminpass)")

    # 2. Data from data.js
    products = [
        {
            "id": 1,
            "name": "NEXUS Pro NC Headphones",
            "price": 299.99,
            "category": "audio",
            "image": "assets/images/headphones.png",
            "description": "Premium over-ear noise-cancelling wireless headphones with 40-hour battery life."
        },
        {
            "id": 2,
            "name": "NEXUS Chronos Smartwatch",
            "price": 199.99,
            "category": "wearables",
            "image": "assets/images/smartwatch.png",
            "description": "High-end modern smartwatch with advanced health tracking and sleek metallic face."
        },
        {
            "id": 3,
            "name": "NEXUS Apex Mechanical Keyboard",
            "price": 149.99,
            "category": "accessories",
            "image": "assets/images/keyboard.png",
            "description": "Premium mechanical gaming keyboard with customizable RGB backlighting."
        },
        {
            "id": 4,
            "name": "NEXUS Precision Mouse",
            "price": 79.99,
            "category": "accessories",
            "image": "assets/images/mouse.png",
            "description": "Ergonomic wireless gaming mouse in matte black with ultra-low latency."
        },
        {
            "id": 5,
            "name": "NEXUS SoundCylinder Portable",
            "price": 129.99,
            "category": "audio",
            "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=600&auto=format&fit=crop",
            "description": "Modern portable bluetooth speaker with deep bass and 360-degree sound."
        },
        {
            "id": 6,
            "name": "NEXUS Vision 4K Monitor",
            "price": 499.99,
            "category": "accessories",
            "image": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600&auto=format&fit=crop",
            "description": "Ultra-thin 27-inch 4K computer monitor with vibrant colors and zero bezels."
        }
    ]

    # 3. Insert into the database
    count = 0
    for p in products:
        obj, created_prod = Product.objects.get_or_create(
            name=p['name'],
            defaults={
                'price': p['price'],
                'category': p['category'],
                'image': p['image'],
                'description': p['description'],
                'vendor': user
            }
        )
        if created_prod:
            count += 1
            print(f"Added product: {p['name']}")
    
    print(f"\nSuccessfully loaded {count} new products into the database!")
    print(f"Total products in database: {Product.objects.count()}")

if __name__ == '__main__':
    load_data()
