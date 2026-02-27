from django.contrib import admin
from .models import Booking

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('user', 'resource', 'booking_date', 'time_slot', 'status')
    list_filter = ('status', 'booking_date')
