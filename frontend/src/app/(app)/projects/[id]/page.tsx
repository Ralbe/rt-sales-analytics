"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";

import { hasProjectEditDraft, ProjectForm } from "@/components/ProjectForm";
import { ProjectArchiveActions } from "@/components/ProjectArchiveActions";
import { ProjectGantt } from "@/components/ProjectGantt";
import { ProjectHistory } from "@/components/ProjectHistory";
import { ProjectPrint } from "@/components/ProjectPrint";
import { QueryState } from "@/components/QueryState";
import { api } from "@/lib/api";
import { useMe } from "@/lib/hooks";
import type { Project } from "@/lib/types";

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  return <ProjectDetails key={id} id={id} />;
}

function ProjectDetails({ id }: { id: string }) {
  const { data: user } = useMe();
  const [hasDraft] = useState(() => user !== undefined && hasProjectEditDraft(user.id, id));
  const projectQuery = useQuery({
    queryKey: ["project", id],
    queryFn: () => api<Project>(`/projects/${id}`),
    // Восстанавливаем черновик только после чтения текущей версии с сервера.
    refetchOnMount: hasDraft ? "always" : undefined,
  });
  const project = projectQuery.data;
  const draftPending = hasDraft && (!projectQuery.isFetchedAfterMount || projectQuery.isError);

  return (
    <>
      <div className="page-header">
        <h1>{project ? project.name : "Проект"}</h1>
        {project && (
          <span className="muted">
            {project.client.name} · обновлён {new Date(project.updated_at).toLocaleDateString("ru-RU")}
          </span>
        )}
        {project && <ProjectArchiveActions project={project} disabled={projectQuery.isFetching || projectQuery.isError} />}
      </div>
      <div className="page-body">
        <ProjectPrint project={project} pending={projectQuery.fetchStatus !== "idle"} failed={projectQuery.isError} />
        <QueryState query={projectQuery} title="Не удалось загрузить проект" />
        {project?.archived_at && (
          <div className="alert info" role="status">
            Проект в архиве с {new Date(project.archived_at).toLocaleString("ru-RU")}. Для редактирования восстановите проект.
          </div>
        )}
        {project && <ProjectForm key={project.id} project={project} readOnly={!!project.archived_at} draftPending={draftPending} />}
        {project && !projectQuery.error && <ProjectGantt projectId={project.id} />}
        {project && !projectQuery.error && <ProjectHistory projectId={project.id} />}
      </div>
    </>
  );
}
