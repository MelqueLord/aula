# Status do projeto

## Etapa atual
Projeto publicado no GitHub; validação do Supabase pendente.

## Concluído
- Criados `AGENTS.md`, `PRODUCT.md` e `STATUS.md`.
- Definidos os campos, os itens obrigatórios, as situações dos serviços e as etapas de armazenamento.
- Criada a tela responsiva com formulário, lista de serviços e painel de resumo.
- Formulário valida cliente, aparelho e problema antes de salvar.
- Serviços entram no fim da lista como `Recebido`, com resumo atualizado.
- Ordens recebem números no formato `OS-0001`, `OS-0002` e são salvas no `localStorage`.
- A lista e a numeração continuam após atualizar a página.
- A tela agora lê e cadastra ordens na tabela `ordens_servico_aula` de `banco.sql`.
- O número da OS é gerado pelo banco. A interface carrega a lista e o resumo ao abrir.
- O código usa acesso anônimo e somente a publishable key, com dados fictícios.
- A Project URL e a publishable key da demonstração estão em `config.js`.
- O cadastro envia apenas `customer`, `phone`, `device`, `issue` e `notes`.
- A tela só mostra sucesso quando recebe `id`, `number`, `created_at` e os dados confirmados pelo banco.
- Criado `README.md` com instruções para a demonstração.
- Arquivos do projeto publicados em `MelqueLord/aula`.

## Pendente
- Conferir se `banco.sql` foi executado e validar leitura e cadastro no navegador.
- A checagem pelo terminal foi bloqueada por falha de DNS no ambiente.
- As ordens antigas do `localStorage` permanecem no navegador; não foram migradas.

## Próximo passo
Validar cadastro e leitura no navegador; depois permitir alterar a situação.
