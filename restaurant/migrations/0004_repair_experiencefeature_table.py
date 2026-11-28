
from django.db import migrations


def create_missing_experience_feature_table(apps, schema_editor):
    ExperienceFeature = apps.get_model("restaurant", "ExperienceFeature")
    table_name = ExperienceFeature._meta.db_table

    existing_tables = schema_editor.connection.introspection.table_names()

    if table_name not in existing_tables:
        schema_editor.create_model(ExperienceFeature)


class Migration(migrations.Migration):

    dependencies = [
        ("restaurant", "0003_alter_payment_status_and_more"),
    ]

    operations = [
        migrations.RunPython(
            create_missing_experience_feature_table,
            migrations.RunPython.noop,
        ),
    ]
