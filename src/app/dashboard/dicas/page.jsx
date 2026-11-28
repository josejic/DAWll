"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  Tag,
  Video,
  Clock,
} from "lucide-react";


const TOTAL_CORES = 8;

// valor especial do filtro; evita conflito com uma categoria de dica chamada "videos"
const FILTRO_VIDEOS = "__videos__";

const DICA_VAZIA = {
  titulo: "",
  categoria: "",
  descricao: "",
  conteudo: "",
};

const VIDEO_VAZIO = {
  ordem: "",
  titulo: "",
  canal: "",
  duracao: "",
  categoria: "",
  url: "",
};

const CAMPOS_DICA =
  "id, titulo, categoria, descricao, conteudo, created_at";

const CAMPOS_VIDEO =
  "id, ordem, titulo, canal, duracao, categoria, url, created_at";


function getCorCategoria(categoria = "") {
  let valor = 0;

  for (const letra of categoria) {
    valor += letra.charCodeAt(0); // transforma uma letra em numero e garante que a mesma categoria tenha sempre a mesma cor
  }

  return (valor % TOTAL_CORES) + 1;
}


// Pega o ID do vídeo para mostrar a miniatura do YouTube
function getYoutubeId(url = "") {
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return match ? match[1] : null;
}


/* ========================= DICAS ========================= */

function DicaCard({ dica, onEdit, onDelete }) {
  const cor = getCorCategoria(dica.categoria);

  return (
    <div className={`dica-card dica-card--cor-${cor}`}>
      <div className="dica-card-top">

        <div className="dica-card-meta">
          <div className="dica-icon">
            <FileText size={18} />
          </div>

          <span className="dica-tag dica-tag--categoria">
            {dica.categoria}
          </span>
        </div>

        <div className="dica-card-actions">
          <button
            className="dica-action-btn"
            onClick={() => onEdit(dica)}
            aria-label={`Editar "${dica.titulo}"`}
          >
            <Pencil size={15} />
          </button>

          <button
            className="dica-action-btn dica-action-btn--delete"
            onClick={() => onDelete(dica.id)}
            aria-label={`Excluir "${dica.titulo}"`}
          >
            <Trash2 size={15} />
          </button>
        </div>

      </div>

      <div className="dica-title">
        {dica.titulo}
      </div>

      <div className="dica-desc">
        {dica.descricao}
      </div>

      {dica.conteudo && (
        <details className="dica-conteudo">
          <summary>Ver conteúdo completo</summary>
          <p>{dica.conteudo}</p>
        </details>
      )}
    </div>
  );
}


function DicaModal({ modal, onClose, onSave }) {
  const [form, setForm] = useState({
    ...DICA_VAZIA,
    ...modal.dica,
  });

  const [salvando, setSalvando] = useState(false);


  function handleChange(event) {
    const { name, value } = event.target;

    setForm((formAnterior) => ({
      ...formAnterior,
      [name]: value,
    }));
  }


  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.titulo.trim()) {
      return;
    }

    setSalvando(true);

    try {
      await onSave(
        form,
        modal.mode,
        modal.id
      );
    } finally {
      setSalvando(false);
    }
  }


  return (
    <div
      className="dicas-modal-overlay"
      onClick={onClose}
    >
      <form
        className="dicas-modal"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >

        <div className="dicas-modal-head">
          <h2 className="dicas-modal-title">
            {modal.mode === "novo"
              ? "Nova Dica"
              : "Editar Dica"}
          </h2>

          <button
            type="button"
            className="dicas-modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>


        <div className="dicas-field">
          <label htmlFor="categoria">
            Categoria
          </label>

          <input
            id="categoria"
            name="categoria"
            className="dicas-input"
            placeholder="Ex.: Investimento..."
            value={form.categoria}
            onChange={handleChange}
          />
        </div>


        <div className="dicas-field">
          <label htmlFor="titulo">
            Título
          </label>

          <input
            id="titulo"
            name="titulo"
            className="dicas-input"
            placeholder="Título da dica"
            value={form.titulo}
            onChange={handleChange}
            required
          />
        </div>


        <div className="dicas-field">
          <label htmlFor="descricao">
            Descrição curta
          </label>

          <textarea
            id="descricao"
            name="descricao"
            className="dicas-textarea"
            placeholder="Texto curto..."
            value={form.descricao}
            onChange={handleChange}
          />
        </div>


        <div className="dicas-field">
          <label htmlFor="conteudo">
            Conteúdo completo
          </label>

          <textarea
            id="conteudo"
            name="conteudo"
            className="dicas-textarea"
            placeholder="Conteúdo completo..."
            value={form.conteudo}
            onChange={handleChange}
          />
        </div>


        <div className="dicas-modal-actions">

          <button
            type="button"
            className="dicas-btn-secondary"
            onClick={onClose}
            disabled={salvando}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="dicas-btn-primary"
            disabled={salvando}
          >
            {salvando
              ? "Salvando..."
              : modal.mode === "novo"
                ? "Criar dica"
                : "Salvar alterações"}
          </button>

        </div>
      </form>
    </div>
  );
}


