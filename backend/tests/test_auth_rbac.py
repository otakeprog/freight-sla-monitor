from fastapi.testclient import TestClient

from app.db.seed import run_seed
from app.db.session import SessionLocal
from app.main import app
from uuid import uuid4

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_login_and_me_with_effective_permissions():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    login_res = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    assert login_res.status_code == 200
    data = login_res.json()
    token = data["access_token"]
    assert data["user"]["role"] == "VENDEDOR"
    assert "monitoring:export" in data["user"]["permissions"]

    me_res = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "vendedor@freight.local"


def test_me_without_token_returns_401():
    res = client.get("/auth/me")
    assert res.status_code == 401

def test_clients_endpoint_requires_permission():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    # VENDEDOR possui clients:read no seed
    vendedor_login = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    vendedor_token = vendedor_login.json()["access_token"]
    ok_res = client.get("/clients", headers={"Authorization": f"Bearer {vendedor_token}"})
    assert ok_res.status_code == 200

def test_quotations_endpoint_requires_permission():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    login_res = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    token = login_res.json()["access_token"]
    res = client.get("/quotations", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200

def test_monitoring_sla_endpoint_requires_permission():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    login_res = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    token = login_res.json()["access_token"]
    res = client.get("/monitoring/sla", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200

def test_create_quotation_with_permission():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    login_res = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    token = login_res.json()["access_token"]
    res = client.post(
    "/quotations",
    headers={"Authorization": f"Bearer {token}"},
    json={"code": f"26/{uuid4().hex[:6]}", "client_id": 1, "payment_mode": "CIF"},
    )
    assert res.status_code == 201
    assert res.json()["client_id"] == 1

def test_vendor_can_list_all_quotations_for_shared_service():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    login_res = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    res = client.get(
        "/quotations",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    assert isinstance(res.json(), list)
    assert len(res.json()) >= 1


def test_create_quotation_returns_404_when_client_not_found():
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    login_res = client.post(
        "/auth/login",
        json={"email": "vendedor@freight.local", "password": "Vendedor@123"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    res = client.post(
        "/quotations",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "code": f"26/{uuid4().hex[:6]}",
            "client_id": 999999,
            "payment_mode": "CIF",
        },
    )
    assert res.status_code == 404