import { useEffect, useMemo, useState } from "react";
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
  BlockDayHeader,
  BlockDayTitle,
  ReopenButton,
  FullDayBadge,
  SlotChipsList,
  SlotChip,
  BlockReasonText,
} from "./style";

const STATUS_LABEL = {
  pending: "Aguardando sinal",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
};

const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00",
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
];

const MORNING_SLOTS = ["08:00", "09:00", "10:00", "11:00"];
const AFTERNOON_SLOTS = ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];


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
  const [isFullDay, setIsFullDay] = useState(true);
  const [selectedTimes, setSelectedTimes] = useState([]);
  const [blockReason, setBlockReason] = useState("");
  const [savingBlock, setSavingBlock] = useState(false);
  const [deletingIds, setDeletingIds] = useState([]);

  const [error, setError] = useState("");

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
    if (deletingIds.includes(id)) return;

    try {
      setDeletingIds((prev) => [...prev, id]);
      setError("");
      await deleteBlockedSlot(id);
      setBlocks((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      setError(err.message || "Erro ao remover bloqueio.");
    } finally {
      setDeletingIds((prev) => prev.filter((item) => item !== id));
    }
  }

  async function handleDeleteDayBlocks(dayBlocks) {
    const ids = dayBlocks.map((b) => b._id).filter((id) => !deletingIds.includes(id));
    if (ids.length === 0) return;

    try {
      setDeletingIds((prev) => [...prev, ...ids]);
      setError("");

      const results = await Promise.allSettled(
        ids.map((id) => deleteBlockedSlot(id).then(() => id))
      );

      const deletedIds = results
        .filter((r) => r.status === "fulfilled")
        .map((r) => r.value);

      if (deletedIds.length > 0) {
        setBlocks((prev) => prev.filter((b) => !deletedIds.includes(b._id)));
      }

      if (deletedIds.length < ids.length) {
        setError("Alguns bloqueios não puderam ser removidos. Tente novamente.");
      }
    } finally {
      setDeletingIds((prev) => prev.filter((item) => !ids.includes(item)));
    }
  }

  const groupedBlocks = useMemo(() => {
    const map = new Map();

    for (const block of blocks) {
      if (!map.has(block.date)) {
        map.set(block.date, {
          date: block.date,
          fullDayBlock: null,
          slotBlocks: [],
          allBlocks: [],
          reasons: [],
        });
      }

      const group = map.get(block.date);
      group.allBlocks.push(block);

      if (block.time) {
        group.slotBlocks.push(block);
      } else {
        group.fullDayBlock = block;
      }

      const cleanedReason = block.reason?.trim();
      if (cleanedReason && !group.reasons.includes(cleanedReason)) {
        group.reasons.push(cleanedReason);
      }
    }

    return Array.from(map.values())
      .map((group) => ({
        ...group,
        slotBlocks: [...group.slotBlocks].sort((a, b) => a.time.localeCompare(b.time)),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [blocks]);

  function getGroupSummary(group) {
    if (group.fullDayBlock && group.slotBlocks.length === 0) {
      return "Dia inteiro bloqueado";
    }

    const times = group.slotBlocks.map((b) => b.time);
    const hasAllMorning = MORNING_SLOTS.every((s) => times.includes(s));
    const hasAllAfternoon = AFTERNOON_SLOTS.every((s) => times.includes(s));

    if (hasAllMorning && hasAllAfternoon) {
      return `Todos os horários (${times.length})`;
    }
    if (hasAllMorning && times.length === MORNING_SLOTS.length) {
      return `Manhã bloqueada (${times.length} horários)`;
    }
    if (hasAllAfternoon && times.length === AFTERNOON_SLOTS.length) {
      return `Tarde bloqueada (${times.length} horários)`;
    }

    return `${times.length} ${times.length === 1 ? "horário bloqueado" : "horários bloqueados"}`;
  }

  function formatDateBR(isoDate) {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}/${month}/${year}`;
  }

  function formatDateWithWeekday(isoDate) {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-").map(Number);
    const localDate = new Date(year, month - 1, day);
    const rawWeekday = localDate
      .toLocaleDateString("pt-BR", { weekday: "short" })
      .replace(".", "");
    const weekday = rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);
    return `${weekday}, ${formatDateBR(isoDate)}`;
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
            Bloqueios ({groupedBlocks.length})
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
            ) : groupedBlocks.length === 0 ? (
              <EmptyState>Nenhuma data bloqueada no momento.</EmptyState>
            ) : (
              groupedBlocks.map((group) => {
                const isDeletingDay = group.allBlocks.some((b) =>
                  deletingIds.includes(b._id)
                );
                const reopenLabel =
                  group.fullDayBlock && group.slotBlocks.length === 0
                    ? "Reabrir dia"
                    : group.allBlocks.length > 1
                      ? "Reabrir tudo"
                      : "Reabrir";

                return (
                  <Card key={group.date}>
                    <BlockDayHeader>
                      <BlockDayTitle>
                        <strong>{formatDateWithWeekday(group.date)}</strong>
                        {!group.fullDayBlock && (
                          <ClientMeta>{getGroupSummary(group)}</ClientMeta>
                        )}
                      </BlockDayTitle>

                      <ReopenButton
                        type="button"
                        disabled={isDeletingDay}
                        onClick={() => handleDeleteDayBlocks(group.allBlocks)}
                      >
                        {isDeletingDay ? "Reabrindo..." : reopenLabel}
                      </ReopenButton>
                    </BlockDayHeader>

                    {group.fullDayBlock && (
                      <FullDayBadge>Dia inteiro bloqueado</FullDayBadge>
                    )}

                    {group.reasons.length > 0 && (
                      <BlockReasonText>
                        Motivo: {group.reasons.join(" • ")}
                      </BlockReasonText>
                    )}

                    {group.slotBlocks.length > 0 && (
                      <SlotChipsList>
                        {group.slotBlocks.map((slotBlock) => {
                          const isDeletingSlot = deletingIds.includes(slotBlock._id);
                          return (
                            <SlotChip
                              key={slotBlock._id}
                              type="button"
                              disabled={isDeletingSlot}
                              title={`Clique para reabrir ${slotBlock.time}${slotBlock.reason ? ` (${slotBlock.reason})` : ""}`}
                              aria-label={`Reabrir horário ${slotBlock.time} do dia ${formatDateBR(group.date)}`}
                              onClick={() => handleDeleteBlock(slotBlock._id)}
                            >
                              {slotBlock.time}
                              <span aria-hidden="true">×</span>
                            </SlotChip>
                          );
                        })}
                      </SlotChipsList>
                    )}
                  </Card>
                );
              })
            )}
          </>
        )}
      </DashboardContainer>
    </>
  );
}