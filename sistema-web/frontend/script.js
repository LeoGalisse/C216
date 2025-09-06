class TerminalSistema {
    constructor() {
        this.alunos = [];
        this.contadorMatricula = { GES: 1, GEC: 1, GEA: 1, GEE: 1, GEM: 1 };
        this.currentState = 'menu';
        this.currentForm = {};
        this.updateTarget = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.showMainMenu();
        this.focusInput();
    }

    setupEventListeners() {
        const input = document.getElementById('terminalInput');
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.handleCommand(input.value.trim());
                input.value = '';
            }
        });

       
        document.addEventListener('click', () => {
            this.focusInput();
        });
    }

    focusInput() {
        document.getElementById('terminalInput').focus();
    }

    appendOutput(text, className = '') {
        const output = document.getElementById('output');
        const line = document.createElement('div');
        line.className = `output-line ${className}`;
        line.textContent = text;
        output.appendChild(line);
        this.scrollToBottom();
    }

    appendHTML(html) {
        const output = document.getElementById('output');
        const div = document.createElement('div');
        div.innerHTML = html;
        output.appendChild(div);
        this.scrollToBottom();
    }

    scrollToBottom() {
        const output = document.getElementById('output');
        output.scrollTop = output.scrollHeight;
    }

    clearTerminal() {
        const output = document.getElementById('output');
        output.innerHTML = '';
    }

    setPrompt(text) {
        document.getElementById('prompt').textContent = text;
    }

    handleCommand(command) {
       
        this.appendOutput(`${document.getElementById('prompt').textContent} ${command}`, 'input-echo');

        if (this.currentState === 'menu') {
            this.handleMenuCommand(command);
        } else if (this.currentState === 'cadastrando') {
            this.handleCadastroForm(command);
        } else if (this.currentState === 'atualizando') {
            this.handleUpdateForm(command);
        } else if (this.currentState === 'removendo') {
            this.handleRemoveForm(command);
        }
    }

    handleMenuCommand(command) {
        const cmd = command.toLowerCase();
        
        switch (cmd) {
            case '1':
            case 'cadastrar':
                this.startCadastro();
                break;
            case '2':
            case 'listar':
                this.listarAlunos();
                break;
            case '3':
            case 'atualizar':
                this.startUpdate();
                break;
            case '4':
            case 'remover':
                this.startRemove();
                break;
            case '5':
            case 'sair':
                this.sairPrograma();
                break;
            case 'help':
                this.showHelp();
                break;
            case 'clear':
                this.clearTerminal();
                this.showMainMenu();
                break;
            case 'menu':
                this.showMainMenu();
                break;
            default:
                this.appendOutput('Opção inválida! Digite "help" para ver os comandos disponíveis.', 'error-line');
                this.showMainMenu();
        }
    }

    showMainMenu() {
        this.currentState = 'menu';
        this.appendOutput('');
        this.appendOutput('Menu de Opções:', 'menu-title');
        this.appendOutput('1. Cadastrar Aluno', 'menu-option');
        this.appendOutput('2. Listar Alunos', 'menu-option');
        this.appendOutput('3. Atualizar Aluno', 'menu-option');
        this.appendOutput('4. Remover Aluno', 'menu-option');
        this.appendOutput('5. Sair', 'menu-option');
        this.appendOutput('');
        this.appendOutput('Digite "help" para mais comandos ou "clear" para limpar tela', 'info-line');
        this.setPrompt('Menu Principal >');
    }

    showHelp() {
        this.appendOutput('');
        this.appendOutput('═══════════════════════════════════════════════════', 'separator');
        this.appendOutput('SISTEMA DE GESTÃO DE ALUNOS - COMANDOS DISPONÍVEIS', 'menu-title');
        this.appendOutput('═══════════════════════════════════════════════════', 'separator');
        this.appendOutput('');
        this.appendOutput('GERENCIAMENTO DE ALUNOS:', 'info-line');
        this.appendOutput('  1 ou cadastrar  - Cadastrar novo aluno', 'menu-line');
        this.appendOutput('  2 ou listar     - Listar todos os alunos', 'menu-line');
        this.appendOutput('  3 ou atualizar  - Atualizar dados de um aluno', 'menu-line');
        this.appendOutput('  4 ou remover    - Remover um aluno', 'menu-line');
        this.appendOutput('');
        this.appendOutput('SISTEMA:', 'info-line');
        this.appendOutput('  help            - Mostrar esta ajuda', 'menu-line');
        this.appendOutput('  clear           - Limpar terminal', 'menu-line');
        this.appendOutput('  menu            - Voltar ao menu principal', 'menu-line');
        this.appendOutput('  5 ou sair       - Sair do programa', 'menu-line');
        this.appendOutput('');
        this.appendOutput('CURSOS DISPONÍVEIS:', 'info-line');
        this.appendOutput('  GES - Engenharia de Software', 'menu-line');
        this.appendOutput('  GEC - Engenharia da Computação', 'menu-line');
        this.appendOutput('  GEA - Engenharia de Automação', 'menu-line');
        this.appendOutput('  GEE - Engenharia Elétrica', 'menu-line');
        this.appendOutput('  GEM - Engenharia Mecânica', 'menu-line');
        this.appendOutput('');
        this.showMainMenu();
    }

    startCadastro() {
        this.currentState = 'cadastrando';
        this.currentForm = {};
        this.appendOutput('');
        this.appendOutput('═══ CADASTRO DE NOVO ALUNO ═══', 'menu-title');
        this.appendOutput('Digite o nome do aluno:', 'form-prompt');
        this.setPrompt('Nome >');
    }

    handleCadastroForm(input) {
        if (!this.currentForm.nome) {
            if (!input.trim()) {
                this.appendOutput('Nome não pode estar vazio!', 'error-line');
                this.appendOutput('Digite o nome do aluno:', 'form-prompt');
                return;
            }
            this.currentForm.nome = input.trim();
            this.appendOutput('Digite o e-mail do aluno:', 'form-prompt');
            this.setPrompt('E-mail >');
        } else if (!this.currentForm.email) {
            if (!input.trim() || !input.includes('@')) {
                this.appendOutput('E-mail inválido! Digite um e-mail válido:', 'error-line');
                return;
            }
            this.currentForm.email = input.trim();
            this.appendOutput('Digite o curso (GES, GEC, GEA, GEE, GEM):', 'form-prompt');
            this.setPrompt('Curso >');
        } else if (!this.currentForm.curso) {
            const curso = input.trim().toUpperCase();
            if (!['GES', 'GEC', 'GEA', 'GEE', 'GEM'].includes(curso)) {
                this.appendOutput('Curso inválido! Digite: GES, GEC, GEA, GEE ou GEM', 'error-line');
                return;
            }
            this.currentForm.curso = curso;
            this.finalizarCadastro();
        }
    }

    finalizarCadastro() {
        const matricula = `${this.currentForm.curso}${this.contadorMatricula[this.currentForm.curso]++}`;
        const novoAluno = {
            id: this.alunos.length + 1,
            nome: this.currentForm.nome,
            email: this.currentForm.email,
            curso: this.currentForm.curso,
            matricula: matricula,
            created_at: new Date().toISOString()
        };

        this.alunos.push(novoAluno);
        
        this.appendOutput('');
        this.appendOutput(`Aluno ${novoAluno.nome} cadastrado com sucesso!`, 'success-line');
        this.appendOutput(`Matrícula: ${matricula}`, 'info-line');
        this.appendOutput('');
        
        this.currentForm = {};
        this.showMainMenu();
    }

    listarAlunos() {
        this.appendOutput('');
        if (this.alunos.length === 0) {
            this.appendOutput('Nenhum aluno cadastrado.', 'warning-line');
        } else {
            this.appendOutput('═══ LISTA DE ALUNOS CADASTRADOS ═══', 'menu-title');
            this.appendOutput('');
            
           
            const table = this.createStudentTable();
            this.appendHTML(table);
        }
        this.appendOutput('');
        this.showMainMenu();
    }

    createStudentTable() {
        let table = '<table class="student-table">';
        table += '<tr><th>Matrícula</th><th>Nome</th><th>E-mail</th><th>Curso</th></tr>';
        
        this.alunos.forEach(aluno => {
            table += `<tr>`;
            table += `<td><span class="matricula">${aluno.matricula}</span></td>`;
            table += `<td>${aluno.nome}</td>`;
            table += `<td>${aluno.email}</td>`;
            table += `<td><span class="curso-badge">${aluno.curso}</span></td>`;
            table += `</tr>`;
        });
        
        table += '</table>';
        return table;
    }

    startUpdate() {
        if (this.alunos.length === 0) {
            this.appendOutput('');
            this.appendOutput('Nenhum aluno cadastrado para atualizar.', 'warning-line');
            this.showMainMenu();
            return;
        }
        
        this.currentState = 'atualizando';
        this.currentForm = {};
        this.appendOutput('');
        this.appendOutput('═══ ATUALIZAR ALUNO ═══', 'menu-title');
        this.appendOutput('Digite o nome do aluno a ser atualizado:', 'form-prompt');
        this.setPrompt('Nome busca >');
    }

    handleUpdateForm(input) {
        if (!this.updateTarget) {
            const nome = input.trim();
            const aluno = this.alunos.find(a => a.nome.toLowerCase().includes(nome.toLowerCase()));
            
            if (!aluno) {
                this.appendOutput('Aluno não encontrado.', 'error-line');
                this.showMainMenu();
                return;
            }
            
            this.updateTarget = aluno;
            this.appendOutput(`Aluno encontrado: ${aluno.nome} (${aluno.matricula})`, 'info-line');
            this.appendOutput(`Digite o novo e-mail (atual: ${aluno.email}):`, 'form-prompt');
            this.setPrompt('Novo e-mail >');
        } else if (!this.currentForm.email) {
            if (!input.trim() || !input.includes('@')) {
                this.appendOutput('E-mail inválido! Digite um e-mail válido:', 'error-line');
                return;
            }
            this.currentForm.email = input.trim();
            this.appendOutput(`Digite o novo curso (atual: ${this.updateTarget.curso}):`, 'form-prompt');
            this.appendOutput('Opções: GES, GEC, GEA, GEE, GEM', 'info-line');
            this.setPrompt('Novo curso >');
        } else if (!this.currentForm.curso) {
            const curso = input.trim().toUpperCase();
            if (!['GES', 'GEC', 'GEA', 'GEE', 'GEM'].includes(curso)) {
                this.appendOutput('Curso inválido! Digite: GES, GEC, GEA, GEE ou GEM', 'error-line');
                return;
            }
            this.currentForm.curso = curso;
            this.finalizarUpdate();
        }
    }

    finalizarUpdate() {
       
        if (this.currentForm.curso !== this.updateTarget.curso) {
            this.updateTarget.matricula = `${this.currentForm.curso}${this.contadorMatricula[this.currentForm.curso]++}`;
        }
        
        this.updateTarget.email = this.currentForm.email;
        this.updateTarget.curso = this.currentForm.curso;
        
        this.appendOutput('');
        this.appendOutput('Aluno atualizado com sucesso!', 'success-line');
        this.appendOutput(`Nova matrícula: ${this.updateTarget.matricula}`, 'info-line');
        
        this.updateTarget = null;
        this.currentForm = {};
        this.showMainMenu();
    }

    startRemove() {
        if (this.alunos.length === 0) {
            this.appendOutput('');
            this.appendOutput('Nenhum aluno cadastrado para remover.', 'warning-line');
            this.showMainMenu();
            return;
        }
        
        this.currentState = 'removendo';
        this.appendOutput('');
        this.appendOutput('═══ REMOVER ALUNO ═══', 'menu-title');
        this.appendOutput('Digite o nome do aluno a ser removido:', 'form-prompt');
        this.setPrompt('Nome >');
    }

    handleRemoveForm(input) {
        const nome = input.trim();
        const index = this.alunos.findIndex(a => a.nome.toLowerCase().includes(nome.toLowerCase()));
        
        if (index === -1) {
            this.appendOutput('Aluno não encontrado.', 'error-line');
        } else {
            const aluno = this.alunos[index];
            this.alunos.splice(index, 1);
            this.appendOutput(`Aluno ${aluno.nome} removido com sucesso!`, 'success-line');
        }
        
        this.showMainMenu();
    }

    sairPrograma() {
        this.appendOutput('');
        this.appendOutput('Saindo do sistema...', 'info-line');
        this.appendOutput('Obrigado por usar o Sistema de Gestão de Alunos!', 'success-line');
        this.appendOutput('');
        this.appendOutput('C:\\Projetos\\inatel\\C216>', 'menu-line');
        this.setPrompt('Sistema encerrado');
        
       
        document.getElementById('terminalInput').disabled = true;
        
       
        setTimeout(() => {
            this.appendOutput('');
            this.appendOutput('Pressione F5 para reiniciar o programa', 'warning-line');
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
   
    setTimeout(() => {
        window.sistema = new TerminalSistema();
    }, 1000);
    
   
    const output = document.getElementById('output');
    setTimeout(() => {
        const loadingLine = document.createElement('div');
        loadingLine.className = 'output-line info-line loading-dots';
        loadingLine.textContent = 'Iniciando sistema';
        output.appendChild(loadingLine);
    }, 500);
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'F1') {
        e.preventDefault();
        const helpPanel = document.getElementById('helpPanel');
        helpPanel.style.display = helpPanel.style.display === 'none' ? 'block' : 'none';
    }
});
