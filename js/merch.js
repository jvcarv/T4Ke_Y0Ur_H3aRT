let CARRINHO = {
    'itens': [],
    'total': 0.0
};

let ESTOQUE = [
    {
        'item': "Máscara do Joker",
        'preco': 150.00,
        'descricao': "Branca, elegante e perfeita para roubar corações.",
        'quantidade': 12,
        'imagem': "../img/masks/joker.png"
    },
    {
        'item': "Máscara do Skull",
        'preco': 89.90,
        'descricao': "Caveira de metal. Barulhenta, mas leal.",
        'quantidade': 20,
        'imagem': "../img/masks/skull.png"
    },
    {
        'item': "Máscara da Panther",
        'preco': 129.90,
        'descricao': "Felina, vermelha e com atitude de sobra.",
        'quantidade': 8,
        'imagem': "../img/masks/panther.png"
    },
    {
        'item': "Máscara do Mona",
        'preco': 99.90,
        'descricao': "Não é um gato. Ele insiste muito nisso.",
        'quantidade': 15,
        'imagem': "../img/masks/mona.png"
    },
    {
        'item': "Máscara do Fox",
        'preco': 179.90,
        'descricao': "Kitsune artística, ideal para poses dramáticas.",
        'quantidade': 5,
        'imagem': "../img/masks/fox.png"
    },
    {
        'item': "Máscara da Queen",
        'preco': 139.90,
        'descricao': "Blindada e disciplinada. Chegue no horário.",
        'quantidade': 10,
        'imagem': "../img/masks/queen.png"
    },
    {
        'item': "Máscara da Oracle",
        'preco': 199.90,
        'descricao': "Óculos hacker com visão total do palácio.",
        'quantidade': 3,
        'imagem': "../img/masks/oracle.png"
    },
    {
        'item': "Máscara da Noir",
        'preco': 249.90,
        'descricao': "Sofisticada, discreta e com toque de nobreza.",
        'quantidade': 6,
        'imagem': "../img/masks/noir.png"
    },
    {
        'item': "Máscara do Crow",
        'preco': 159.90,
        'descricao': "Bico afiado e intenções duvidosas.",
        'quantidade': 0,
        'imagem': "../img/masks/crow.png"
    },
    {
        'item': "Metaverse Navigator (adesivo)",
        'preco': 19.90,
        'descricao': "Brinde exclusivo para acessar o Metaverso.",
        'quantidade': 50,
        'imagem': "../img/masks/metaverse_navigator.png"
    }
]

const CARRINHO_DISPLAY = document.getElementById('carrinho');
const CARRINHO_VALOR = document.getElementById('carrinho-valor');
const CARRINHO_MODAL = document.getElementById('carrinho-modal');
const CARRINHO_LISTA = document.getElementById('carrinho-lista');
const CARRINHO_TOTAL = document.getElementById('carrinho-total');
const BOTAO_COMPRAR_TUDO = document.getElementById('comprar-tudo');
const BOTAO_REMOVER_TUDO = document.getElementById('remover-tudo');
const BOTAO_FECHAR_CARRINHO = document.getElementById('fechar-carrinho');

const ESTOQUE_DISPLAY = document.getElementById('estoque');

const PRODUTO_MODAL = document.getElementById('produto-modal');
const PRODUTO_MODAL_CONTEUDO = PRODUTO_MODAL.querySelector('.produto-modal-conteudo');
const PRODUTO_MODAL_TITULO = document.getElementById('produto-modal-titulo');
const PRODUTO_MODAL_PRECO = document.getElementById('produto-modal-preco');
const PRODUTO_MODAL_DESCRICAO = document.getElementById('produto-modal-descricao');
const PRODUTO_MODAL_ESTOQUE = document.getElementById('produto-modal-estoque');
const PRODUTO_MODAL_IMAGEM = document.getElementById('produto-modal-imagem');
const PRODUTO_MODAL_SELO = document.getElementById('produto-modal-selo');
const PRODUTO_MODAL_MENSAGEM = document.getElementById('produto-modal-mensagem');
const PRODUTO_MODAL_NO_CARRINHO = document.getElementById('produto-modal-no-carrinho');
const PRODUTO_MODAL_COMPRAR = document.getElementById('produto-modal-comprar');
const PRODUTO_MODAL_ARSENAL = document.getElementById('produto-modal-arsenal-lista');
const BOTAO_FECHAR_PRODUTO = document.getElementById('fechar-produto');

