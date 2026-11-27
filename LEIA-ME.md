# Feedback das aulas · Prof. Karlos

Site da pesquisa anônima. As respostas vão para uma planilha do Google que só você acessa.

## 1. Criar a planilha que recebe as respostas

1. Crie uma planilha em branco no Google Planilhas.
2. Abra **Extensões → Apps Script**, apague o conteúdo e cole o arquivo `coletor/Code.gs`. Salve.
3. No topo, escolha a função `configurar`, clique em **Executar** e autorize. Surgem as abas `Respostas` e `Resumo` (média por turma).
4. Clique em **Implantar → Nova implantação → App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Copie a URL que termina em `/exec`.

Se a sua conta (por exemplo, a institucional) não oferecer "Qualquer pessoa", use uma conta Google pessoal. A opção que exige login quebra o envio.

## 2. Ligar o site à planilha

Abra `config.js` e cole a URL:

```js
window.URL_COLETOR = "https://script.google.com/macros/s/SEU_CODIGO/exec";
```

Com a URL vazia nada é salvo: no seu computador a tela final aparece só para conferência, e no site publicado o aluno vê que o envio ainda não está disponível.

## 3. Publicar

O site está no GitHub Pages: https://karlosmiguell.github.io/feedback-aulas/. Para atualizar, faça commit e `git push` na branch `main`.

## 4. Conferir antes de enviar

Responda uma vez pelo link publicado, em uma janela anônima, e veja se a linha apareceu na planilha. Depois apague essa linha.

## O que saber sobre o anonimato e as respostas

- A planilha guarda a data, a turma e as respostas. Não há nome, e-mail, IP nem horário.
- As linhas ficam na ordem de chegada. Em turma com pouquíssimas respostas, isso e o jeito de escrever podem identificar alguém.
- Não há bloqueio de resposta repetida, porque isso exigiria identificar quem respondeu. Quem tiver o link pode enviar mais de uma vez, então compare o total por turma com o número de alunos.
- Se mudar o `Code.gs`, use **Implantar → Gerenciar implantações → editar → Nova versão** para manter a mesma URL.
- Se mudar perguntas ou turmas, atualize `app.js` e `coletor/Code.gs` juntos.
