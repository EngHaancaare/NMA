from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('locations', '0001_initial'),
        ('tp_links', '0001_initial'),
    ]

    operations = [
        migrations.AlterField(
            model_name='tplinkdevice',
            name='location',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='tplinks', to='locations.location'),
        ),
        migrations.AlterField(
            model_name='tplinkdevice',
            name='ssid',
            field=models.CharField(max_length=100),
        ),
        migrations.AlterField(
            model_name='tplinkdevice',
            name='vlan',
            field=models.CharField(blank=True, default='1', max_length=20),
        ),
        migrations.AlterField(
            model_name='tplinkdevice',
            name='username',
            field=models.CharField(blank=True, default='admin', max_length=100),
        ),
    ]
