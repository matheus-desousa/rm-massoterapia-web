export function generateDates(daysCount) {
  const dates = [];
  const today = new Date();

  for (let i = 0; i < daysCount; i++) {
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + i);

    // Opcional: pular domingos (0 = Domingo no JS)
    /* if (currentDate.getDay() === 0) continue; */

    // Ex: "qui." -> "Qui"
    const rawWeekday = currentDate.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    const weekday = rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);

    // Ex: "10 de dez." -> "10 Dez"
    const day = String(currentDate.getDate()).padStart(2, '0');
    const rawMonth = currentDate.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
    const month = rawMonth.charAt(0).toUpperCase() + rawMonth.slice(1);

    // Formato ISO local: "YYYY-MM-DD"
    const year = currentDate.getFullYear();
    const monthNumber = String(currentDate.getMonth() + 1).padStart(2, '0');
    const iso = `${year}-${monthNumber}-${day}`;

    dates.push({
      iso,
      weekday,
      dayMonth: `${day} ${month}`,
    });
  }

  return dates;
}