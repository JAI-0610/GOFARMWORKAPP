"""
Go Farm Work - FastAPI backend
All routes prefixed with /api.
"""
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Query
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta
from pathlib import Path
import os
import logging
import uuid
import random

from auth import (
    hash_password, verify_password, create_jwt, decode_jwt,
    exchange_emergent_session, get_current_user, new_user_id, new_id,
)
from seed import seed_database
from v2_routes import make_v2_router

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# ---------- DB ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Go Farm Work API", version="1.0.0")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gofarmwork")


async def current_user(request: Request):
    return await get_current_user(request, db)


def iso(dt: datetime | None = None) -> str:
    return (dt or datetime.now(timezone.utc)).isoformat()


# ======================================================
# AUTH
# ======================================================
class SignupBody(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    full_name: str = Field(min_length=1)


class LoginBody(BaseModel):
    email: EmailStr
    password: str


class GoogleSessionBody(BaseModel):
    session_id: str


class RoleBody(BaseModel):
    role: Literal["farm_owner", "farm_partner"]


class OnboardingBody(BaseModel):
    role: Literal["farm_owner", "farm_partner"]
    full_name: str
    phone: Optional[str] = None
    district: Optional[str] = None
    taluk: Optional[str] = None
    village: Optional[str] = None
    preferred_language: Optional[str] = "en"
    # owner
    farm_name: Optional[str] = None
    main_crops: Optional[List[str]] = []
    farm_type: Optional[str] = None
    # partner
    skills: Optional[List[str]] = []
    work_categories: Optional[List[str]] = []
    availability: Optional[str] = None
    languages_spoken: Optional[List[str]] = []


@api.post("/auth/signup")
async def auth_signup(body: SignupBody):
    existing = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    uid = new_user_id()
    doc = {
        "user_id": uid,
        "email": body.email.lower(),
        "password_hash": hash_password(body.password),
        "full_name": body.full_name,
        "role": None,
        "auth_provider": "email",
        "onboarded": False,
        "preferred_language": "en",
        "created_at": iso(),
    }
    await db.users.insert_one(doc)
    doc.pop("_id", None)
    token = create_jwt(uid)
    return {"token": token, "user": {k: v for k, v in doc.items() if k != "password_hash"}}


@api.post("/auth/login")
async def auth_login(body: LoginBody):
    user = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    if not user or not user.get("password_hash"):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_jwt(user["user_id"])
    user.pop("password_hash", None)
    return {"token": token, "user": user}


@api.post("/auth/google/session")
async def auth_google_session(body: GoogleSessionBody, response: Response):
    data = await exchange_emergent_session(body.session_id)
    email = (data.get("email") or "").lower()
    if not email:
        raise HTTPException(status_code=400, detail="Missing email from provider")

    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data.get("name"), "picture": data.get("picture")}},
        )
    else:
        user_id = new_user_id()
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "full_name": data.get("name"),
            "picture": data.get("picture"),
            "role": None,
            "auth_provider": "google",
            "onboarded": False,
            "preferred_language": "en",
            "created_at": iso(),
        })

    session_token = data.get("session_token") or f"st_{uuid.uuid4().hex}"
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    response.set_cookie(
        key="session_token", value=session_token,
        httponly=True, secure=True, samesite="none", path="/",
        max_age=7 * 24 * 60 * 60,
    )
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
    return {"user": user, "session_token": session_token}


@api.get("/auth/me")
async def auth_me(user=Depends(current_user)):
    return user


@api.post("/auth/logout")
async def auth_logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


@api.patch("/auth/role")
async def set_role(body: RoleBody, user=Depends(current_user)):
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"role": body.role}})
    u = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return u


@api.post("/auth/onboarding")
async def complete_onboarding(body: OnboardingBody, user=Depends(current_user)):
    profile = body.model_dump()
    profile["onboarded"] = True
    profile["updated_at"] = iso()
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {
            "role": body.role,
            "full_name": body.full_name,
            "phone": body.phone,
            "preferred_language": body.preferred_language or "en",
            "onboarded": True,
        }},
    )
    await db.profiles.update_one(
        {"user_id": user["user_id"]},
        {"$set": {**profile, "user_id": user["user_id"]}},
        upsert=True,
    )
    u = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return u


