/**
 * Recebe o feedback do site e grava numa planilha do Google.
 * Não registra nome, e-mail, IP nem horário (só a data).
 * Passo a passo no LEIA-ME.md.
 */
const ABA = 'Respostas';
const TURMAS = ['2ESPI', '2ESS', '2TDSPA', '2TDSPB', '2TDSPO', '2TSCPF', '2TSCPW'];
const TRES = ['Sim', 'Em parte', 'Não'];

// [campo enviado pelo site, título da coluna]
const COLUNAS = [
  ['data', 'Data'],
  ['turma', 'Turma'],
  ['nota', 'Nota (0 a 5)'],
  ['aulas', 'O que achou das aulas'],
  ['claros', 'Combinados ficaram claros?'],
  ['cumpridos', 'Cumprimos o combinado?'],
  ['cumpridos_obs', 'O que aconteceu'],
  ['conhecimento', 'Conhecimento que leva'],
  ['faltou', 'O que faltou'],
  ['mudaria', 'O que mudaria e manteria'],
  ['terceiro_1', '3º ano: redes que já aplica'],
  ['terceiro_2', '3º ano: quer praticar'],
  ['continua_1', 'Continua: assunto para aprofundar'],
  ['continua_2', 'Continua: prática de abertura'],
  ['final_1', 'Formandos: o que leva ao mercado'],
  ['final_2', 'Formandos: situação que queria ter praticado'],
  ['recado', 'Recado']
];

/** Execute esta função UMA vez no editor: cria as abas Respostas e Resumo. */
function configurar() {
  aba_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('Resumo')) return;
  ss.insertSheet('Resumo').getRange('A1').setFormula(
    '=IFERROR(QUERY(' + ABA + '!B:C; "select B, count(C), avg(C) where B is not null group by B ' +
    'label B \'Turma\', count(C) \'Respostas\', avg(C) \'Média\'"; 1); "Sem respostas ainda")'
  );
}

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(ABA);
  if (!s) {
    s = ss.insertSheet(ABA);
    s.appendRow(COLUNAS.map(function (c) { return c[1]; }));
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, COLUNAS.length).setFontWeight('bold');
  }
  return s;
}

function saida_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// corta textos longos e impede que a resposta vire fórmula na planilha
function texto_(v) {
  const t = String(v || '').trim().slice(0, 2000);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function doPost(e) {
  const trava = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (TURMAS.indexOf(d.turma) < 0 || !/^[0-5]$/.test(d.nota) ||
        TRES.indexOf(d.claros) < 0 || TRES.indexOf(d.cumpridos) < 0) {
      return saida_({ ok: false, erro: 'resposta inválida' });
    }
    const linha = COLUNAS.map(function (c) {
      if (c[0] === 'data') return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy');
      if (c[0] === 'nota') return Number(d.nota);
      return texto_(d[c[0]]);
    });
    trava.waitLock(20000); // várias pessoas enviando ao mesmo tempo
    aba_().appendRow(linha);
    SpreadsheetApp.flush();
    return saida_({ ok: true });
  } catch (err) {
    console.error(err);
    return saida_({ ok: false, erro: 'falha ao salvar' });
  } finally {
    trava.releaseLock();
  }
}
