// CONFIGURAÇÃO SUPABASE
// ================================
const SUPABASE_URL = "https://snyenbmszpaulmidxevm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ZStL2FdbZXEHnX5LCTUN1g_Fj5DUXVx";

let supabaseClient = null;

try {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log("🟢 Conectado ao Supabase!");
  }
} catch (error) {
  console.error("🔴 Erro crítico ao conectar ao Supabase:", error);
}

// ==========================================
// INICIALIZAÇÃO ÚNICA (DOMContentLoaded)
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // 1. Menu Hambúrguer
  const menuButton = document.querySelector(".menuHamburguer");
  const menu = document.getElementById("menu");

  if (menuButton && menu) {
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.background = "rgba(0,0,0,0.45)";
    overlay.style.zIndex = "999";
    overlay.style.opacity = "0";
    overlay.style.visibility = "hidden";
    overlay.style.transition = "0.3s";
    document.body.appendChild(overlay);

    function abrirMenu() {
      menu.classList.add("active");
      menuButton.classList.add("active");
      overlay.style.opacity = "1";
      overlay.style.visibility = "visible";
      menuButton.innerHTML = "FECHAR";
      document.body.style.overflow = "hidden";
    }

    function fecharMenu() {
      menu.classList.remove("active");
      menuButton.classList.remove("active");
      overlay.style.opacity = "0";
      overlay.style.visibility = "hidden";
      menuButton.innerHTML = '<i class="fa-solid fa-bars"></i>';
      document.body.style.overflow = "";
    }

    menuButton.addEventListener("click", () => {
      if (menu.classList.contains("active")) {
        fecharMenu();
      } else {
        abrirMenu();
      }
    });

    overlay.addEventListener("click", fecharMenu);

    document.querySelectorAll(".menu a").forEach(link => {
      link.addEventListener("click", fecharMenu);
    });
  }

  // 2. Lógica do Modal do Dízimo
  const btnDizimo = document.querySelector(".btnDizimo");
  const modal = document.getElementById("modalDizimo");
  const btnFecharX = document.getElementById("fecharModal");
  const btnEntendi = document.getElementById("btnEntendi");
  const btnCopiar = document.getElementById("btnCopiar");
  const cnpjTextoElement = document.getElementById("cnpjTexto");
  const alertaCopiado = document.getElementById("alertaCopiado");

  if (btnDizimo && modal) {
    btnDizimo.addEventListener("click", () => {
      modal.classList.add("active");
    });

    const fecharModal = () => {
      modal.classList.remove("active");
      if (alertaCopiado) alertaCopiado.classList.remove("show");
    };

    if (btnFecharX) btnFecharX.addEventListener("click", fecharModal);
    if (btnEntendi) btnEntendi.addEventListener("click", fecharModal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) fecharModal();
    });

    if (btnCopiar && cnpjTextoElement) {
      btnCopiar.addEventListener("click", () => {
        const textoParaCopiar = cnpjTextoElement.innerText.trim();

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textoParaCopiar)
            .then(() => mostrarAlertaCopiado())
            .catch(err => usarMetodoAntigo(textoParaCopiar));
        } else {
          usarMetodoAntigo(textoParaCopiar);
        }
      });
    }

    function mostrarAlertaCopiado() {
      if (alertaCopiado) {
        alertaCopiado.classList.add("show");
        setTimeout(() => {
          alertaCopiado.classList.remove("show");
        }, 2500);
      }
    }

    function usarMetodoAntigo(texto) {
      try {
        const areaTexto = document.createElement("textarea");
        areaTexto.value = texto;
        areaTexto.style.position = "fixed";
        document.body.appendChild(areaTexto);
        areaTexto.select();
        document.execCommand("copy");
        document.body.removeChild(areaTexto);
        mostrarAlertaCopiado();
      } catch (err) {
        console.error("Erro crítico ao copiar texto: ", err);
      }
    }
  }

  // 3. Chamadas das funções assíncronas de busca do Banco de Dados
  carregarPostagens();
  carregarLeituraDoDia();
});

// ==========================================
// FUNÇÕES AUXILIARES E REQUISIÇÕES SUPABASE
// ==========================================

function calcularTempoAtras(dataIso) {
  const agora = new Date();
  const dataPost = new Date(dataIso);
  const diferencaEmSegundos = Math.floor((agora - dataPost) / 1000);

  if (diferencaEmSegundos < 60) {
    return "Agora mesmo";
  }

  const diferencaEmMinutos = Math.floor(diferencaEmSegundos / 60);
  if (diferencaEmMinutos < 60) {
    return `Há ${diferencaEmMinutos} ${diferencaEmMinutos === 1 ? 'minuto' : 'minutos'}`;
  }

  const diferencaEmHoras = Math.floor(diferencaEmMinutos / 60);
  if (diferencaEmHoras < 24) {
    return `Há ${diferencaEmHoras} ${diferencaEmHoras === 1 ? 'hora' : 'horas'}`;
  }

  const diferencaEmDias = Math.floor(diferencaEmHoras / 24);
  if (diferencaEmDias < 7) {
    return `Há ${diferencaEmDias} ${diferencaEmDias === 1 ? 'dia' : 'dias'}`;
  }

  return dataPost.toLocaleDateString('pt-BR');
}

async function carregarPostagens() {
  const mural = document.getElementById("muralPostagens");
  if (!mural) return;

  console.log("🔍 Buscando dados na tabela 'postagens'...");

  try {
    const { data, error } = await supabaseClient
      .from("postagens")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    console.log("📦 Dados recebidos do Supabase:", data);

    mural.innerHTML = "";

    if (!data || !data.length) {
      console.warn("⚠️ O banco conectou, mas a tabela 'postagens' está vazia!");
      mural.innerHTML = `
        <p style="text-align: center; color: #888888; width: 100%; grid-column: 1 / -1; padding: 20px 0;">
          Ainda não existem avisos ou novidades cadastradas.
        </p>
      `;
      return;
    }

    data.forEach(post => {
      const tempoPassado = calcularTempoAtras(post.created_at);
      
      mural.innerHTML += `
        <article class="post-card">
          ${post.imagem_url ? `
            <div class="post-imagem">
              <img src="${post.imagem_url.trim()}" alt="Aviso da Paróquia">
            </div>
          ` : ''}

          <div class="post-conteudo">
            <span class="post-tempo"><i class="fa-regular fa-clock"></i> ${tempoPassado}</span>
            <p class="post-legenda">
              ${post.legenda || ""}
            </p>
          </div>
        </article>
      `;
    });

  } catch (error) {
    console.error("🔴 Erro ao buscar dados do Supabase:", error);
    mural.innerHTML = `
      <p style="text-align: center; color: #d32f2f; width: 100%; grid-column: 1 / -1; padding: 20px 0;">
        Não foi possível buscar as informações no momento.
      </p>
    `;
  }
}

async function carregarLeituraDoDia() {
  const containerLeitura = document.getElementById("leituraDoDia");
  if (!containerLeitura) return;

  try {
    const { data, error } = await supabaseClient
      .from("leituras")
      .select("*")
      .order("id", { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;

    if (data) {
      containerLeitura.innerHTML = `
        <h2><i class="fa-solid fa-book-open"></i> Leitura do dia - ${data.data_texto}</h2>
        <p><strong>${data.referencia}</strong> <br> ${data.resumo}</p>
      `;
    }
  } catch (error) {
    console.error("🔴 Erro ao carregar a leitura do dia:", error);
    containerLeitura.innerHTML = `<p style="color: #888;">Não foi possível carregar a leitura de hoje.</p>`;
  }
}