/* ========================= VÍDEOS ========================= */

function VideoCard({ video, onEdit, onDelete }) {
  const cor = getCorCategoria(video.categoria);
  const youtubeId = getYoutubeId(video.url);

  return (
    <div className={`dica-card dica-card--cor-${cor}`}>
      <div className="dica-card-top">

        <div className="dica-card-meta">
          <div className="dica-icon">
            <Video size={18} />
          </div>

          <span className="dica-tag dica-tag--categoria">
            {video.categoria}
          </span>
        </div>

        <div className="dica-card-actions">
          <button
            className="dica-action-btn"
            onClick={() => onEdit(video)}
            aria-label={`Editar "${video.titulo}"`}
          >
            <Pencil size={15} />
          </button>

          <button
            className="dica-action-btn dica-action-btn--delete"
            onClick={() => onDelete(video.id)}
            aria-label={`Excluir "${video.titulo}"`}
          >
            <Trash2 size={15} />
          </button>
        </div>

      </div>

      {youtubeId && (
        <a href={video.url} target="_blank" rel="noreferrer">
          <img
            className="video-thumb"
            src={`https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`}
            alt={`Miniatura de ${video.titulo}`}
          />
        </a>
      )}

      <div className="dica-title">
        #{video.ordem} · {video.titulo}
      </div>

      <div className="dica-desc">
        {video.canal} · <Clock size={12} /> {video.duracao}
      </div>
    </div>
  );
}


const CAMPOS_FORM_VIDEO = [
  { name: "categoria", label: "Categoria", placeholder: "Ex.: Investimento..." },
  { name: "titulo", label: "Título", placeholder: "Título do vídeo", required: true },
  { name: "canal", label: "Canal", placeholder: "Nome do canal" },
  { name: "duracao", label: "Duração", placeholder: "Ex.: 12:30" },
  { name: "url", label: "Link do YouTube", placeholder: "https://youtube.com/watch?v=...", required: true },
  { name: "ordem", label: "Ordem", placeholder: "1", type: "number" },
];


