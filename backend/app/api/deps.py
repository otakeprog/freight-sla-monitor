from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.rbac import Permission, Role, RolePermission, User, UserPermissionOverride

bearer_scheme = HTTPBearer(auto_error=False)


def get_effective_permissions(db: Session, user: User) -> set[str]:
    role_perms = db.scalars(
        select(Permission.code)
        .join(RolePermission, RolePermission.permission_id == Permission.id)
        .where(RolePermission.role_id == user.role_id)
    ).all()
    effective = set(role_perms)

    overrides = db.scalars(
        select(UserPermissionOverride).where(UserPermissionOverride.user_id == user.id)
    ).all()
    for ov in overrides:
        perm = db.get(Permission, ov.permission_id)
        if perm:
            if ov.allowed:
                effective.add(perm.code)
            else:
                effective.discard(perm.code)

    return effective


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de autenticacao ausente ou invalido",
        )

    try:
        payload = decode_access_token(credentials.credentials)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expirado",
        )
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token invalido",
        )

    user_id_raw = payload.get("sub")
    if not user_id_raw:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Payload de token invalido",
        )

    user = db.get(User, int(user_id_raw))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario inativo ou nao encontrado",
        )

    return user


def require_permission(permission_code: str):
    def _checker(
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> User:
        role = db.get(Role, current_user.role_id)
        if role and role.code == "ADM":
            return current_user

        perms = get_effective_permissions(db, current_user)
        if permission_code not in perms:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permissao necessaria ausente: {permission_code}",
            )
        return current_user

    return _checker