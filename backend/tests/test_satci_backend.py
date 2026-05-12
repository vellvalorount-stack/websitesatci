"""Backend tests for SATCI e-commerce API (custom phone cases)."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://satci-cases.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "satci-admin-2026")
ADMIN_HEADER = {"X-Admin-Password": ADMIN_PASSWORD}


@pytest.fixture(scope="session")
def created_product_ids():
    ids = []
    yield ids
    # Cleanup
    for pid in ids:
        try:
            requests.delete(f"{API}/products/{pid}", headers=ADMIN_HEADER, timeout=10)
        except Exception:
            pass


# ============ Admin Auth ============
class TestAdminAuth:
    def test_admin_login_success(self):
        r = requests.post(f"{API}/admin/login", json={"password": ADMIN_PASSWORD}, timeout=10)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body.get("success") is True
        assert "token" in body

    def test_admin_login_wrong_password(self):
        r = requests.post(f"{API}/admin/login", json={"password": "wrong-pass"}, timeout=10)
        assert r.status_code == 401

    def test_product_write_without_header_401(self):
        r = requests.post(f"{API}/products", json={
            "name": "X", "brand": "Apple", "model": "iPhone 15", "material": "Softcase", "price": 1000
        }, timeout=10)
        assert r.status_code == 401


# ============ Products CRUD ============
class TestProducts:
    def test_create_product_admin(self, created_product_ids):
        payload = {
            "name": "TEST_Case Apple iPhone 15 Pro",
            "brand": "Apple",
            "model": "iPhone 15 Pro",
            "material": "Softcase",
            "price": 99000,
            "image_url": "https://example.com/img.jpg",
            "description": "Test description",
            "stock": 50,
        }
        r = requests.post(f"{API}/products", json=payload, headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["brand"] == "Apple"
        assert data["price"] == 99000
        assert "id" in data
        assert "_id" not in data
        created_product_ids.append(data["id"])

    def test_get_product_by_id(self, created_product_ids):
        assert created_product_ids, "depends on create"
        pid = created_product_ids[0]
        r = requests.get(f"{API}/products/{pid}", timeout=10)
        assert r.status_code == 200
        data = r.json()
        assert data["id"] == pid
        assert "_id" not in data

    def test_list_products_no_filter(self, created_product_ids):
        r = requests.get(f"{API}/products", timeout=10)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        for p in items:
            assert "_id" not in p
        ids = [p["id"] for p in items]
        assert created_product_ids[0] in ids

    def test_list_products_filter_brand_material(self, created_product_ids):
        r = requests.get(f"{API}/products", params={"brand": "Apple", "material": "Softcase"}, timeout=10)
        assert r.status_code == 200
        items = r.json()
        assert all(p["brand"] == "Apple" and p["material"] == "Softcase" for p in items)
        ids = [p["id"] for p in items]
        assert created_product_ids[0] in ids

    def test_list_products_filter_no_match(self):
        r = requests.get(f"{API}/products", params={"brand": "NoSuchBrandXYZ"}, timeout=10)
        assert r.status_code == 200
        assert r.json() == []

    def test_filters_endpoint(self):
        r = requests.get(f"{API}/products/filters", timeout=10)
        assert r.status_code == 200
        data = r.json()
        assert "brands" in data and "materials" in data
        assert isinstance(data["brands"], list) and isinstance(data["materials"], list)
        assert "Apple" in data["brands"]
        assert "Softcase" in data["materials"]

    def test_update_product(self, created_product_ids):
        pid = created_product_ids[0]
        r = requests.put(f"{API}/products/{pid}", json={"price": 120000, "stock": 30},
                         headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["price"] == 120000
        assert data["stock"] == 30
        # Verify via GET
        g = requests.get(f"{API}/products/{pid}", timeout=10).json()
        assert g["price"] == 120000

    def test_update_nonexistent_product(self):
        r = requests.put(f"{API}/products/nope-id", json={"price": 100},
                         headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 404

    def test_update_without_admin_header_401(self, created_product_ids):
        pid = created_product_ids[0]
        r = requests.put(f"{API}/products/{pid}", json={"price": 50000}, timeout=10)
        assert r.status_code == 401

    def test_delete_without_admin_header_401(self, created_product_ids):
        pid = created_product_ids[0]
        r = requests.delete(f"{API}/products/{pid}", timeout=10)
        assert r.status_code == 401

    def test_get_nonexistent_product(self):
        r = requests.get(f"{API}/products/nonexistent-uuid", timeout=10)
        assert r.status_code == 404


# ============ Orders ============
@pytest.fixture(scope="class")
def order_setup(created_product_ids):
    """Ensure a product exists and create an order."""
    if not created_product_ids:
        # create a product
        payload = {
            "name": "TEST_OrderCase", "brand": "Samsung", "model": "Galaxy S24",
            "material": "Hardcase", "price": 75000,
        }
        r = requests.post(f"{API}/products", json=payload, headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200
        created_product_ids.append(r.json()["id"])
    pid = created_product_ids[0]
    return {"product_id": pid}


class TestOrders:
    order_id = None
    order_number = None

    def test_create_order_guest(self, order_setup):
        order_payload = {
            "items": [{
                "product_id": order_setup["product_id"],
                "product_name": "TEST_Case Apple iPhone 15 Pro",
                "brand": "Apple",
                "model": "iPhone 15 Pro",
                "material": "Softcase",
                "price": 120000,
                "quantity": 2,
                "design_image": "data:image/png;base64,iVBORw0KGgo=",
            }],
            "customer": {
                "name": "Budi Santoso",
                "email": "budi@example.com",
                "phone": "081234567890",
                "address": "Jl. Sudirman No. 123",
                "city": "Jakarta",
                "postal_code": "12190",
                "notes": "test order",
            },
            "subtotal": 240000,
            "shipping": 20000,
            "total": 260000,
            "payment_method": "bank_transfer",
        }
        r = requests.post(f"{API}/orders", json=order_payload, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "_id" not in data
        assert data["total"] == 260000
        assert data["status"] == "pending"
        assert data["order_number"].startswith("SATCI-")
        assert len(data["items"]) == 1
        TestOrders.order_id = data["id"]
        TestOrders.order_number = data["order_number"]

    def test_get_order_by_id(self):
        assert TestOrders.order_id, "depends on create order"
        r = requests.get(f"{API}/orders/{TestOrders.order_id}", timeout=10)
        assert r.status_code == 200
        data = r.json()
        assert data["id"] == TestOrders.order_id
        assert "_id" not in data
        assert data["customer"]["name"] == "Budi Santoso"

    def test_get_nonexistent_order(self):
        r = requests.get(f"{API}/orders/nonexistent-id", timeout=10)
        assert r.status_code == 404

    def test_admin_list_orders(self):
        r = requests.get(f"{API}/admin/orders", headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        ids = [o["id"] for o in items]
        assert TestOrders.order_id in ids
        for o in items:
            assert "_id" not in o

    def test_admin_list_orders_unauthorized(self):
        r = requests.get(f"{API}/admin/orders", timeout=10)
        assert r.status_code == 401

    def test_admin_update_order_status(self):
        assert TestOrders.order_id
        r = requests.put(f"{API}/admin/orders/{TestOrders.order_id}/status",
                         json={"status": "processing"}, headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200, r.text
        assert r.json()["success"] is True
        # Verify
        g = requests.get(f"{API}/orders/{TestOrders.order_id}", timeout=10).json()
        assert g["status"] == "processing"

    def test_admin_update_order_status_invalid(self):
        r = requests.put(f"{API}/admin/orders/{TestOrders.order_id}/status",
                         json={"status": "fooBar"}, headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 400


# ============ Admin Stats ============
class TestAdminStats:
    def test_stats_authorized(self):
        r = requests.get(f"{API}/admin/stats", headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200
        data = r.json()
        for k in ["total_products", "total_orders", "pending_orders", "completed_orders", "total_revenue"]:
            assert k in data
        assert data["total_products"] >= 1
        assert data["total_orders"] >= 1

    def test_stats_unauthorized(self):
        r = requests.get(f"{API}/admin/stats", timeout=10)
        assert r.status_code == 401


# ============ Cleanup product (delete) ============
class TestProductDelete:
    def test_delete_product(self, created_product_ids):
        # Delete a product (admin) - use the first one
        if not created_product_ids:
            pytest.skip("no product to delete")
        pid = created_product_ids[-1]
        # Add a fresh one to delete (don't break order linkage)
        payload = {"name": "TEST_DeleteMe", "brand": "Xiaomi", "model": "13", "material": "Glass Case", "price": 60000}
        c = requests.post(f"{API}/products", json=payload, headers=ADMIN_HEADER, timeout=10)
        assert c.status_code == 200
        del_id = c.json()["id"]
        r = requests.delete(f"{API}/products/{del_id}", headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 200
        g = requests.get(f"{API}/products/{del_id}", timeout=10)
        assert g.status_code == 404

    def test_delete_nonexistent_product(self):
        r = requests.delete(f"{API}/products/missing-id", headers=ADMIN_HEADER, timeout=10)
        assert r.status_code == 404
