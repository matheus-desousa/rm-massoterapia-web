import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { generateDates } from "../../utils/generateDates";
import { getServices, getAvailability, createAppointment } from "../../services/api";
import {
    ServiceCard, ServicePrice, ServiceInfo, WelcomeContainer, WelcomeTitle, WelcomeMessage,
    ContainerBooking, OneContainer, TwoContainer, PromoContainer, DatesTrack,
    DateCard, TimesGrid, TimeSlot, ThreeContainer, FormGroup, Label, Input, Textarea,
    FooterBar, TotalBox, ConfirmButton
} from "./style";

export default function Booking() {
    const [availableDates] = useState(() => generateDates(14));

    // Dados vindos da API
    const [services, setServices] = useState([]);
    const [loadingServices, setLoadingServices] = useState(true);

    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    // Seleções do cliente
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedDate, setSelectedDate] = useState(availableDates[0].iso);
    const [selectedTime, setSelectedTime] = useState(null);

    // Dados do formulário
    const [clientName, setClientName] = useState("");
    const [clientPhone, setClientPhone] = useState("");
    const [notes, setNotes] = useState("");

    // Controle de envio e erros
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // 1. Carrega os serviços ativos do MongoDB ao abrir a página
    useEffect(() => {
        async function loadServices() {
            try {
                setLoadingServices(true);
                const data = await getServices();
                setServices(data);
            } catch (err) {
                setErrorMessage("Não foi possível carregar os serviços agora. Tente novamente.");
            } finally {
                setLoadingServices(false);
            }
        }

        loadServices();
    }, []);

    // 2. Busca os horários disponíveis sempre que o cliente trocar a data
    useEffect(() => {
        async function loadAvailability() {
            try {
                setLoadingSlots(true);
                const data = await getAvailability(selectedDate);
                setAvailableSlots(data.availableSlots || []);
            } catch (err) {
                setAvailableSlots([]);
            } finally {
                setLoadingSlots(false);
            }
        }

        loadAvailability();
    }, [selectedDate]);

    function handleSelectDate(iso) {
        setSelectedDate(iso);
        setSelectedTime(null);
        setErrorMessage("");
    }

    function toggleService(id) {
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    }

    // No MongoDB o ID é sempre _id
    const selectedServices = services.filter((s) => selectedIds.includes(s._id));
    const subtotal = selectedServices.reduce((acc, s) => acc + s.price, 0);
    const hasCombo = selectedServices.length >= 2;
    const finalPrice = hasCombo ? subtotal * 0.95 : subtotal;

    const isFormValid =
        selectedIds.length > 0 &&
        Boolean(selectedDate) &&
        Boolean(selectedTime) &&
        clientName.trim().length > 0 &&
        clientPhone.trim().length >= 8;

    const selectedDateObj = availableDates.find((d) => d.iso === selectedDate);
    const formattedDate = selectedDateObj
        ? `${selectedDateObj.weekday}, ${selectedDateObj.dayMonth}`
        : selectedDate;

    // 3. Salva no MongoDB primeiro e depois abre o WhatsApp
    async function handleConfirmBooking() {
        if (!isFormValid || submitting) return;

        try {
            setSubmitting(true);
            setErrorMessage("");

            await createAppointment({
                serviceIds: selectedIds,
                date: selectedDate,
                time: selectedTime,
                clientName: clientName.trim(),
                clientPhone: clientPhone.trim(),
                notes: notes.trim(),
            });

            const servicesList = selectedServices.map((s) => `• ${s.name}`).join("\n");
            const discountNote = hasCombo ? " (com 5% de desconto combo)" : "";

            const deposit = 20;
            const remaining = Math.max(0, finalPrice - deposit);

            const message =
                `Olá! Acabei de solicitar um agendamento na *RM Massoterapia*:\n\n` +
                `*Serviços:*\n${servicesList}\n\n` +
                `*Data:* ${formattedDate} às ${selectedTime}\n` +
                `*Valor Total:* R$ ${finalPrice.toFixed(2).replace('.', ',')}${discountNote}\n` +
                `*Sinal para garantir a vaga (Pix):* R$ 20,00\n` +
                `*Restante no dia da sessão:* R$ ${remaining.toFixed(2).replace('.', ',')}\n\n` +
                `*Chave Pix:* 69.190245/0001-25\n\n` +
                `*Cliente:* ${clientName}\n` +
                `*WhatsApp:* ${clientPhone}` +
                (notes.trim() ? `\n*Observações:* ${notes}` : '');

            const whatsappNumber = "558688690469"; // Substituir pelo número real do Kadu
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

            window.open(whatsappUrl, "_blank");

            // Atualiza os horários livres daquele dia e limpa o horário selecionado
            const updatedAvailability = await getAvailability(selectedDate);
            setAvailableSlots(updatedAvailability.availableSlots || []);
            setSelectedTime(null);
            setSelectedIds([]);
            setNotes("");
        } catch (err) {
            setErrorMessage(err.message || "Erro ao confirmar agendamento.");
            // Se o horário foi ocupado por outra pessoa, recarrega a grade
            const updated = await getAvailability(selectedDate);
            setAvailableSlots(updated.availableSlots || []);
            setSelectedTime(null);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <Header />
            <ContainerBooking>
                <WelcomeContainer>
                    <WelcomeTitle>Olá! Seja bem-vindo(a).</WelcomeTitle>
                    <WelcomeMessage>
                        Cada sessão é preparada com calma e atenção para que você tenha um
                        momento de relaxamento, acolhimento e reconexão consigo mesmo(a).
                    </WelcomeMessage>
                </WelcomeContainer>

                <OneContainer>
                    <WelcomeTitle>1. Selecione as Massagens</WelcomeTitle>
                    <p>Pode selecionar mais de uma. Ganhe 5% de desconto a partir de 2 massagens!</p>

                    {loadingServices ? (
                        <p>Carregando massagens...</p>
                    ) : (
                        services.map((service) => (
                            <ServiceCard
                                key={service._id}
                                type="button"
                                $selected={selectedIds.includes(service._id)}
                                onClick={() => toggleService(service._id)}
                            >
                                <ServiceInfo>
                                    <strong>{service.name}</strong>
                                    <span>
                                        {service.durationMinutes} min • {service.subtitle}
                                    </span>
                                </ServiceInfo>

                                <ServicePrice>R$ {service.price}</ServicePrice>
                            </ServiceCard>
                        ))
                    )}

                    {hasCombo && (
                        <PromoContainer>
                            <h2>
                                🎉 Combo Ativado! Você ganhou 5% de desconto (-R${" "}
                                {(subtotal - finalPrice).toFixed(2).replace(".", ",")})
                            </h2>
                            <p>
                                Total de serviços: R$ {finalPrice.toFixed(2).replace(".", ",")} (antes R${" "}
                                {subtotal.toFixed(2).replace(".", ",")})
                            </p>
                        </PromoContainer>
                    )}
                </OneContainer>

                <TwoContainer>
                    <WelcomeTitle>2. Escolha o dia</WelcomeTitle>

                    <DatesTrack>
                        {availableDates.map((date) => (
                            <DateCard
                                key={date.iso}
                                type="button"
                                $selected={selectedDate === date.iso}
                                onClick={() => handleSelectDate(date.iso)}
                            >
                                <span>{date.weekday}</span>
                                <strong>{date.dayMonth}</strong>
                            </DateCard>
                        ))}
                    </DatesTrack>

                    <WelcomeTitle>3. Escolha o horário</WelcomeTitle>
                    {loadingSlots ? (
                        <p>Buscando horários disponíveis...</p>
                    ) : availableSlots.length === 0 ? (
                        <p>Nenhum horário disponível para esta data. Escolha outro dia.</p>
                    ) : (
                        <TimesGrid>
                            {availableSlots.map((time) => (
                                <TimeSlot
                                    key={time}
                                    type="button"
                                    $selected={selectedTime === time}
                                    onClick={() => setSelectedTime(time)}
                                >
                                    {time}
                                </TimeSlot>
                            ))}
                        </TimesGrid>
                    )}
                </TwoContainer>

                <ThreeContainer>
                    <WelcomeTitle>4. Seus Dados</WelcomeTitle>
                    <FormGroup>
                        <Label htmlFor="clientName">Seu nome completo *</Label>
                        <Input
                            id="clientName"
                            type="text"
                            placeholder="Ex: Ana Paula Silva"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            required
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label htmlFor="clientPhone">WhatsApp para confirmação (com DDD) *</Label>
                        <Input
                            id="clientPhone"
                            type="tel"
                            inputMode="tel"
                            placeholder="(86) 99999-9999"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            required
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label htmlFor="notes">Alguma observação? (opcional)</Label>
                        <Textarea
                            id="notes"
                            placeholder="Ex: Dor na região lombar, preferência de pressão..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </FormGroup>

                    {errorMessage && <p style={{ color: "#dc2626", marginTop: "8px" }}>{errorMessage}</p>}
                </ThreeContainer>

                <FooterBar>
                    <TotalBox>
                        <span>{hasCombo ? "Total (5% off aplicado)" : "Valor total"}</span>
                        <strong>R$ {finalPrice.toFixed(2).replace(".", ",")}</strong>
                    </TotalBox>

                    <ConfirmButton
                        type="button"
                        disabled={!isFormValid || submitting}
                        onClick={handleConfirmBooking}
                    >
                        {submitting ? "Confirmando..." : "Confirmar Agendamento"}
                    </ConfirmButton>
                </FooterBar>
            </ContainerBooking>
        </>
    );
}