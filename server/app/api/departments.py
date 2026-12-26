from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_current_workspace
from app.db.database import get_db
from app.models.department import Department
from app.models.membership import WorkspaceMembership
from app.models.user import User
from app.models.workspace import Workspace
from app.schemas.organization import (
    DepartmentCreate, DepartmentUpdate, DepartmentResponse,
)


router = APIRouter(prefix="/departments", tags=["Departments"])


def require_manager(db, workspace, user):
    membership = db.scalar(
        select(WorkspaceMembership).where(
            WorkspaceMembership.workspace_id == workspace.id,
            WorkspaceMembership.user_id == user.id,
            WorkspaceMembership.status == "active",
        )
    )
    if not membership or membership.role not in ("owner", "admin", "manager"):
        raise HTTPException(403, "You cannot manage departments")


@router.get("", response_model=list[DepartmentResponse])
def get_departments(
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    return db.scalars(
        select(Department)
        .where(Department.workspace_id == workspace.id)
        .order_by(Department.name)
    ).all()


@router.post("", response_model=DepartmentResponse, status_code=201)
def create_department(
    data: DepartmentCreate,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_manager(db, workspace, user)

    department = Department(
        workspace_id=workspace.id,
        **data.model_dump(),
    )
    db.add(department)

    try:
        db.commit()
        db.refresh(department)
        return department
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Department name or code already exists")


@router.patch("/{department_id}", response_model=DepartmentResponse)
def update_department(
    department_id: UUID,
    data: DepartmentUpdate,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_manager(db, workspace, user)

    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.workspace_id == workspace.id,
        )
    )
    if not department:
        raise HTTPException(404, "Department not found")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(department, key, value)

    try:
        db.commit()
        db.refresh(department)
        return department
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Department name or code already exists")


@router.delete("/{department_id}", status_code=204)
def delete_department(
    department_id: UUID,
    workspace: Workspace = Depends(get_current_workspace),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_manager(db, workspace, user)

    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.workspace_id == workspace.id,
        )
    )
    if not department:
        raise HTTPException(404, "Department not found")

    db.delete(department)
    db.commit()