const ESTOQUE_BAIXO = 5; // at or below this many units, the calling card warns that stock is running out

let PRODUTO_ATUAL = null;

const BOTOES_CARTAO = new Map(); // item -> its card's add button, so cart changes can refresh it

const PAGINA_COMPRADO = 'comprado.html';

function formatar_preco(valor){
    return '¥' + valor.toFixed(2);
}

function criar_botao(texto, classe){
    let botao = document.createElement('button');
    botao.type = 'button';
    botao.classList.add(classe);

    let rotulo = document.createElement('span');
    rotulo.textContent = texto;
    botao.appendChild(rotulo);

    return botao;
}

function pop_carrinho(item){
    let index = CARRINHO.itens.indexOf(item);

    if (index === -1){
        throw new Error('pop_carrinho: item not in cart: ' + item.item);
    }

    CARRINHO.itens.splice(index, 1);
    atualizar_preco_carrinho();
}

function esgotado(item){
    return item.quantidade === 0;
}

function no_carrinho(item){
    return agrupar_carrinho().get(item) ?? 0;
}

function limite_atingido(item){
    return no_carrinho(item) >= item.quantidade;
}

function add_carrinho(item){
    if (esgotado(item)){
        throw new Error('add_carrinho: item out of stock: ' + item.item);
    }

    if (limite_atingido(item)){
        throw new Error('add_carrinho: cart already holds all ' + item.quantidade + ' in stock: ' + item.item);
    }

    CARRINHO.itens.push(item);

    atualizar_preco_carrinho();
}

function erase_carrinho(){
    CARRINHO.itens = [];
    atualizar_preco_carrinho();
}

function atualizar_preco_carrinho(){
    CARRINHO.total = 0.0;
    for (const item of CARRINHO.itens){
        CARRINHO.total += item.preco;
    }
    CARRINHO_VALOR.textContent = "Valor total: " + formatar_preco(CARRINHO.total);

    render_carrinho();
    atualizar_botoes_compra();
}

// one rule for every add button: disabled when sold out or when the cart already holds the whole stock
function atualizar_botao_compra(botao, item){
    let rotulo = "ADICIONAR AO CARRINHO";

    if (esgotado(item)){
        rotulo = "SEM ESTOQUE";
    } else if (limite_atingido(item)){
        rotulo = "LIMITE ATINGIDO";
    }

    botao.disabled = esgotado(item) || limite_atingido(item);
    botao.firstElementChild.textContent = rotulo;
}

function atualizar_botoes_compra(){
    for (const [item, botao] of BOTOES_CARTAO){
        atualizar_botao_compra(botao, item);
    }

    if (PRODUTO_ATUAL !== null){
        atualizar_botao_compra(PRODUTO_MODAL_COMPRAR, PRODUTO_ATUAL);
        atualizar_no_carrinho();
    }
}

function agrupar_carrinho(){
    let grupos = new Map();

    for (const item of CARRINHO.itens){
        grupos.set(item, (grupos.get(item) ?? 0) + 1);
    }

    return grupos;
}

