document.addEventListener('DOMContentLoaded', () => {
    const cardContainer = document.querySelector('.card-container');
    const searchInput = document.getElementById('search-input'); // Seleciona o input pelo ID correto
    const modalContainer = document.getElementById('modal-container');
    let todasAsObras = [];

    // 1. Buscar os dados do arquivo JSON
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            todasAsObras = data;
            exibirObras(todasAsObras);
            criarBotoesDeFiltro(todasAsObras); // Cria os botões de filtro
        })
        .catch(error => console.error('Erro ao carregar os dados das obras:', error));

    // 2. Função para criar e exibir os cards
    function exibirObras(obras) {
        cardContainer.innerHTML = ''; // Limpa o container antes de adicionar novos cards
        obras.forEach(obra => {
            const card = document.createElement('article');
            // Adiciona a classe 'clickable' para o cursor de ponteiro
            card.className = 'card clickable';

            // Adiciona a imagem, informações e o link
            card.innerHTML = `
                <img src="${obra.imagem}" alt="${obra.nome}">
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
                <button class="close-btn" id="close-btn">&times;</button>
                <h2>${obra.nome}</h2>
                <p><strong>Artista:</strong> ${obra.artista}</p>
                <p><strong>Ano:</strong> ${obra.ano}</p>
                <p><strong>Movimento:</strong> ${obra.movimento}</p>
                <p><strong>Localização:</strong> ${obra.localizacao}</p>
                <br>
                <p>${obra.descricao}</p>
                <a href="${obra.link}" target="_blank">Saber mais</a>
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
        });
        filterContainer.appendChild(todosButton);

        // Cria um botão para cada movimento
        movimentos.forEach(movimento => {
            const button = document.createElement('button');
            button.textContent = movimento;
            button.className = 'filter-btn';
            button.addEventListener('click', () => {
                const obrasFiltradas = obras.filter(obra => obra.movimento === movimento);
                exibirObras(obrasFiltradas);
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
    window.iniciarBusca = function() {
        const termoBusca = searchInput.value.toLowerCase();

        if (!termoBusca) {
            exibirObras(todasAsObras);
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
    };

    // Adiciona a funcionalidade de busca ao apertar "Enter"
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            iniciarBusca();
        }
    });
});