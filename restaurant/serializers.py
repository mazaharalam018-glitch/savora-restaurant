
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import (
    Category,
    Product,
    Order,
    OrderItem,
    Reservation,
    Review,
    RestaurantSettings,
    ExperienceFeature,
)


# ==================================================
# CATEGORY SERIALIZER
# ==================================================

class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


# ==================================================
# PRODUCT SERIALIZER
# ==================================================

class ProductSerializer(serializers.ModelSerializer):

    image = serializers.SerializerMethodField()
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    def get_image(self, obj):
        request = self.context.get("request")

        if obj.image:
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url

        return None

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "price",
            "image",
            "is_vegetarian",
            "is_available",
            "is_featured",
            "category",
            "category_name",
        ]


# ==================================================
# ORDER ITEM INPUT SERIALIZER
# ==================================================

class OrderItemCreateSerializer(serializers.Serializer):

    product = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(
        min_value=1,
        max_value=30
    )


# ==================================================
# ORDER ITEM RESPONSE SERIALIZER
# ==================================================

class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem
        fields = [
            "product_name",
            "unit_price",
            "quantity",
        ]


# ==================================================
# ORDER RESPONSE SERIALIZER
# ==================================================

class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "customer_name",
            "phone",
            "order_type",
            "address",
            "instructions",
            "payment_method",
            "status",
            "payment_status",
            "subtotal",
            "delivery_fee",
            "tax",
            "total",
            "created_at",
            "items",
        ]


# ==================================================
# ORDER CREATE SERIALIZER
# ==================================================

class OrderCreateSerializer(serializers.ModelSerializer):

    items = OrderItemCreateSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "customer_name",
            "phone",
            "order_type",
            "address",
            "instructions",
            "payment_method",
            "items",
        ]

        read_only_fields = ["id"]

    def validate(self, data):

        order_type = data.get("order_type")
        address = data.get("address", "")

        if order_type == "delivery" and not address.strip():
            raise serializers.ValidationError({
                "address": "Delivery address is required."
            })

        if not data.get("items"):
            raise serializers.ValidationError({
                "items": "Add at least one item."
            })

        payment_method = data.get("payment_method")

        if payment_method not in ("cod", "razorpay"):
            raise serializers.ValidationError({
                "payment_method": "Unsupported payment method."
            })

        return data

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop("items")

        settings = RestaurantSettings.objects.first()

        order = Order.objects.create(**validated_data)

        subtotal = Decimal("0.00")

        for item in items_data:

            product_id = item["product"]
            quantity = item["quantity"]

            try:
                product = (
                    Product.objects
                    .select_for_update()
                    .get(
                        pk=product_id,
                        is_available=True
                    )
                )

            except Product.DoesNotExist:
                raise serializers.ValidationError({
                    "items": f"Product {product_id} is unavailable."
                })

            subtotal += product.price * quantity

            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                unit_price=product.price,
                quantity=quantity,
            )

        delivery_fee = Decimal("0.00")

        if settings and order.order_type == "delivery":
            delivery_fee = settings.delivery_fee

        tax_rate = (
            settings.tax_percent
            if settings
            else Decimal("0.00")
        )

        tax = (
            subtotal * tax_rate / Decimal("100")
        ).quantize(Decimal("0.01"))

        order.subtotal = subtotal
        order.delivery_fee = delivery_fee
        order.tax = tax
        order.total = subtotal + delivery_fee + tax

        order.save(
            update_fields=[
                "subtotal",
                "delivery_fee",
                "tax",
                "total",
            ]
        )

        return order

    # Important: use OrderSerializer for the response.
    # Do not serialize Product objects as integer IDs.
    def to_representation(self, instance):

        return OrderSerializer(
            instance,
            context=self.context
        ).data


# ==================================================
# RESERVATION SERIALIZER
# ==================================================

class ReservationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Reservation
        fields = [
            "id",
            "customer_name",
            "email",
            "phone",
            "reservation_date",
            "reservation_time",
            "guests",
            "occasion",
            "notes",
            "status",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "created_at",
        ]

    def validate_guests(self, value):

        if value < 1 or value > 20:
            raise serializers.ValidationError(
                "Guest count must be between 1 and 20."
            )

        return value

    def validate_reservation_date(self, value):

        from datetime import date

        if value < date.today():
            raise serializers.ValidationError(
                "Choose today or a future date."
            )

        return value


# ==================================================
# REVIEW SERIALIZER
# ==================================================

class ReviewSerializer(serializers.ModelSerializer):

    class Meta:
        model = Review
        fields = [
            "id",
            "customer_name",
            "rating",
            "comment",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_rating(self, value):

        if not 1 <= value <= 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return value


# ==================================================
# RESTAURANT SETTINGS SERIALIZER
# ==================================================

class RestaurantSettingsSerializer(serializers.ModelSerializer):

    hero_image = serializers.SerializerMethodField()
    story_image = serializers.SerializerMethodField()
    experience_image = serializers.SerializerMethodField()

    def _url(self, obj, field):

        image = getattr(obj, field)
        request = self.context.get("request")

        if image:
            if request:
                return request.build_absolute_uri(image.url)

            return image.url

        return None

    def get_hero_image(self, obj):
        return self._url(obj, "hero_image")

    def get_story_image(self, obj):
        return self._url(obj, "story_image")

    def get_experience_image(self, obj):
        return self._url(obj, "experience_image")

    class Meta:
        model = RestaurantSettings
        fields = [
            "name",
            "tagline",
            "description",
            "address",
            "phone",
            "email",
            "opening_hours",
            "delivery_fee",
            "tax_percent",
            "hero_image",
            "story_image",
            "experience_image",
        ]


# ==================================================
# EXPERIENCE FEATURE SERIALIZER
# ==================================================

class ExperienceFeatureSerializer(serializers.ModelSerializer):

    class Meta:
        model = ExperienceFeature
        fields = [
            "id",
            "number",
            "title",
            "description",
        ]
