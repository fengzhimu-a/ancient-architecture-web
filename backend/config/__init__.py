import pymysql

# 让纯 Python 的 PyMySQL 伪装为 MySQLdb，兼容 Django 5 与 MySQL 8
pymysql.version_info = (2, 2, 1, 'final', 0)
pymysql.install_as_MySQLdb()
