# Agenda da Clínica Exemplo

Agenda para a recepção de uma clínica: ver o dia de um profissional, marcar e cancelar atendimentos. O sistema nunca deixa um profissional ter dois atendimentos ativos ao mesmo tempo, nem quando duas pessoas marcam no mesmo instante.

| Parte | Tecnologias |
|---|---|
| Servidor (`backend/`) | NestJS 11, TypeScript, Prisma 6 |
| Banco | PostgreSQL 17, no Docker |
| Tela (`frontend/`) | React 19, TypeScript, Vite |

**Neste arquivo:** [Como rodar](#como-rodar) · [Conferir se funciona](#conferir-se-funciona) · [Testes](#testes) · [Problemas comuns](#problemas-comuns) · [Como o projeto funciona](#como-o-projeto-funciona) · [Decisões](#decisões) · [O que faltou](#o-que-faltou) · [Uso de IA](#uso-de-ia)

## Como rodar

### Antes de começar

- **Node 22**, versão 22.12 ou mais nova. Confira com `node --version`. Quem usa nvm pode rodar `nvm install` na pasta do projeto.
- **Docker** instalado e aberto. Confira com `docker --version`.
- As portas **3000**, **5173**, **5432** e **5433** livres.

Você vai usar dois terminais: um para os bancos e o servidor, outro para a tela. Rode os passos na ordem. Cada bloco pode ser copiado e colado inteiro.

**No Windows**, use o Git Bash, que vem com o Git: os comandos abaixo funcionam nele do jeito que estão.

### Baixar o projeto

```bash
git clone https://github.com/GiovanneMedeiros/Projeto-clinica.git
cd Projeto-clinica
```

Essa pasta, `Projeto-clinica`, é a "pasta do projeto" nos passos abaixo.

### 1. Ligar os bancos

Na pasta do projeto:

```bash
docker compose up -d --wait
```

O comando sobe dois PostgreSQL e só termina quando eles estão prontos: o de desenvolvimento (porta 5432) e o de testes (porta 5433). Na primeira vez demora mais, porque o Docker baixa a imagem.

### 2. Ligar o servidor

No mesmo terminal, ainda na pasta do projeto:

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run start:dev
```

- `.env` guarda o endereço do banco local. O exemplo já vem com os valores certos.
- `migrate deploy` cria as tabelas, a trava de horário e os dados de exemplo: 2 profissionais e 3 pacientes, todos inventados.

O servidor está pronto quando aparece `Nest application successfully started`. Deixe esse terminal aberto. Para conferir, abra <http://localhost:3000/professionals>: deve aparecer a lista com dois profissionais.

### 3. Ligar a tela

Em outro terminal, na pasta do projeto:

```bash
cd frontend
npm install
npm run dev
```

Abra <http://localhost:5173>.

### Desligar e ligar de novo

`Ctrl+C` desliga o servidor e a tela. Para ligar de novo, não precisa instalar nada outra vez:

| Onde | Comando |
|---|---|
| Na pasta do projeto | `docker compose up -d --wait` |
| Em `backend` | `npm run start:dev` |
| Em `frontend`, em outro terminal | `npm run dev` |

Para os bancos, na pasta do projeto:

| Comando | O que faz |
|---|---|
| `docker compose stop` | Desliga e mantém os agendamentos |
| `docker compose down -v` | Apaga tudo. Depois, repita o passo 1 e o `npx prisma migrate deploy` |

## Conferir se funciona

1. Na tela, vá para o dia seguinte com o botão `›`.
2. Clique em **09:00**, escolha um paciente e confirme. O horário fica preto, com o nome do paciente.
3. Clique em **08:30**, escolha **60 minutos** e confirme. O servidor recusa, porque esse atendimento invadiria o das 09:00.
4. Em **Atendimentos do dia**, cancele o das 09:00 com um motivo. Ele continua na lista como cancelado, e o horário volta a ficar livre.

## Testes

Faça antes os passos 1 e 2. Com os bancos ligados, abra outro terminal na pasta do projeto e entre em `backend`:

```bash
cd backend
```

Regras de horário da clínica (4 testes):

```bash
npm test
```

Horário ocupado, pela API, no banco de testes (5 testes):

```bash
npm run test:e2e
```

Os testes de horário ocupado conferem cinco casos:

| Caso, com um atendimento das 09:00 às 10:00 | Resultado |
|---|---|
| Começa no meio do outro | Recusa |
| Começa antes e invade o outro | Recusa |
| Começa quando o outro termina | Aceita |
| Mesmo horário, outro profissional | Aceita |
| Dois pedidos iguais ao mesmo tempo, às 11:00 | Só um entra |

Eles apagam os agendamentos antes de cada caso, por isso usam um banco separado.

## Problemas comuns

| O que aparece | O que fazer |
|---|---|
| `port is already allocated` ou `EADDRINUSE` | Outro programa usa a porta. Feche-o e tente de novo |
| `Cannot connect to the Docker daemon` | Abra o Docker e espere ele iniciar |
| `Can't reach database server` | Os bancos estão desligados. Rode `docker compose up -d --wait` |
| `Environment variable not found: DATABASE_URL` | Falta o `.env`. Rode `cp .env.example .env` dentro de `backend` |
| "Não foi possível falar com o servidor", na tela | O servidor está desligado. Volte ao passo 2 |

## Como o projeto funciona

```text
Tela (React) → Controller → Service → Prisma → PostgreSQL
```

O controller recebe o pedido, o service faz o trabalho e o Prisma conversa com o banco.

```text
docker-compose.yml           os dois bancos
backend/
  prisma/                    tabelas, trava de horário e dados de exemplo
  src/people/                lista de profissionais e pacientes
  src/appointments/          marcar, listar e cancelar
    schedule-rules.ts        horário, durações e marcação no passado
    dto/                     formato aceito em cada pedido
  test/                      testes de horário ocupado
frontend/
  src/api.ts                 todas as chamadas ao servidor
  src/clinic.ts              horários e durações que a tela mostra
  src/components/            grade de horários, janela de marcar, cancelamento
```

### Rotas

| Rota | O que faz |
|---|---|
| `GET /professionals` | Lista os profissionais |
| `GET /patients` | Lista os pacientes |
| `GET /appointments?professionalId=1&date=2027-01-18` | Lista o dia de um profissional, com os cancelados |
| `POST /appointments` | Marca um atendimento |
| `PATCH /appointments/:id/cancel` | Cancela, com motivo |

Exemplo para marcar (use uma data futura):

```bash
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{"professionalId": 1, "patientId": 1, "startAt": "2027-01-18T09:00:00-03:00", "durationMinutes": 30}'
```

Para cancelar, o corpo é `{"reason": "Paciente pediu para remarcar"}`.

| Código de erro | Quando |
|---|---|
| 400 | Dado inválido, fora do horário da clínica ou no passado |
| 404 | Profissional, paciente ou agendamento não existe |
| 409 | Horário ocupado ou atendimento já cancelado |

### Como a regra de horário é garantida

A trava fica no banco: uma restrição `EXCLUDE` do PostgreSQL ([migration](backend/prisma/migrations/20261229133038_cria_tabelas/migration.sql)) impede dois atendimentos ativos sobrepostos do mesmo profissional.

Se só o código conferisse, dois pedidos simultâneos poderiam ver o horário livre e gravar os dois. O banco confere no momento de gravar, então só um entra. O servidor tenta gravar e, se o banco recusar, responde 409.

## Decisões

| Situação que o desafio não explicava | Decisão |
|---|---|
| Como guardar se está ativo ou cancelado | Sem coluna de situação: a data de cancelamento vazia quer dizer ativo; preenchida, cancelado. Assim as duas informações não se contradizem |
| Em que minutos um atendimento pode começar | Só em :00 ou :30 |
| `startAt` sem fuso | Recusado (400). Outros fusos são aceitos e convertidos |
| Começar exatamente agora | Conta como passado |
| Motivo só com espaços | Recusado. O motivo tem até 500 caracteres |
| Cancelar o que já foi cancelado | 409 |
| Cancelar um atendimento que já começou | 400, para preservar o histórico |
| Atendimento que já terminou | A tela mostra "Encerrado". No banco ele continua ativo, porque não foi cancelado |
| Mesmo paciente, mesmo horário, dois profissionais | Permitido: a regra do desafio é por profissional |
| Listar um profissional que não existe | 404 |
| Consultar dias passados | Permitido |
| Campos a mais no pedido | Recusados (400) |

## O que faltou

- Não há testes automáticos para a listagem, o cancelamento e a tela.
- A tela não se atualiza sozinha: um horário que acabou de passar só fica cinza após uma nova ação, e o que outra pessoa marcar só aparece ao trocar de dia, recarregar ou quando uma marcação é recusada.
- O `npm audit` aponta alertas em dependências do servidor. Não apliquei a correção com `--force`, que trocaria versões principais.

## Uso de IA

**Ferramenta:** Claude Code.

**Em quê:** planejamento, explicações de NestJS e Prisma, e o código. No servidor, a IA propôs o código e eu o coloquei no projeto, rodei e testei etapa por etapa. A tela foi escrita pela IA, e eu avaliei o resultado e pedi as mudanças. A IA também fez ajustes de organização, configuração e testes direto nos arquivos.

**Exemplo de resposta ruim que corrigi:** a primeira tela feita pela IA era uma lista comprida, repetindo "Livre / Marcar às..." em cada linha, com o formulário longe do horário clicado. Percebi usando a tela: não dava para entender de relance. Pedi a mudança, e ela virou uma grade de horários, com uma janela que abre no horário tocado.

**Outro caso:** o plano feito com IA tratava só o erro `23P01` do banco. Um teste de pedidos simultâneos, rodado pela própria IA, mostrou que o banco às vezes recusa com `40P01` (*deadlock*), o que viraria erro 500. O servidor passou a tratar os dois.

**Parte que entendo melhor:** a trava de horário. A IA sugeriu colocá-la no banco, e eu entendi por que isso é bom: se duas secretárias estiverem na mesma agenda e marcarem dois pacientes diferentes no mesmo horário, com o mesmo profissional, o banco aceita só um. O outro pedido é recusado, e o servidor responde 409.
