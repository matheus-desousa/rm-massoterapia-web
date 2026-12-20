const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// 1. Busca os serviços ativos para exibir nos cards
export async function getServices() {
  const response = await fetch(`${API_BASE_URL}/services`);
  if (!response.ok) throw new Error('Erro ao carregar os serviços.');
  return response.json();
}

// 2. Busca os horários disponíveis para uma data (YYYY-MM-DD)
export async function getAvailability(date) {
  const response = await fetch(`${API_BASE_URL}/availability?date=${date}`);
  if (!response.ok) throw new Error('Erro ao buscar horários disponíveis.');
  return response.json();
}

// 3. Envia o agendamento para o servidor
export async function createAppointment(appointmentData) {
  const response = await fetch(`${API_BASE_URL}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(appointmentData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao confirmar agendamento.');
  }
  return data;
}

// Função auxiliar para pegar o token salvo
function getAuthHeaders() {
  const token = localStorage.getItem('rm_admin_token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// 1. Login do Kadu
export async function adminLogin(password) {
  const response = await fetch(`${API_BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Senha incorreta.');
  }
  return data; // { message, token }
}

// 2. Listar agendamentos (pode filtrar por data)
export async function getAdminAppointments(date = '') {
  const query = date ? `?date=${date}` : '';
  const response = await fetch(`${API_BASE_URL}/admin/appointments${query}`, {
    headers: getAuthHeaders(),
  });
  if (response.status === 401) throw new Error('UNAUTHORIZED');
  if (!response.ok) throw new Error('Erro ao buscar agendamentos.');
  return response.json();
}

// 3. Atualizar status (confirmed, completed, cancelled)
export async function updateAppointmentStatus(id, status) {
  const response = await fetch(`${API_BASE_URL}/admin/appointments/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Erro ao atualizar status.');
  return response.json();
}

// 4. Listar, criar e remover bloqueios (ex: viagens para Campo Maior)
export async function getBlockedSlots() {
  const response = await fetch(`${API_BASE_URL}/admin/blocks`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Erro ao carregar bloqueios.');
  return response.json();
}

export async function createBlockedSlot({ date, time = null, reason = '' }) {
  const response = await fetch(`${API_BASE_URL}/admin/blocks`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ date, time, reason }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Erro ao bloquear data.');
  return data;
}

export async function deleteBlockedSlot(id) {
  const response = await fetch(`${API_BASE_URL}/admin/blocks/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Erro ao remover bloqueio.');
  return response.json();
}