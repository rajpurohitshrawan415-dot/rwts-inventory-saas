from alembic import op
import sqlalchemy as sa


revision = "b7c1d9e2a430"
down_revision = "823778400573"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "departments",
        sa.Column("code", sa.String(length=30), nullable=True),
    )

    op.execute("""
        UPDATE departments
        SET code = 'DEPT-' || UPPER(SUBSTRING(id::text, 1, 8))
        WHERE code IS NULL
    """)

    op.alter_column(
        "departments", "code",
        existing_type=sa.String(length=30),
        nullable=False,
    )

    op.create_unique_constraint(
        "uq_department_workspace_code",
        "departments",
        ["workspace_id", "code"],
    )

    op.add_column(
        "workspace_memberships",
        sa.Column("department_id", sa.Uuid(), nullable=True),
    )

    op.create_foreign_key(
        "fk_membership_department",
        "workspace_memberships",
        "departments",
        ["department_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade():
    op.drop_constraint(
        "fk_membership_department",
        "workspace_memberships",
        type_="foreignkey",
    )
    op.drop_column("workspace_memberships", "department_id")

    op.drop_constraint(
        "uq_department_workspace_code",
        "departments",
        type_="unique",
    )
    op.drop_column("departments", "code")