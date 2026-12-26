
"""add email verification to users

Revision ID: aa00cdc72f0f
Revises: f94b0666967e
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "aa00cdc72f0f"
down_revision: Union[str, Sequence[str], None] = "f94b0666967e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "is_email_verified",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )

    op.alter_column(
        "users",
        "is_email_verified",
        server_default=None,
    )


def downgrade() -> None:
    op.drop_column("users", "is_email_verified")