function render_carrinho(){
    let grupos = agrupar_carrinho();

    CARRINHO_LISTA.replaceChildren();

    if (grupos.size === 0){
        let vazio = document.createElement('li');
        vazio.classList.add('carrinho-vazio');
        vazio.textContent = "Seu carrinho está vazio.";

        CARRINHO_LISTA.appendChild(vazio);
    }

    for (const [item, quantidade] of grupos){
        let linha = document.createElement('li');
        linha.classList.add('carrinho-item');

        let imagem = document.createElement('img');
        imagem.src = item.imagem;
        imagem.alt = "";

        linha.appendChild(imagem);

        let info = document.createElement('div');

        let nome = document.createElement('p');
        nome.classList.add('carrinho-item-nome');
        nome.textContent = item.item;

        info.appendChild(nome);

        let detalhe = document.createElement('p');
        detalhe.classList.add('carrinho-item-detalhe');
        detalhe.textContent = quantidade + " x " + formatar_preco(item.preco)
            + " = " + formatar_preco(quantidade * item.preco);

        info.appendChild(detalhe);

        linha.appendChild(info);

        let botao_remover = criar_botao("REMOVER", 'botao_remover');
        botao_remover.setAttribute('aria-label', "Remover uma unidade de " + item.item);
        botao_remover.addEventListener('click', () => pop_carrinho(item));

        linha.appendChild(botao_remover);

        CARRINHO_LISTA.appendChild(linha);
    }

    CARRINHO_TOTAL.textContent = "Total: " + formatar_preco(CARRINHO.total);
    BOTAO_COMPRAR_TUDO.disabled = grupos.size === 0;
    BOTAO_REMOVER_TUDO.disabled = grupos.size === 0;
}

function mensagem_cartao(item){
    if (esgotado(item)){
        return "Chegamos tarde: este tesouro já foi roubado. Volte quando o palácio reabastecer.";
    }

    if (item.quantidade <= ESTOQUE_BAIXO){
        return "Restam só " + item.quantidade + ". Roube o seu antes que alguém chegue primeiro.";
    }

    return item.quantidade + " unidades esperando um novo dono. Seu coração já é nosso.";
}

function texto_estoque(item){
    if (esgotado(item)){
        return "0 (ESGOTADO)";
    }

    return item.quantidade + (item.quantidade === 1 ? " unidade" : " unidades");
}

function atualizar_no_carrinho(){
    PRODUTO_MODAL_NO_CARRINHO.textContent = "NO CARRINHO: " + no_carrinho(PRODUTO_ATUAL);
}

function render_arsenal(){
    PRODUTO_MODAL_ARSENAL.replaceChildren();

    for (const item of ESTOQUE){
        let entrada = document.createElement('li');

        let botao = document.createElement('button');
        botao.type = 'button';
        botao.classList.add('arsenal-item');
        botao.setAttribute('aria-label', "Ver " + item.item);

        if (esgotado(item)){
            botao.classList.add('esgotado');
        }

        if (item === PRODUTO_ATUAL){
            botao.setAttribute('aria-current', 'true');
        }

        let imagem = document.createElement('img');
        imagem.src = item.imagem;
        imagem.alt = "";
        botao.appendChild(imagem);

        botao.addEventListener('click', () => abrir_produto(item));

        entrada.appendChild(botao);
        PRODUTO_MODAL_ARSENAL.appendChild(entrada);
    }
}

function render_produto_modal(){
    let item = PRODUTO_ATUAL;

    PRODUTO_MODAL_TITULO.textContent = item.item;
    PRODUTO_MODAL_PRECO.textContent = formatar_preco(item.preco);
    PRODUTO_MODAL_DESCRICAO.textContent = item.descricao;
    PRODUTO_MODAL_ESTOQUE.textContent = texto_estoque(item);

    PRODUTO_MODAL_IMAGEM.src = item.imagem;
    PRODUTO_MODAL_IMAGEM.alt = item.item;

    PRODUTO_MODAL.classList.toggle('esgotado', esgotado(item));
    PRODUTO_MODAL_SELO.hidden = !esgotado(item);

    PRODUTO_MODAL_MENSAGEM.textContent = mensagem_cartao(item);

    atualizar_botao_compra(PRODUTO_MODAL_COMPRAR, item);
    atualizar_no_carrinho();

    render_arsenal();
}

