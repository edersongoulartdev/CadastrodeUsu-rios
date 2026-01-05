class CadastroUsuario { //definição da classe CadastroUsuario
    constructor() { //função que é executada automaticamente quando a classe é instanciada
        this.form = document.getElementById('formCadastro'); //pega o formulario preenchido no html
        this.initializeEvents(); //executa a função que configura todos os ouvintes de eventos( ações do usuário)
        this.carregarDadosSalvos(); //verifica se ja tem dados salvos, se sim, preenche automaticamente
    }

    initializeEvents() {
        // Evento de submit do formulário
        this.form.addEventListener('submit', (e) => this.salvarCadastro(e)); // salvar o cadastro (e) impede a pagina de recarregar sozinha
        
        // Evento do botão buscar CEP
        document.getElementById('btnBuscarCep').addEventListener('click', () => this.buscarCEP());// função de buscar cep
        
        // Evento do botão limpar
        document.getElementById('btnLimpar').addEventListener('click', () => this.limparFormulario()); //função para limpar os campos de digitação
        
        // Auto-busca ao digitar CEP (quando completo) // buscar automaticamente o endereço quando digitar um cep 
        document.getElementById('cep').addEventListener('blur', () => { //blur = evento que acontece quando você clica fora do campo CEP
            const cep = document.getElementById('cep').value.replace(/\D/g, ''); //replace(/\D/g, '') = remove tudo que não é número
            if (cep.length === 8) { //verifica se o CEP está completo
                this.buscarCEP(); //chama a função que busca na API dos Correios
            }
        });
        
        // Formatação do CEP
        document.getElementById('cep').addEventListener('input', (e) => { //input = evento que acontece a cada digitação
            let value = e.target.value.replace(/\D/g, ''); //replace(/\D/g, '') = remove tudo que não é número
            if (value.length > 5) { //se tiver mais de 5 dígitos
                value = value.substring(0, 5) + '-' + value.substring(5, 8); //formatação do cep
            }
            e.target.value = value; //coloca o valor formatado de volta no campo
        });
        
        // Formatação do telefone                 esta parte do código formata automaticamente o telefone enquanto digita tanto para celular quanto telefone fixo
        document.getElementById('telefone').addEventListener('input', (e) => { //input = evento que acontece a cada digitação
            let value = e.target.value.replace(/\D/g, ''); //replace(/\D/g, '') = remove tudo que não é número
            if (value.length > 10) { //se tiver mais de 10 dígitos (celular com 9 dígitos)
                value = '(' + value.substring(0, 2) + ') ' + value.substring(2, 7) + '-' + value.substring(7, 11); //formatação do celular
            } else if (value.length > 6) { //se tiver mais de 6 dígitos (telefone fixo com 8 dígitos)
                value = '(' + value.substring(0, 2) + ') ' + value.substring(2, 6) + '-' + value.substring(6, 10); //formatação do telefone fixo
            } else if (value.length > 2) { //se tiver mais de 2 dígitos (início do DDD)
                value = '(' + value.substring(0, 2) + ') ' + value.substring(2, 6); //formatação do DDD
            } else if (value.length > 0) { //se tiver 1 ou 2 dígitos (início do DDD)
                value = '(' + value; //formatação do início do DDD
            }
            e.target.value = value; //coloca o valor formatado de volta no campo
        });
        
        // Esta parte do código salva automaticamente tudo o que fordigitado no formulário, para não perder os dados se fechar a pagina 
        this.form.addEventListener('input', () => this.salvarDadosTemporarios()); //chama a função que salva os dados temporários
    }

    async buscarCEP() { //busca automaticamente o endereço usando a API dos Correios quando você digita um CEP válido
        const cepInput = document.getElementById('cep'); ///Pega o valor do campo CEP
        const cep = cepInput.value.replace(/\D/g, ''); //Remove tudo que não é número 
        
        if (cep.length !== 8) { //Se não tiver 8 números → mostra erro e para aqui
            this.mostrarMensagem('Digite um CEP válido com 8 dígitos', 'erro'); //Mostra mensagem de erro ao usuário
            return;
        }

        this.mostrarLoading(true); //mostra estado de carregamento
        
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`); //Busca na API oficial dos Correios
            
            if (!response.ok) { //Verifica se a resposta foi boa
                throw new Error('Erro na requisição'); //Se a API retornar erro → lança exceção (catch resolve esse erro)
            }
            
            const data = await response.json(); //Transforma a resposta em objeto JavaScript ("Rua das Flores", "bairro": "Centro")
            
            if (data.erro) { //API retorna erro: true se CEP não existir
                this.mostrarMensagem('CEP não encontrado', 'erro'); //Mostra mensagem de erro ao usuário
                return;
            }
            
            // Preencher os campos de endereço se tudo estiver certo
            document.getElementById('logradouro').value = data.logradouro || ''; //logradouro = rua
            document.getElementById('bairro').value = data.bairro || ''; //bairro = bairro
            document.getElementById('cidade').value = data.localidade || ''; //localidade = cidade
            document.getElementById('estado').value = data.uf || ''; //UF = sigla do estado
             
            this.mostrarMensagem('Endereço encontrado com sucesso!', 'sucesso'); //Mostra mensagem verde de sucesso
            this.salvarDadosTemporarios(); //Salva os dados automaticamente
            
        } catch (error) { //captura qualquer erro que acontecer
            this.mostrarMensagem('Erro ao buscar CEP. Tente novamente.', 'erro');//Mostra mensagemde erro ao usuário
            console.error('Erro:', error); //Mostra o erro no console para o desenvolvedor
        } finally { //executa independente do resultado
            this.mostrarLoading(false); //esconde estado de carregamento
        }
    }

    salvarCadastro(e) { //função é executada quando você clica no botão Salvar
        e.preventDefault(); //A página não recarrega, fica mais rápida
        
        // Validar campos obrigatórios
        const camposObrigatorios = ['nome', 'email', 'cep']; //Verifica cada campo: nome, email, CEP
        for (const campo of camposObrigatorios) { //Para cada campo obrigatório
            if (!document.getElementById(campo).value.trim()) { //Se o campo estiver vazio (.trim() remove espaços em branco)
                this.mostrarMensagem(`Preencha o campo ${campo}`, 'erro'); //Mostra mensagem de erro se algum campo obrigatório estiver vazio
                document.getElementById(campo).focus(); //Coloca o cursor no campo vazio (.focus())
                return;
            }
        }

        // Salvar dados finais
        const dados = this.obterDadosFormulario(); //Pega todos os dados do formulário
        localStorage.setItem('cadastroUsuario', JSON.stringify(dados)); //Salva no localStorage com a chave 'cadastroUsuario' JSON.stringify() = converte objeto em texto para salvar
        localStorage.removeItem('cadastroTemporario'); // Limpar dados temporários
        
        this.mostrarMensagem('Cadastro salvo com sucesso!', 'sucesso'); //Usuário sabe que deu tudo certo
        
        // Limpar formulário após salvar (opcional)
        // this.limparFormulario();
    }
//função para salvar automaticamente os dados do formulário para recuperá-los depois caso a página seja fechada
    salvarDadosTemporarios() {
        const dados = this.obterDadosFormulario(); //Chama outra função chamada obterDadosFormulario()  Chama outra função chamada obterDadosFormulario() Retorna um objeto JavaScript com os dados
        localStorage.setItem('cadastroTemporario', JSON.stringify(dados)); //Salva no localStorage com a chave 'cadastroTemporario' JSON.stringify() = converte objeto em texto para salvar
    }

    carregarDadosSalvos() { //função é executada quando a página carrega para preencher o formulário automaticamente se houver dados salvos
        const dadosSalvos = localStorage.getItem('cadastroUsuario') || localStorage.getItem('cadastroTemporario');//verifica se tem dados salvos no localStorage com a chave 'cadastroUsuario' ou 'cadastroTemporario'
        
        if (dadosSalvos) {//Se houver dados salvos
            const dados = JSON.parse(dadosSalvos);//Converte o texto salvo de volta para objeto JavaScript
            this.preencherFormulario(dados);//Chama outra função chamada preencherFormulario() para preencher os campos do formulário com os dados recuperados
            
            if (localStorage.getItem('cadastroUsuario')) {//Se os dados vierem do cadastro final salvo
                this.mostrarMensagem('Dados recuperados do último cadastro salvo', 'sucesso');//Mostra mensagem verde de sucesso
            } else {
                this.mostrarMensagem('Dados temporários recuperados', 'sucesso');//Mostra mensagem verde de sucesso
            }
        }
    }

    obterDadosFormulario() {//função que coleta todos os dados do formulário e retorna como um objeto JavaScript
        const campos = ['nome', 'email', 'telefone', 'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'estado'];//Lista de todos os campos do formulário
        const dados = {};//Objeto vazio para armazenar os dados
        
        campos.forEach(campo => {//Para cada campo na lista
            dados[campo] = document.getElementById(campo).value;    //Pega o valor do campo e armazena no objeto dados
        });
        
        return dados; //Retorna o objeto com todos os dados do formulário
    }

    preencherFormulario(dados) { //função que preenche os campos do formulário com os dados fornecidos
        Object.keys(dados).forEach(campo => { //Para cada chave no objeto dados
            const element = document.getElementById(campo); //Pega o elemento do formulário correspondente
            if (element) {
                element.value = dados[campo] || ''; //Define o valor do campo com o valor do objeto dados ou vazio se não existir
            }
        });
    }

    limparFormulario() { //função que limpa todos os campos do formulário e remove os dados salvos no localStorage
        if (confirm('Tem certeza que deseja limpar todos os dados?')) { //Confirmação do usuário
            this.form.reset(); //Limpa todos os campos do formulário
            localStorage.removeItem('cadastroTemporario');  //remove os dados temporários salvos
            localStorage.removeItem('cadastroUsuario');  //remove os dados finais salvos
            this.mostrarMensagem('Formulário limpo com sucesso!', 'sucesso');   //Mostra mensagem verde de sucesso
        }
    }

    mostrarMensagem(texto, tipo) {  //função que exibe mensagens para o usuário
        const mensagem = document.getElementById('mensagem');   //Pega o elemento onde a mensagem será exibida
        mensagem.textContent = texto;   //Define o texto da mensagem
        mensagem.className = `mensagem ${tipo}`;    //Define a classe CSS com base no tipo (erro ou sucesso)
        
        setTimeout(() => {  //Remove a mensagem após 5 segundos
            mensagem.style.display = 'none';//oculta a mensagem
        }, 5000); //5 segundos
    }

    mostrarLoading(mostrar) { //função que mostra ou esconde o estado de carregamento no botão Buscar CEP
        const btnBuscar = document.getElementById('btnBuscarCep'); //Pega o botão Buscar CEP
        if (mostrar) { //Se mostrar for true
            btnBuscar.textContent = ' Buscando...'; //Muda o texto do botão
            btnBuscar.disabled = true; //Desabilita o botão para evitar múltiplos cliques
        } else {
            btnBuscar.textContent = ' Buscar';  //Restaura o texto original do botão
            btnBuscar.disabled = false; //Habilita o botão novamente
        }
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => { //espera o carregamento completo da página
    new CadastroUsuario(); //cria uma nova instância da classe CadastroUsuario
});  //inicializa a aplicação