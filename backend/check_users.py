import sqlite3
import sys

# Đảm bảo encoding UTF-8
sys.stdout.reconfigure(encoding='utf-8')

conn = sqlite3.connect('acadpath.db')
cursor = conn.cursor()

# Lấy danh sách tất cả users
cursor.execute('SELECT email, name, institution, year FROM users')
rows = cursor.fetchall()

print('=' * 50)
print('TẤT CẢ TÀI KHOẢN TRONG HỆ THỐNG')
print('=' * 50)

if not rows:
    print('Không có tài khoản nào trong database.')
else:
    for row in rows:
        print(f'\nEmail: {row[0]}')
        print(f'Tên: {row[1]}')
        print(f'Trường: {row[2]}')
        print(f'Năm: {row[3]}')
        print('-' * 50)

print(f'\nTổng số: {len(rows)} tài khoản')

conn.close()