# ======================================================
# PROFILE
# ======================================================
@api.get("/profile/me")
async def profile_me(user=Depends(current_user)):
    prof = await db.profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {"user": user, "profile": prof or {}}


@api.patch("/profile/me")
async def profile_update(data: dict, user=Depends(current_user)):
    data.pop("user_id", None)
    data["updated_at"] = iso()
    await db.profiles.update_one(
        {"user_id": user["user_id"]}, {"$set": {**data, "user_id": user["user_id"]}}, upsert=True
    )
    if "full_name" in data or "preferred_language" in data or "phone" in data:
        patch = {k: v for k, v in data.items() if k in ("full_name", "preferred_language", "phone")}
        if patch:
            await db.users.update_one({"user_id": user["user_id"]}, {"$set": patch})
    prof = await db.profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return prof


@api.get("/profile/{user_id}")
async def profile_public(user_id: str):
    u = await db.users.find_one(
        {"user_id": user_id}, {"_id": 0, "password_hash": 0, "email": 0}
    )
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    prof = await db.profiles.find_one({"user_id": user_id}, {"_id": 0})
    rating = await db.reviews.aggregate([
        {"$match": {"reviewee_user_id": user_id}},
        {"$group": {"_id": None, "avg": {"$avg": "$rating"}, "count": {"$sum": 1}}},
    ]).to_list(1)
    rating_info = rating[0] if rating else {"avg": 0, "count": 0}
    rating_info.pop("_id", None)
    return {"user": u, "profile": prof or {}, "rating": rating_info}


# ======================================================
# LOCATIONS / CATEGORIES / CROPS / SKILLS
# ======================================================
@api.get("/locations/districts")
async def list_districts():
    return await db.districts.find({}, {"_id": 0}).to_list(1000)


@api.get("/locations/taluks")
async def list_taluks(district_id: str):
    return await db.taluks.find({"district_id": district_id}, {"_id": 0}).to_list(1000)


@api.get("/locations/villages")
async def list_villages(taluk_id: str):
    return await db.villages.find({"taluk_id": taluk_id}, {"_id": 0}).to_list(1000)


@api.get("/categories")
async def list_categories():
    return await db.job_categories.find({}, {"_id": 0}).to_list(500)


@api.get("/crops")
async def list_crops():
    return await db.crops.find({}, {"_id": 0}).to_list(500)


@api.get("/skills")
async def list_skills():
    return await db.skills.find({}, {"_id": 0}).to_list(500)


# ======================================================
# JOBS
# ======================================================
class JobCreate(BaseModel):
    title: str
    description: str
    category_id: str
    crop_type: Optional[str] = None
    work_type: Optional[str] = None
    land_size: Optional[str] = None
    budget_type: Literal["fixed", "daily", "hourly", "milestone", "seasonal"] = "fixed"
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    urgency: Optional[Literal["low", "normal", "urgent"]] = "normal"
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    district: Optional[str] = None
    taluk: Optional[str] = None
    village: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    workers_needed: Optional[int] = 1
    media: Optional[List[str]] = []
    status: Optional[str] = "draft"


@api.post("/jobs")
async def create_job(body: JobCreate, user=Depends(current_user)):
    if user.get("role") not in ("farm_owner", "admin"):
        raise HTTPException(status_code=403, detail="Only Farm Owners can post work")
    job_id = new_id("job")
    doc = body.model_dump()
    doc.update({
        "job_id": job_id,
        "owner_user_id": user["user_id"],
        "workers_filled": 0,
        "cash_booking_fee_status": "pending" if doc.get("payment_mode") == "cash" else "not_required",
        "cash_booking_fee_amount": 400.0 if doc.get("payment_mode") == "cash" else 0,
        "created_at": iso(),
        "updated_at": iso(),
    })
    await db.jobs.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/jobs")
