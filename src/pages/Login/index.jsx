import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import { adminLogin } from "../../services/api";
import {
  ContainerLogin,
  LoginBox,
  LoginFooter,
  ButtonLogin,
  InputLogin,
  PFooter,
  ButtonFooter,
} from "./style";

export default function Login() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    if (!password.trim() || loading) return;

    try {
      setLoading(true);
      setError("");
      const data = await adminLogin(password);
      localStorage.setItem("rm_admin_token", data.token);
      navigate("/admin");
    } catch (err) {
      setError(err.message || "Senha incorreta.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <ContainerLogin>
        {/* as="form" permite usar o handleLogin tanto clicando no botão quanto apertando Enter */}
        <LoginBox as="form" onSubmit={handleLogin}>
          <h1>Olá, Kadu!</h1>
          <p>Digite sua senha para acessar a agenda.</p>

          <InputLogin
            type="password"
            placeholder="Digite sua senha de acesso"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p style={{ color: "#dc2626", fontSize: "0.875rem", margin: "4px 0" }}>
              {error}
            </p>
          )}

          <ButtonLogin type="submit" disabled={loading || !password.trim()}>
            {loading ? "Entrando..." : "Acessar Painel ➔"}
          </ButtonLogin>
        </LoginBox>

        <LoginFooter>
          <ButtonFooter type="button" onClick={() => navigate("/")}>
            ← Voltar para o agendamento de clientes
          </ButtonFooter>
          <PFooter>Acesso restrito ao profissional • RM Massoterapia &copy; 2026</PFooter>
        </LoginFooter>
      </ContainerLogin>
    </>
  );
}