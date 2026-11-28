
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    CategoryList,
    ProductViewSet,
    OrderCreateView,
    OrderDetailView,
    ReservationCreateView,
    ReviewListCreateView,
    RestaurantSettingsView,
    CreateQRPaymentView,
    DemoPaymentActionView,
    PaymentStatusView,
    RazorpayWebhookView,
    ExperienceFeatureList,
)

router = DefaultRouter()
router.register("products", ProductViewSet, basename="products")

urlpatterns = [
    # Categories and Products
    path("categories/", CategoryList.as_view()),
    path("", include(router.urls)),

    # Orders
    path("orders/", OrderCreateView.as_view()),
    path("orders/<int:pk>/", OrderDetailView.as_view()),

    # Mock Payment
    path(
        "orders/<int:order_id>/create-qr/",
        CreateQRPaymentView.as_view()
    ),
    path(
        "payments/<int:payment_id>/demo/",
        DemoPaymentActionView.as_view()
    ),
    path(
        "payments/<int:payment_id>/status/",
        PaymentStatusView.as_view()
    ),

    # Legacy Razorpay webhook (disabled in mock mode)
    path(
        "payments/razorpay/webhook/",
        RazorpayWebhookView.as_view()
    ),

    # Reservations and Reviews
    path("reservations/", ReservationCreateView.as_view()),
    path("reviews/", ReviewListCreateView.as_view()),

    # Website Settings
    path("site-settings/", RestaurantSettingsView.as_view()),
    path("experience-features/", ExperienceFeatureList.as_view()),
]
