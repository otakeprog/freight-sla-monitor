from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_effective_permissions
from app.core.security import create_access_token, verify_password
from app.db.session import get_db
from app.models.rbac import Role, User

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: str
    password: str


class UserMeResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    requester_id: int | None
    permissions: list[str]


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserMeResponse


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.lower().strip()))
    if not user or not user.is_active or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha invalidos",
        )

    role = db.get(Role, user.role_id)
    role_code = role.code if role else "VENDEDOR"
    perms = sorted(get_effective_permissions(db, user))
    token = create_access_token(
        subject=str(user.id),
        extra_claims={"role": role_code, "email": user.email},
    )

    return LoginResponse(
        access_token=token,
        user=UserMeResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            role=role_code,
            requester_id=user.requester_id,
            permissions=perms,
        ),
    )


@router.get("/me", response_model=UserMeResponse)
def me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    role = db.get(Role, current_user.role_id)
    role_code = role.code if role else "VENDEDOR"
    perms = sorted(get_effective_permissions(db, current_user))
    return UserMeResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=role_code,
        requester_id=current_user.requester_id,
        permissions=perms,
    )