function VideoModal({ modal, onClose, onSave }) {
  const [form, setForm] = useState({
    ...VIDEO_VAZIO,
    ...modal.video,
  });

  const [salvando, setSalvando] = useState(false);


  function handleChange(event) {
    const { name, value } = event.target;

    setForm((formAnterior) => ({
      ...formAnterior,
      [name]: value,
    }));
  }


  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.titulo.trim() || !form.url.trim()) {
      return;
    }

    setSalvando(true);

    try {
      await onSave(
        form,
        modal.mode,
        modal.id
      );
    } finally {
      setSalvando(false);
    }
  }


  return (
    <div
      className="dicas-modal-overlay"
      onClick={onClose}
    >
      <form
        className="dicas-modal"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >

        <div className="dicas-modal-head">
          <h2 className="dicas-modal-title">
            {modal.mode === "novo"
              ? "Novo Vídeo"
              : "Editar Vídeo"}
          </h2>

          <button
            type="button"
            className="dicas-modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>


        {CAMPOS_FORM_VIDEO.map((campo) => (
          <div className="dicas-field" key={campo.name}>
            <label htmlFor={`video-${campo.name}`}>
              {campo.label}
            </label>

            <input
              id={`video-${campo.name}`}
              name={campo.name}
              type={campo.type ?? "text"}
              className="dicas-input"
              placeholder={campo.placeholder}
              value={form[campo.name] ?? ""}
              onChange={handleChange}
              required={campo.required}
            />
          </div>
        ))}


        <div className="dicas-modal-actions">

          <button
            type="button"
            className="dicas-btn-secondary"
            onClick={onClose}
            disabled={salvando}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="dicas-btn-primary"
            disabled={salvando}
          >
            {salvando
              ? "Salvando..."
              : modal.mode === "novo"
                ? "Criar vídeo"
                : "Salvar alterações"}
          </button>

        </div>
      </form>
    </div>
  );
}


/* ========================= CONFIRMAÇÃO (usado por dicas e vídeos) ========================= */

function ConfirmModal({ titulo, texto, onCancel, onConfirm }) {
  return (
    <div
      className="dicas-modal-overlay"
      onClick={onCancel}
    >
      <div
        className="dicas-modal dicas-confirm"
        onClick={(event) => event.stopPropagation()}
      >

        <div className="dicas-confirm-icon">
          <AlertTriangle size={20} />
        </div>

        <h2 className="dicas-modal-title">
          {titulo}
        </h2>

        <p className="dicas-confirm-text">
          {texto}
        </p>

        <div className="dicas-modal-actions">

          <button
            className="dicas-btn-secondary"
            onClick={onCancel}
          >
            Cancelar
          </button>

          <button
            className="dicas-btn-danger"
            onClick={onConfirm}
          >
            Excluir
          </button>

        </div>

      </div>
    </div>
  );
}


/* ========================= PÁGINA ========================= */

