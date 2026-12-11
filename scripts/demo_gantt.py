"""Create a clearly marked demo with several months of illustrative history."""
from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from app.core import cache
from app.db import SessionLocal
from app.models import AuditLog, Client, Project, ProjectFinancialEntry, ReferenceValue, Service, User
from app.services.pipeline import gantt


def main():
    now = datetime.now(UTC)
    name = "ДЕМО · Подключение сети учебного кампуса"
    with SessionLocal.begin() as db:
        project = db.scalar(select(Project).where(Project.name == name))
        if project is None:
            def refs(category):
                return list(db.scalars(select(ReferenceValue).where(
                    ReferenceValue.category == category, ReferenceValue.is_active.is_(True)
                ).order_by(ReferenceValue.position, ReferenceValue.id)))

            stages = refs("customer_stage")[:5]
            assert len(stages) == 5
            client = db.scalars(select(Client).order_by(Client.id)).first()
            manager = db.scalar(select(User).where(User.email == "manager1@example.com"))
            start = now - timedelta(days=105)
            project = Project(name=name, description="Учебный пример. Даты переходов и суммы демонстрационные.",
                              client_id=client.id, segment_id=client.segment_id, manager_id=manager.id,
                              service_id=db.scalar(select(Service.id).order_by(Service.id).limit(1)),
                              stage_scheme="customer", customer_stage_id=stages[-1].id,
                              probability=stages[-1].probability, start_date=start.date(),
                              expected_close_date=(now + timedelta(days=30)).date(),
                              created_at=start, updated_at=now, implementation_year=now.year,
                              amount=1500000, cost=600000)
            db.add(project)
            db.flush()
            for i, (stage, days) in enumerate(zip(stages, [105, 83, 62, 40, 18], strict=True)):
                db.add(AuditLog(entity="project", entity_id=project.id,
                                action="update" if i else "create", created_at=now-timedelta(days=days),
                                payload={"demo": True, "before": {"customer_stage_id": stages[i-1].id} if i else {},
                                         "after": {"name": name, "customer_stage_id": stage.id}}))
            for days, revenue, cost in [(75, 300, 150), (45, 500, 220), (15, 700, 230)]:
                month = now - timedelta(days=days)
                for kind, amount in [("revenue", revenue), ("cost", cost)]:
                    db.add(ProjectFinancialEntry(project_id=project.id, year=month.year, month=month.month,
                                                 kind=kind, amount=amount, vat_included=False,
                                                 status_id=refs(kind+"_status")[0].id,
                                                 article_id=refs("cost_article")[0].id if kind=="cost" else None,
                                                 cost_type_id=refs("cost_type")[0].id if kind=="cost" else None))
            db.flush()
            db.expire(project)
        data = gantt(db, project, now.date())
        counts = [len(data[key]) for key in ("stages", "revenue", "costs")]
        assert counts == [5, 3, 3], counts
        print(project.id, counts)
    cache.bump("analytics")


if __name__ == "__main__":
    main()
