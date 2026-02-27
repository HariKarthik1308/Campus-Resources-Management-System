from rest_framework import serializers, status
from rest_framework.exceptions import APIException
from .models import Booking

class ConflictException(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = 'This time slot is already booked. Please choose another time.'
    default_code = 'conflict'

class BookingSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    resource_name = serializers.CharField(source='resource.name', read_only=True)

    class Meta:
        model = Booking
        fields = ['id', 'user', 'user_name', 'resource', 'resource_name', 'booking_date', 'time_slot', 'status', 'created_at']
        read_only_fields = ['created_at', 'status']  # Status is managed via specific endpoints usually, or allow patch?

    def validate(self, data):
        # Extract fields. If partial update, use existing instance data if missing in data
        resource = data.get('resource')
        booking_date = data.get('booking_date')
        time_slot = data.get('time_slot')

        # If update (self.instance is set), fill in missing fields from instance
        if self.instance:
            resource = resource or self.instance.resource
            booking_date = booking_date or self.instance.booking_date
            time_slot = time_slot or self.instance.time_slot
        
        # Check conflict
        # Condition: Same resource, Same booking_date, Same time_slot AND status PENDING or APPROVED
        conflicts = Booking.objects.filter(
            resource=resource,
            booking_date=booking_date,
            time_slot=time_slot,
            status__in=['PENDING', 'APPROVED']
        )

        if self.instance:
            conflicts = conflicts.exclude(pk=self.instance.pk)
        
        if conflicts.exists():
            raise ConflictException()
        
        return data
