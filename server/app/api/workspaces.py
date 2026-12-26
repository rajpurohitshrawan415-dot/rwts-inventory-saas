
from uuid import UUID
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workspace import Workspace
from app.models.membership import WorkspaceMembership
from app.schemas.profile import (
    WorkspaceCreate,
    WorkspaceUpdate,
    WorkspaceResponse,
)

router = APIRouter(prefix="/workspaces", tags=["Workspaces"])


@router.get("")
def get_my_workspaces(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        select(Workspace, WorkspaceMembership)
        .join(WorkspaceMembership, Workspace.id == WorkspaceMembership.workspace_id)
        .where(
            WorkspaceMembership.user_id == current_user.id,
            WorkspaceMembership.status == "active",
            Workspace.is_active.is_(True),
        )
        .order_by(Workspace.created_at.asc())
    )

    rows = db.execute(statement).all()

    return [
        {
            "id": str(workspace.id),
            "name": workspace.name,
            "role": membership.role,
            "membership_status": membership.status,
        }
        for workspace, membership in rows
    ]


@router.post("", response_model=WorkspaceResponse, status_code=201)
def create_workspace(
    data: WorkspaceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workspace = Workspace(
        name=data.name,
        created_by=current_user.id,
        is_active=True,
    )

    try:
        db.add(workspace)
        db.flush()

        membership = WorkspaceMembership(
            user_id=current_user.id,
            workspace_id=workspace.id,
            role="owner",
            status="active",
            joined_at=datetime.now(timezone.utc),
        )
        db.add(membership)
        db.commit()
        db.refresh(workspace)
        return workspace
    except Exception:
        db.rollback()
        raise


@router.patch("/{workspace_id}", response_model=WorkspaceResponse)
def update_workspace(
    workspace_id: UUID,
    data: WorkspaceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    membership = db.scalar(
        select(WorkspaceMembership).where(
            WorkspaceMembership.workspace_id == workspace_id,
            WorkspaceMembership.user_id == current_user.id,
            WorkspaceMembership.status == "active",
        )
    )

    if not membership:
        raise HTTPException(404, "Workspace not found")

    if membership.role not in ["owner", "admin"]:
        raise HTTPException(403, "Only workspace owners and admins can update workspace details")

    workspace = db.get(Workspace, workspace_id)

    if not workspace or not workspace.is_active:
        raise HTTPException(404, "Workspace not found")

    workspace.name = data.name
    db.commit()
    db.refresh(workspace)
    return workspace
