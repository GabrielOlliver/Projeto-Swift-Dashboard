let dadosFormulario = [];

// captura elementos
const form = document.querySelector("form");
const totalReviews = document.getElementById("totalReviews");
const averageRating = document.getElementById("averageRating");
const ctx = document.getElementById("starChart").getContext("2d");

// cria gráfico uma única vez
let starChart = new Chart(ctx, {
  type: "bar",
  data: {
    labels: ["1 ⭐", "2 ⭐", "3 ⭐", "4 ⭐", "5 ⭐"],
    datasets: [
      {
        label: "Quantidade de avaliações",
        data: [0, 0, 0, 0, 0],
        backgroundColor: "rgb(195, 79, 35)",
        borderColor: "rgb(195, 79, 35)",
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0,
      },
    },
  },
});

// evento de submit
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const rating =
    document.querySelector('input[name="rating"]:checked')?.value || 0;
  const nome = form.querySelector('input[placeholder="Nome"]').value;
  const comentario = form.querySelector("#validationTextarea").value;
  const arquivoInput = form.querySelector('input[type="file"]');
  const arquivo = arquivoInput.files[0] || null;

  if (arquivo) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const dados = {
        rating,
        nome,
        comentario,
        arquivo: e.target.result, // base64 da imagem
      };
      dadosFormulario.push(dados);

      // só atualiza depois que o arquivo for lido
      atualizarMetricas();
      atualizarGrafico();
      renderizarAvaliacoes();
      fecharModal();
    };
    reader.readAsDataURL(arquivo);
  } else {
    const dados = {
      rating,
      nome,
      comentario,
      arquivo: null,
    };
    dadosFormulario.push(dados);

    atualizarMetricas();
    atualizarGrafico();
    renderizarAvaliacoes();
    fecharModal();
  }
});

function fecharModal() {
  const modalEl = document.getElementById("avaliacaoModal");
  const modal = bootstrap.Modal.getInstance(modalEl); // pega instância aberta
  modal.hide();
  form.reset();
}

// atualizar métricas
function atualizarMetricas() {
  const total = dadosFormulario.length;
  const somaRatings = dadosFormulario.reduce(
    (acc, item) => acc + Number(item.rating || 0),
    0
  );
  const mediaRaw = total > 0 ? somaRatings / total : 0;
  const mediaFormatted = Number.isInteger(mediaRaw)
    ? mediaRaw
    : parseFloat(mediaRaw.toFixed(1));

  totalReviews.textContent = total;
  averageRating.textContent = `${mediaFormatted} ⭐`;
}

// atualizar gráfico
function atualizarGrafico() {
  let contagem = [0, 0, 0, 0, 0];
  dadosFormulario.forEach((item) => {
    if (item.rating >= 1 && item.rating <= 5) {
      contagem[item.rating - 1] += 1;
    }
  });

  starChart.data.datasets[0].data = contagem;
  starChart.update();
}

// renderizar avaliações
function renderizarAvaliacoes() {
  const lista = document.getElementById("listaAvaliacoes");
  lista.innerHTML = "";

  dadosFormulario.forEach((item) => {
    const div = document.createElement("div");
    div.classList.add("card", "mb-2", "p-2", "shadow-sm");

    div.innerHTML = `
        <strong>Nome:</strong> ${item.nome}<br>
        <strong>Nota:</strong> ${item.rating} ⭐<br>
        <strong>Descrição:</strong>
        <p class="mb-1">${item.comentario}</p>
        ${
          item.arquivo
            ? `<img src="${item.arquivo}" alt="Foto enviada" class="img-fluid rounded mt-2" style="max-width:200px;">`
            : ""
        }
    `;

    lista.appendChild(div);
  });
}
