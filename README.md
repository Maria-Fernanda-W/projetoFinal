# RevisaAi – Sistema para Controle de Manutenções Veiculares

Aplicação web *mobile-first* com layout próprio para notebook.

| Parte | Tecnologias | Pasta |
|---|---|---|
| Back-end | Java 25, Spring Boot 4.1, Spring Security (JWT), JPA, PostgreSQL | `back/revisa-ai` |
| Front-end | Angular 19, Angular Material | `front/revisa-ai` |

## Pré-requisitos

- JDK 25
- PostgreSQL em execução
- Node.js 20 ou 22 (com npm)
- Python 3 (apenas para o teste da API)

## 1. Banco de dados

```sql
CREATE DATABASE revisaai_db;
```

As tabelas são criadas ou atualizadas na inicialização. Se não houver nenhum tipo de manutenção
padrão, 15 tipos são cadastrados automaticamente (os intervalos são valores de referência).

## 2. Back-end

Na pasta `back/revisa-ai`, copie `.env.example` para `.env` e preencha:

| Variável | Conteúdo |
|---|---|
| `DB_URL` | endereço do banco |
| `DB_USERNAME` / `DB_PASSWORD` | usuário e senha do PostgreSQL |
| `JWT_SECRET` | texto aleatório com pelo menos 32 caracteres |
| `CORS_ORIGINS` | origens autorizadas a chamar a API diretamente |

O arquivo `.env` não deve ser enviado ao Git nem junto da entrega.

```bash
# Windows
mvnw.cmd spring-boot:run
# Linux/macOS
sh mvnw spring-boot:run
```

A API fica em `http://localhost:8080`.

## 3. Front-end

Na pasta `front/revisa-ai`:

```bash
npm ci
npm start
```

Abra `http://localhost:4200`. As chamadas para `/api` são encaminhadas ao back-end pelo `proxy.conf.json`.
O layout de notebook aparece a partir de 960 px de largura.

Para abrir no celular (mesma rede Wi-Fi): `npm start -- --host 0.0.0.0` e acesse
`http://IP-DO-COMPUTADOR:4200`. Nesse endereço sem HTTPS o navegador não permite notificações.

Para publicar front e back separados, informe o endereço da API em
`src/app/core/config/api.config.ts` e inclua o endereço do front em `CORS_ORIGINS`.

## 4. Testes

```bash
# Front: testes unitários (abre o Chrome)
cd front/revisa-ai
npm test

# API: com o back-end em execução, na raiz do projeto
python testes/testar_api.py
```

O teste da API cobre os cenários principais e as regras de negócio. Ele cria usuários de teste no banco.

## Endpoints da API

Todos exigem `Authorization: Bearer <token>`, exceto cadastro e login.

| Método e rota | Função |
|---|---|
| `POST /api/usuarios` | cadastrar usuário |
| `POST /api/usuarios/login` | autenticar |
| `GET /api/veiculos/usuario/{id}` | listar veículos |
| `POST /api/veiculos` | cadastrar veículo com quilometragem inicial |
| `PUT /api/veiculos/{id}`, `DELETE /api/veiculos/{id}` | editar e excluir veículo |
| `GET`, `POST /api/veiculos/{id}/quilometragem` | consultar e atualizar a quilometragem |
| `GET`, `POST /api/tipos-manutencao`, `PUT /api/tipos-manutencao/{id}` | tipos de manutenção |
| `POST /api/manutencoes`, `PUT`, `DELETE /api/manutencoes/{id}` | manutenções |
| `GET /api/manutencoes/veiculo/{id}`, `GET /api/manutencoes/usuario/{id}` | histórico |
| `GET /api/sugestoes` | sugestões por periodicidade e histórico |
| `GET`, `POST /api/agenda`, `DELETE /api/agenda/{id}` | agenda |
| `GET /api/agenda/veiculo/{id}` | agenda de um veículo |
| `POST /api/agenda/{id}/converter` | concluir item como manutenção |

## Notificações e compartilhamento

- As notificações são opcionais e pedem permissão do navegador. São verificadas quando o aplicativo é
  aberto, no máximo uma vez por dia; não há envio com o aplicativo fechado.
- O compartilhamento gera um PDF com o histórico de um veículo ou de todos. O envio usa o menu do
  aparelho (WhatsApp, e-mail etc.). Quando o navegador não oferece esse recurso, o PDF pode ser baixado.
