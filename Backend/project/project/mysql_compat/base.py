from django.db.backends.mysql import base as mysql_base
from django.db.backends.mysql import features as mysql_features
from django.utils.functional import cached_property


class DatabaseFeatures(mysql_features.DatabaseFeatures):
    @cached_property
    def minimum_database_version(self):
        if self.connection.mysql_is_mariadb:
            return (10, 4)
        return (8, 0)

    @cached_property
    def can_return_columns_from_insert(self):
        return self.connection.mysql_is_mariadb and self.connection.mysql_version >= (10, 5)


class DatabaseWrapper(mysql_base.DatabaseWrapper):
    features_class = DatabaseFeatures
