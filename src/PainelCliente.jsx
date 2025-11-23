import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";

export default function PainelCliente({ irParaLogin }) {
  const [noticias, setNoticias] = useState([]);
  const [comentario, setComentario] = useState({});
  const [usuario, setUsuario] = useState(null);
  const [novoEmail, setNovoEmail] = useState("");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaNovaSenha, setConfirmaNovaSenha] = useState("");
  const [mensagemContato, setMensagemContato] = useState("");

  useEffect(() => {
    fetchUsuario();
  }, []);

  useEffect(() => {
    if (usuario) fetchNoticias();
  }, [usuario]);

  async function fetchUsuario() {
    // Recupera os dados do usuário autenticado
    const { data, error } = await supabase.auth.getUser();
    if (data) {
      setUsuario(data.user);
    } else {
      console.error("Erro ao buscar usuário: ", error);
    }
  }

  async function fetchNoticias() {
    const { data, error } = await supabase
      .from("noticias")
      .select(`
        *,
        comentarios(id, texto, usuario_id)
      `)
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setNoticias(data);
  }

  async function enviarComentario(noticiaId) {
    if (!comentario[noticiaId]) return;

    const { error } = await supabase
      .from("comentarios")
      .insert([
        { noticia_id: noticiaId, usuario_id: usuario.id, texto: comentario[noticiaId] }
      ]);

    if (error) console.error(error);
    else {
      setComentario({ ...comentario, [noticiaId]: "" });
      fetchNoticias();
    }
  }

  async function atualizarPerfil() {
    if (!usuario) return;

    if (novoEmail && novoEmail !== usuario.email) {
      const { data, error } = await supabase.auth.updateUser({ email: novoEmail });

      if (error) {
        alert("Erro ao atualizar email: " + error.message);
        return;
      }
      alert("Email atualizado com sucesso! Faça login novamente para validar.");
      await supabase.auth.signOut();
      irParaLogin();
      return;
    }

    setNovoEmail("");
  }

  async function trocarSenha(e) {
    e.preventDefault();

    if (!senhaAtual || !novaSenha || !confirmaNovaSenha) {
      alert("Preencha todos os campos de senha.");
      return;
    }

    if (novaSenha !== confirmaNovaSenha) {
      alert("A nova senha e a confirmação não coincidem.");
      return;
    }

    const { data, error } = await supabase.auth.updateUser({
      password: novaSenha,
    });

    if (error) alert("Erro ao trocar a senha: " + error.message);
    else {
      alert("Senha atualizada com sucesso!");
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmaNovaSenha("");
    }
  }

  async function enviarMensagemContato() {
    if (!mensagemContato) {
      alert("Por favor, insira uma mensagem.");
      return;
    }

    // Acesse o nome completo do usuário ou, se não estiver disponível, use o e-mail
    const nomeUsuario = usuario?.user_metadata?.full_name || usuario?.email; // Usa o full_name ou o e-mail como fallback

    const { error } = await supabase.from("mensagens_contato").insert([
      {
        nome: nomeUsuario, // Usa o nome completo ou e-mail
        email: usuario?.email,
        mensagem: mensagemContato,
      },
    ]);

    if (error) {
      alert("Erro ao enviar a mensagem: " + error.message);
    } else {
      alert("Mensagem enviada com sucesso!");
      setMensagemContato(""); // Limpar o campo de mensagem após envio
    }
  }


  return (
    <div className="bg-gray-900 text-white min-h-screen p-6">
      <header className="bg-gray-800 p-6 text-center shadow-lg mb-8">
        <h1 className="text-3xl font-bold">Painel do Cliente</h1>
      </header>

      <section className="max-w-4xl mx-auto space-y-8">
        {/* Exibição de notícias e comentários */}
        {noticias.map((noticia) => {
          const comentariosUsuario = noticia.comentarios?.filter(
            (c) => c.usuario_id === usuario.id
          ) || [];

          return (
            <div key={noticia.id} className="bg-gray-800 p-6 rounded-lg shadow-lg">
              <h2 className="text-2xl font-semibold mb-2">{noticia.titulo}</h2>
              <p className="mb-4">{noticia.texto}</p>

              <div className="mb-2">
                <label className="block mb-1 font-medium">Comentar:</label>
                <textarea
                  rows="3"
                  className="w-full p-2 rounded text-white"
                  value={comentario[noticia.id] || ""}
                  onChange={(e) =>
                    setComentario({ ...comentario, [noticia.id]: e.target.value })
                  }
                />
              </div>
              <button
                onClick={() => enviarComentario(noticia.id)}
                className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
              >
                Enviar Comentário
              </button>

              <div className="mt-4">
                <h3 className="font-semibold mb-1">Seus Comentários:</h3>
                {comentariosUsuario.length > 0 ? (
                  comentariosUsuario.map((c) => (
                    <p key={c.id} className="text-gray-300">{c.texto}</p>
                  ))
                ) : (
                  <p className="text-gray-400">Você ainda não comentou nesta notícia</p>
                )}
              </div>
            </div>
          );
        })}

        {/* Formulário de envio de mensagem de contato */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Enviar Mensagem de Contato</h2>
          <textarea
            rows="4"
            className="w-full p-2 rounded text-white"
            placeholder="Digite sua mensagem"
            value={mensagemContato}
            onChange={(e) => setMensagemContato(e.target.value)}
          />
          <button
            onClick={enviarMensagemContato}
            className="bg-green-600 px-4 py-2 rounded hover:bg-green-500"
          >
            Enviar Mensagem
          </button>
        </section>

        {/* Editar Perfil */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Editar Perfil</h2>

          <label className="block mb-1">Novo email:</label>
          <input
            type="email"
            className="w-full p-2 mb-4 rounded text-white"
            value={novoEmail}
            onChange={(e) => setNovoEmail(e.target.value)}
          />
          <button
            onClick={atualizarPerfil}
            className="bg-green-600 px-4 py-2 rounded hover:bg-green-500"
          >
            Atualizar Perfil
          </button>
        </section>

        {/* Trocar Senha */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Trocar Senha</h2>
          <form onSubmit={trocarSenha} className="space-y-2">
            <label>Senha Atual:</label>
            <input
              type="password"
              className="w-full p-2 rounded text-white"
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
            />
            <label>Nova Senha:</label>
            <input
              type="password"
              className="w-full p-2 rounded text-white"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
            />
            <label>Confirmar Nova Senha:</label>
            <input
              type="password"
              className="w-full p-2 rounded text-white"
              value={confirmaNovaSenha}
              onChange={(e) => setConfirmaNovaSenha(e.target.value)}
            />
            <button
              type="submit"
              className="bg-yellow-600 px-4 py-2 rounded hover:bg-yellow-500"
            >
              Atualizar Senha
            </button>
          </form>
        </section>

        {/* Botão Sair */}
        <div className="flex justify-center mt-8">
          <button
            onClick={irParaLogin}
            className="bg-red-600 px-6 py-2 rounded hover:bg-red-500"
          >
            Sair
          </button>
        </div>
      </section>
    </div>
  );
}
