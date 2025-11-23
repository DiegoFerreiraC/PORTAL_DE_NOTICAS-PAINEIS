import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";

export default function PainelAdmin({ irParaPainelCliente, irParaLogin }) {
  const [noticias, setNoticias] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [tags, setTags] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [mensagensContato, setMensagensContato] = useState([]);
  const [loading, setLoading] = useState(true);

  // Funções de busca
  async function fetchCategorias() {
    const { data, error } = await supabase.from("categorias").select("*");
    if (error) setCategorias([]);
    else setCategorias(data);
  }

  async function fetchTags() {
    const { data, error } = await supabase.from("tags").select("*");
    if (error) setTags([]);
    else setTags(data);
  }

  async function fetchNoticias() {
    const { data, error } = await supabase
      .from("noticias")
      .select(`id, titulo, texto, categoria (id, nome), tags, created_at`);
    if (error) setNoticias([]);
    else setNoticias(data);
  }

  async function fetchComentarios() {
    const { data, error } = await supabase
      .from("comentarios")
      .select(`id, texto, created_at, noticia_id`);
    if (error) setComentarios([]);
    else setComentarios(data);
  }

  async function fetchMensagensContato() {
    const { data, error } = await supabase.from("mensagens_contato").select("*");
    if (error) setMensagensContato([]);
    else setMensagensContato(data);
  }
  // Função para excluir a notícia
  async function excluirNoticia(noticiaId) {
    const { error } = await supabase.from("noticias").delete().eq("id", noticiaId);

    if (error) {
      alert("Erro ao excluir notícia: " + error.message);
    } else {
      alert("Notícia excluída com sucesso!");
      fetchNoticias(); // Recarregar as notícias
    }
  }
  async function excluirTag(tagId) {
    const { error } = await supabase.from("tags").delete().eq("id", tagId);

    if (error) {
      alert("Erro ao excluir tag: " + error.message);
    } else {
      alert("Tag excluída com sucesso!");
      fetchTags(); // Recarregar as notícias
    }
  }
  // Função para excluir categoria
  async function excluirCategoria(categoriaId) {
    const { error } = await supabase.from("categorias").delete().eq("id", categoriaId);

    if (error) {
      alert("Erro ao excluir categoria: " + error.message);
    } else {
      alert("Categoria excluída com sucesso!");
      fetchCategorias(); // Recarregar as categorias
    }
  }


  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      await Promise.all([
        fetchCategorias(),
        fetchTags(),
        fetchNoticias(),
        fetchComentarios(),
        fetchMensagensContato(),
      ]);
      setLoading(false);
    }
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <p>Carregando dados...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <header className="bg-gray-800 p-6 text-center shadow-lg">
        <h1 className="text-3xl font-bold">Portal de Notícias - Painel do Administrador</h1>
      </header>

      <main className="flex flex-col items-center p-8 space-y-12 max-w-4xl mx-auto">

        {/* CADASTRAR NOTÍCIA */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
          <h2 className="text-2xl font-semibold mb-6 text-center">Cadastrar Notícia</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.target;
              const titulo = form.titulo.value;
              const texto = form.texto.value;
              const categoriaId = form.categoria.value;
              const tagsSelecionadas = Array.from(form.tags.selectedOptions).map(opt => opt.value);

              // Inserir dados na tabela de notícias sem a imagem
              const { error } = await supabase.from("noticias").insert([{
                titulo,
                texto,
                categoria: categoriaId,
                tags: tagsSelecionadas
              }]);

              if (error) {
                alert("Erro ao cadastrar notícia: " + error.message);
              } else {
                alert("Notícia cadastrada com sucesso!");
                form.reset();
                fetchNoticias();
              }
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="titulo" className="block mb-1 font-medium">Título:</label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                required
                className="w-full p-3 border-2 border-white rounded text-black bg-white focus:outline-none focus:ring-2 focus:ring-gray-500"
              />
            </div>

            <div>
              <label htmlFor="texto" className="block mb-1 font-medium">Texto da notícia:</label>
              <textarea
                id="texto"
                name="texto"
                rows="6"
                required
                className="w-full p-3 border-2 border-white rounded text-black bg-white focus:outline-none focus:ring-2 focus:ring-gray-500"
              />
            </div>

            <div>
              <label htmlFor="categoria" className="block mb-1 font-medium">Categoria:</label>
              <select
                id="categoria"
                name="categoria"
                required
                className="w-full p-3 border-2 border-white rounded text-black bg-white focus:outline-none focus:ring-2 focus:ring-gray-500"
                defaultValue=""
              >
                <option value="" disabled>Selecione uma categoria</option>
                {categorias.map(c => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tags" className="block mb-1 font-medium">Tags:</label>
              <select
                id="tags"
                name="tags"
                multiple
                className="w-full p-3 border-2 border-white rounded text-black bg-white focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                {tags.map(t => (
                  <option key={t.id} value={t.nome}>{t.nome}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
            >
              Cadastrar Notícia
            </button>
          </form>
        </section>



        {/* LISTA DE NOTÍCIAS E BOTÃO DE EXCLUIR */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
          <h2 className="text-2xl font-semibold mb-6 text-center">Notícias Cadastradas</h2>

          {noticias.length === 0 && (
            <p className="text-center text-gray-400">Nenhuma notícia cadastrada</p>
          )}

          {noticias.map(({ id, titulo, texto, created_at }) => (
            <div key={id} className="bg-gray-700 p-4 rounded-lg mb-4 shadow flex justify-between items-center">
              <div>
                <p className="font-bold text-white">{titulo}</p>
                <p className="text-gray-300">{texto.substring(0, 100)}...</p>
                <p className="text-gray-400 text-sm">{new Date(created_at).toLocaleString()}</p>
              </div>
              <button
                className="ml-4 bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded transition text-sm"
                onClick={async () => {
                  if (confirm("Deseja excluir esta notícia?")) {
                    await excluirNoticia(id);
                  }
                }}>Excluir</button>
            </div>
          ))}
        </section>


        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
          <h2 className="text-2xl font-semibold mb-6 text-center">Tags Cadastradas</h2>
          {tags.length === 0 && (
            <p className="text-center text-gray-400">Nenhuma tag cadastrada</p>
          )}

          {tags.map(({ id, nome }) => (
            <div key={id} className="bg-gray-700 p-4 rounded-lg mb-4 shadow flex justify-between items-center">
              <div>
                <p className="font-bold text-white">{nome}</p>
              </div>
              <button
                className="ml-4 bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded transition text-sm"
                onClick={async () => {
                  if (confirm("Deseja excluir esta tag?")) {
                    await excluirTag(id);
                  }
                }}
              >
                Excluir
              </button>
            </div>
          ))}
        </section>


        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
          <h2 className="text-2xl font-semibold mb-6 text-center">Categorias Cadastradas</h2>
          {categorias.length === 0 && (
            <p className="text-center text-gray-400">Nenhuma categoria cadastrada</p>
          )}

          {categorias.map(({ id, nome }) => (
            <div key={id} className="bg-gray-700 p-4 rounded-lg mb-4 shadow flex justify-between items-center">
              <div>
                <p className="font-bold text-white">{nome}</p>
              </div>
              <button
                className="ml-4 bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded transition text-sm"
                onClick={async () => {
                  if (confirm("Deseja excluir esta categoria?")) {
                    await excluirCategoria(id);
                  }
                }}
              >
                Excluir
              </button>
            </div>
          ))}
        </section>

        {/* CADASTRAR CATEGORIA */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-semibold mb-4 text-center">Cadastrar Categoria</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.target;
              const novaCategoria = form.novaCategoria.value.trim();
              if (!novaCategoria) return alert("Informe o nome da categoria");
              const { error } = await supabase.from("categorias").insert([{ nome: novaCategoria }]);
              if (error) alert("Erro ao cadastrar categoria: " + error.message);
              else { alert("Categoria cadastrada com sucesso!"); form.reset(); fetchCategorias(); }
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="novaCategoria" className="block mb-1 font-medium">Nome da Categoria:</label>
              <input
                type="text"
                id="novaCategoria"
                name="novaCategoria"
                required
                className="w-full p-3 border-2 border-white rounded text-black bg-white focus:outline-none focus:ring-2 focus:ring-gray-500"
              />
            </div>
            <button type="submit" className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition">Cadastrar Categoria</button>
          </form>
        </section>

        {/* CADASTRAR TAG */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-semibold mb-4 text-center">Cadastrar Tag</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.target;
              const novaTag = form.novaTag.value.trim();
              if (!novaTag) return alert("Informe o nome da tag");
              const { error } = await supabase.from("tags").insert([{ nome: novaTag }]);
              if (error) alert("Erro ao cadastrar tag: " + error.message);
              else { alert("Tag cadastrada com sucesso!"); form.reset(); fetchTags(); }
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="novaTag" className="block mb-1 font-medium">Nome da Tag:</label>
              <input
                type="text"
                id="novaTag"
                name="novaTag"
                required
                className="w-full p-3 border-2 border-white rounded text-black bg-white focus:outline-none focus:ring-2 focus:ring-gray-500"
              />
            </div>
            <button type="submit" className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition">Cadastrar Tag</button>
          </form>
        </section>

        {/* COMENTÁRIOS */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
          <h2 className="text-2xl font-semibold mb-6 text-center">Comentários dos Usuários</h2>
          {comentarios.length === 0 && <p className="text-center text-gray-400">Nenhum comentário registrado</p>}
          {comentarios.map(({ id, texto, noticia_id }) => {
            const noticia = noticias.find(n => n.id === noticia_id);
            return (
              <div key={id} className="bg-gray-700 p-4 rounded-lg mb-4 shadow flex justify-between items-center">
                <div>
                  <p className="font-bold text-white">Notícia: {noticia ? noticia.titulo : "Desconhecida"}</p>
                  <p className="text-gray-300">{texto}</p>
                </div>
                <button
                  className="ml-4 bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded transition text-sm"
                  onClick={async () => {
                    if (confirm("Deseja excluir este comentário?")) {
                      const { error } = await supabase.from("comentarios").delete().eq("id", id);
                      if (error) alert("Erro ao excluir comentário: " + error.message);
                      else fetchComentarios();
                    }
                  }}
                >Excluir</button>
              </div>
            );
          })}
        </section>

        {/* MENSAGENS DE CONTATO */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
          <h2 className="text-2xl font-semibold mb-6 text-center">Mensagens de Contato</h2>
          {mensagensContato.length === 0 && <p className="text-center text-gray-400">Nenhuma mensagem de contato registrada</p>}
          {mensagensContato.map(({ id, nome, email, mensagem, criado_em }) => (
            <div key={id} className="bg-gray-700 p-4 rounded-lg mb-4 shadow flex flex-col space-y-1">
              <p className="font-bold text-white">Nome: {nome}</p>
              <p className="text-gray-300">E-mail: {email}</p>
              <p className="text-gray-300 italic">Mensagem: {mensagem}</p>
              <p className="text-gray-400 text-sm">Enviada em: {new Date(criado_em).toLocaleString()}</p>
              <button
                className="self-start mt-2 bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded transition text-sm"
                onClick={async () => {
                  if (confirm("Deseja excluir esta mensagem?")) {
                    const { error } = await supabase.from("mensagens_contato").delete().eq("id", id);
                    if (error) alert("Erro ao excluir mensagem: " + error.message);
                    else fetchMensagensContato();
                  }
                }}
              >Excluir</button>
            </div>
          ))}
        </section>

        {/* BOTOES DE NAVEGAÇÃO */}
        <div className="w-full max-w-md text-center mt-8">
          <button
            onClick={irParaPainelCliente}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-500 transition inline-block mr-2"
          >
            Ir para o Painel do Cliente
          </button>
          <button
            onClick={irParaLogin}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-500 transition inline-block"
          >
            Sair do Painel
          </button>
        </div>

      </main>
    </div>
  );
}


