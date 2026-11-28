from django.contrib import admin
from .models import Category, Product, Order, OrderItem, Reservation, Review, RestaurantSettings, Payment, ExperienceFeature
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin): list_display=('name','slug','is_active');prepopulated_fields={'slug':('name',)}
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin): list_display=('name','category','price','is_available','is_featured');list_filter=('category','is_available','is_vegetarian');search_fields=('name',)
class OrderItemInline(admin.TabularInline):
 model=OrderItem;extra=0;readonly_fields=('product_name','unit_price','quantity')
@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
 list_display=('id','customer_name','phone','order_type','subtotal','status','created_at')
 list_filter=('status','order_type','created_at');search_fields=('customer_name','phone');list_editable=('status',);inlines=[OrderItemInline]


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
 list_display=('customer_name','phone','reservation_date','reservation_time','guests','status')
 list_filter=('status','reservation_date'); search_fields=('customer_name','phone','email'); list_editable=('status',)

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
 list_display=('customer_name','rating','is_published','created_at')
 list_filter=('rating','is_published'); search_fields=('customer_name','comment'); list_editable=('is_published',)


@admin.register(RestaurantSettings)
class RestaurantSettingsAdmin(admin.ModelAdmin):
 fieldsets=(( 'Brand', {'fields':('name',)}),('Website images — upload here',{'fields':('hero_image','story_image','experience_image')}))


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display=('id','order','provider','amount','currency','status','provider_payment_id','created_at')
    list_filter=('status','provider','created_at')
    search_fields=('provider_payment_id','provider_order_id','qr_id','order__customer_name')
    readonly_fields=('provider_order_id','provider_payment_id','qr_id','qr_image_url','signature_verified','created_at','updated_at')


@admin.register(ExperienceFeature)
class ExperienceFeatureAdmin(admin.ModelAdmin):
    list_display=('number','title','sort_order','is_active')
    list_editable=('sort_order','is_active')
