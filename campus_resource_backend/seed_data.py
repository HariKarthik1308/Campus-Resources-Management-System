
import os
import django
import random
from datetime import date, timedelta

# Set up Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "campus_resource_backend.settings")
django.setup()

from users.models import User
from resources.models import Resource
from bookings.models import Booking

def seed_data():
    print("Seeding data...")

    # Clear existing data
    Booking.objects.all().delete()
    Resource.objects.all().delete()
    User.objects.all().delete()

    # Create Users
    print("Creating users...")
    admin_user = User.objects.create_superuser(
        email="admin@example.com",
        name="Admin User",
        phone="1234567890",
        password="password123"
    )

    staff_user = User.objects.create_user(
        email="staff@example.com",
        name="Staff Member",
        phone="0987654321",
        password="password123",
        role="STAFF"
    )

    student_user = User.objects.create_user(
        email="student@example.com",
        name="John Doe",
        phone="1122334455",
        password="password123",
        role="STUDENT"
    )
    
    student_user2 = User.objects.create_user(
        email="alice@example.com",
        name="Alice Smith",
        phone="5566778899",
        password="password123",
        role="STUDENT"
    )


    # Create Resources
    print("Creating resources...")
    resources = [
        Resource(name="Computer Lab 1", type="LAB", capacity=30, status="AVAILABLE"),
        Resource(name="Chemistry Lab", type="LAB", capacity=25, status="AVAILABLE"),
        Resource(name="Lecture Hall A", type="CLASSROOM", capacity=100, status="AVAILABLE"),
        Resource(name="Conference Room", type="EVENT_HALL", capacity=50, status="AVAILABLE"),
        Resource(name="Main Auditorium", type="AUDITORIUM", capacity=500, status="AVAILABLE"),
    ]
    Resource.objects.bulk_create(resources)
    
    all_resources = list(Resource.objects.all())

    # Create Bookings
    print("Creating bookings...")
    today = date.today()
    
    bookings = [
        Booking(
            user=student_user,
            resource=all_resources[0], # Lab 1
            booking_date=today + timedelta(days=1),
            time_slot="09:00-11:00",
            status="PENDING"
        ),
        Booking(
            user=student_user2,
            resource=all_resources[2], # Lecture Hall A
            booking_date=today + timedelta(days=2),
            time_slot="14:00-16:00",
            status="APPROVED"
        ),
        Booking(
            user=staff_user,
            resource=all_resources[3], # Conference Room
            booking_date=today + timedelta(days=3),
            time_slot="10:00-12:00",
            status="PENDING"
        ),
    ]
    Booking.objects.bulk_create(bookings)
    
    print("Data seeding completed!")
    print(f"Created {User.objects.count()} users")
    print(f"Created {Resource.objects.count()} resources")
    print(f"Created {Booking.objects.count()} bookings")

if __name__ == "__main__":
    seed_data()
