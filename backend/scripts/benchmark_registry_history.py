"""Run: cd backend && PYTHONPATH=. uv run --locked python scripts/benchmark_registry_history.py

Uses an in-memory SQLite database and synthetic seed data; no application database is touched.
"""

import os
import statistics
import time
from datetime import UTC, date, datetime, timedelta

os.environ["DATABASE_URL"] = "sqlite+pysqlite://"
os.environ["REDIS_URL"] = ""
from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import Session, selectinload

from app.db import Base
from app.models import AuditLog, Project, ReferenceValue
from app.seed import seed
from app.services.projects.mutations import previous_stage_probabilities_bulk, to_project_out_dict

engine = create_engine("sqlite+pysqlite:///:memory:")
Base.metadata.create_all(engine)
with Session(engine, expire_on_commit=False) as db:
    seed(db, today=date(2026, 10, 21), projects_count=1000)
    stage = db.scalar(select(ReferenceValue.id).where(ReferenceValue.category == "customer_stage"))
    projects = db.scalars(select(Project).limit(100)).unique().all()
    for p in projects:
        p.stage_scheme = "customer"
        p.stage = None
        p.customer_stage_id = stage
        for i in range(10):
            db.add(
                AuditLog(
                    entity="project",
                    entity_id=p.id,
                    action="update",
                    created_at=datetime(2026, 1, 1, tzinfo=UTC) + timedelta(days=i),
                    payload={
                        "before": {"customer_stage_id": stage, "probability": i},
                        "after": {"customer_stage_id": stage, "probability": i + 1},
                    },
                )
            )
    db.commit()
    project_ids = [p.id for p in projects]
    count = [0]

    @event.listens_for(engine, "before_cursor_execute")
    def count_queries(*args):
        count[0] += 1

    def run(bulk):
        db.expire_all()
        ps = (
            db.scalars(
                select(Project).options(selectinload(Project.financial_entries)).where(Project.id.in_(project_ids))
            )
            .unique()
            .all()
        )
        count[0] = 0
        t = time.perf_counter()
        probs = previous_stage_probabilities_bulk(db, ps) if bulk else None
        result = [to_project_out_dict(p, visited_probabilities=probs.get(p.id, {}) if bulk else None) for p in ps]
        return time.perf_counter() - t, count[0], [(x["id"], x["visited_stage_probabilities"]) for x in result]

    before = [run(False) for _ in range(7)]
    after = [run(True) for _ in range(7)]
    assert all(x[2] == before[0][2] for x in before + after)
    print("projects=100, events=1000, sqlite memory, 7 runs")
    print("before median seconds", round(statistics.median(x[0] for x in before), 4), "queries", before[0][1])
    print("after median seconds", round(statistics.median(x[0] for x in after), 4), "queries", after[0][1])
