from decimal import Decimal
from typing import Literal
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


ItemType = Literal["consumable", "non-consumable", "individual-asset"]


class InventoryItemCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    sku: str = Field(min_length=1, max_length=100)
    type: ItemType
    category: str = Field(min_length=1, max_length=100)
    quantity: Decimal = Field(default=Decimal("1"), ge=0)
    unit: str = Field(min_length=1, max_length=30)
    location: str = Field(min_length=1, max_length=150)
    min_stock: Decimal = Field(default=Decimal("0"), ge=0)
    asset_tag: str | None = Field(default=None, max_length=100)
    condition: str | None = Field(default=None, max_length=30)
    assigned_to: str | None = Field(default="Unassigned", max_length=150)

    @field_validator("name", "sku", "category", "unit", "location")
    @classmethod
    def clean_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty")
        return value

    @model_validator(mode="after")
    def validate_asset(self):
        if self.type == "individual-asset" and not self.asset_tag:
            raise ValueError("Asset tag is required for individual assets")
        return self


class InventoryItemUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    sku: str | None = Field(default=None, min_length=1, max_length=100)
    category: str | None = Field(default=None, min_length=1, max_length=100)
    unit: str | None = Field(default=None, min_length=1, max_length=30)
    location: str | None = Field(default=None, min_length=1, max_length=150)
    min_stock: Decimal | None = Field(default=None, ge=0)
    asset_tag: str | None = Field(default=None, max_length=100)
    condition: str | None = Field(default=None, max_length=30)

    @field_validator("name", "sku", "category", "unit", "location")
    @classmethod
    def clean_text(cls, value):
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty")
        return value


class AssignmentUpdate(BaseModel):
    assigned_to: str = Field(min_length=1, max_length=150)

    @field_validator("assigned_to")
    @classmethod
    def clean_assignee(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Assignee cannot be empty")
        return value


class StockMovementCreate(BaseModel):
    type: Literal["IN", "OUT", "ADJUSTMENT"]
    quantity: Decimal | None = Field(default=None, gt=0)
    new_balance: Decimal | None = Field(default=None, ge=0)
    reason: str = Field(min_length=1, max_length=500)

    @field_validator("reason")
    @classmethod
    def clean_reason(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Reason is required")
        return value

    @model_validator(mode="after")
    def validate_movement(self):
        if self.type in ("IN", "OUT") and self.quantity is None:
            raise ValueError("Quantity is required for IN and OUT")
        if self.type == "ADJUSTMENT" and self.new_balance is None:
            raise ValueError("New balance is required for adjustment")
        return self


class InventoryItemResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    name: str
    sku: str
    type: str
    category: str
    quantity: Decimal
    unit: str
    location: str
    min_stock: Decimal
    asset_tag: str | None
    condition: str | None
    assigned_to: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StockMovementResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    item_id: UUID
    item_name: str
    sku: str
    type: str
    quantity: Decimal
    change: Decimal
    previous_balance: Decimal
    new_balance: Decimal
    unit: str
    reason: str
    created_by: UUID
    created_at: datetime