"""
无需 Navicat / MySQL Workbench，直接根据 backend/.env 配置在本地 MySQL 中创建数据库。
用法：.\.venv\Scripts\python.exe create_db.py
"""
import os
import sys
from pathlib import Path
from dotenv import load_dotenv
import pymysql

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')

db_name = os.getenv('DB_NAME', 'ancient_architecture').strip()
db_user = os.getenv('DB_USER', 'root').strip()
db_password = os.getenv('DB_PASSWORD', '')
db_host = os.getenv('DB_HOST', '127.0.0.1').strip()
db_port = int(os.getenv('DB_PORT', '3306'))

if not db_password or db_password == '请替换为你的MySQL密码':
    print('请先打开 backend/.env 文件，把 DB_PASSWORD 改成你本机 MySQL 的真实密码！')
    sys.exit(1)

if not db_name.replace('_', '').isalnum():
    print(f'非法数据库名：{db_name}')
    sys.exit(1)

try:
    conn = pymysql.connect(
        host=db_host,
        port=db_port,
        user=db_user,
        password=db_password,
        charset='utf8mb4',
    )
    with conn.cursor() as cursor:
        cursor.execute(
            f'CREATE DATABASE IF NOT EXISTS `{db_name}` '
            'CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;'
        )
    conn.commit()
    conn.close()
    print(f'数据库 `{db_name}` 创建成功（或已存在）！接下来运行 migrate 和 seed_buildings 即可。')
except Exception as exc:
    print(f'连接或创建数据库失败：{exc}')
    print('请检查：1) backend/.env 里的 DB_USER / DB_PASSWORD / DB_PORT 是否正确；2) MySQL80 服务是否正在运行。')
    sys.exit(1)
