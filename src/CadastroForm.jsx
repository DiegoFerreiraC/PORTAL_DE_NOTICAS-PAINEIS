import { useState } from "react";
import { supabase } from "./lib/supabaseClient";

export default function CadastroForm({ irParaLogin }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

async function handleCadastro(e) {
  e.preventDefault();

  // cadastra no supabase auth
  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: senha,
    options: {
      data: { full_name: nome } // A chave correta seria "full_name" para armazenar o nome do usuário
    }
  });

  if (error) {
    alert("Erro ao cadastrar: " + error.message);
    return;
  }

  alert("Usuário cadastrado com sucesso!");
  irParaLogin();
}


  return (
    <form
      onSubmit={handleCadastro}
      className="bg-gray-800 p-8 rounded-lg shadow-lg w-80 text-white"
    >
      <h2 className="text-2xl mb-6 text-center">Cadastro</h2>

      <label className="block text-sm mb-2">Nome completo:</label>
      <input
        type="text"
        required
        className="w-full p-3 mb-4 border-2 border-white rounded text-black bg-white"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
      />

      <label className="block text-sm mb-2">E-mail:</label>
      <input
        type="email"
        required
        className="w-full p-3 mb-4 border-2 border-white rounded text-black bg-white"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <label className="block text-sm mb-2">Senha:</label>
      <input
        type="password"
        required
        className="w-full p-3 mb-4 border-2 border-white rounded text-black bg-white"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
      />

      <button
        type="submit"
        className="w-full bg-gray-700 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
      >
        Cadastrar
      </button>

      <button
        type="button"
        onClick={irParaLogin}
        className="mt-4 w-full bg-gray-700 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
      >
        Voltar
      </button>
    </form>
  );
}
