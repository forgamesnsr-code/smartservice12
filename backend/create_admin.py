from app import create_app, db
from app.models import User

app = create_app()

with app.app_context():
    db.create_all()
    if not User.query.filter_by(username='admin').first():
        u = User(username='admin')
        u.set_password('Admin12345!')
        db.session.add(u)
        db.session.commit()
        print('Админ создан: admin / Admin12345!')
    else:
        print('Админ уже есть')