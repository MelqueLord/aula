# Fila de Serviços

## Objetivo
Aplicativo para cadastrar serviços recebidos e acompanhar cada atendimento até a entrega.

## Cadastro
Cada serviço terá:
- Cliente (obrigatório)
- Telefone
- Aparelho (obrigatório)
- Problema (obrigatório)
- Observações

## Acompanhamento
O usuário poderá ver a lista de serviços e acompanhar ou atualizar a situação de cada um:
- Recebido
- Em andamento
- Pronto
- Entregue

## Etapas de desenvolvimento
1. Criar o aplicativo com HTML, CSS e JavaScript e salvar os dados no navegador.
2. Conectar ao Supabase para uma demonstração sem login, somente com dados fictícios.

## Banco da demonstração
- Tabela: `public.ordens_servico_aula`, definida em `banco.sql`.
- O banco gera o número da ordem; a tela mostra `OS-0001`, `OS-0002` e assim por diante.
- No cadastro, a tela envia `customer`, `phone`, `device`, `issue` e `notes`. O banco preenche `id`, `number`, `created_at` e a situação inicial `Recebido`.
- A confirmação aparece depois que o banco devolve a ordem criada.
- As ordens são compartilhadas entre quem acessar o mesmo projeto Supabase.
- Os dados antigos do navegador não são enviados automaticamente ao banco.
- `banco.sql` permite leitura, cadastro, alteração e exclusão anônimos; use apenas dados fictícios.
