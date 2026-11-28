 
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Category,
    Product,
    Order,
    Reservation,
    Review,
    RestaurantSettings,
    Payment,
    ExperienceFeature,
)

from .serializers import (
    CategorySerializer,
    ProductSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    ReservationSerializer,
    ReviewSerializer,
    RestaurantSettingsSerializer,
    ExperienceFeatureSerializer,
)


# --------------------------------------------------
# CATEGORY
# --------------------------------------------------

class CategoryList(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


# --------------------------------------------------
# PRODUCTS
# --------------------------------------------------

class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Product.objects.filter(
            is_available=True
        ).select_related("category")

        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(name__icontains=search)

        return qs


 

# --------------------------------------------------
# CREATE ORDER
# --------------------------------------------------

class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderCreateSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        user = self.request.user

        serializer.save(
            customer=user if user.is_authenticated else None
        )

    def create(self, request, *args, **kwargs):
        # Validate incoming checkout data
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Create order and order items
        self.perform_create(serializer)

        # Return response using the read-only order serializer
        order = serializer.instance
        response_serializer = OrderSerializer(
            order,
            context=self.get_serializer_context()
        )

        headers = self.get_success_headers(response_serializer.data)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers
        )



# --------------------------------------------------
# ORDER DETAIL
# --------------------------------------------------

class OrderDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        order = get_object_or_404(
            Order.objects.prefetch_related("items"),
            pk=pk
        )

        return Response(OrderSerializer(order).data)


# --------------------------------------------------
# CREATE LOCAL MOCK PAYMENT
# --------------------------------------------------

class CreateQRPaymentView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, order_id):

        order = get_object_or_404(Order, pk=order_id)

        if order.payment_method != "razorpay":
            return Response(
                {"detail": "This order is not configured for online payment."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.payment_status == "paid":
            return Response(
                {"detail": "This order is already paid."},
                status=status.HTTP_409_CONFLICT
            )

        if order.total <= Decimal("0.00"):
            return Response(
                {"detail": "Invalid payment amount."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Reuse an existing pending demo payment when possible.
        payment = Payment.objects.filter(
            order=order,
            provider="mock",
            status="created"
        ).order_by("-created_at").first()

        if not payment:
            payment = Payment.objects.create(
                order=order,
                provider="mock",
                provider_order_id=f"MOCK_ORDER_{order.id}",
                amount=order.total,
                currency="INR",
                status="created",
                signature_verified=False
            )

        return Response(
            {
                "message": "Demo payment created successfully.",
                "demo_mode": True,
                "payment_id": payment.id,
                "provider": "mock",
                "provider_order_id": payment.provider_order_id,
                "amount": str(payment.amount),
                "currency": payment.currency,
                "status": payment.status,
                "order_id": order.id,
                "payment_options": [
                    "success",
                    "failed",
                    "cancelled"
                ],
                "notice": "This is a simulated payment. No real money is transferred."
            },
            status=status.HTTP_201_CREATED
        )


# --------------------------------------------------
# SIMULATE PAYMENT RESULT
# --------------------------------------------------

class DemoPaymentActionView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, payment_id):

        action = request.data.get("action")

        allowed_actions = ["success", "failed", "cancelled"]

        if action not in allowed_actions:
            return Response(
                {
                    "detail": "Invalid action.",
                    "allowed_actions": allowed_actions
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            payment = get_object_or_404(
                Payment.objects.select_for_update().select_related("order"),
                pk=payment_id,
                provider="mock"
            )

            order = payment.order

            if payment.status == "captured":
                return Response(
                    {
                        "detail": "Payment has already been completed.",
                        "payment_status": payment.status,
                        "order_id": order.id
                    },
                    status=status.HTTP_409_CONFLICT
                )

            if payment.status != "created":
                return Response(
                    {
                        "detail": "This payment is no longer pending. Create a new payment to retry.",
                        "payment_status": payment.status
                    },
                    status=status.HTTP_409_CONFLICT
                )

            if order.payment_status == "paid":
                return Response(
                    {"detail": "Order is already paid."},
                    status=status.HTTP_409_CONFLICT
                )

            if action == "success":

                payment.status = "captured"

                # This is a simulation, not real signature verification.
                payment.signature_verified = False

                payment.provider_payment_id = (
                    f"MOCK_PAYMENT_{payment.id}"
                )

                payment.save(
                    update_fields=[
                        "status",
                        "signature_verified",
                        "provider_payment_id",
                        "updated_at"
                    ]
                )

                order.payment_status = "paid"
                order.status = "confirmed"

                order.save(
                    update_fields=[
                        "payment_status",
                        "status"
                    ]
                )

                message = "Demo payment successful."

            elif action == "failed":

                payment.status = "failed"
                payment.save(
                    update_fields=["status", "updated_at"]
                )

                order.payment_status = "failed"
                order.save(update_fields=["payment_status"])

                message = "Demo payment failed."

            else:

                payment.status = "cancelled"
                payment.save(
                    update_fields=["status", "updated_at"]
                )

                order.payment_status = "failed"
                order.save(update_fields=["payment_status"])

                message = "Demo payment cancelled."

        return Response(
            {
                "message": message,
                "demo_mode": True,
                "payment_id": payment.id,
                "payment_status": payment.status,
                "order_id": order.id,
                "order_status": order.status,
                "order_payment_status": order.payment_status,
                "signature_verified": False
            },
            status=status.HTTP_200_OK
        )


# --------------------------------------------------
# PAYMENT STATUS
# --------------------------------------------------

class PaymentStatusView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, payment_id):

        payment = get_object_or_404(
            Payment.objects.select_related("order"),
            pk=payment_id
        )

        return Response(
            {
                "payment_id": payment.id,
                "provider": payment.provider,
                "status": payment.status,
                "order_id": payment.order_id,
                "order_status": payment.order.status,
                "payment_status": payment.order.payment_status,
                "amount": str(payment.amount),
                "currency": payment.currency,
                "demo_mode": payment.provider == "mock"
            }
        )


# --------------------------------------------------
# DISABLE REAL RAZORPAY WEBHOOK IN MOCK MODE
# --------------------------------------------------

class RazorpayWebhookView(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return Response(
            {
                "detail": "Real Razorpay webhooks are disabled in local mock mode."
            },
            status=status.HTTP_410_GONE
        )


# --------------------------------------------------
# RESERVATIONS
# --------------------------------------------------

class ReservationCreateView(generics.CreateAPIView):
    queryset = Reservation.objects.all()
    serializer_class = ReservationSerializer
    permission_classes = [permissions.AllowAny]


# --------------------------------------------------
# REVIEWS
# --------------------------------------------------

class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Review.objects.filter(is_published=True)

    def perform_create(self, serializer):
        serializer.save(is_published=False)


# --------------------------------------------------
# RESTAURANT SETTINGS
# --------------------------------------------------

class RestaurantSettingsView(generics.RetrieveAPIView):
    serializer_class = RestaurantSettingsSerializer
    permission_classes = [permissions.AllowAny]

    def get_object(self):
        return (
            RestaurantSettings.objects.first()
            or RestaurantSettings.objects.create()
        )


# --------------------------------------------------
# EXPERIENCE FEATURES
# --------------------------------------------------

class ExperienceFeatureList(generics.ListAPIView):
    queryset = ExperienceFeature.objects.filter(is_active=True)
    serializer_class = ExperienceFeatureSerializer
    permission_classes = [permissions.AllowAny]
