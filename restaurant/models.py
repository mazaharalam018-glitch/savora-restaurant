
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator


# =====================================================
# CATEGORY MODEL
# =====================================================

class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


# =====================================================
# PRODUCT MODEL
# =====================================================

class Product(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products"
    )

    name = models.CharField(max_length=140)
    description = models.TextField(blank=True)

    price = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    image = models.ImageField(
        upload_to="menu/",
        blank=True,
        null=True
    )

    is_vegetarian = models.BooleanField(default=True)
    is_available = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# =====================================================
# ORDER MODEL
# =====================================================

class Order(models.Model):

    ORDER_TYPES = [
        ("delivery", "Home delivery"),
        ("takeaway", "Takeaway"),
    ]

    STATUSES = [
        ("placed", "Placed"),
        ("confirmed", "Confirmed"),
        ("preparing", "Preparing"),
        ("ready", "Ready for pickup"),
        ("out_for_delivery", "Out for delivery"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
    ]

    PAYMENT_METHODS = [
        ("cod", "Cash on delivery / pay at pickup"),
        ("razorpay", "Online demo payment"),
    ]

    PAYMENT_STATUSES = [
        ("pending", "Pending"),
        ("paid", "Paid"),
        ("failed", "Failed"),
        ("refunded", "Refunded"),
    ]

    customer = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="restaurant_orders"
    )

    customer_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20)

    order_type = models.CharField(
        max_length=20,
        choices=ORDER_TYPES,
        default="delivery"
    )

    address = models.TextField(blank=True)
    instructions = models.TextField(blank=True)

    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHODS,
        default="cod"
    )

    status = models.CharField(
        max_length=30,
        choices=STATUSES,
        default="placed"
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUSES,
        default="pending"
    )

    subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    delivery_fee = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )

    tax = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )

    total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.pk} — {self.customer_name}"


# =====================================================
# ORDER ITEM MODEL
# =====================================================

class OrderItem(models.Model):

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items"
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT
    )

    product_name = models.CharField(max_length=140)

    unit_price = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)]
    )

    def __str__(self):
        return f"{self.quantity} × {self.product_name}"


# =====================================================
# RESERVATION MODEL
# =====================================================

class Reservation(models.Model):

    STATUSES = [
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("cancelled", "Cancelled"),
    ]

    customer_name = models.CharField(max_length=120)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20)

    reservation_date = models.DateField()
    reservation_time = models.TimeField()

    guests = models.PositiveSmallIntegerField(
        default=2,
        validators=[
            MinValueValidator(1),
            MaxValueValidator(20)
        ]
    )

    occasion = models.CharField(max_length=120, blank=True)
    notes = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUSES,
        default="pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return (
            f"{self.customer_name} - "
            f"{self.reservation_date} - "
            f"{self.guests} guests"
        )


# =====================================================
# REVIEW MODEL
# =====================================================

class Review(models.Model):

    customer_name = models.CharField(max_length=120)

    rating = models.PositiveSmallIntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(5)
        ]
    )

    comment = models.TextField()

    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.customer_name} - {self.rating}/5"


# =====================================================
# RESTAURANT SETTINGS MODEL
# =====================================================

class RestaurantSettings(models.Model):

    name = models.CharField(
        max_length=120,
        default="Savora Kitchen & Bar"
    )

    tagline = models.CharField(
        max_length=180,
        default="Good food. Great moments."
    )

    description = models.TextField(
        blank=True,
        default="Thoughtful ingredients. Honest cooking. A table worth coming back to."
    )

    address = models.TextField(
        blank=True,
        default="Hazratganj, Lucknow, Uttar Pradesh"
    )

    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)

    opening_hours = models.CharField(
        max_length=180,
        blank=True,
        default="Monday - Sunday | 12 PM - 11 PM"
    )

    delivery_fee = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=40
    )

    tax_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=5
    )

    hero_image = models.ImageField(
        upload_to="site/",
        blank=True,
        null=True
    )

    story_image = models.ImageField(
        upload_to="site/",
        blank=True,
        null=True
    )

    experience_image = models.ImageField(
        upload_to="site/",
        blank=True,
        null=True
    )

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


# =====================================================
# PAYMENT MODEL - LOCAL MOCK PAYMENT
# =====================================================

class Payment(models.Model):

    STATUS_CHOICES = [
        ("created", "Created"),
        ("authorized", "Authorized"),
        ("captured", "Captured"),
        ("failed", "Failed"),
        ("cancelled", "Cancelled"),
        ("refunded", "Refunded"),
    ]

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="payments"
    )

    provider = models.CharField(
        max_length=30,
        default="mock"
    )

    provider_order_id = models.CharField(
        max_length=120,
        blank=True,
        db_index=True
    )

    provider_payment_id = models.CharField(
        max_length=120,
        blank=True,
        db_index=True
    )

    qr_id = models.CharField(
        max_length=120,
        blank=True,
        db_index=True
    )

    qr_image_url = models.URLField(blank=True)

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    currency = models.CharField(
        max_length=3,
        default="INR"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="created"
    )

    signature_verified = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return (
            f"Payment #{self.pk} for order "
            f"#{self.order_id} ({self.status})"
        )


# =====================================================
# EXPERIENCE FEATURE MODEL
# =====================================================

class ExperienceFeature(models.Model):

    number = models.CharField(max_length=4, default="01")

    title = models.CharField(max_length=120)

    description = models.CharField(max_length=240)

    is_active = models.BooleanField(default=True)

    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return f"{self.number} - {self.title}"
