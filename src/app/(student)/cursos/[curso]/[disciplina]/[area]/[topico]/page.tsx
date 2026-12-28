import { notFound } from "next/navigation";
import { PlayCircle, BookOpen, HelpCircle, ImageIcon, Box, Table2 as Table2Icon } from "lucide-react";
import { getTopicoPorSlug } from "@/lib/db/topicos";
import { getResumoTentativas, type ResumoTentativas } from "@/lib/db/tentativas";
import { getProgressoTopico } from "@/lib/db/progresso";
import { getModelos3dDoTopico } from "@/lib/db/modelos3d";
import { env } from "@/lib/env";
import { urlPublicaDoArquivo } from "@/lib/modelos3d";
import { PONTUACAO_APROVACAO, calcularStatusTopico, partesDoTopico } from "@/lib/progresso";
import { provedorDoVideo } from "@/lib/video/provedor";
import { getSessionUser } from "@/lib/auth/session";
import { resolveVideoThumbnail } from "@/lib/video/thumbnail";
import { MobileIndiceBar } from "@/components/student/MobileIndiceBar";
import { LastTopicTracker } from "@/components/student/LastTopicTracker";
import { TopicTour } from "@/components/student/TopicTour";
import { TopicSidebarNav } from "@/components/student/TopicSidebarNav";
import { TopicBreadcrumb } from "@/components/student/TopicBreadcrumb";
import { TopicHeader } from "@/components/student/TopicHeader";
import { BotaoPdfTema } from "@/components/student/BotaoPdfTema";
import { SomDeConclusao } from "@/components/student/SomDeConclusao";
import { SalvarTopicoSlot } from "@/components/student/pastas/SalvarTopicoSlot";
import { TopicSections, type TopicSection } from "@/components/student/TopicSections";
import type { ModeloParaAluno } from "@/components/student/TopicAtlas3DSection";
import { TopicPrevNext } from "@/components/student/TopicPrevNext";
import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { cascata } from "@/lib/motion";
import { iniciarRelogio, medir } from "@/lib/perf-log";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { ContenidoBloqueado } from "@/components/student/prueba/ContenidoBloqueado";

interface PageProps {
  params: Promise<{ curso: string; disciplina: string; area: string; topico: string }>;
}

