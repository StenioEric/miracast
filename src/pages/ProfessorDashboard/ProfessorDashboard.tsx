import { useRef, useState } from "react";
import type { MouseEvent } from "react";

import type { TeacherClass } from "../../services/teacherClasses";
import { Button } from "../../components/Button/Button";
import { ContentCard } from "../../components/ContentCard/ContentCard";
import { ProfessorLayout } from "../../components/ProfessorLayout/ProfessorLayout";
import "./ProfessorDashboard.css";

type ProfessorDashboardProps = {
  rooms: TeacherClass[];
  status?: string;
  onCreateRoom: () => void;
  onOpenRoom: (code: string) => void;
  onDeleteRoom: (id: string) => Promise<void>;
  onBack: () => void;
};

export function ProfessorDashboard({ rooms, status, onCreateRoom, onOpenRoom, onDeleteRoom, onBack }: ProfessorDashboardProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [roomToDelete, setRoomToDelete] = useState<TeacherClass | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function openConfirmation(event: MouseEvent<HTMLButtonElement>, room: TeacherClass) {
    event.currentTarget.focus({ preventScroll: true });
    setRoomToDelete(room);
    setDeleteError("");
    dialog.current?.showModal();
  }

  async function confirmDeletion() {
    if (!roomToDelete || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await onDeleteRoom(roomToDelete.id);
      dialog.current?.close();
    } catch (problem) {
      setDeleteError(problem instanceof Error ? problem.message : "Não foi possível excluir a turma. Tente novamente.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <ProfessorLayout frame="2020:16"
      title="Minhas turmas"
      navigation={<Button variant="link" onClick={onBack}>Sair</Button>}
    >
      <ContentCard>
        <p className="professor-dashboard__status" role="status">{status}</p>
        {rooms.length ? <ul className="professor__list">
          {rooms.map((room) => (
            <li key={room.id}>
              <div className="professor-dashboard__room-header">
                <div>
                  <h2>{room.name}</h2>
                  <p>Código: {room.code}</p>
                </div>
                <Button variant="secondary" className="professor-dashboard__delete-button"
                  aria-label={`Excluir turma ${room.name} (${room.code})`} aria-haspopup="dialog"
                  onClick={(event) => openConfirmation(event, room)}>
                  <span aria-hidden="true">×</span>
                </Button>
              </div>
              <Button variant="link" onClick={() => onOpenRoom(room.code)}>Acessar {room.name}</Button>
            </li>
          ))}
        </ul> : <p>Nenhuma turma cadastrada.</p>}
        <Button onClick={onCreateRoom}>Criar nova turma</Button>
      </ContentCard>
      <dialog ref={dialog} className="professor-dashboard__delete-dialog" aria-labelledby="delete-room-title"
        aria-describedby="delete-room-description" onCancel={(event) => {
          if (deleting) event.preventDefault();
        }}>
        <ContentCard>
          <h2 id="delete-room-title">Excluir turma?</h2>
          <p id="delete-room-description">
            A turma <strong>{roomToDelete?.name}</strong> ({roomToDelete?.code}), os vínculos dos alunos e os dados das
            expedições serão excluídos definitivamente.
          </p>
          {deleteError && <p className="app-error" role="alert">{deleteError}</p>}
          <div className="professor-dashboard__delete-actions">
            <Button variant="secondary" disabled={deleting} onClick={() => dialog.current?.close()}>Cancelar</Button>
            <Button disabled={deleting} onClick={() => void confirmDeletion()}>
              {deleting ? "Excluindo…" : "Excluir definitivamente"}
            </Button>
          </div>
        </ContentCard>
      </dialog>
    </ProfessorLayout>
  );
}
