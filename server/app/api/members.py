from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_current_workspace
from app.db.database import get_db
from app.models.department import Department
from app.models.membership import WorkspaceMembership
from app.models.user import User
from app.models.workspace import Workspace
from app.schemas.organization import (
    MemberCreate, MemberUpdate, MemberStatusUpdate,
)


router = APIRouter(prefix="/members", tags=["Members"])


def actor_membership(db, workspace, user):
    membership = db.scalar(
        select(WorkspaceMembership).where(
            WorkspaceMembership.workspace_id == workspace.id,
            WorkspaceMembership.user_id == user.id,
            WorkspaceMembership.status == "active",
        )
    )
    if not membership or membership.role not in ("owner", "admin"):
        raise HTTPException(403, "Only workspace owners and admins can manage members")
    return membership


def validate_department(db, workspace, department_id):
    if department_id is None:
        return
    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.workspace_id == workspace.id,
        )
    )
    if not department:
        raise HTTPException(404, "Department not found in this workspace")


def member_data(membership):
    return {
        "id": membership.id,
        "user_id": membership.user.id,
        "full_name": membership.user.full_name,
        "email": membership.user.email,
        "role": membership.role,
        "status": membership.status,
        "department_id": membership.department_id,
        "department_name": (
            membership.department.name if membership.department else None
        ),
        "joined_at": membership.joined_at,
        "created_at": membership.created_at,
    }


def get_target(db, workspace, membership_id):
    target = db.scalar(
        select(WorkspaceMembership).where(
            WorkspaceMembership.id == membership_id,
            WorkspaceMembership.workspace_id == workspace.id,
        )
    )
    if not target:
        raise HTTPException(404, "Member not found")
    return target


def protect_target(actor, target, current_user):
    if target.role == "owner":
        raise HTTPException(403, "Workspace owner accounts cannot be changed here")
    if actor.role == "admin" and target.role == "admin":
        raise HTTPException(403, "Only an owner can manage another admin")
    if target.user_id == current_user.id:
        raise HTTPException(403, "You cannot change your own membership")


@router.get("")
def get_members(
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(WorkspaceMembership)
        .where(WorkspaceMembership.workspace_id == workspace.id)
        .order_by(WorkspaceMembership.created_at.asc())
    ).all()
    return [member_data(row) for row in rows]


@router.post("", status_code=201)
def add_member(
    data: MemberCreate,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    actor = actor_membership(db, workspace, user)

    if actor.role == "admin" and data.role in ("owner", "admin"):
        raise HTTPException(403, "Only an owner can assign owner or admin roles")

    validate_department(db, workspace, data.department_id)

    new_user = db.scalar(
        select(User).where(func.lower(User.email) == data.email.lower())
    )
    if not new_user or not new_user.is_active or not new_user.is_email_verified:
        raise HTTPException(
            404, "No active, verified RWTS account exists with this email"
        )

    existing = db.scalar(
        select(WorkspaceMembership).where(
            WorkspaceMembership.workspace_id == workspace.id,
            WorkspaceMembership.user_id == new_user.id,
        )
    )
    if existing:
        raise HTTPException(409, "This user already belongs to the workspace")

    membership = WorkspaceMembership(
        user_id=new_user.id,
        workspace_id=workspace.id,
        department_id=data.department_id,
        role=data.role,
        status="active",
        invited_by=user.id,
        joined_at=datetime.now(timezone.utc),
    )
    db.add(membership)
    db.commit()
    db.refresh(membership)
    return member_data(membership)


@router.patch("/{membership_id}")
def update_member(
    membership_id: UUID,
    data: MemberUpdate,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    actor = actor_membership(db, workspace, user)
    target = get_target(db, workspace, membership_id)

    if target.user_id == user.id and data.role is not None:
        raise HTTPException(403, "You cannot change your own role")

    if target.role == "owner" and data.role not in (None, "owner"):
        raise HTTPException(403, "Owner role cannot be changed here")

    if actor.role == "admin":
        if target.role == "admin":
            raise HTTPException(403, "Only an owner can manage another admin")
        if data.role in ("owner", "admin"):
            raise HTTPException(403, "Only an owner can assign owner or admin roles")

    validate_department(db, workspace, data.department_id)

    changes = data.model_dump(exclude_unset=True)
    for key, value in changes.items():
        setattr(target, key, value)

    db.commit()
    db.refresh(target)
    return member_data(target)


@router.patch("/{membership_id}/status")
def update_member_status(
    membership_id: UUID,
    data: MemberStatusUpdate,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    actor = actor_membership(db, workspace, user)
    target = get_target(db, workspace, membership_id)
    protect_target(actor, target, user)

    target.status = data.status
    if data.status == "active" and target.joined_at is None:
        target.joined_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(target)
    return member_data(target)


@router.delete("/{membership_id}", status_code=204)
def remove_member(
    membership_id: UUID,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    actor = actor_membership(db, workspace, user)
    target = get_target(db, workspace, membership_id)
    protect_target(actor, target, user)

    db.delete(target)
    db.commit()