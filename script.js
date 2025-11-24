document.addEventListener('DOMContentLoaded', () => {
    const cardContainer = document.querySelector('.card-container');
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const modalContainer = document.getElementById('modal-container');
    const movementsSection = document.getElementById('movements-section');
    const artworksSection = document.getElementById('artworks-section');
    const artistPageHeader = document.getElementById('artist-page-header');
    const loader = document.getElementById('loader');
    let todasAsObras = [];

    // Mostra o loader
    loader.style.display = 'flex';

    // 1. Buscar os dados do arquivo JSON
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            // Esconde o loader após um pequeno atraso para garantir que a renderização comece
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
            todasAsObras = data;
            handlePageLoad();
        })
        .catch(error => console.error('Erro ao carregar os dados das obras:', error));

    // 2. Função para criar e exibir os cards
    function exibirObras(obras) {
        cardContainer.innerHTML = ''; // Limpa o container antes de adicionar novos cards
        artworksSection.style.display = 'block';
        obras.forEach((obra, index) => {
            const card = document.createElement('article');
            // Adiciona a classe 'clickable' para o cursor de ponteiro
            card.className = 'card clickable';
            card.style.animationDelay = `${index * 50}ms`; // Adiciona delay para animação escalonada

            // Adiciona a imagem, informações e o link
            card.innerHTML = `
                <img src="${obra.imagem}" alt="${obra.nome}" style="object-position: ${obra.imagePosition || 'center center'};">
                <div class="card-content">
                    <h2 class="card-title">${obra.nome}</h2>
                    <p class="card-info">${obra.artista}, ${obra.ano}</p> <!-- Autor e ano adicionados aqui -->
                    <button class="details-btn">Ver Detalhes</button>
                </div>
            `;
            cardContainer.appendChild(card);

            // Adiciona evento de clique para abrir o modal de detalhes
            card.addEventListener('click', () => {
                exibirModal(obra);
            });
        });
    }

    // Função para criar e exibir o modal
    function exibirModal(obra) {
        modalContainer.innerHTML = `
            <div class="modal">
                <button class="close-btn" id="close-btn" aria-label="Fechar modal">&times;</button>
                <div class="modal-content">
                    <img src="${obra.imagem}" alt="Imagem completa de ${obra.nome}" class="modal-img">
                    <div class="modal-text">
                        <h2>${obra.nome}</h2>
                        <p><strong>Artista:</strong> ${obra.artista}</p>
                        <p><strong>Ano:</strong> ${obra.ano}</p>
                        <p><strong>Movimento:</strong> ${obra.movimento}</p>
                        <p><strong>Localização:</strong> ${obra.localizacao}</p>
                        <hr>
                        <p><strong>Sobre a obra:</strong> ${obra.descricao}</p>
                        <p><strong>Curiosidade:</strong> ${obra.curiosidade}</p>
                        <a href="${obra.link}" target="_blank" rel="noopener noreferrer">Saber mais na Wikipedia</a>
                        <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(obra.localizacao)}" target="_blank" rel="noopener noreferrer" class="map-link">Ver no Mapa</a>
                        <a href="index.html?artist=${encodeURIComponent(obra.artista)}" class="artist-link">Ver todas as obras de ${obra.artista}</a>
                    </div>
                </div>
            </div>
        `;
        modalContainer.classList.add('visible');
    }

    // Função para fechar o modal
    window.fecharModal = function() {
        modalContainer.innerHTML = ''; // Limpa o conteúdo do modal
        modalContainer.classList.remove('visible');
    }

    // Fecha o modal ao clicar fora da área de conteúdo (no container)
    modalContainer.addEventListener('click', (e) => {
        // Fecha se clicar no container ou no botão de fechar
        if (e.target.id === 'modal-container' || e.target.id === 'close-btn') {
            fecharModal();
        }
    });

    // Função para criar a seção de movimentos
    function criarSessaoMovimentos(obras) {
        const movimentos = [...new Set(obras.map(obra => obra.movimento))];
        const movementContainer = document.createElement('div');
        movementContainer.className = 'movements-container';

        movimentos.forEach(movimento => {
            const obraRepresentativa = obras.find(o => o.movimento === movimento);
            const movementCard = document.createElement('div');
            movementCard.className = 'movement-card';
            movementCard.innerHTML = `
                <img src="${obraRepresentativa.imagem}" alt="Representação de ${movimento}">
                <div class="movement-card-title">${movimento}</div>
            `;
            movementCard.addEventListener('click', () => {
                const obrasFiltradas = todasAsObras.filter(obra => obra.movimento === movimento);
                exibirObras(obrasFiltradas);
                // Rola para a seção de obras
                artworksSection.scrollIntoView({ behavior: 'smooth' });
                setActiveButton(document.querySelector(`.filter-btn[data-movimento="${movimento}"]`));
            });
            movementContainer.appendChild(movementCard);
        });
        movementsSection.appendChild(movementContainer);
    }

    // Função para criar os botões de filtro dinamicamente
    function criarBotoesDeFiltro(obras) {
        const filterContainer = document.querySelector('.filter-container');
        // Extrai movimentos únicos usando Set para evitar duplicatas
        const movimentos = [...new Set(obras.map(obra => obra.movimento))];

        // Adiciona o botão "Todos"
        const todosButton = document.createElement('button');
        todosButton.textContent = 'Todos';
        todosButton.className = 'filter-btn active'; // Começa como ativo
        todosButton.addEventListener('click', () => {
            exibirObras(obras);
            setActiveButton(todosButton);
            movementsSection.style.display = 'block';
        });
        filterContainer.appendChild(todosButton);

        // Cria um botão para cada movimento
        movimentos.forEach(movimento => {
            const button = document.createElement('button');
            button.textContent = movimento;
            button.className = 'filter-btn';
            button.dataset.movimento = movimento; // Adiciona data attribute para referência
            button.addEventListener('click', () => {
                const obrasFiltradas = obras.filter(obra => obra.movimento === movimento);
                exibirObras(obrasFiltradas);
                artworksSection.scrollIntoView({ behavior: 'smooth' });
                movementsSection.style.display = 'none'; // Esconde a seção de movimentos
                setActiveButton(button);
            });
            filterContainer.appendChild(button);
        });
    }

    // Função auxiliar para destacar o botão ativo
    function setActiveButton(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    // 3. Função de busca
    function iniciarBusca() {
        const termoBusca = searchInput.value.toLowerCase();

        if (!termoBusca) {
            exibirObras(todasAsObras);
            movementsSection.style.display = 'block';
            return;
        }

        const resultados = todasAsObras.filter(obra => {
            const nome = obra.nome.toLowerCase();
            const artista = obra.artista.toLowerCase();
            const ano = obra.ano.toString();

            return nome.includes(termoBusca) || 
                   artista.includes(termoBusca) || 
                   ano.includes(termoBusca);
        });

        exibirObras(resultados);
        artworksSection.scrollIntoView({ behavior: 'smooth' });
        movementsSection.style.display = 'none'; // Esconde movimentos ao buscar
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    }

    // Adiciona a funcionalidade de busca ao apertar "Enter"
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            iniciarBusca();
        }
    });
    searchButton.addEventListener('click', iniciarBusca);

    // Função para lidar com o carregamento da página (normal ou página de artista)
    function handlePageLoad() {
        const urlParams = new URLSearchParams(window.location.search);
        const artistName = urlParams.get('artist');

        if (artistName) {
            // Estamos em uma página de artista
            const decodedArtistName = decodeURIComponent(artistName);
            const obrasDoArtista = todasAsObras.filter(obra => obra.artista === decodedArtistName);

            // Esconde seções principais e filtros
            movementsSection.style.display = 'none';
            artworksSection.style.display = 'none'; // Esconde filtros na página do artista

            // Mostra o cabeçalho da página do artista
            artistPageHeader.style.display = 'block';
            artistPageHeader.innerHTML = `
                <h2>Obras de ${decodedArtistName}</h2>
                <a href="index.html" class="back-btn">Voltar para a galeria</a>
            `;
            exibirObras(obrasDoArtista);
        } else {
            // Carregamento normal da página principal
            criarSessaoMovimentos(todasAsObras);
            criarBotoesDeFiltro(todasAsObras);
            // Não exibe nenhuma obra inicialmente, aguardando interação do usuário.
        }
    }
});