import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header/index.jsx";
import {
  getAdminAppointments,
  updateAppointmentStatus,
  getBlockedSlots,
  createBlockedSlot,
  deleteBlockedSlot,
} from "../../services/api";
import {
  DashboardContainer,
  TopBar,
  TabsContainer,
  TabButton,
  LogoutButton,
  Card,
  CardHeader,
  StatusBadge,
  ClientMeta,
  ServicesList,
  MoneyRow,
  ActionsRow,
  ActionButton,
  FormGroup,
  Label,
  Input,
  SubmitButton,
  EmptyState,
} from "./style";

const STATUS_LABEL = {
  pending: "Aguardando sinal",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
};

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("agenda"); // 'agenda' | 'bloqueios'

  // Estados da Agenda
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  // Estados dos Bloqueios
  const [blocks, setBlocks] = useState([]);
  const [loadingBlocks, setLoadingBlocks] = useState(false);
  const [blockDate, setBlockDate] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [savingBlock, setSavingBlock] = useState(false);

  const [error, setError] = useState("");

  function handleLogout() {
    localStorage.removeItem("rm_admin_token");
    navigate("/admin/login");
  }

  async function loadAppointments() {
    try {
      setLoadingAppointments(true);
      setError("");
      const data = await getAdminAppointments();
      setAppointments(data);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
        return;
      }
      setError("Não foi possível carregar os agendamentos.");
    } finally {
      setLoadingAppointments(false);
    }
  }

  async function loadBlocks() {
    try {
      setLoadingBlocks(true);
      setError("");
      const data = await getBlockedSlots();
      setBlocks(data);
    } catch (err) {
      setError("Não foi possível carregar os bloqueios.");
    } finally {
      setLoadingBlocks(false);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("rm_admin_token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    loadAppointments();
    loadBlocks();
  }, []);

  async function handleStatusChange(id, newStatus) {
    try {
      await updateAppointmentStatus(id, newStatus);
      setAppointments((prev) =>
        prev.map((apt) => (apt._id === id ? { ...apt, status: newStatus } : apt))
      );
    } catch (err) {
      alert(err.message || "Erro ao atualizar status.");
    }
  }

  async function handleCreateBlock(e) {
    e.preventDefault();
    if (!blockDate || savingBlock) return;

    try {
      setSavingBlock(true);
      setError("");
      const newBlock = await createBlockedSlot({
        date: blockDate,
        time: null, // Dia inteiro bloqueado
        reason: blockReason.trim() || "Indisponível",
      });
      setBlocks((prev) => [newBlock, ...prev]);
      setBlockDate("");
      setBlockReason("");
    } catch (err) {
      setError(err.message || "Erro ao bloquear data.");
    } finally {
      setSavingBlock(false);
    }
  }

  async function handleDeleteBlock(id) {
    try {
      await deleteBlockedSlot(id);
      setBlocks((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      alert(err.message || "Erro ao remover bloqueio.");
    }
  }

  function formatDateBR(isoDate) {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}/${month}/${year}`;
  }

  function cleanPhone(phone = "") {
    return phone.replace(/\D/g, "");
  }

  return (
    <>
      <Header />
      <DashboardContainer>
        <TopBar>
          <h1>Painel do Kadu</h1>
          <LogoutButton type="button" onClick={handleLogout}>
            Sair
          </LogoutButton>
        </TopBar>

        <TabsContainer>
          <TabButton
            type="button"
            $active={activeTab === "agenda"}
            onClick={() => setActiveTab("agenda")}
          >
            Agenda ({appointments.length})
          </TabButton>
          <TabButton
            type="button"
            $active={activeTab === "bloqueios"}
            onClick={() => setActiveTab("bloqueios")}
          >
            Bloqueios ({blocks.length})
          </TabButton>
        </TabsContainer>

        {error && <p style={{ color: "#dc2626", fontSize: "0.9rem" }}>{error}</p>}

        {/* ABA 1: AGENDA */}
        {activeTab === "agenda" && (
          <>
            {loadingAppointments ? (
              <EmptyState>Carregando agenda...</EmptyState>
            ) : appointments.length === 0 ? (
              <EmptyState>Nenhum agendamento registrado ainda.</EmptyState>
            ) : (
              appointments.map((apt) => (
                <Card key={apt._id}>
                  <CardHeader>
                    <div>
                      <strong>{apt.clientName}</strong>
                      <ClientMeta>
                        {formatDateBR(apt.date)} às {apt.time}
                      </ClientMeta>
                    </div>
                    <StatusBadge $status={apt.status}>
                      {STATUS_LABEL[apt.status] || apt.status}
                    </StatusBadge>
                  </CardHeader>

                  <ServicesList>
                    {apt.services?.map((s, idx) => (
                      <span key={idx}>• {s.name}</span>
                    ))}
                  </ServicesList>

                  {apt.notes && (
                    <ClientMeta>
                      <strong>Obs:</strong> {apt.notes}
                    </ClientMeta>
                  )}

                  <MoneyRow>
                    <span>Total: R$ {Number(apt.totalPrice).toFixed(2).replace(".", ",")}</span>
                    <span>
                      Sinal: R$ {Number(apt.depositAmount ?? 20).toFixed(2).replace(".", ",")} |{" "}
                      <strong>
                        Restante: R$ {Number(apt.remainingAmount ?? 0).toFixed(2).replace(".", ",")}
                      </strong>
                    </span>
                  </MoneyRow>

                  <ActionsRow>
                    <ActionButton
                      as="a"
                      href={`https://wa.me/55${cleanPhone(apt.clientPhone)}`}
                      target="_blank"
                      rel="noreferrer"
                      $variant="outline"
                    >
                      WhatsApp
                    </ActionButton>

                    {apt.status !== "confirmed" && apt.status !== "completed" && (
                      <ActionButton
                        type="button"
                        $variant="confirm"
                        onClick={() => handleStatusChange(apt._id, "confirmed")}
                      >
                        Confirmar Sinal
                      </ActionButton>
                    )}

                    {apt.status === "confirmed" && (
                      <ActionButton
                        type="button"
                        $variant="complete"
                        onClick={() => handleStatusChange(apt._id, "completed")}
                      >
                        Concluir
                      </ActionButton>
                    )}

                    {apt.status !== "cancelled" && apt.status !== "completed" && (
                      <ActionButton
                        type="button"
                        $variant="cancel"
                        onClick={() => handleStatusChange(apt._id, "cancelled")}
                      >
                        Cancelar
                      </ActionButton>
                    )}
                  </ActionsRow>
                </Card>
              ))
            )}
          </>
        )}

        {/* ABA 2: BLOQUEIOS */}
        {activeTab === "bloqueios" && (
          <>
            <Card as="form" onSubmit={handleCreateBlock}>
              <strong>Bloquear dia inteiro</strong>
              <FormGroup>
                <Label htmlFor="blockDate">Data</Label>
                <Input
                  id="blockDate"
                  type="date"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="blockReason">Motivo (opcional)</Label>
                <Input
                  id="blockReason"
                  type="text"
                  placeholder="Ex: Viagem para Campo Maior"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                />
              </FormGroup>

              <SubmitButton type="submit" disabled={savingBlock || !blockDate}>
                {savingBlock ? "Bloqueando..." : "Bloquear Data"}
              </SubmitButton>
            </Card>

            {loadingBlocks ? (
              <EmptyState>Carregando bloqueios...</EmptyState>
            ) : blocks.length === 0 ? (
              <EmptyState>Nenhuma data bloqueada no momento.</EmptyState>
            ) : (
              blocks.map((block) => (
                <Card key={block._id}>
                  <CardHeader>
                    <div>
                      <strong>{formatDateBR(block.date)}</strong>
                      <ClientMeta>
                        {block.time ? `Horário: ${block.time}` : "Dia inteiro bloqueado"} •{" "}
                        {block.reason || "Sem motivo"}
                      </ClientMeta>
                    </div>
                    <ActionButton
                      type="button"
                      $variant="cancel"
                      onClick={() => handleDeleteBlock(block._id)}
                    >
                      Reabrir
                    </ActionButton>
                  </CardHeader>
                </Card>
              ))
            )}
          </>
        )}
      </DashboardContainer>
    </>
  );
}