export default function DicasPage() {
  const [dicas, setDicas] = useState([]);
  const [videos, setVideos] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [filtro, setFiltro] = useState("todos");

  const [modal, setModal] = useState(null);
  const [excluirId, setExcluirId] = useState(null);

  const [modalVideo, setModalVideo] = useState(null);
  const [excluirVideoId, setExcluirVideoId] = useState(null);


  // DICAS + VÍDEOS (busca as duas tabelas em paralelo)
  useEffect(() => {
    let ativo = true;

    async function buscarTudo() {
      const [resDicas, resVideos] = await Promise.all([
        supabase
          .from("dicas")
          .select(CAMPOS_DICA)
          .order("created_at", { ascending: false }),

        supabase
          .from("videos")
          .select(CAMPOS_VIDEO)
          .order("ordem", { ascending: true }),
      ]);

      if (!ativo) return;

      if (resDicas.error) {
        setErro(resDicas.error.message);
      } else {
        setDicas(resDicas.data ?? []);
      }

      if (resVideos.error) {
        setErro(resVideos.error.message);
      } else {
        setVideos(resVideos.data ?? []);
      }

      setCarregando(false);
    }

    buscarTudo();

    return () => {
      ativo = false;
    };
  }, []);


  const categorias = [
    ...new Set(
      dicas.map((dica) => dica.categoria).filter(Boolean)
    ),
  ];


  const mostrandoVideos = filtro === FILTRO_VIDEOS;


  const dicasFiltradas =
    filtro === "todos"
      ? dicas
      : dicas.filter(
        (dica) => dica.categoria === filtro
      );


  /* ---------- DICAS: salvar / excluir ---------- */

  async function salvarDica(form, mode, id) {
    setErro("");

    const dadosDica = {
      titulo: form.titulo.trim(),
      categoria: form.categoria.trim(),
      descricao: form.descricao.trim(),
      conteudo: form.conteudo.trim(),
    };


    if (mode === "novo") {

      const { data, error } = await supabase.from("dicas").insert(dadosDica).select(CAMPOS_DICA).single();


      if (error) {
        setErro(
          `Não foi possível criar a dica: ${error.message}`
        );
        return;
      }


      setDicas((dicasAnteriores) => [
        data,
        ...dicasAnteriores,
      ]);

    } else {

      const { data, error } = await supabase.from("dicas").update(dadosDica).eq("id", id).select(CAMPOS_DICA).single();


      if (error) {
        setErro(
          `Não foi possível editar a dica: ${error.message}`
        );
        return;
      }


      setDicas((dicasAnteriores) =>
        dicasAnteriores.map((dica) =>
          dica.id === id
            ? data
            : dica
        )
      );
    }


    setModal(null);
  }


  async function excluirDica(id) {
    setErro("");


    const { data, error } = await supabase.from("dicas").delete().eq("id", id).select("id").single();


    if (error) {
      setErro(
        `Não foi possível excluir a dica: ${error.message}`
      );
      return;
    }


    setDicas((dicasAnteriores) =>
      dicasAnteriores.filter(
        (dica) => dica.id !== data.id
      )
    );


    setExcluirId(null);
  }


  /* ---------- VÍDEOS: salvar / excluir ---------- */

  async function salvarVideo(form, mode, id) {
    setErro("");

    const dadosVideo = {
      ordem: Number(form.ordem) || videos.length + 1,
      titulo: form.titulo.trim(),
      canal: form.canal.trim(),
      duracao: form.duracao.trim(),
      categoria: form.categoria.trim(),
      url: form.url.trim(),
    };


    if (mode === "novo") {

      const { data, error } = await supabase.from("videos").insert(dadosVideo).select(CAMPOS_VIDEO).single();


      if (error) {
        setErro(
          `Não foi possível criar o vídeo: ${error.message}`
        );
        return;
      }


      setVideos((videosAnteriores) =>
        [...videosAnteriores, data].sort((a, b) => a.ordem - b.ordem)
      );

    } else {

      const { data, error } = await supabase.from("videos").update(dadosVideo).eq("id", id).select(CAMPOS_VIDEO).single();


      if (error) {
        setErro(
          `Não foi possível editar o vídeo: ${error.message}`
        );
        return;
      }


      setVideos((videosAnteriores) =>
        videosAnteriores
          .map((video) =>
            video.id === id
              ? data
              : video
          )
          .sort((a, b) => a.ordem - b.ordem)
      );
    }


    setModalVideo(null);
  }


  async function excluirVideo(id) {
    setErro("");


    const { data, error } = await supabase.from("videos").delete().eq("id", id).select("id").single();


    if (error) {
      setErro(
        `Não foi possível excluir o vídeo: ${error.message}`
      );
      return;
    }


    setVideos((videosAnteriores) =>
      videosAnteriores.filter(
        (video) => video.id !== data.id
      )
    );


    setExcluirVideoId(null);
  }


  if (carregando) {
    return (
      <div>
        <h1 className="admin-page-title">
          Dicas Financeiras
        </h1>

        <p className="admin-page-subtitle">
          Carregando...
        </p>
      </div>
    );
  }


  const dicaParaExcluir = dicas.find(
    (dica) => dica.id === excluirId
  );

  const videoParaExcluir = videos.find(
    (video) => video.id === excluirVideoId
  );


  return (
    <div>

      {/* CABEÇALHO */}

      <div className="dicas-page-head">

        <div>
          <h1 className="admin-page-title">
            Dicas Financeiras
          </h1>

          <p
            className="admin-page-subtitle admin-page-subtitle--compact"
          >
            Gerencie as dicas e os vídeos exibidos no app
          </p>

          {erro && (
            <p className="admin-page-subtitle">
              {erro}
            </p>
          )}
        </div>


        <button
          className="dicas-add-btn"
          onClick={() =>
            mostrandoVideos
              ? setModalVideo({ mode: "novo" })
              : setModal({ mode: "novo" })
          }
        >
          <Plus size={17} />
          {mostrandoVideos ? "Novo Vídeo" : "Nova Dica"}
        </button>

      </div>


      {/* ESTATÍSTICAS */}

      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <FileText size={17} />
          </div>

          <div className="admin-stat-value">
            {dicas.length}
          </div>

          <div className="admin-stat-label">
            Total de dicas
          </div>
        </div>


        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Tag size={17} />
          </div>

          <div className="admin-stat-value">
            {categorias.length}
          </div>

          <div className="admin-stat-label">
            Categorias
          </div>
        </div>


        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Video size={17} />
          </div>

          <div className="admin-stat-value">
            {videos.length}
          </div>

          <div className="admin-stat-label">
            Total de vídeos
          </div>
        </div>

      </div>


      {/* FILTROS */}

      <div className="dicas-tabs">

        <button
          className={`dicas-tab ${filtro === "todos"
            ? "dicas-tab--active"
            : ""
            }`}
          onClick={() => setFiltro("todos")}
        >
          Todos ({dicas.length})
        </button>


        {categorias.map((categoria) => {

          const cor =
            getCorCategoria(categoria);

          return (
            <button
              key={categoria}
              className={`dicas-tab ${filtro === categoria
                ? "dicas-tab--active"
                : ""
                }`}
              onClick={() =>
                setFiltro(categoria)
              }
            >

              <span
                className={`dicas-tab-dot dicas-tab-dot--cor-${cor}`}
                aria-hidden="true"
              />

              {categoria}

            </button>
          );
        })}


        <button
          className={`dicas-tab ${mostrandoVideos
            ? "dicas-tab--active"
            : ""
            }`}
          onClick={() => setFiltro(FILTRO_VIDEOS)}
        >
          <Video size={14} />
          Vídeos ({videos.length})
        </button>

      </div>


      {/* LISTA */}

      <div className="dicas-grid">

        {mostrandoVideos ? (

          videos.length === 0 ? (

            <div className="dicas-empty">
              Nenhum vídeo encontrado.
            </div>

          ) : (

            videos.map((video) => (

              <VideoCard
                key={video.id}
                video={video}
                onEdit={(video) =>
                  setModalVideo({
                    mode: "editar",
                    id: video.id,
                    video,
                  })
                }
                onDelete={setExcluirVideoId}
              />

            ))

          )

        ) : dicasFiltradas.length === 0 ? (

          <div className="dicas-empty">
            Nenhuma dica encontrada.
          </div>

        ) : (

          dicasFiltradas.map((dica) => (

            <DicaCard
              key={dica.id}
              dica={dica}
              onEdit={(dica) =>
                setModal({
                  mode: "editar",
                  id: dica.id,
                  dica,
                })
              }
              onDelete={setExcluirId}
            />

          ))

        )}

      </div>


      {/* MODAIS DE CRIAÇÃO / EDIÇÃO */}

      {modal && (
        <DicaModal
          modal={modal}
          onClose={() => setModal(null)}
          onSave={salvarDica}
        />
      )}

      {modalVideo && (
        <VideoModal
          modal={modalVideo}
          onClose={() => setModalVideo(null)}
          onSave={salvarVideo}
        />
      )}


      {/* MODAIS DE EXCLUSÃO */}

      {excluirId && (
        <ConfirmModal
          titulo="Excluir dica?"
          texto={`Tem certeza que deseja excluir "${dicaParaExcluir?.titulo}"?`}
          onCancel={() => setExcluirId(null)}
          onConfirm={() => excluirDica(excluirId)}
        />
      )}

      {excluirVideoId && (
        <ConfirmModal
          titulo="Excluir vídeo?"
          texto={`Tem certeza que deseja excluir "${videoParaExcluir?.titulo}"?`}
          onCancel={() => setExcluirVideoId(null)}
          onConfirm={() => excluirVideo(excluirVideoId)}
        />
      )}

    </div>
  );
}