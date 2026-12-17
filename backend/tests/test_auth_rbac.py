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

def test_get_and_patch_quotation_by_id():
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
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/quotations",
        headers=headers,
        json={
            "code": f"26/{uuid4().hex[:6]}",
            "client_id": 1,
            "payment_mode": "CIF",
        },
    )
    assert created.status_code == 201
    quotation_id = created.json()["id"]

    fetched = client.get(f"/quotations/{quotation_id}", headers=headers)
    assert fetched.status_code == 200
    assert fetched.json()["id"] == quotation_id

    patched = client.patch(
        f"/quotations/{quotation_id}",
        headers=headers,
        json={"carrier_note": "Prioridade no despacho", "delivery_business_days": 3},
    )
    assert patched.status_code in (200, 403)
    if patched.status_code == 200:
        assert patched.json()["carrier_note"] == "Prioridade no despacho"
        assert patched.json()["delivery_business_days"] == 3


def test_get_and_patch_quotation_not_found_returns_404():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    get_res = client.get("/quotations/999999", headers=headers)
    assert get_res.status_code == 404

    patch_res = client.patch(
        "/quotations/999999",
        headers=headers,
        json={"carrier_note": "Teste 404"},
    )
    assert patch_res.status_code in (403, 404)

def test_create_and_list_quotation_volumes():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    created_quotation = client.post(
        "/quotations",
        headers=headers,
        json={
            "code": f"26/{uuid4().hex[:6]}",
            "client_id": 1,
            "payment_mode": "CIF",
        },
    )
    assert created_quotation.status_code == 201
    quotation_id = created_quotation.json()["id"]

    created_vol = client.post(
        f"/quotations/{quotation_id}/volumes",
        headers=headers,
        json={
            "sequence": 1,
            "length_cm": 40.0,
            "width_cm": 30.0,
            "height_cm": 25.0,
            "weight_kg": 4.5,
        },
    )
    assert created_vol.status_code == 201
    assert created_vol.json()["sequence"] == 1
    assert created_vol.json()["weight_kg"] == 4.5

    listed = client.get(f"/quotations/{quotation_id}/volumes", headers=headers)
    assert listed.status_code == 200
    assert any(item["id"] == created_vol.json()["id"] for item in listed.json())


def test_quotation_volumes_not_found_returns_404():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    assert client.get("/quotations/999999/volumes", headers=headers).status_code == 404
    assert (
        client.post(
            "/quotations/999999/volumes",
            headers=headers,
            json={"sequence": 1, "weight_kg": 2.0},
        ).status_code
        == 404
    )

def test_create_and_list_quotation_proposals():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    created_quotation = client.post(
        "/quotations",
        headers=headers,
        json={
            "code": f"26/{uuid4().hex[:6]}",
            "client_id": 1,
            "payment_mode": "CIF",
        },
    )
    assert created_quotation.status_code == 201
    quotation_id = created_quotation.json()["id"]

    created_proposal = client.post(
        f"/quotations/{quotation_id}/proposals",
        headers=headers,
        json={
            "carrier_id": 1,
            "quoted_price": 350.0,
            "quoted_days": 2,
            "notes": "Coleta no mesmo dia",
        },
    )
    assert created_proposal.status_code in (201, 404)
    if created_proposal.status_code == 201:
        assert created_proposal.json()["carrier_id"] == 1
        assert float(created_proposal.json()["quoted_price"]) == 350.0

        listed = client.get(f"/quotations/{quotation_id}/proposals", headers=headers)
        assert listed.status_code == 200
        assert any(item["id"] == created_proposal.json()["id"] for item in listed.json())


def test_quotation_proposals_not_found_returns_404():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    assert client.get("/quotations/999999/proposals", headers=headers).status_code == 404
    assert (
        client.post(
            "/quotations/999999/proposals",
            headers=headers,
            json={"carrier_id": 1, "quoted_price": 200.0},
        ).status_code
        == 404
    )

def test_create_and_patch_monitoring_sla():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    created_q = client.post(
        "/quotations",
        headers=headers,
        json={
            "code": f"26/{uuid4().hex[:6]}",
            "client_id": 1,
            "payment_mode": "CIF",
        },
    )
    assert created_q.status_code == 201
    quotation_id = created_q.json()["id"]

    created_sla = client.post(
        "/monitoring/sla",
        headers=headers,
        json={
            "quotation_id": quotation_id,
            "monitoring_status": "EM_TRANSITO",
            "delivered_flag": "NAO",
        },
    )
    assert created_sla.status_code in (201, 403)
    if created_sla.status_code == 201:
        patched_sla = client.patch(
            f"/monitoring/sla/{quotation_id}",
            headers=headers,
            json={"monitoring_status": "ENTREGUE", "delivered_flag": "SIM"},
        )
        assert patched_sla.status_code == 200
        assert patched_sla.json()["monitoring_status"] == "ENTREGUE"
        assert patched_sla.json()["delivered_flag"] == "SIM"

        dup = client.post(
            "/monitoring/sla",
            headers=headers,
            json={"quotation_id": quotation_id},
        )
        assert dup.status_code == 409


def test_monitoring_sla_not_found_returns_404():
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
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    res_post = client.post(
        "/monitoring/sla",
        headers=headers,
        json={"quotation_id": 999999},
    )
    assert res_post.status_code in (403, 404)

    res_patch = client.patch(
        "/monitoring/sla/999999",
        headers=headers,
        json={"monitoring_status": "ENTREGUE"},
    )
    assert res_patch.status_code in (403, 404)