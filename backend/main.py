"""
FastAPI backend for the WhatsApp Caesar Cipher Bot.
Provides register, login, cipher, and decipher endpoints.
"""

from fastapi import FastAPI, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from database import engine, Base, get_db
from models import User
from schemas import (
    RegisterRequest,
    LoginRequest,
    AuthResponse,
    CipherRequest,
    CipherResponse,
    SessionCheckResponse,
)
from cipher import ALPHABET, cipher_string, decipher_string, hash_password, verify_password
from auth import create_token, verify_token

# Create tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="WhatsApp Caesar Bot API")


def get_current_user(authorization: str = Header(...)):
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    phone = verify_token(token)
    if phone is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return phone

@app.post("/register", response_model=AuthResponse)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.phone_number == req.phone_number).first()
    if existing:
        return AuthResponse(success=False, message="User already registered.")

    hashed = hash_password(req.password)
    user = User(phone_number=req.phone_number, password_hash=hashed)
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_token(user.phone_number)
    return AuthResponse(
        success=True,
        message="Registration successful!",
        token=token,
    )


@app.post("/login", response_model=AuthResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.phone_number == req.phone_number).first()
    if not user:
        return AuthResponse(success=False, message="User not found. Please register first.")

    if not verify_password(req.password, user.password_hash):
        return AuthResponse(success=False, message="Incorrect password.")

    token = create_token(user.phone_number)
    return AuthResponse(
        success=True,
        message="Login successful!",
        token=token,
    )

@app.post("/cipher", response_model=CipherResponse)
def cipher(req: CipherRequest, _user: str = Depends(get_current_user)):
    result = cipher_string(req.text, ALPHABET, req.shift)
    return CipherResponse(result=result)

@app.post("/decipher", response_model=CipherResponse)
def decipher(req: CipherRequest, _user: str = Depends(get_current_user)):
    result = decipher_string(req.text, ALPHABET, req.shift)
    return CipherResponse(result=result)

@app.get("/session", response_model=SessionCheckResponse)
def check_session(_user: str = Depends(get_current_user)):
    return SessionCheckResponse(logged_in=True)
