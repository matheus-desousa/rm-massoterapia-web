import styled from "styled-components";

export const ContainerBooking = styled.div`
width:100%;
max-with:100%;
min-width: 0;
overflow-x: hidden;
display: flex;
align-items: center;
flex-direction: column;
padding-top:15px;
padding-bottom: 90px;
`

export const WelcomeContainer = styled.div`
width: 90%;
border: 1px solid gray;
border-radius:8px;
padding: 10px;
background-color:#e4e2dc;
`
export const WelcomeTitle = styled.h1`
text-align: left;
font-family: 'Cormorant Garamond', serif;
  font-size: 1.35rem;
  font-weight: 3000;
  color: #1E2420;
`
export const WelcomeMessage = styled.p`
  text-align: left;
font-size: 0.8rem;
`

export const HomeContainer = styled.div`
  display: flex;
  min-height: 100vh;
  width: 100%;
  background-color: #EFF0EB;
`;

export const OneContainer = styled.div`
width: 90%;
margin-top:15px;
`



export const ServiceCard = styled.button`
display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 10px;
  margin: 10px 0px;
  border-radius: 12px;
  background-color: ${(props) => (props.$selected ? '#e4e2dc' : '#FFFFFF')};
  border: 1.5px solid ${(props) => (props.$selected ? '#B89758' : '#E5DFD5')};
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
`


export const ServiceInfo = styled.div`
display: flex;
  flex-direction: column;
  gap: 4px;

  strong {
    font-size: 0.95rem;
    font-weight: 600;
    color: #1E2420;
  }

  span {
    font-size: 0.7rem;
    color: #68706A;
  }

`

export const ServicePrice = styled.span`
font-size: 1rem;
  font-weight: 700;
  color: #243326;
  white-space: nowrap;
`

export const PromoContainer = styled.div`
width: 100%;
border: 1px solid gray;
background-color: #e4e2dc;
border-radius: 8px;
padding:10px;

h2 {
font-family: sans-serif;
  font-size: 0.90rem;
    font-weight: 600;
    color: #1E2420;
  }
    p {
font-family: sans-serif;
  font-size: 0.8rem;
    font-weight: 600;
    color: #1E2420;
  }
`

export const TwoContainer = styled.div`
width: 90%;
  min-width: 0; /* Impede a seção de esticar além da tela */
  margin-top: 15px;
`

/* Container que permite deslizar horizontalmente */
export const DatesTrack = styled.div`
  width:100%;
  max-width: 100%;
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 4px 0 12px;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;

  /* Esconde a barra de rolagem padrão para manter o visual limpo */
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

/* Card individual de cada dia */
export const DateCard = styled.button`
  flex-shrink: 0; /* Impede o Flexbox de espremer o botão */
  scroll-snap-align: start;
  min-width: 82px;
  padding: 12px 10px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s ease;

  background-color: ${(props) => (props.$selected ? '#243326' : '#FFFFFF')};
  color: ${(props) => (props.$selected ? '#F7F4EF' : '#1E2420')};
  border: 1.5px solid ${(props) => (props.$selected ? '#243326' : '#E5DFD5')};

  span {
    font-size: 0.75rem;
    text-transform: uppercase;
    opacity: ${(props) => (props.$selected ? 0.85 : 0.6)};
  }

  strong {
    font-size: 0.95rem;
    font-weight: 700;
  }
`;

/* Grade de horários logo abaixo da esteira */
export const TimesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 12px;
`;

export const TimeSlot = styled.button`
  padding: 12px 8px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  background-color: ${(props) => (props.$selected ? '#B89758' : '#FFFFFF')};
  color: ${(props) => (props.$selected ? '#FFFFFF' : '#1E2420')};
  border: 1.5px solid ${(props) => (props.$selected ? '#B89758' : '#E5DFD5')};
`;

export const FormGroup = styled.div`
  width: 100%;
  min-width: 0; /* Impede a seção de esticar além da tela */
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 14px;
`

export const Label = styled.label`
  font-size: 0.85rem;
  font-weight: 600;
  color: #1E2420;
`;

export const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid #E5DFD5;
  background-color: #FFFFFF;
  font-family: inherit;
  font-size: 1rem; /* Evita zoom automático no iPhone */
  color: #1E2420;
  outline: none;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: #9CA3AF;
  }

  &:focus {
    border-color: #B89758;
  }
`;

export const Textarea = styled.textarea`
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid #E5DFD5;
  background-color: #FFFFFF;
  font-family: inherit;
  font-size: 1rem;
  color: #1E2420;
  outline: none;
  resize: vertical;
  min-height: 80px;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: #9CA3AF;
  }

  &:focus {
    border-color: #B89758;
  }
`;

export const ThreeContainer = styled.div`
  width:90%;
`


export const FooterBar = styled.footer`
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  background-color: #FFFFFF;
  border-top: 1px solid #E5DFD5;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  z-index: 20;
`;

export const TotalBox = styled.div`
  display: flex;
  flex-direction: column;

  span {
    font-size: 0.75rem;
    color: #68706A;
  }

  strong {
    font-size: 1.15rem;
    font-weight: 700;
    color: #243326;
  }
`;

export const ConfirmButton = styled.button`
  padding: 14px 20px;
  border-radius: 12px;
  border: none;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  background-color: #243326;
  color: #F7F4EF;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
