let panZoomInstance = null;

function initializeUnifilar() {
  const SVG_PATH = 'css/img/unifilar.svg';

  // ------------------------------
  // Carregar o SVG e inserir no DOM
  // ------------------------------
  function loadSVG() {
    fetch(SVG_PATH)
      .then(response => response.text())
      .then(data => {
        const container = document.getElementById('svgContainer');
        container.innerHTML = data;

        // Inicializa o pan/zoom depois que o SVG foi inserido
        initPanZoom();

        // Inicia a atualização contínua dos valores
        startUpdatingText();
      })
      .catch(error => console.error('Erro ao carregar o SVG:', error));
  }

  // ------------------------------
  // Inicializa svg-pan-zoom (pan, zoom, pinch etc.)
  // ------------------------------
  function initPanZoom() {
    const svgElement = document.querySelector('#svgContainer svg');
    if (!svgElement || typeof svgPanZoom === 'undefined') {
      console.warn('SVG ou svgPanZoom não encontrado.');
      return;
    }

    panZoomInstance = svgPanZoom(svgElement, {
      zoomEnabled: true,
      controlIconsEnabled: false,
      fit: true,
      center: true,
      contain: true,     // mantém o conteúdo dentro do container
      minZoom: 0.3,
      maxZoom: 20,
      dblClickZoomEnabled: true,
      mouseWheelZoomEnabled: true,
      preventMouseEventsDefault: true
    });
  }

  // Botão para "centralizar" a visão
  const btnReset = document.getElementById('btn-reset-view');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (panZoomInstance) {
        panZoomInstance.reset();  // reseta transform
        panZoomInstance.center();
        panZoomInstance.fit();
      }
    });
  }

  // ------------------------------
  // GERADOR DE DADOS ALEATÓRIOS
  // ------------------------------
  function numeroAleatorio(min, max) {
    return Math.random() * (max - min) + min;
  }

  function statusAleatorio() {
    return Math.random() > 0.5 ? 1.0 : 0.0;
  }

  function gerarDadosAleatorios() {
    const agora = new Date().toISOString();

    const lt = {
      LT_MW:   numeroAleatorio(0, 20),
      LT_MVAR: numeroAleatorio(-5, 5),
      LT_A:    numeroAleatorio(0, 500),
      LT_KV:   numeroAleatorio(120, 140),
      "52L1_STATUS": statusAleatorio()
    };

    const ug01Status = statusAleatorio();
    const ug02Status = statusAleatorio();

    const ug01 = {
      UG01_MW:   numeroAleatorio(0, 10),
      UG01_MVAR: numeroAleatorio(-3, 3),
      UG01_A:    numeroAleatorio(0, 300),
      UG01_HZ:   numeroAleatorio(59.5, 60.5),
      UG01_M3S:  numeroAleatorio(0, 200),
      "52G1_STATUS": ug01Status
    };

    const ug02 = {
      UG02_MW:   numeroAleatorio(0, 10),
      UG02_MVAR: numeroAleatorio(-3, 3),
      UG02_A:    numeroAleatorio(0, 300),
      UG02_HZ:   numeroAleatorio(59.5, 60.5),
      UG02_M3S:  numeroAleatorio(0, 200),
      "52G2_STATUS": ug02Status
    };

    return {
      E3TimeStamp: agora,
      LT: lt,
      UG01: ug01,
      UG02: ug02
    };
  }

  // ------------------------------
  // Atualiza com "dados da API" (aqui aleatórios)
  // ------------------------------
  function updateTextWithAPIData(data) {
    // Timestamp
    updateTimestamp('E3TimeStamp', data.E3TimeStamp);

    // LT
    updateElementText('LT_MW',   data.LT.LT_MW);
    updateElementText('LT_MVAR', data.LT.LT_MVAR);
    updateElementText('LT_A',    data.LT.LT_A);
    updateElementText('LT_KV',   data.LT.LT_KV);

    // UG01
    updateElementText('UG01_MW',   data.UG01.UG01_MW);
    updateElementText('UG01_MVAR', data.UG01.UG01_MVAR);
    updateElementText('UG01_A',    data.UG01.UG01_A);
    updateElementText('UG01_HZ',   data.UG01.UG01_HZ);
    updateElementText('UG01_M3S',  data.UG01.UG01_M3S);

    // UG02
    updateElementText('UG02_MW',   data.UG02.UG02_MW);
    updateElementText('UG02_MVAR', data.UG02.UG02_MVAR);
    updateElementText('UG02_A',    data.UG02.UG02_A);
    updateElementText('UG02_HZ',   data.UG02.UG02_HZ);
    updateElementText('UG02_M3S',  data.UG02.UG02_M3S);

    // Status / cores
    updateStatus('52L1_STATUS', data.LT['52L1_STATUS']);
    updateStatus('52G1_STATUS', data.UG01['52G1_STATUS']);
    updateStatus('52G2_STATUS', data.UG02['52G2_STATUS']);

    updateUGStatus('UG01_STATUS', 'UG01_STATUS2', data.UG01['52G1_STATUS']);
    updateUGStatus('UG02_STATUS', 'UG02_STATUS2', data.UG02['52G2_STATUS']);
  }

  // ------------------------------
  // Timestamp dd/mm/aaaa hh:mm:ss
  // ------------------------------
  function updateTimestamp(id, timestamp) {
    const element = document.getElementById(id);
    if (element) {
      // pega SEMPRE o último tspan (pra não perder bold do valor)
      const tspans = element.querySelectorAll('tspan');
      const tspan = tspans.length ? tspans[tspans.length - 1] : null;

      if (tspan) {
        const date = new Date(timestamp);

        // Ajuste de fuso, se quiser (aqui +3h como no seu exemplo)
        date.setHours(date.getHours() + 3);

        const formattedDate =
          String(date.getDate()).padStart(2, '0') + '/' +
          String(date.getMonth() + 1).padStart(2, '0') + '/' +
          date.getFullYear() + ' ' +
          String(date.getHours()).padStart(2, '0') + ':' +
          String(date.getMinutes()).padStart(2, '0') + ':' +
          String(date.getSeconds()).padStart(2, '0');

        tspan.textContent = formattedDate;
      }
    }
  }

  // ------------------------------
  // Atualiza o texto do valor SEM perder o negrito
  // ------------------------------
  function updateElementText(id, value) {
    const element = document.getElementById(id);
    if (!element) return;

    const tspans = element.querySelectorAll('tspan');
    let targetTspan = null;

    if (tspans.length > 0) {
      // Pega o último tspan: normalmente é onde fica o número em bold
      targetTspan = tspans[tspans.length - 1];
    } else {
      // Se não tiver tspan, usa o próprio elemento <text>
      targetTspan = element;
    }

    const num = Number(value);
    const texto = isNaN(num) ? String(value) : num.toFixed(2);

    targetTspan.textContent = texto;
    // NÃO mexemos em estilo, então o bold original continua
  }

  // ------------------------------
  // Atualiza status (preenchimento)
  // ------------------------------
  function updateStatus(id, status) {
    const element = document.getElementById(id);
    if (element) {
      const path = element.querySelector('path');
      if (path) {
        const color = status === 1.0 ? '#2d2d2d' : '#ffffff';
        path.setAttribute('fill', color);
      }
    }
  }

  // ------------------------------
  // Atualiza status de UG01 / UG02
  // ------------------------------
  function updateUGStatus(statusId, relatedId, statusValue) {
    const statusElement = document.getElementById(statusId);
    const relatedElement = document.getElementById(relatedId);

    if (statusElement) {
      const tspans = statusElement.querySelectorAll('tspan');
      const tspan = tspans.length ? tspans[tspans.length - 1] : null;

      if (tspan) {
        tspan.textContent = statusValue === 1.0 ? 'Sincronizada' : 'Parada';
        tspan.style.fill = statusValue === 1.0 ? 'red' : '#575757';
      }
    }

    if (relatedElement) {
      const path = relatedElement.querySelector('path');
      if (path) {
        path.setAttribute(
          'stroke',
          statusValue === 1.0 ? '#2d2d2d' : '#c6c6c6'
        );
      }
    }
  }

  // ------------------------------
  // Loop de atualização
  // ------------------------------
  function startUpdatingText() {
    const dadosIniciais = gerarDadosAleatorios();
    updateTextWithAPIData(dadosIniciais);

    setInterval(() => {
      const dados = gerarDadosAleatorios();
      updateTextWithAPIData(dados);
    }, 2000);
  }

  // Carrega o SVG ao inicializar
  loadSVG();
}

// Garante que tudo foi carregado antes de iniciar
document.addEventListener('DOMContentLoaded', initializeUnifilar);
