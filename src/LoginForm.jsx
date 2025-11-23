import { useState } from "react";
import { supabase } from "./lib/supabaseClient";

export default function LoginForm({ irParaCadastro, setTela }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: senha,
    });

    if (error) {
      alert("Erro ao fazer login: " + error.message);
      return;
    }

    // Recupera o nome do usuário do campo user_metadata
    const nomeUsuario = data.user?.user_metadata?.full_name || data.user?.email;

    // Logar o nome para verificação
    console.log("Nome do Usuário:", nomeUsuario);

    // Verifica se o email é de um admin para redirecionar para o painel correto
    const emailAdmin = "cfd0167@gmail.com";

    if (email === emailAdmin) {
      setTela("painelAdmin");
    } else {
      setTela("painelCliente");
    }
  }

  return (
    <form onSubmit={handleLogin} className="bg-gray-800 p-8 rounded-lg shadow-lg w-80">
      <h2 className="text-2xl mb-6 text-center">Login</h2>

      <label className="block text-sm mb-1">E-mail</label>
      <input
        type="email"
        required
        className="w-full p-2 mb-4 border rounded text-white"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <label className="block text-sm mb-1">Senha</label>
      <input
        type="password"
        required
        className="w-full p-2 mb-4 border rounded text-white"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
      />

      <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-600">
        Entrar
      </button>

      <button
        type="button"
        onClick={irParaCadastro}
        className="mt-4 w-full bg-gray-700 text-white py-2 rounded-lg hover:bg-gray-600"
      >
        Criar conta
      </button>
    </form>
  );
}
