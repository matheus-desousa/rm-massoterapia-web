import Logo from "../../assets/logo-rm.png"
import { HeaderStyled, ImgLogo, HeaderTitle, HeaderSubtitle } from "./style"

export default function Header(){

    return(
        <>
        <HeaderStyled>
        <ImgLogo src={Logo}/>
        <HeaderTitle>RM MASSOTERAPIA & BEM-ESTAR</HeaderTitle>
        <HeaderSubtitle>Agendamento Online</HeaderSubtitle>
        </HeaderStyled>
        </>
    )
}