from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from sqlalchemy import func
from app import db
from app.models import User, Customer, Device, Technician, Order

bp = Blueprint('api', __name__, url_prefix='/api')

# ---------- AUTH ----------
@bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get('username')).first()
    if not user or not user.check_password(data.get('password', '')):
        return jsonify({'message': 'Неверный логин или пароль'}), 401
    token = create_access_token(identity=str(user.id))
    return jsonify({
        'access_token': token,
        'user': {'id': user.id, 'username': user.username, 'role': user.role}
    })


# ---------- DASHBOARD ----------
@bp.route('/dashboard', methods=['GET'])
@jwt_required()
def dashboard():
    total_orders = Order.query.count()
    in_work = Order.query.filter(Order.status.in_(['new', 'diagnostics', 'in_progress'])).count()
    ready = Order.query.filter_by(status='ready').count()
    issued = Order.query.filter_by(status='issued').count()
    revenue = db.session.query(func.coalesce(func.sum(Order.price), 0)).filter(Order.is_paid == True).scalar()

    return jsonify({
        'total_orders': total_orders,
        'in_work': in_work,
        'ready': ready,
        'issued': issued,
        'revenue': float(revenue or 0)
    })


# ---------- CUSTOMERS ----------
@bp.route('/customers', methods=['GET'])
@jwt_required()
def get_customers():
    customers = Customer.query.order_by(Customer.id.desc()).all()
    return jsonify([{
        'id': c.id, 'full_name': c.full_name, 'phone': c.phone,
        'email': c.email, 'created_at': c.created_at.isoformat()
    } for c in customers])


@bp.route('/customers', methods=['POST'])
@jwt_required()
def create_customer():
    data = request.get_json()
    c = Customer(
        full_name=data['full_name'],
        phone=data['phone'],
        email=data.get('email')
    )
    db.session.add(c)
    db.session.commit()
    return jsonify({'id': c.id, 'full_name': c.full_name, 'phone': c.phone}), 201


# ---------- DEVICES ----------
@bp.route('/devices', methods=['GET'])
@jwt_required()
def get_devices():
    devices = Device.query.order_by(Device.id.desc()).all()
    return jsonify([{
        'id': d.id,
        'customer_id': d.customer_id,
        'customer_name': d.customer.full_name if d.customer else None,
        'device_type': d.device_type,
        'brand': d.brand,
        'model': d.model,
        'serial_number': d.serial_number,
        'condition': d.condition
    } for d in devices])


@bp.route('/devices', methods=['POST'])
@jwt_required()
def create_device():
    data = request.get_json()
    d = Device(
        customer_id=data['customer_id'],
        device_type=data['device_type'],
        brand=data.get('brand'),
        model=data.get('model'),
        serial_number=data.get('serial_number'),
        condition=data.get('condition')
    )
    db.session.add(d)
    db.session.commit()
    return jsonify({'id': d.id}), 201


# ---------- TECHNICIANS ----------
@bp.route('/technicians', methods=['GET'])
@jwt_required()
def get_technicians():
    techs = Technician.query.order_by(Technician.id.desc()).all()
    return jsonify([{
        'id': t.id, 'full_name': t.full_name,
        'specialization': t.specialization,
        'phone': t.phone, 'is_active': t.is_active
    } for t in techs])


@bp.route('/technicians', methods=['POST'])
@jwt_required()
def create_technician():
    data = request.get_json()
    t = Technician(
        full_name=data['full_name'],
        specialization=data.get('specialization'),
        phone=data.get('phone')
    )
    db.session.add(t)
    db.session.commit()
    return jsonify({'id': t.id}), 201


# ---------- ORDERS ----------
@bp.route('/orders', methods=['GET'])
@jwt_required()
def get_orders():
    orders = Order.query.order_by(Order.id.desc()).all()
    return jsonify([{
        'id': o.id,
        'customer_id': o.customer_id,
        'customer_name': o.customer.full_name if o.customer else None,
        'device_id': o.device_id,
        'device_label': f"{o.device.brand} {o.device.model}" if o.device else None,
        'technician_id': o.technician_id,
        'technician_name': o.technician.full_name if o.technician else None,
        'problem_description': o.problem_description,
        'status': o.status,
        'price': float(o.price or 0),
        'is_paid': o.is_paid,
        'created_at': o.created_at.isoformat()
    } for o in orders])


@bp.route('/orders', methods=['POST'])
@jwt_required()
def create_order():
    data = request.get_json()
    o = Order(
        customer_id=data['customer_id'],
        device_id=data['device_id'],
        technician_id=data.get('technician_id'),
        problem_description=data['problem_description'],
        status=data.get('status', 'new'),
        price=data.get('price', 0)
    )
    db.session.add(o)
    db.session.commit()
    return jsonify({'id': o.id}), 201


@bp.route('/orders/<int:order_id>', methods=['PATCH'])
@jwt_required()
def update_order(order_id):
    o = Order.query.get_or_404(order_id)
    data = request.get_json()
    for field in ['technician_id', 'problem_description', 'status', 'price', 'is_paid']:
        if field in data:
            setattr(o, field, data[field])
    if data.get('is_paid') and not o.paid_at:
        o.paid_at = datetime.utcnow()
    if data.get('status') == 'issued' and not o.completed_at:
        o.completed_at = datetime.utcnow()
    db.session.commit()
    return jsonify({'id': o.id, 'status': o.status, 'is_paid': o.is_paid})