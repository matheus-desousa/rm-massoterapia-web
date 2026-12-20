import styled from "styled-components";

export const ContainerLogin = styled.div`
width:100%;
height:500px;
max-width:100%;
display: flex;
flex-direction: column;
justify-content: space-between;
align-items:center;

`

export const LoginBox = styled.div`
display:flex;
flex-direction: column;
text-align:left;
margin:20px 0px;
padding:10px;
width:90%;
height:30vh;
border: 2px solid #E5DFD3;
border-radius:10px;
background-color:#F6F2E8;
`
export const LoginFooter = styled.div`
width:90%;
border: none;
text-align:center;
`

export const ButtonLogin = styled.button`
height:20%;
background-color:#223022;
color:#A4A393;
border-radius:10px;
border:none;
font-size:1.5rem;
margin:10px 0px;
`

export const InputLogin = styled.input`
height:20%;
color:#A4A393;
border-radius:10px;
border:none;
font-size:1rem;
margin:10px 0px;
padding:5px;
`

export const PFooter = styled.p`
font-size: 0.7rem;
margin:10px 0px;
`

export const ButtonFooter = styled.button`
border:none;
background-color: #F7F6F2;
text-decoration: underline;
text-underline-offset: 4px; // distância da linha em relação ao texto
`