export default async function TopicoPage({ params }: PageProps) {
  const { curso: cursoSlug, disciplina: disciplinaSlug, area: areaSlug, topico: topicoSlug } = await params;

  // A sessão não depende do tema: começa já, junto com a busca do tema (o layout reaproveita a mesma chamada)
  const fimPagina = iniciarRelogio();
  const userPromise = getSessionUser();
  const topico = await medir("tema: getTopicoPorSlug", () => getTopicoPorSlug(cursoSlug, disciplinaSlug, areaSlug, topicoSlug).catch(() => null));
  if (!topico) notFound();

  // Antes de buscar o resto: sem acesso, o conteúdo nem sai do servidor
  const acesso = await estadoDeAcesso([cursoSlug]);
  if (acesso.modo === "bloqueado") return <ContenidoBloqueado motivo={acesso.motivo} />;

  const { area } = topico;
  const { disciplina } = area;
  const areaPath = `/cursos/${cursoSlug}/${disciplinaSlug}/${areaSlug}`;
  const topicoPath = `${areaPath}/${topicoSlug}`;

  const currentIdx = area.topicos.findIndex((t) => t.slug === topicoSlug);
  const prevTopico = currentIdx > 0 ? area.topicos[currentIdx - 1] : null;
  const nextTopico = currentIdx < area.topicos.length - 1 ? area.topicos[currentIdx + 1] : null;

  const user = await medir("tema: espera da sessão", () => userPromise);
  const quizIds = (topico.quizzes ?? []).map((j) => j.quiz.id);
  const semProgresso = { artigoLido: false, videoAssistido: false, videoPosicaoSeg: 0 };

  // Quatro buscas independentes entre si: rodam juntas (antes, uma esperava a outra)
  const [resumoQuizzes, progresso, modelosBrutos, thumbnailVideo] = await Promise.all([
    // Histórico do aluno nos quizzes deste tópico (última e melhor pontuação)
    user
      ? medir("tema: resumo de tentativas", () => getResumoTentativas(user.id, quizIds).catch(() => ({} as Record<string, ResumoTentativas>)))
      : Promise.resolve({} as Record<string, ResumoTentativas>),
    // Progresso: artigo lido e vídeo assistido
    user ? medir("tema: progresso", () => getProgressoTopico(user.id, topico.id).catch(() => semProgresso)) : Promise.resolve(semProgresso),
    // Atlas 3D: consulta separada; se as tabelas ainda não existem no banco, a seção simplesmente não aparece
    medir("tema: modelos 3D", () => getModelos3dDoTopico(topico.id).catch(() => [])),
    area.capa_url ? Promise.resolve(area.capa_url) : medir("tema: miniatura do vídeo", () => resolveVideoThumbnail(topico.video?.youtube_url, topico.video?.thumbnail_url)),
  ]);
  const quizzesPublicados = (topico.quizzes ?? []).map((j) => j.quiz).filter((q) => q.publicado);
  const quizAprovado = quizzesPublicados.some((q) => (resumoQuizzes[q.id]?.melhor ?? 0) >= PONTUACAO_APROVACAO);
  const partesProgresso = {
    temVideo: topico.video_ativo && provedorDoVideo(topico.video?.youtube_url) !== null,
    videoAssistido: progresso.videoAssistido,
    temQuiz: quizzesPublicados.length > 0,
    quizAprovado,
    temArtigo: !!(topico.artigo_ativo && topico.artigo),
    artigoLido: progresso.artigoLido,
  };
  const statusTopico = calcularStatusTopico(partesProgresso);

  const modelos3d: ModeloParaAluno[] = modelosBrutos.flatMap((m) =>
    m.arquivo_path ? [{ id: m.id, titulo: m.titulo, descricao: m.descricao, licenca: m.licenca, creditos: m.creditos, pontos: m.pontos, url: urlPublicaDoArquivo(env.NEXT_PUBLIC_SUPABASE_URL, m.arquivo_path) }] : [],
  );

  const hasQuiz = quizzesPublicados.length > 0;
  const hasTables = topico.tabelas_ativo && topico.tabelas && topico.tabelas.length > 0;
  const hasImages = topico.atlas_ativo && (
    (topico.imagens && topico.imagens.length > 0) ||
    (topico.grupos_imagens && topico.grupos_imagens.length > 0)
  );

  // Seções ativas — só aparecem se o toggle estiver ligado no admin
  const sections: TopicSection[] = [
    ...(topico.video_ativo ? [{ id: "video", label: "Mira el video", icon: <PlayCircle className="h-4 w-4" />, done: partesProgresso.temVideo ? progresso.videoAssistido : undefined }] : []),
    ...(topico.artigo_ativo && topico.artigo ? [{ id: "articulo", label: "Lee el artículo", icon: <BookOpen className="h-4 w-4" />, done: progresso.artigoLido }] : []),
    ...(hasImages ? [{ id: "atlas", label: "Navega por el atlas", icon: <ImageIcon className="h-4 w-4" /> }] : []),
    ...(modelos3d.length > 0 ? [{ id: "atlas3d", label: "Explora en 3D", icon: <Box className="h-4 w-4" /> }] : []),
    ...(hasQuiz ? [{ id: "cuestionario", label: "Haz un cuestionario", icon: <HelpCircle className="h-4 w-4" />, done: quizAprovado }] : []),
    ...(hasTables ? [{ id: "tablas", label: "Tablas de resumen", icon: <Table2Icon className="h-4 w-4" /> }] : []),
  ];

  fimPagina("tema (total até montar)");

  return (
    // Escapa o padding do StudentLayout (px-4 lg:px-8 py-6)
    <div className="-mx-4 lg:-mx-8 -mt-6">
      <TopicTour secoes={{ objetivo: !!topico.objetivo, video: partesProgresso.temVideo, atlas: !!hasImages, atlas3d: modelos3d.length > 0, cuestionario: hasQuiz }} />
      <LastTopicTracker data={{
        topicoId: topico.id,
        path: topicoPath,
        titulo: topico.titulo,
        descricao: topico.descricao_curta ?? null,
        areaNome: area.nome,
        disciplinaNome: disciplina.nome,
        cursoNome: disciplina.curso.nome,
        thumbnail: thumbnailVideo,
        thumbnailLight: area.capa_url_light ?? null,
        totalTopicos: area.topicos.length,
      }} />

      <TopicBreadcrumb
        cursoSlug={cursoSlug}
        cursoNome={disciplina.curso.nome}
        disciplinaSlug={disciplinaSlug}
        disciplinaNome={disciplina.nome}
        areaPath={areaPath}
        areaNome={area.nome}
        titulo={topico.titulo}
      />

      {/* ── Índice collapsível — mobile only ── */}
      <MobileIndiceBar sections={sections.map(s => ({ id: s.id, label: s.label, done: s.done }))} />

      {/* ── Layout 2 colunas ───────────────────────────────────────── */}
      <div className="flex max-w-5xl mx-auto px-4 lg:px-8">

        {/* Sidebar esquerda — sticky abaixo do breadcrumb (48px) */}
        <aside
          className="hidden lg:flex flex-col shrink-0 w-60 sticky self-start py-8 pr-4 gap-0.5"
          style={{ top: 48 }}
        >
          <TopicSidebarNav sections={sections} />
        </aside>

        {/* Conteúdo principal */}
        <div
          className="flex-1 min-w-0 py-8 lg:pl-10 lg:border-l"
          style={{ borderColor: "var(--border)" }}
        >
          <SomDeConclusao key={topico.id} status={statusTopico} />
          <TopicHeader titulo={topico.titulo} objetivo={topico.objetivo} descricaoCurta={topico.descricao_curta} status={statusTopico} partes={partesDoTopico(partesProgresso)} acaoGuardar={<SalvarTopicoSlot usuarioId={user?.id ?? null} topicoId={topico.id} />} acaoPdf={user && acesso.modo === "libre" ? <BotaoPdfTema topicoId={topico.id} /> : null} />
          <div className="entra" style={cascata(3)}>
            <TopicSections sections={sections} topico={topico} backUrl={topicoPath} resumoQuizzes={resumoQuizzes} artigoLido={progresso.artigoLido} videoAssistido={progresso.videoAssistido} videoPosicao={progresso.videoPosicaoSeg} modelos3d={modelos3d} />
          </div>
          <RevelarAoRolar>
            <TopicPrevNext areaPath={areaPath} prevTopico={prevTopico} nextTopico={nextTopico} />
          </RevelarAoRolar>
        </div>
      </div>
    </div>
  );
}