function abrir_produto(item){
    let veio_do_arsenal = PRODUTO_MODAL.open;

    PRODUTO_ATUAL = item;
    render_produto_modal();

    if (veio_do_arsenal){
        // the arsenal was rebuilt, so keep keyboard focus on the thumbnail that was just picked
        PRODUTO_MODAL_ARSENAL.querySelector('[aria-current="true"]').focus();
    } else {
        PRODUTO_MODAL.showModal();
    }

    PRODUTO_MODAL_CONTEUDO.scrollTop = 0;
}

function display_estoque(){
    for (const item of ESTOQUE){
        let produto = document.createElement('div');

        produto.classList.add('produto');

        // the whole card opens the details, except its own buy button
        produto.addEventListener('click', (evento) => {
            if (!evento.target.closest('.botao_comprar')){
                abrir_produto(item);
            }
        });

        let conteudo = document.createElement('div');
        conteudo.classList.add('produto-conteudo');

        let imagem = document.createElement('img');

        imagem.src = item.imagem;
        imagem.alt = item.item;
        imagem.classList.add('produto-imagem');

        conteudo.appendChild(imagem);

        // a button so keyboard users can open the details too; its click bubbles to the card
        let titulo = document.createElement('button');
        titulo.type = 'button';
        titulo.textContent = item.item;
        titulo.classList.add('produto-titulo', 'produto-abrir');
        titulo.setAttribute('aria-haspopup', 'dialog');

        conteudo.appendChild(titulo);

        let preco = document.createElement('p');
        preco.textContent = formatar_preco(item.preco);
        preco.classList.add('produto-preco');


        conteudo.appendChild(preco);


        let descricao = document.createElement('p');
        descricao.textContent = item.descricao;
        descricao.classList.add('produto-descricao');


        conteudo.appendChild(descricao);

        if (esgotado(item)){
            produto.classList.add('esgotado');

            let selo = document.createElement('p');
            selo.textContent = "ESGOTADO";
            selo.classList.add('selo-esgotado');

            conteudo.appendChild(selo);

            let botao_esgotado = criar_botao("SEM ESTOQUE", 'botao_comprar');
            botao_esgotado.disabled = true;

            conteudo.appendChild(botao_esgotado);
        } else {
            let botao_comprar = criar_botao("ADICIONAR AO CARRINHO", 'botao_comprar');

            botao_comprar.addEventListener('click', () => add_carrinho(item))
            BOTOES_CARTAO.set(item, botao_comprar);

            conteudo.appendChild(botao_comprar);
        }

        produto.appendChild(conteudo);

        ESTOQUE_DISPLAY.appendChild(produto);
    }
}

CARRINHO_DISPLAY.addEventListener('click', () => CARRINHO_MODAL.showModal());

BOTAO_FECHAR_CARRINHO.addEventListener('click', () => CARRINHO_MODAL.close());

CARRINHO_MODAL.addEventListener('click', (evento) => {
    if (evento.target === CARRINHO_MODAL){
        CARRINHO_MODAL.close();
    }
});

BOTAO_FECHAR_PRODUTO.addEventListener('click', () => PRODUTO_MODAL.close());

PRODUTO_MODAL.addEventListener('click', (evento) => {
    if (evento.target === PRODUTO_MODAL){
        PRODUTO_MODAL.close();
    }
});

PRODUTO_MODAL_COMPRAR.addEventListener('click', () => {
    add_carrinho(PRODUTO_ATUAL); // the cart refresh updates this button and the count
});

BOTAO_REMOVER_TUDO.addEventListener('click', () => erase_carrinho());

BOTAO_COMPRAR_TUDO.addEventListener('click', () => {
    window.location.href = PAGINA_COMPRADO;
});

display_estoque()
atualizar_preco_carrinho()
