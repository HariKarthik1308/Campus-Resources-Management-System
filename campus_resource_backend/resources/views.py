from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.response import Response
from bookings.models import Booking
from .models import Resource
from .serializers import ResourceSerializer

class ResourceViewSet(viewsets.ModelViewSet):
    queryset = Resource.objects.all()
    serializer_class = ResourceSerializer

    def destroy(self, request, *args, **kwargs):
        resource = self.get_object()
        # comprehensive active booking check: status in PENDING/APPROVED and date >= today
        # If past bookings shouldn't block, add booking_date__gte check.
        # Given "active booking", implies current/future relevance.
        today = timezone.now().date()
        if Booking.objects.filter(
            resource=resource, 
            status__in=['PENDING', 'APPROVED'],
            booking_date__gte=today
        ).exists():
            return Response(
                {"error": "Cannot delete active resource with future bookings."},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().destroy(request, *args, **kwargs)
