"""create workspace inventory tables

Revision ID: 823778400573
Revises: 119f9177cc4e
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "823778400573"
down_revision: Union[str, Sequence[str], None] = "119f9177cc4e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "inventory_items",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("workspace_id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("sku", sa.String(100), nullable=False),
        sa.Column("type", sa.String(30), nullable=False),
        sa.Column("category", sa.String(100), nullable=False),
        sa.Column("quantity", sa.Numeric(12, 2), nullable=False),
        sa.Column("unit", sa.String(30), nullable=False),
        sa.Column("location", sa.String(150), nullable=False),
        sa.Column("min_stock", sa.Numeric(12, 2), nullable=False),
        sa.Column("asset_tag", sa.String(100), nullable=True),
        sa.Column("condition", sa.String(30), nullable=True),
        sa.Column("assigned_to", sa.String(150), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False
        ),
        sa.CheckConstraint(
            "type IN ('consumable', 'non-consumable', 'individual-asset')",
            name="ck_inventory_type"
        ),
        sa.CheckConstraint("quantity >= 0", name="ck_inventory_quantity"),
        sa.CheckConstraint("min_stock >= 0", name="ck_inventory_min_stock"),
        sa.ForeignKeyConstraint(
            ["workspace_id"], ["workspaces.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "workspace_id", "asset_tag",
            name="uq_workspace_asset_tag"
        )
    )

    op.create_index(
        "ix_inventory_items_workspace_id",
        "inventory_items",
        ["workspace_id"]
    )

    op.execute(
        """
        CREATE UNIQUE INDEX uq_inventory_workspace_sku_lower
        ON inventory_items (workspace_id, lower(sku))
        """
    )

    op.create_table(
        "stock_movements",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("workspace_id", sa.Uuid(), nullable=False),
        sa.Column("item_id", sa.Uuid(), nullable=False),
        sa.Column("type", sa.String(20), nullable=False),
        sa.Column("quantity", sa.Numeric(12, 2), nullable=False),
        sa.Column("change", sa.Numeric(12, 2), nullable=False),
        sa.Column("previous_balance", sa.Numeric(12, 2), nullable=False),
        sa.Column("new_balance", sa.Numeric(12, 2), nullable=False),
        sa.Column("unit", sa.String(30), nullable=False),
        sa.Column("reason", sa.String(500), nullable=False),
        sa.Column("created_by", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False
        ),
        sa.CheckConstraint(
            "type IN ('OPENING', 'IN', 'OUT', 'ADJUSTMENT')",
            name="ck_stock_movement_type"
        ),
        sa.ForeignKeyConstraint(
            ["workspace_id"], ["workspaces.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["item_id"], ["inventory_items.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["created_by"], ["users.id"], ondelete="RESTRICT"
        ),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "ix_stock_movements_workspace_id",
        "stock_movements",
        ["workspace_id"]
    )
    op.create_index(
        "ix_stock_movements_item_id",
        "stock_movements",
        ["item_id"]
    )


def downgrade() -> None:
    op.drop_index("ix_stock_movements_item_id", table_name="stock_movements")
    op.drop_index("ix_stock_movements_workspace_id", table_name="stock_movements")
    op.drop_table("stock_movements")

    op.execute("DROP INDEX IF EXISTS uq_inventory_workspace_sku_lower")
    op.drop_index("ix_inventory_items_workspace_id", table_name="inventory_items")
    op.drop_table("inventory_items")