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
  const [isFullDay, setIsFullDay] = useState(true);        // <-- faltou esta linha!
  const [selectedTimes, setSelectedTimes] = useState([]);  // <-- e garanta que esta também está!
  const [blockReason, setBlockReason] = useState("");
  const [savingBlock, setSavingBlock] = useState(false);

  const [error, setError] = useState("");

  const TIME_SLOTS = [
    "08:00", "09:00", "10:00", "11:00",
    "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
  ];

  const MORNING_SLOTS = ["08:00", "09:00", "10:00", "11:00"];
  const AFTERNOON_SLOTS = ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];

  function toggleTime(slot) {
    setIsFullDay(false);
    setSelectedTimes((prev) =>
      prev.includes(slot) ? prev.filter((t) => t !== slot) : [...prev, slot]
    );
  }

  function selectPeriod(periodSlots) {
    setIsFullDay(false);
    setSelectedTimes((prev) => {
      const allSelected = periodSlots.every((slot) => prev.includes(slot));
      if (allSelected) {
        // Se já estiverem todos marcados, desmarca o turno
        return prev.filter((t) => !periodSlots.includes(t));
      }
      // Marca todos do turno sem duplicar
      return [...new Set([...prev, ...periodSlots])];
    });
  }

  function selectFullDay() {
    setIsFullDay(true);
    setSelectedTimes([]);
  }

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
    if (!isFullDay && selectedTimes.length === 0) {
      setError("Selecione pelo menos um horário ou a opção Dia inteiro.");
      return;
    }

    try {
      setSavingBlock(true);
      setError("");
      const reason = blockReason.trim() || "Indisponível";

      if (isFullDay) {
        const newBlock = await createBlockedSlot({
          date: blockDate,
          time: null,
          reason,
        });
        setBlocks((prev) => [newBlock, ...prev]);
      } else {
        // Ordena os horários e dispara todas as requisições em paralelo
        const sortedTimes = [...selectedTimes].sort();
        const results = await Promise.allSettled(
          sortedTimes.map((time) =>
            createBlockedSlot({ date: blockDate, time, reason })
          )
        );

        // Adiciona na lista apenas os que foram criados com sucesso (ignora os que já estavam bloqueados)
        const createdBlocks = results
          .filter((r) => r.status === "fulfilled")
          .map((r) => r.value);

        if (createdBlocks.length > 0) {
          setBlocks((prev) => [...createdBlocks, ...prev]);
        } else {
          setError("Os horários selecionados já estavam bloqueados.");
        }
      }

      setBlockDate("");
      setBlockReason("");
      setIsFullDay(true);
      setSelectedTimes([]);
    } catch (err) {
      setError(err.message || "Erro ao bloquear data/horários.");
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
              <strong>Bloquear dia ou horário</strong>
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
                <Label>Período ou horários</Label>

                {/* Atalhos rápidos */}
                <ActionsRow style={{ marginBottom: "8px", flexWrap: "wrap" }}>
                  <ActionButton
                    type="button"
                    $variant={isFullDay ? "confirm" : "outline"}
                    onClick={selectFullDay}
                  >
                    Dia inteiro
                  </ActionButton>
                  <ActionButton
                    type="button"
                    $variant={!isFullDay && MORNING_SLOTS.every((s) => selectedTimes.includes(s)) ? "confirm" : "outline"}
                    onClick={() => selectPeriod(MORNING_SLOTS)}
                  >
                    Manhã
                  </ActionButton>
                  <ActionButton
                    type="button"
                    $variant={!isFullDay && AFTERNOON_SLOTS.every((s) => selectedTimes.includes(s)) ? "confirm" : "outline"}
                    onClick={() => selectPeriod(AFTERNOON_SLOTS)}
                  >
                    Tarde
                  </ActionButton>
                </ActionsRow>

                {/* Grade de horários individuais */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "8px",
                  }}
                >
                  {TIME_SLOTS.map((slot) => {
                    const selected = !isFullDay && selectedTimes.includes(slot);
                    return (
                      <ActionButton
                        key={slot}
                        type="button"
                        $variant={selected ? "confirm" : "outline"}
                        onClick={() => toggleTime(slot)}
                      >
                        {slot}
                      </ActionButton>
                    );
                  })}
                </div>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="blockReason">Motivo (opcional)</Label>
                <Input
                  id="blockReason"
                  type="text"
                  placeholder="Ex: Viagem ou compromisso pessoal"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                />
              </FormGroup>

              <SubmitButton
                type="submit"
                disabled={savingBlock || !blockDate || (!isFullDay && selectedTimes.length === 0)}
              >
                {savingBlock
                  ? "Bloqueando..."
                  : isFullDay
                    ? "Bloquear Dia Inteiro"
                    : `Bloquear ${selectedTimes.length} horário(s)`}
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