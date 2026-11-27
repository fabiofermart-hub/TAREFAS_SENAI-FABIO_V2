const botaoTema = document.getElementById('botao-tema');
const campoTarefa = document.getElementById('campo-tarefa');
const botaoAdicionar = document.getElementById('botao-adicionar');
const listaTarefa = document.getElementById('lista-tarefa');
const contadorTarefa = document.getElementById('contador-tarefa');
const barraProgresso = document.getElementById('barra-progresso');
const textoPorcentagem = document.getElementById('texto-porcentagem');
const btnLimparConcluidas = document.getElementById('btn-limpar-concluidas');
const botoesFiltro = document.querySelectorAll('.filtro-btn');

let tarefa = JSON.parse(localStorage.getItem('minhas_tarefa')) || [];
let filtroAtual = 'todas';

document.addEventListener('DOMContentLoaded', () => {
    carregarTema();
    renderizarTarefa();
});

botaoTema.addEventListener('click', () => {
    document.body.classList.toggle('modo-escuro');
    const eModoEscuro = document.body.classList.contains('modo-escuro');
    localStorage.setItem('modo_escuro', eModoEscuro);
    atualizarIconeTema(eModoEscuro);
});

function carregarTema() {
    const eModoEscuro = localStorage.getItem('modo_escuro') === 'true';
    if (eModoEscuro) {
        document.body.classList.add('modo-escuro');
    }
    atualizarIconeTema(eModoEscuro);
}

function atualizarIconeTema(eModoEscuro) {
    const icone = botaoTema.querySelector('i');
    icone.className = eModoEscuro ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

botoesFiltro.forEach(btn => {
    btn.addEventListener('click', () => {
        botoesFiltro.forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');
        filtroAtual = btn.dataset.filtro;
        renderizarTarefas();
    });
});

botaoAdicionar.addEventListener('click', adicionarTarefa);
campoTarefa.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') adicionarTarefa();
});

function adicionarTarefa() {
    const textoTarefa = campoTarefa.value.trim();

    if (textoTarefa === '') {
        campoTarefa.focus();
        return;
    }

    const novaTarefa = {
        id: Date.now(),
        texto: textoTarefa,
        concluida: false
    };

    tarefa.push(novaTarefa);
    salvarERenderizar();

    campoTarefa.value = '';
    campoTarefa.focus();
}

function alternarConcluida(id) {
    tarefa = tarefa.map(t => t.id === id ? { ...t, concluida: !t.concluida } : t);
    salvarERenderizar();
}

function excluirTarefa(id, elementoDom) {
    elementoDom.classList.add('saindo');
    setTimeout(() => {
        tarefa = tarefa.filter(t => t.id !== id);
        salvarERenderizar();
    }, 300);
}

function ativarEdicao(tarefa, elementoTexto) {
    const inputEdicao = document.createElement('input');
    inputEdicao.type = 'text';
    inputEdicao.className = 'input-edicao';
    inputEdicao.value = tarefa.texto;

    elementoTexto.replaceWith(inputEdicao);
    inputEdicao.focus();

    const salvarEdicao = () => {
        const novoTexto = inputEdicao.value.trim();
        if (novoTexto !== '') {
            tarefa.texto = novoTexto;
            salvarERenderizar();
        } else {
            renderizarTarefa();
        }
    };

    inputEdicao.addEventListener('blur', salvarEdicao);
    inputEdicao.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') salvarEdicao();
    });
}

btnLimparConcluidas.addEventListener('click', () => {
    tarefa = tarefa.filter(t => !t.concluida);
    salvarERenderizar();
});

function salvarERenderizar() {
    localStorage.setItem('minhas_tarefa', JSON.stringify(tarefa));
    renderizarTarefa();
}

function renderizarTarefa() {
    listaTarefa.innerHTML = '';

    const tarefaFiltradas = tarefa.filter(t => {
        if (filtroAtual === 'pendentes') return !t.concluida;
        if (filtroAtual === 'concluidas') return t.concluida;
        return true;
    });

    tarefaFiltradas.forEach(tarefa => {
        const li = document.createElement('li');
        li.className = `item-tarefa ${tarefa.concluida ? 'concluida' : ''}`;

        li.innerHTML = `
            <span class="texto-tarefa" title="Clique duplo para editar">${escapeHtml(tarefa.texto)}</span>
            <div class="acoes-tarefa">
                <button class="botao-acao check" title="Marcar como ${tarefa.concluida ? 'pendente' : 'concluída'}">
                    <i class="fa-solid ${tarefa.concluida ? 'fa-circle-check' : 'fa-circle'}"></i>
                </button>
                <button class="botao-acao excluir" title="Excluir tarefa">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

        const textoSpan = li.querySelector('.texto-tarefa');
        const botaoCheck = li.querySelector('.botao-acao.check');
        const botaoExcluir = li.querySelector('.botao-acao.excluir');

        textoSpan.addEventListener('dblclick', () => ativarEdicao(tarefa, textoSpan));
        botaoCheck.addEventListener('click', () => alternarConcluida(tarefa.id));
        botaoExcluir.addEventListener('click', () => excluirTarefa(tarefa.id, li));

        listaTarefas.appendChild(li);
    });

    atualizarEstatisticas();
}

function atualizarEstatisticas() {
    const total = tarefs.length;
    const concluidas = tarefa.filter(t => t.concluida).length;
    const porcentagem = total > 0 ? Math.round((concluidas / total) * 100) : 0;

    barraProgresso.style.width = `${porcentagem}%`;
    textoPorcentagem.textContent = `${porcentagem}%`;

    if (total === 0) {
        contadorTarefa.textContent = 'Nenhuma tarefa na lista';
    } else {
        contadorTarefa.textContent = `${concluidas} de ${total} concluída${concluidas !== 1 ? 's' : ''}`;
    }

    btnLimparConcluidas.style.display = concluidas > 0 ? 'block' : 'none';
}

function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}
function carregarTarefas() {
    try {
        const dadosSalvos = localStorage.getItem('minhas_tarefas');
        const parsed = dadosSalvos ? JSON.parse(dadosSalvos) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (erro) {
        console.error('Erro ao ler tarefas do localStorage:', erro);
        return [];
    }
}

let tarefas = carregarTarefas();