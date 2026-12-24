import styled from "styled-components";

export const DashboardContainer = styled.main`
  max-width: 540px;
  margin: 0 auto;
  padding: 20px 16px 48px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  h1 {
    font-size: 1.35rem;
    color: #232f25;
  }
`;

export const LogoutButton = styled.button`
  background: transparent;
  border: 1px solid #d6cbb8;
  color: #5c5548;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 0.875rem;
  cursor: pointer;
`;

export const TabsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  background: #f0ebe1;
  padding: 4px;
  border-radius: 10px;
`;

export const TabButton = styled.button`
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  background: ${({ $active }) => ($active ? "#232f25" : "transparent")};
  color: ${({ $active }) => ($active ? "#faf8f3" : "#5c5548")};
  transition: all 0.2s ease;
`;

export const Card = styled.section`
  background: #ffffff;
  border: 1px solid #e5dccb;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

export const ClientMeta = styled.p`
  font-size: 0.85rem;
  color: #6b6356;
  margin-top: 2px;
`;

export const StatusBadge = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
  background: ${({ $status }) =>
    $status === "confirmed"
      ? "#e6f0e8"
      : $status === "completed"
      ? "#e8eef5"
      : $status === "cancelled"
      ? "#fbeaea"
      : "#fdf4e3"};
  color: ${({ $status }) =>
    $status === "confirmed"
      ? "#234d2c"
      : $status === "completed"
      ? "#264b73"
      : $status === "cancelled"
      ? "#9e2a2b"
      : "#8a5a12"};
`;

export const ServicesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.9rem;
  color: #2f2c26;
`;

export const MoneyRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 8px;
  border-top: 1px dashed #e5dccb;
  font-size: 0.85rem;
  color: #4a4439;
`;

export const ActionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
`;

export const ActionButton = styled.button`
  flex: 1;
  min-width: 96px;
  padding: 9px 10px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  border: ${({ $variant }) => ($variant === "outline" ? "1px solid #d6cbb8" : "none")};
  background: ${({ $variant }) =>
    $variant === "confirm"
      ? "#232f25"
      : $variant === "complete"
      ? "#2c5f3d"
      : $variant === "cancel"
      ? "#f8e6e6"
      : "#faf8f3"};
  color: ${({ $variant }) =>
    $variant === "cancel"
      ? "#9e2a2b"
      : $variant === "outline"
      ? "#232f25"
      : "#ffffff"};
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const Label = styled.label`
  font-size: 0.85rem;
  font-weight: 500;
  color: #3f3a31;
`;

export const Input = styled.input`
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #d6cbb8;
  border-radius: 8px;
  font-size: 0.95rem;
  background: #faf8f3;
`;

export const PeriodShortcutsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 8px;
`;

export const TimeSlotsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: 360px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

export const TimeSlotButton = styled.button`
  width: 100%;
  min-width: 0;
  padding: 9px 6px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid ${({ $selected }) => ($selected ? "#232f25" : "#d6cbb8")};
  background: ${({ $selected }) => ($selected ? "#232f25" : "#faf8f3")};
  color: ${({ $selected }) => ($selected ? "#ffffff" : "#232f25")};
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
`;

export const SubmitButton = styled.button`
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #232f25;
  color: #faf8f3;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 4px;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const EmptyState = styled.p`
  text-align: center;
  color: #6b6356;
  font-size: 0.9rem;
  padding: 24px 0;
`;

export const BlockDayHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

export const BlockDayTitle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;

  strong {
    font-size: 0.98rem;
    color: #232f25;
  }
`;

export const ReopenButton = styled.button`
  padding: 7px 12px;
  border: none;
  border-radius: 8px;
  background: #f8e6e6;
  color: #9e2a2b;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, opacity 0.15s ease;

  &:hover:not(:disabled) {
    background: #f2d5d5;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const FullDayBadge = styled.span`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fdf4e3;
  color: #8a5a12;
  font-size: 0.78rem;
  font-weight: 600;
`;

export const SlotChipsList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
`;

export const SlotChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid #d6cbb8;
  background: #faf8f3;
  color: #232f25;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;

  span {
    font-size: 0.95rem;
    line-height: 1;
    color: #9e2a2b;
  }

  &:hover:not(:disabled) {
    background: #fbeaea;
    border-color: #e2b8b8;
    color: #9e2a2b;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const BlockReasonText = styled.p`
  font-size: 0.83rem;
  color: #6b6356;
  line-height: 1.35;
`;