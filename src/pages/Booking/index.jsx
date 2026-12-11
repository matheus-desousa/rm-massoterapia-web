import { useState } from "react";
import Header from "../../components/Header";
import { generateDates } from "../../utils/generateDates";
import { mockServices } from "../../data/mockServices";
import {
    ServiceCard, ServicePrice, ServiceInfo, WelcomeContainer, WelcomeTitle, WelcomeMessage,
    ContainerBooking, OneContainer, TwoContainer, PromoContainer, DatesTrack,
    DateCard, TimesGrid, TimeSlot, ThreeContainer, FormGroup, Label, Input, Textarea,
    FooterBar, TotalBox, ConfirmButton
} from "./style";

export default function Booking() {


    const availableDates = generateDates(14)
    const timeSlots = ['08:00', '09:30', '11:00', '14:00', '15:30', '17:00', '18:30'];
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedDate, setSelectedDate] = useState(availableDates[0].iso)
    const [selectedTime, setSelectedTime] = useState(null);

    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [notes, setNotes] = useState('');

    function handleSelectDate(iso) {
        setSelectedDate(iso);
        setSelectedTime(null); // Limpa o horário ao trocar de dia
    }


    function toggleService(id) {
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    }
    const selectedServices = mockServices.filter((s) => selectedIds.includes(s.id));
    const subtotal = selectedServices.reduce((acc, s) => acc + s.price, 0);
    const hasCombo = selectedServices.length >= 2;
    const finalPrice = hasCombo ? subtotal * 0.95 : subtotal;

    const isFormValid =
        selectedIds.length > 0 &&
        Boolean(selectedDate) &&
        Boolean(selectedTime) &&
        clientName.trim().length > 0 &&
        clientPhone.trim().length >= 8;

    function handleConfirmBooking() {
        if (!isFormValid) return;

        const servicesList = selectedServices.map((s) => `• ${s.name}`).join('\n');
        const discountNote = hasCombo ? ' (com 5% de desconto combo)' : '';

        const message =
            `Olá! Gostaria de confirmar um agendamento na *RM Massoterapia*:\n\n` +
            `*Serviços:*\n${servicesList}\n\n` +
            `*Data:* ${selectedDate}\n` +
            `*Horário:* ${selectedTime}\n` +
            `*Valor Total:* R$ ${finalPrice.toFixed(2).replace('.', ',')}${discountNote}\n\n` +
            `*Cliente:* ${clientName}\n` +
            `*WhatsApp:* ${clientPhone}` +
            (notes.trim() ? `\n*Observações:* ${notes}` : '');

        const whatsappNumber = '5586999999999'; // Substituir pelo número real do Kadu
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappUrl, '_blank');
    }

    const selectedDateObj = availableDates.find((d) => d.iso === selectedDate);
const formattedDate = selectedDateObj
  ? `${selectedDateObj.weekday}, ${selectedDateObj.dayMonth}`
  : selectedDate;

    return (

        <>
            <Header />
            <ContainerBooking>
                <WelcomeContainer>
                    <WelcomeTitle>Olá! Seja bem-vindo(a).</WelcomeTitle>
                    <WelcomeMessage>Cada sessão é preparada com calma e
                        atenção para que você tenha um momento
                        de relaxamento, acolhimento e reconexão
                        consigo mesmo(a).
                    </WelcomeMessage>
                </WelcomeContainer>

                <OneContainer>
                    <WelcomeTitle>1. Selecione as Massagens</WelcomeTitle>
                    <p>Pode selecionar mais de uma. Ganhe 5% de desconto a partir de 2 massagens!</p>


                    {mockServices.map((service) => (
                        <ServiceCard
                            key={service.id}
                            type="button"
                            $selected={selectedIds.includes(service.id)}
                            onClick={() => toggleService(service.id)}
                        >
                            <ServiceInfo>
                                <strong>{service.name}</strong>
                                <span>
                                    {service.durationMinutes} min • {service.subtitle}
                                </span>
                            </ServiceInfo>

                            <ServicePrice>R$ {service.price}</ServicePrice>
                        </ServiceCard>
                    ))}

                    {hasCombo && (
                        <PromoContainer>
                            <h2>
                                🎉 Combo Ativado! Você ganhou 5% de desconto (-R$ {(subtotal - finalPrice).toFixed(2).replace('.', ',')})
                            </h2>
                            <p>
                                Total de serviços: R$ {finalPrice.toFixed(2).replace('.', ',')} (antes R$ {subtotal.toFixed(2).replace('.', ',')})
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
                    {/* Horários Disponíveis do Dia Selecionado */}
                    <TimesGrid>
                        {timeSlots.map((time) => (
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
                        <Label htmlFor="clientPhone">WhatsApp para confirmação(com DDD) *</Label>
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
                </ThreeContainer>
                <FooterBar>
                    <TotalBox>
                        <span>{hasCombo ? 'Total (5% off aplicado)' : 'Valor total'}</span>
                        <strong>R$ {finalPrice.toFixed(2).replace('.', ',')}</strong>
                    </TotalBox>

                    <ConfirmButton
                        type="button"
                        disabled={!isFormValid}
                        onClick={handleConfirmBooking}
                    >
                        Confirmar Agendamento
                    </ConfirmButton>
                </FooterBar>
            </ContainerBooking>
        </>
    )
}