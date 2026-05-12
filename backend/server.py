from fastapi import FastAPI, APIRouter, HTTPException, Header, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'satci-admin-2026')

app = FastAPI(title="SATCI API")
api_router = APIRouter(prefix="/api")


# ============= MODELS =============
class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    brand: str  # Apple, Samsung, Xiaomi, etc
    model: str  # iPhone 15 Pro, Galaxy S24
    material: str  # Softcase, Hardcase, Glass Case
    price: int  # in IDR
    image_url: str = ""
    description: str = ""
    stock: int = 100
    template_designs: List[str] = Field(default_factory=list)  # URL gambar template desain SATCI
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProductCreate(BaseModel):
    name: str
    brand: str
    model: str
    material: str
    price: int
    image_url: str = ""
    description: str = ""
    stock: int = 100
    template_designs: List[str] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    material: Optional[str] = None
    price: Optional[int] = None
    image_url: Optional[str] = None
    description: Optional[str] = None
    stock: Optional[int] = None
    template_designs: Optional[List[str]] = None


class OrderItem(BaseModel):
    product_id: str
    product_name: str
    brand: str
    model: str
    material: str
    price: int
    quantity: int
    design_image: str = ""  # base64 of uploaded design


class CustomerInfo(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: str
    city: str
    postal_code: str
    notes: str = ""


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_number: str = Field(default_factory=lambda: f"SATCI-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}")
    items: List[OrderItem]
    customer: CustomerInfo
    subtotal: int
    shipping: int
    total: int
    payment_method: str  # "bank_transfer", "ewallet"
    status: str = "pending"  # pending, paid, processing, shipped, completed, cancelled
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class OrderCreate(BaseModel):
    items: List[OrderItem]
    customer: CustomerInfo
    subtotal: int
    shipping: int
    total: int
    payment_method: str


class OrderStatusUpdate(BaseModel):
    status: str


class AdminLogin(BaseModel):
    password: str


# ============= ADMIN AUTH =============
def verify_admin(x_admin_password: str = Header(None)):
    if not x_admin_password or x_admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True


# ============= ROUTES =============
@api_router.get("/")
async def root():
    return {"message": "SATCI API - Custom Phone Cases"}


@api_router.post("/admin/login")
async def admin_login(payload: AdminLogin):
    if payload.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Password salah")
    return {"success": True, "token": payload.password}


# ----- Products -----
@api_router.get("/products", response_model=List[Product])
async def list_products(brand: Optional[str] = None, material: Optional[str] = None, model: Optional[str] = None):
    query = {}
    if brand and brand != "all":
        query["brand"] = brand
    if material and material != "all":
        query["material"] = material
    if model and model != "all":
        query["model"] = model
    products = await db.products.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return products


@api_router.get("/products/filters")
async def get_filters():
    brands = await db.products.distinct("brand")
    materials = await db.products.distinct("material")
    return {"brands": sorted(brands), "materials": sorted(materials)}


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    return product


@api_router.post("/products", response_model=Product, dependencies=[Depends(verify_admin)])
async def create_product(payload: ProductCreate):
    product = Product(**payload.model_dump())
    doc = product.model_dump()
    await db.products.insert_one(doc)
    return product


@api_router.put("/products/{product_id}", response_model=Product, dependencies=[Depends(verify_admin)])
async def update_product(product_id: str, payload: ProductUpdate):
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="Tidak ada data untuk diupdate")
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    return product


@api_router.delete("/products/{product_id}", dependencies=[Depends(verify_admin)])
async def delete_product(product_id: str):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    return {"success": True}


# ----- Orders -----
@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    order = Order(**payload.model_dump())
    doc = order.model_dump()
    await db.orders.insert_one(doc)
    return order


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order tidak ditemukan")
    return order


@api_router.get("/admin/orders", response_model=List[Order], dependencies=[Depends(verify_admin)])
async def list_orders():
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return orders


@api_router.put("/admin/orders/{order_id}/status", dependencies=[Depends(verify_admin)])
async def update_order_status(order_id: str, payload: OrderStatusUpdate):
    valid_statuses = ["pending", "paid", "processing", "shipped", "completed", "cancelled"]
    if payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Status tidak valid")
    result = await db.orders.update_one({"id": order_id}, {"$set": {"status": payload.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order tidak ditemukan")
    return {"success": True}


@api_router.get("/admin/stats", dependencies=[Depends(verify_admin)])
async def admin_stats():
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    completed_orders = await db.orders.count_documents({"status": "completed"})
    pipeline = [{"$group": {"_id": None, "total": {"$sum": "$total"}}}]
    revenue_agg = await db.orders.aggregate(pipeline).to_list(1)
    total_revenue = revenue_agg[0]["total"] if revenue_agg else 0
    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "total_revenue": total_revenue,
    }


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
