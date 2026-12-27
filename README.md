# Checklist didático de health check SAP Basis

Aplicação estática, em português brasileiro, para organizar uma revisão operacional didática por categorias. Permite filtrar e buscar itens, registrar estado e observações, acompanhar o progresso e limpar os dados locais.

**Demonstração fictícia.** O projeto contém somente orientações genéricas e nenhum dado de cliente, ambiente, sistema ou operação real. Não se conecta ao SAP ou a qualquer outro sistema, não executa comandos, não coleta métricas, não envia dados e não realiza diagnóstico.

## Como usar

1. Abra [`index.html`](index.html) em um navegador moderno. Não é necessária instalação, conta, serviço ou conexão com SAP.
2. Escolha uma categoria ou pesquise uma palavra para localizar itens.
3. Para cada item, selecione **Pendente**, **Em andamento**, **Concluído** ou **Não aplicável**. Se quiser, adicione uma observação curta e segura.
4. A barra calcula itens concluídos entre os itens aplicáveis; itens marcados como não aplicáveis saem desse denominador. A tela também informa quantos itens foram avaliados.
5. Use **Limpar checklist** para apagar estados e observações locais, após confirmar.

O estado é guardado no `localStorage` do navegador em uso. Não há sincronização entre dispositivos nem envio para o repositório. O armazenamento do navegador pode ser acessível a quem usa o mesmo perfil e não é criptografado por este aplicativo; evite conteúdo sensível. Se o armazenamento estiver bloqueado, o checklist segue utilizável na sessão, mas não persiste os dados.

## Categorias incluídas

- Disponibilidade e instâncias
- Sistema operacional e recursos
- Saúde e operação SAP
- Integrações e dependências
- Segurança e mudanças
- Backup e continuidade

## Limitações e uso responsável

Este roteiro é **genérico e não universal**. Critérios, componentes aplicáveis, periodicidade, severidade e interpretação variam por arquitetura, versão, configuração, contrato, política e procedimento autorizado. A lista não prescreve comandos nem ações de correção. Não a use como procedimento de mudança, runbook, auditoria, diagnóstico ou prova de conformidade, nem como substituto de documentação vigente, supervisão, aprovações e ferramentas corporativas. Em caso de alerta, siga o fluxo oficial da sua organização.

Não inclua nomes, dados de clientes, endereços, identificadores reais, capturas de tela, credenciais, tokens, chaves ou informação confidencial nas observações. A demonstração começa sem estados ou observações preenchidos.

## Desenvolvimento e testes

Requer Node.js 18 ou superior para executar a suíte de testes (a aplicação não depende de Node):

```sh
npm test
```

A suíte usa o módulo de testes nativo do Node para verificar estados válidos, saneamento de dados, cálculo do progresso e os limites de segurança da interface estática.

## Transparência

Projeto independente, aberto e educacional, desenvolvido com assistência de inteligência artificial (IA). O conteúdo deve ser revisado por profissionais responsáveis antes de qualquer uso no contexto de uma organização. Não afiliado nem endossado pela SAP SE.
