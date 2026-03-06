from pydantic import BaseModel
from typing import Optional

class RegisterRequest(BaseModel):
    phone_number: str
    password: str

class LoginRequest(BaseModel):
    phone_number: str
    password: str


class AuthResponse(BaseModel):
    success: bool
    message: str
    token: Optional[str] = None

class CipherRequest(BaseModel):
    text: str
    shift: int

class CipherResponse(BaseModel):
    result: str

class SessionCheckResponse(BaseModel):
    logged_in: bool
