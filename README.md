# Cupkat · Purrfect Bakery 🐱☕

Sistema completo de uma cafeteria fictícia: cardápio online, pedidos para retirar ou receber em casa, pagamento, conta do cliente, e-mails e SMS automáticos e um painel para a equipe da loja.

> Projeto de portfólio. A loja, o endereço e os contatos são fictícios.

## O que o sistema faz

**Para o cliente**
- Cardápio com filtros (categoria, preço, dieta) e página de cada produto com ingredientes, alergênicos, tabela nutricional e opções (tamanho, leite, extras).
- Sacola guardada no navegador, cupom de desconto e checkout com retirada ou entrega.
- Pagamento pela **Mollie** (iDEAL, cartão, PayPal) ou simulado, quando não há chave.
- Conta com histórico de pedidos, andamento do preparo, "Pedir de novo", Cartão Ronron (fidelidade) e "esqueci minha senha".
- E-mail de confirmação e SMS de "pedido pronto" pela **Bird** (ou simulados no log).
- Site em 4 idiomas (português, inglês, espanhol e holandês), com preços em R$ ou €.
- Páginas da loja, Fale conosco com perguntas frequentes, políticas e página 404.

**Para a equipe** (`/admin`)
- Fila de pedidos por etapa (novo → preparando → pronto → concluído), com os números do dia e a comanda para imprimir.
- Ligar e desligar produtos do cardápio, mudar preços e o selo de favorito.
- Mensagens do Fale conosco, com resposta por e-mail.

## Tecnologias

| Parte | Tecnologia |
| --- | --- |
| Frontend | Angular 21 (componentes standalone, signals, `httpResource`, lazy loading) |
| Backend | Java 25 + Spring Boot 4 (Web, Data JPA, Security, Validation) |
| Banco | PostgreSQL 18 com migrations do Flyway |
| Pagamento | Mollie (modo teste) |
| E-mail e SMS | Bird |
| Ambiente | Docker e Docker Compose |
| Testes | Vitest (frontend) e JUnit 5 (backend) |

## Como rodar

Precisa ter o **Docker Desktop** e o **Node.js** instalados.

1. Copie o `.env.example` para `.env` (as chaves podem ficar vazias).
2. Dê dois cliques no `iniciar.bat`. Ele sobe o banco e o backend no Docker e abre o site em http://localhost:4200.
3. Para desligar, use o `parar.bat`.

Sem Windows, ou para subir tudo em contêiner:

```bash
docker compose up --build
```

**Conta da equipe:** é criada sozinha quando o backend liga. O e-mail e a senha de teste ficam em `backend/src/main/resources/application.yaml`, na parte `app.admin`. Em produção, troque pelo `.env` (`ADMIN_EMAIL` e `ADMIN_PASSWORD`).

## Variáveis do `.env`

| Variável | Para que serve |
| --- | --- |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Banco de dados |
| `MOLLIE_API_KEY` | Chave de teste da Mollie (`test_...`). Vazia = pagamento simulado |
| `BIRD_API_KEY` | Chave da Bird. Vazia = e-mails e SMS simulados (aparecem em `docker compose logs backend`) |
| `BIRD_EMAIL_FROM`, `BIRD_SMS_FROM` | Remetente dos e-mails e SMS |
| `APP_PUBLIC_URL` | Endereço do site, usado nos links dos e-mails e na volta da Mollie |

O `.env` nunca vai para o Git.

## Testes

```bash
cd frontend && npm test
cd backend && ./mvnw test      # no Windows: mvnw test
```

## Organização

```
backend/src/main/java/app/cupkat/backend/
  cardapio/   produtos, categorias e idiomas
  sacola/     cálculo da sacola e cupons
  pedido/     pedidos, etapas do preparo e pagamento (Mollie ou simulado)
  conta/      cadastro, login, "lembrar de mim" e "esqueci minha senha"
  aviso/      e-mails e SMS (Bird ou simulado)
  contato/    Fale conosco
  admin/      API do painel da equipe
backend/src/main/resources/db/migration/   migrations do banco (V1, V2...)

frontend/src/app/
  pages/      uma pasta por página
  layout/     topo, rodapé e as molduras da loja e do painel
  i18n/       textos nos 4 idiomas
```

## Decisões que valem contar

- **O preço é sempre recalculado no backend.** O navegador manda só o que foi escolhido, nunca o valor.
- **Segurança da conta:** senha com BCrypt, sessão em cookie `HttpOnly` e `SameSite=Lax`, troca do id da sessão no login e a mesma resposta para "e-mail não existe" e "senha errada".
- **Esqueci minha senha:** o link vale 1 hora e só uma vez, e o banco guarda só o hash (SHA-256) do código.
- **Papéis:** cliente e admin. O Spring Security bloqueia `/api/admin` para quem não é da equipe, e o Angular protege as telas com um guard.
- **Pagamento e mensagens trocáveis:** com chave, Mollie e Bird de verdade. Sem chave, versões simuladas, para dar para testar tudo sem conta em nenhum serviço.
- **E-mails depois do commit:** as mensagens saem só depois que o banco salvou o pedido, e uma falha na Bird não derruba o pedido.
- **Migrations:** o banco é criado e atualizado pelo Flyway. Uma migration aplicada nunca é editada: mudanças entram numa nova.
