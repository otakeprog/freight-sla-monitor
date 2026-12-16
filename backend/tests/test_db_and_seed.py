from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.seed import run_seed
from app.db.session import SessionLocal
from app.models.master_data import Carrier, Client, Holiday, Packaging, Requester
from app.models.operations import DeliverySla, Quotation
from app.models.rbac import Permission, Role, RolePermission, User, UserPermissionOverride


def _get_effective_permissions(db: Session, user: User) -> set[str]:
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


def test_seed_is_idempotent_and_populates_core_entities():
    with SessionLocal() as db:
        run_seed(db)
        roles_after_first = db.scalar(select(func.count(Role.id)))
        perms_after_first = db.scalar(select(func.count(Permission.id)))
        users_after_first = db.scalar(select(func.count(User.id)))

        run_seed(db)
        assert db.scalar(select(func.count(Role.id))) == roles_after_first == 3
        assert db.scalar(select(func.count(Permission.id))) == perms_after_first == 26
        assert db.scalar(select(func.count(User.id))) == users_after_first == 3

        assert db.scalar(select(func.count(Carrier.id))) >= 1
        assert db.scalar(select(func.count(Requester.id))) >= 1
        assert db.scalar(select(func.count(Packaging.id))) >= 1
        assert db.scalar(select(func.count(Holiday.id))) >= 1
        assert db.scalar(select(func.count(Quotation.id))) >= 1
        assert db.scalar(select(func.count(DeliverySla.id))) >= 1

        rosa_client = db.scalar(select(Client).where(Client.cnpj == "12345678000199"))
        assert rosa_client is not None
        assert rosa_client.is_rosa is True


def test_rbac_effective_permissions_and_overrides():
    with SessionLocal() as db:
        run_seed(db)

        adm = db.scalar(select(User).where(User.email == "admin@freight.local"))
        logistica = db.scalar(select(User).where(User.email == "logistica@freight.local"))
        vendedor = db.scalar(select(User).where(User.email == "vendedor@freight.local"))

        assert adm is not None and logistica is not None and vendedor is not None

        adm_perms = _get_effective_permissions(db, adm)
        log_perms = _get_effective_permissions(db, logistica)
        vend_perms = _get_effective_permissions(db, vendedor)

        assert "users_licenses:manage_permissions" in adm_perms
        assert "users_licenses:manage_permissions" not in log_perms
        assert "quotations:dispatch" in log_perms
        assert "quotations:dispatch" not in vend_perms
        assert "quotations:create" in vend_perms
        # Override concedido no seed para o vendedor de teste
        assert "monitoring:export" in vend_perms