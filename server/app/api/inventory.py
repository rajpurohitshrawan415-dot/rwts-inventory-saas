from decimal import Decimal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_current_workspace
from app.db.database import get_db
from app.models.user import User
from app.models.workspace import Workspace
from app.models.inventory import InventoryItem, StockMovement
from app.schemas.inventory import (
    InventoryItemCreate, InventoryItemUpdate, InventoryItemResponse,
    AssignmentUpdate, StockMovementCreate, StockMovementResponse
)


router = APIRouter(prefix="/inventory", tags=["Inventory"])


def require_manager_role(current_user: User, workspace: Workspace, db: Session):
    from app.models.membership import WorkspaceMembership

    membership = db.scalar(
        select(WorkspaceMembership).where(
            WorkspaceMembership.workspace_id == workspace.id,
            WorkspaceMembership.user_id == current_user.id,
            WorkspaceMembership.status == "active",
        )
    )

    if not membership or membership.role not in ("owner", "admin", "manager"):
        raise HTTPException(403, "You do not have permission to modify inventory")


def get_item(item_id: UUID, workspace: Workspace, db: Session):
    item = db.scalar(
        select(InventoryItem).where(
            InventoryItem.id == item_id,
            InventoryItem.workspace_id == workspace.id,
        )
    )
    if not item:
        raise HTTPException(404, "Inventory item not found")
    return item


@router.get("", response_model=list[InventoryItemResponse])
def list_inventory(
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    return db.scalars(
        select(InventoryItem)
        .where(InventoryItem.workspace_id == workspace.id)
        .order_by(InventoryItem.created_at.desc())
    ).all()


@router.post("", response_model=InventoryItemResponse, status_code=201)
def create_inventory_item(
    data: InventoryItemCreate,
    current_user: User = Depends(get_current_user),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    require_manager_role(current_user, workspace, db)

    quantity = Decimal("1") if data.type == "individual-asset" else data.quantity

    item = InventoryItem(
        workspace_id=workspace.id,
        name=data.name,
        sku=data.sku,
        type=data.type,
        category=data.category,
        quantity=quantity,
        unit=data.unit,
        location=data.location,
        min_stock=data.min_stock,
        asset_tag=data.asset_tag,
        condition=data.condition,
        assigned_to=data.assigned_to or "Unassigned",
    )
    db.add(item)

    try:
        db.flush()

        if data.type != "individual-asset" and quantity > 0:
            db.add(StockMovement(
                workspace_id=workspace.id,
                item_id=item.id,
                type="OPENING",
                quantity=quantity,
                change=quantity,
                previous_balance=Decimal("0"),
                new_balance=quantity,
                unit=data.unit,
                reason="Opening stock",
                created_by=current_user.id,
            ))

        db.commit()
        db.refresh(item)
        return item
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "SKU or asset tag already exists in this workspace")


@router.patch("/{item_id}", response_model=InventoryItemResponse)
def update_inventory_item(
    item_id: UUID,
    data: InventoryItemUpdate,
    current_user: User = Depends(get_current_user),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    require_manager_role(current_user, workspace, db)
    item = get_item(item_id, workspace, db)

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)

    try:
        db.commit()
        db.refresh(item)
        return item
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "SKU or asset tag already exists in this workspace")


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_inventory_item(
    item_id: UUID,
    current_user: User = Depends(get_current_user),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    require_manager_role(current_user, workspace, db)
    item = get_item(item_id, workspace, db)
    db.delete(item)
    db.commit()


@router.patch("/{item_id}/assignment", response_model=InventoryItemResponse)
def update_asset_assignment(
    item_id: UUID,
    data: AssignmentUpdate,
    current_user: User = Depends(get_current_user),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    require_manager_role(current_user, workspace, db)
    item = get_item(item_id, workspace, db)

    if item.type != "individual-asset":
        raise HTTPException(400, "Only individual assets can be assigned")

    item.assigned_to = data.assigned_to
    db.commit()
    db.refresh(item)
    return item


@router.get("/movements", response_model=list[StockMovementResponse])
def list_stock_movements(
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(StockMovement, InventoryItem.name, InventoryItem.sku)
        .join(InventoryItem, StockMovement.item_id == InventoryItem.id)
        .where(StockMovement.workspace_id == workspace.id)
        .order_by(StockMovement.created_at.desc())
    ).all()

    return [
        {
            "id": movement.id,
            "workspace_id": movement.workspace_id,
            "item_id": movement.item_id,
            "item_name": name,
            "sku": sku,
            "type": movement.type,
            "quantity": movement.quantity,
            "change": movement.change,
            "previous_balance": movement.previous_balance,
            "new_balance": movement.new_balance,
            "unit": movement.unit,
            "reason": movement.reason,
            "created_by": movement.created_by,
            "created_at": movement.created_at,
        }
        for movement, name, sku in rows
    ]


@router.post("/{item_id}/movements", response_model=StockMovementResponse, status_code=201)
def create_stock_movement(
    item_id: UUID,
    data: StockMovementCreate,
    current_user: User = Depends(get_current_user),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
):
    require_manager_role(current_user, workspace, db)

    item = db.scalar(
        select(InventoryItem)
        .where(
            InventoryItem.id == item_id,
            InventoryItem.workspace_id == workspace.id,
        )
        .with_for_update()
    )

    if not item:
        raise HTTPException(404, "Inventory item not found")
    if item.type == "individual-asset":
        raise HTTPException(400, "Stock movements are not available for individual assets")

    previous = item.quantity

    if data.type == "IN":
        change = data.quantity
        new_balance = previous + change
        movement_quantity = data.quantity
    elif data.type == "OUT":
        change = -data.quantity
        new_balance = previous + change
        movement_quantity = data.quantity
        if new_balance < 0:
            raise HTTPException(400, "Insufficient stock")
    else:
        new_balance = data.new_balance
        change = new_balance - previous
        movement_quantity = abs(change)
        if change == 0:
            raise HTTPException(400, "New balance is the same as current stock")

    item.quantity = new_balance

    movement = StockMovement(
        workspace_id=workspace.id,
        item_id=item.id,
        type=data.type,
        quantity=movement_quantity,
        change=change,
        previous_balance=previous,
        new_balance=new_balance,
        unit=item.unit,
        reason=data.reason,
        created_by=current_user.id,
    )

    db.add(movement)
    db.commit()
    db.refresh(movement)

    return {
        "id": movement.id,
        "workspace_id": movement.workspace_id,
        "item_id": movement.item_id,
        "item_name": item.name,
        "sku": item.sku,
        "type": movement.type,
        "quantity": movement.quantity,
        "change": movement.change,
        "previous_balance": movement.previous_balance,
        "new_balance": movement.new_balance,
        "unit": movement.unit,
        "reason": movement.reason,
        "created_by": movement.created_by,
        "created_at": movement.created_at,
    }