async def list_jobs(
    q: Optional[str] = None,
    category_id: Optional[str] = None,
    district: Optional[str] = None,
    status: Optional[str] = "published",
    urgency: Optional[str] = None,
    budget_type: Optional[str] = None,
    limit: int = 50,
):
    f: dict = {}
    if status:
        f["status"] = status
    if category_id:
        f["category_id"] = category_id
    if district:
        f["district"] = district
    if urgency:
        f["urgency"] = urgency
    if budget_type:
        f["budget_type"] = budget_type
    if q:
        f["$or"] = [{"title": {"$regex": q, "$options": "i"}}, {"description": {"$regex": q, "$options": "i"}}]
    jobs = await db.jobs.find(f, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return jobs


@api.get("/jobs/mine")
async def my_jobs(user=Depends(current_user)):
    jobs = await db.jobs.find({"owner_user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return jobs


@api.get("/jobs/nearby")
async def jobs_nearby(district: Optional[str] = None, limit: int = 20):
    f = {"status": "published"}
    if district:
        f["district"] = district
    jobs = await db.jobs.find(f, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return jobs


@api.get("/jobs/recommended")
async def jobs_recommended(user=Depends(current_user)):
    prof = await db.profiles.find_one({"user_id": user["user_id"]}, {"_id": 0}) or {}
    f = {"status": "published"}
    if prof.get("district"):
        f["district"] = prof["district"]
    jobs = await db.jobs.find(f, {"_id": 0}).sort("created_at", -1).limit(30).to_list(30)
    return jobs


@api.get("/jobs/{job_id}")
async def get_job(job_id: str):
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    owner = await db.users.find_one(
        {"user_id": job["owner_user_id"]},
        {"_id": 0, "password_hash": 0, "email": 0},
    )
    prop_count = await db.proposals.count_documents({"job_id": job_id})
    return {"job": job, "owner": owner, "proposal_count": prop_count}


@api.patch("/jobs/{job_id}")
async def update_job(job_id: str, data: dict, user=Depends(current_user)):
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["owner_user_id"] != user["user_id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    data.pop("job_id", None); data.pop("owner_user_id", None)
    data["updated_at"] = iso()
    await db.jobs.update_one({"job_id": job_id}, {"$set": data})
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    return job


@api.delete("/jobs/{job_id}")
async def delete_job(job_id: str, user=Depends(current_user)):
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["owner_user_id"] != user["user_id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.jobs.delete_one({"job_id": job_id})
    return {"ok": True}


@api.post("/jobs/{job_id}/publish")
async def publish_job(job_id: str, user=Depends(current_user)):
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["owner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.jobs.update_one({"job_id": job_id}, {"$set": {"status": "published", "published_at": iso()}})
    return {"ok": True}


@api.post("/jobs/{job_id}/save")
async def toggle_save_job(job_id: str, user=Depends(current_user)):
    existing = await db.saved_jobs.find_one({"user_id": user["user_id"], "job_id": job_id})
    if existing:
        await db.saved_jobs.delete_one({"user_id": user["user_id"], "job_id": job_id})
        return {"saved": False}
    await db.saved_jobs.insert_one({
        "user_id": user["user_id"], "job_id": job_id, "created_at": iso(),
    })
    return {"saved": True}


@api.get("/saved/jobs")
async def get_saved_jobs(user=Depends(current_user)):
    saved = await db.saved_jobs.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(200)
    job_ids = [s["job_id"] for s in saved]
    jobs = await db.jobs.find({"job_id": {"$in": job_ids}}, {"_id": 0}).to_list(200)
    return jobs


# ======================================================
# PROPOSALS
# ======================================================
class ProposalCreate(BaseModel):
    bid_amount: float
    message: str
    estimated_days: Optional[int] = None
    availability_date: Optional[str] = None


@api.post("/jobs/{job_id}/proposals")
async def submit_proposal(job_id: str, body: ProposalCreate, user=Depends(current_user)):
    if user.get("role") != "farm_partner":
        raise HTTPException(status_code=403, detail="Only Farm Partners can propose")
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    existing = await db.proposals.find_one({"job_id": job_id, "partner_user_id": user["user_id"]})
    if existing:
        raise HTTPException(status_code=400, detail="Already proposed")
    pid = new_id("prop")
    doc = body.model_dump()
    doc.update({
        "proposal_id": pid, "job_id": job_id,
        "partner_user_id": user["user_id"], "status": "pending",
        "created_at": iso(), "updated_at": iso(),
    })
    await db.proposals.insert_one(doc)
    # Notification for owner
    await db.notifications.insert_one({
        "notif_id": new_id("notif"), "user_id": job["owner_user_id"],
        "type": "proposal_received", "title": "New proposal received",
        "body": f"{user.get('full_name') or 'A Farm Partner'} proposed on your job",
        "link": f"/owner/jobs/{job_id}", "read": False, "created_at": iso(),
    })
    doc.pop("_id", None)
    return doc


@api.get("/jobs/{job_id}/proposals")
async def list_job_proposals(job_id: str, user=Depends(current_user)):
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["owner_user_id"] != user["user_id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    proposals = await db.proposals.find({"job_id": job_id}, {"_id": 0}).to_list(500)
    # Attach partner info
    for p in proposals:
        partner = await db.users.find_one(
            {"user_id": p["partner_user_id"]},
            {"_id": 0, "password_hash": 0, "email": 0},
        )
        p["partner"] = partner
    return proposals


@api.get("/proposals/mine")
async def my_proposals(user=Depends(current_user)):
    props = await db.proposals.find({"partner_user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for p in props:
        p["job"] = await db.jobs.find_one({"job_id": p["job_id"]}, {"_id": 0})
    return props


@api.post("/proposals/{proposal_id}/accept")
async def accept_proposal(proposal_id: str, user=Depends(current_user)):
    prop = await db.proposals.find_one({"proposal_id": proposal_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Proposal not found")
    job = await db.jobs.find_one({"job_id": prop["job_id"]}, {"_id": 0})
    if job["owner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.proposals.update_one({"proposal_id": proposal_id}, {"$set": {"status": "accepted", "updated_at": iso()}})
    # Create contract
    contract_id = new_id("contract")
    contract = {
        "contract_id": contract_id,
        "job_id": prop["job_id"],
        "owner_user_id": user["user_id"],
        "partner_user_id": prop["partner_user_id"],
        "agreed_amount": prop["bid_amount"],
        "payment_model": job.get("budget_type", "fixed"),
        "start_date": prop.get("availability_date"),
        "status": "active",
        "created_at": iso(),
    }
    await db.contracts.insert_one(contract)
    await db.jobs.update_one({"job_id": prop["job_id"]}, {"$set": {"status": "in_progress"}})
    await db.notifications.insert_one({
        "notif_id": new_id("notif"), "user_id": prop["partner_user_id"],
        "type": "proposal_accepted", "title": "Your proposal was accepted!",
        "body": f"You've been hired for '{job.get('title')}'",
        "link": f"/partner/contracts/{contract_id}", "read": False, "created_at": iso(),
    })
    contract.pop("_id", None)
    return contract


@api.post("/proposals/{proposal_id}/reject")
async def reject_proposal(proposal_id: str, user=Depends(current_user)):
    prop = await db.proposals.find_one({"proposal_id": proposal_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Proposal not found")
    job = await db.jobs.find_one({"job_id": prop["job_id"]}, {"_id": 0})
    if job["owner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.proposals.update_one({"proposal_id": proposal_id}, {"$set": {"status": "rejected"}})
    return {"ok": True}


@api.post("/proposals/{proposal_id}/withdraw")
async def withdraw_proposal(proposal_id: str, user=Depends(current_user)):
    prop = await db.proposals.find_one({"proposal_id": proposal_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Proposal not found")
    if prop["partner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.proposals.update_one({"proposal_id": proposal_id}, {"$set": {"status": "withdrawn"}})
    return {"ok": True}


# ======================================================
# CONTRACTS + MILESTONES
# ======================================================
@api.get("/contracts")
async def list_contracts(user=Depends(current_user)):
    f = {"$or": [{"owner_user_id": user["user_id"]}, {"partner_user_id": user["user_id"]}]}
    contracts = await db.contracts.find(f, {"_id": 0}).sort("created_at", -1).to_list(500)
    for c in contracts:
        c["job"] = await db.jobs.find_one({"job_id": c["job_id"]}, {"_id": 0})
        c["owner"] = await db.users.find_one(
            {"user_id": c["owner_user_id"]}, {"_id": 0, "password_hash": 0, "email": 0}
        )
        c["partner"] = await db.users.find_one(
            {"user_id": c["partner_user_id"]}, {"_id": 0, "password_hash": 0, "email": 0}
        )
    return contracts


@api.get("/contracts/{contract_id}")
async def get_contract(contract_id: str, user=Depends(current_user)):
    c = await db.contracts.find_one({"contract_id": contract_id}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Contract not found")
    if user["user_id"] not in (c["owner_user_id"], c["partner_user_id"]) and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    c["job"] = await db.jobs.find_one({"job_id": c["job_id"]}, {"_id": 0})
    c["milestones"] = await db.milestones.find({"contract_id": contract_id}, {"_id": 0}).to_list(100)
    return c


class MilestoneCreate(BaseModel):
    title: str
    description: Optional[str] = None
    amount: float
    due_date: Optional[str] = None


@api.post("/contracts/{contract_id}/milestones")
async def add_milestone(contract_id: str, body: MilestoneCreate, user=Depends(current_user)):
    c = await db.contracts.find_one({"contract_id": contract_id}, {"_id": 0})
    if not c or c["owner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    mid = new_id("ms")
    doc = body.model_dump()
    doc.update({"milestone_id": mid, "contract_id": contract_id, "status": "pending", "created_at": iso()})
    await db.milestones.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.post("/milestones/{milestone_id}/fund")
async def fund_milestone(milestone_id: str, user=Depends(current_user)):
    ms = await db.milestones.find_one({"milestone_id": milestone_id}, {"_id": 0})
    if not ms:
        raise HTTPException(status_code=404, detail="Not found")
    contract = await db.contracts.find_one({"contract_id": ms["contract_id"]}, {"_id": 0})
    if not contract or contract["owner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Only the Farm Owner can fund milestones")
    # Mock Razorpay order creation
    order_id = f"order_{uuid.uuid4().hex[:14]}"
    payment_id = f"pay_{uuid.uuid4().hex[:14]}"
    await db.milestones.update_one({"milestone_id": milestone_id}, {"$set": {"status": "funded", "funded_at": iso()}})
    await db.payments.insert_one({
        "payment_id": new_id("pmt"),
        "milestone_id": milestone_id,
        "contract_id": ms["contract_id"],
        "payer_user_id": user["user_id"],
        "razorpay_order_id": order_id,
        "razorpay_payment_id": payment_id,
        "amount": ms["amount"],
        "currency": "INR",
        "fee_amount": round(ms["amount"] * 0.02, 2),
        "payment_status": "captured",
        "payment_type": "milestone_fund",
        "created_at": iso(),
    })
    return {"ok": True, "order_id": order_id, "payment_id": payment_id}


@api.post("/milestones/{milestone_id}/approve")
async def approve_milestone(milestone_id: str, user=Depends(current_user)):
    ms = await db.milestones.find_one({"milestone_id": milestone_id}, {"_id": 0})
    if not ms:
        raise HTTPException(status_code=404, detail="Not found")
    contract = await db.contracts.find_one({"contract_id": ms["contract_id"]}, {"_id": 0})
    if not contract or user["user_id"] not in (contract["owner_user_id"], contract["partner_user_id"]):
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.milestones.update_one({"milestone_id": milestone_id}, {"$set": {"status": "approved", "approved_at": iso()}})
    return {"ok": True}


@api.post("/milestones/{milestone_id}/release")
async def release_milestone(milestone_id: str, user=Depends(current_user)):
    ms = await db.milestones.find_one({"milestone_id": milestone_id}, {"_id": 0})
    if not ms:
        raise HTTPException(status_code=404, detail="Not found")
    c = await db.contracts.find_one({"contract_id": ms["contract_id"]}, {"_id": 0})
    if not c or c["owner_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Only the Farm Owner can release payment")
    await db.milestones.update_one({"milestone_id": milestone_id}, {"$set": {"status": "released", "released_at": iso()}})
    if c:
        await db.payments.insert_one({
            "payment_id": new_id("pmt"), "milestone_id": milestone_id,
            "contract_id": ms["contract_id"],
            "payer_user_id": c["owner_user_id"], "payee_user_id": c["partner_user_id"],
            "amount": ms["amount"], "currency": "INR",
            "payment_status": "paid", "payment_type": "milestone_release",
            "created_at": iso(),
        })
    return {"ok": True}


# ======================================================
# PAYMENTS (mock)
# ======================================================
@api.post("/payments/create-order")
async def create_order(data: dict, user=Depends(current_user)):
    amount = data.get("amount", 0)
    return {
        "order_id": f"order_{uuid.uuid4().hex[:14]}",
        "amount": amount,
        "currency": "INR",
        "key_id_placeholder": "RAZORPAY_KEY_ID (set in backend/.env)",
        "mock": True,
    }


@api.get("/payments/history")
async def payment_history(user=Depends(current_user)):
    f = {"$or": [{"payer_user_id": user["user_id"]}, {"payee_user_id": user["user_id"]}]}
    items = await db.payments.find(f, {"_id": 0}).sort("created_at", -1).to_list(500)
    return items


# ======================================================
# MESSAGES
# ======================================================
@api.get("/chats")
async def list_chats(user=Depends(current_user)):
    threads = await db.chat_threads.find(
        {"participants": user["user_id"]}, {"_id": 0}
    ).sort("updated_at", -1).to_list(200)
    for t in threads:
        other = [p for p in t["participants"] if p != user["user_id"]]
        t["other_user"] = None
        if other:
            t["other_user"] = await db.users.find_one(
                {"user_id": other[0]}, {"_id": 0, "password_hash": 0, "email": 0}
            )
        t["job"] = await db.jobs.find_one({"job_id": t.get("job_id")}, {"_id": 0})
    return threads


@api.post("/chats")
async def open_chat(data: dict, user=Depends(current_user)):
    other_id = data.get("other_user_id")
    job_id = data.get("job_id")
    if not other_id:
        raise HTTPException(status_code=400, detail="other_user_id required")
    participants = sorted([user["user_id"], other_id])
    thread = await db.chat_threads.find_one(
        {"participants": participants, "job_id": job_id}, {"_id": 0}
    )
    if thread:
        return thread
    tid = new_id("thread")
    thread = {
        "thread_id": tid, "participants": participants,
        "job_id": job_id, "created_at": iso(), "updated_at": iso(),
    }
    await db.chat_threads.insert_one(thread)
    thread.pop("_id", None)
    return thread


@api.get("/chats/{thread_id}/messages")
async def get_messages(thread_id: str, user=Depends(current_user)):
    thread = await db.chat_threads.find_one({"thread_id": thread_id}, {"_id": 0})
    if not thread or user["user_id"] not in thread["participants"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    msgs = await db.messages.find({"thread_id": thread_id}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return msgs


@api.post("/chats/{thread_id}/messages")
async def send_message(thread_id: str, data: dict, user=Depends(current_user)):
    thread = await db.chat_threads.find_one({"thread_id": thread_id}, {"_id": 0})
    if not thread or user["user_id"] not in thread["participants"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    msg = {
        "message_id": new_id("msg"), "thread_id": thread_id,
        "sender_user_id": user["user_id"],
        "text": data.get("text", ""), "kind": data.get("kind", "text"),
        "attachments": data.get("attachments", []),
        "created_at": iso(),
    }
    await db.messages.insert_one(msg)
    await db.chat_threads.update_one(
        {"thread_id": thread_id},
        {"$set": {"updated_at": iso(), "last_message": msg["text"][:200]}},
    )
    msg.pop("_id", None)
    return msg


# ======================================================
# REVIEWS
# ======================================================
class ReviewCreate(BaseModel):
    reviewee_user_id: str
    contract_id: Optional[str] = None
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None


@api.post("/reviews")
async def create_review(body: ReviewCreate, user=Depends(current_user)):
    rid = new_id("review")
    doc = body.model_dump()
    doc.update({
        "review_id": rid, "reviewer_user_id": user["user_id"],
        "created_at": iso(),
    })
    await db.reviews.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/reviews/{user_id}")
async def list_reviews(user_id: str):
    items = await db.reviews.find({"reviewee_user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
    for r in items:
        r["reviewer"] = await db.users.find_one(
            {"user_id": r["reviewer_user_id"]},
            {"_id": 0, "password_hash": 0, "email": 0},
        )
    return items


# ======================================================
# NOTIFICATIONS
# ======================================================
@api.get("/notifications")
async def list_notifications(user=Depends(current_user)):
    items = await db.notifications.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).limit(100).to_list(100)
    return items


@api.patch("/notifications/{notif_id}/read")
async def mark_read(notif_id: str, user=Depends(current_user)):
    await db.notifications.update_one(
        {"notif_id": notif_id, "user_id": user["user_id"]}, {"$set": {"read": True}}
    )
    return {"ok": True}


@api.post("/notifications/mark-all-read")
async def mark_all_read(user=Depends(current_user)):
    await db.notifications.update_many({"user_id": user["user_id"]}, {"$set": {"read": True}})
    return {"ok": True}


# ======================================================
# SUPPORT + DISPUTES
# ======================================================
class TicketCreate(BaseModel):
    subject: str
    body: str
    category: Optional[str] = "general"


@api.post("/support/tickets")
async def create_ticket(body: TicketCreate, user=Depends(current_user)):
    tid = new_id("ticket")
    doc = body.model_dump()
    doc.update({
        "ticket_id": tid, "user_id": user["user_id"],
        "status": "open", "created_at": iso(),
    })
    await db.support_tickets.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/support/tickets/mine")
async def my_tickets(user=Depends(current_user)):
    items = await db.support_tickets.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return items


# ======================================================
# MAPS (mock)
# ======================================================
@api.get("/maps/autocomplete")
async def maps_autocomplete(q: str = ""):
    q_lower = q.lower()
    districts = await db.districts.find({}, {"_id": 0}).to_list(100)
    villages = await db.villages.find({}, {"_id": 0}).limit(200).to_list(200)
    results = []
    for d in districts:
        if q_lower in d["name"].lower():
            results.append({"label": d["name"] + ", Karnataka", "type": "district", "id": d["district_id"]})
    for v in villages:
        if q_lower in v["name"].lower():
            results.append({"label": f"{v['name']} (village), Karnataka", "type": "village", "id": v["village_id"]})
    return results[:10]


@api.get("/maps/nearby-jobs")
async def maps_nearby(lat: float = 12.9716, lng: float = 77.5946, radius: float = 50):
    jobs = await db.jobs.find({"status": "published"}, {"_id": 0}).limit(100).to_list(100)
    # Attach mock lat/lng if missing
    for j in jobs:
        if not j.get("lat"):
            j["lat"] = lat + random.uniform(-0.3, 0.3)
            j["lng"] = lng + random.uniform(-0.3, 0.3)
    return jobs


# ======================================================
# ADMIN
# ======================================================
async def require_admin(user=Depends(current_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


@api.get("/admin/overview")
async def admin_overview(user=Depends(require_admin)):
    total_users = await db.users.count_documents({})
    owners = await db.users.count_documents({"role": "farm_owner"})
    partners = await db.users.count_documents({"role": "farm_partner"})
    jobs = await db.jobs.count_documents({})
    active_contracts = await db.contracts.count_documents({"status": "active"})
    payments = await db.payments.aggregate([
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]).to_list(1)
    gmv = payments[0]["total"] if payments else 0
    return {
        "total_users": total_users, "farm_owners": owners, "farm_partners": partners,
        "total_jobs": jobs, "active_contracts": active_contracts, "gmv": gmv,
        "pending_disputes": await db.disputes.count_documents({"status": "open"}),
        "verifications_pending": await db.user_verifications.count_documents({"status": "pending"}),
    }


@api.get("/admin/users")
async def admin_users(limit: int = 100, user=Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return users


@api.get("/admin/jobs")
async def admin_jobs(limit: int = 100, user=Depends(require_admin)):
    jobs = await db.jobs.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return jobs


@api.get("/admin/payments")
async def admin_payments(limit: int = 100, user=Depends(require_admin)):
    items = await db.payments.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return items


@api.get("/admin/analytics")
async def admin_analytics(user=Depends(require_admin)):
    # Category demand
    pipeline = [
        {"$group": {"_id": "$category_id", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10},
    ]
    cats = await db.jobs.aggregate(pipeline).to_list(20)
    for c in cats:
        c["category_id"] = c.pop("_id")
    # District demand
    dist_pipeline = [
        {"$group": {"_id": "$district", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10},
    ]
    districts = await db.jobs.aggregate(dist_pipeline).to_list(20)
    for d in districts:
        d["district"] = d.pop("_id")
    return {"categories": cats, "districts": districts}


# ======================================================
# Root / Health
# ======================================================
@api.get("/")
async def root():
    return {"service": "Go Farm Work API", "status": "ok"}


@api.get("/health")
async def health():
    return {"ok": True, "ts": iso()}


# Register
app.include_router(api)
app.include_router(make_v2_router(db))

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    try:
        await seed_database(db)
        logger.info("Seed complete")
    except Exception as e:
        logger.error(f"Seed failed: {e}")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
