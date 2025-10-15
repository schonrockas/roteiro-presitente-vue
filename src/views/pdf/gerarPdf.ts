import {SecaoRoteiro} from '@/core/secaoRoteiro';
import type Roteiro from '@/views/roteiro/domain/roteiro';
import {jsPDF} from 'jspdf';
import {PDFDocument} from 'pdf-lib';

// Função para limpar texto HTML e entidades
const cleanHtmlText = (htmlText: string): string => {
  // Remove tags HTML
  let cleanText = htmlText.replace(/<.*?>/gi, '');

  // Substitui entidades HTML comuns
  const htmlEntities: {[key: string]: string} = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&cent;': '¢',
    '&pound;': '£',
    '&yen;': '¥',
    '&euro;': '€',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
    '&hellip;': '...',
    '&mdash;': '-',
    '&ndash;': '-',
    '&lsquo;': "'",
    '&rsquo;': "'",
    '&ldquo;': '"',
    '&rdquo;': '"',
  };

  // Substitui entidades HTML conhecidas
  Object.keys(htmlEntities).forEach((entity) => {
    const regex = new RegExp(entity, 'gi');
    cleanText = cleanText.replace(regex, htmlEntities[entity]);
  });

  // Remove qualquer entidade HTML restante (formato &#123; ou &word;)
  cleanText = cleanText.replace(/&#?\w+;/gi, ' ');

  // Remove espaços múltiplos e quebras de linha desnecessárias
  cleanText = cleanText.replace(/\s+/g, ' ').trim();

  return cleanText;
};

export const generatePDF = async (
  roteiroEmEdicao: Roteiro,
  secoesCorreidas: boolean = false
): Promise<void> => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const lineHeight = 8;
  const maxLineWidth = pageWidth - marginX * 2;

  let currentY = 40; // Posição Y atual para seções corridas

  const addSection = (
    doc: jsPDF,
    secao: SecaoRoteiro,
    isLast: boolean,
    secoesCorreidas: boolean
  ): void => {
    const startY = secoesCorreidas ? currentY : 40;

    // Verifica se há espaço suficiente para o título na página atual
    if (secoesCorreidas && startY + 40 > pageHeight - marginX) {
      doc.addPage();
      currentY = 40;
    }

    doc.setTextColor(255, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(
      secao.titulo.toUpperCase(),
      pageWidth / 2,
      secoesCorreidas ? currentY : startY,
      {
        align: 'center',
      }
    );

    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);

    const splitText = doc.splitTextToSize(
      cleanHtmlText(secao.valor).toUpperCase(),
      maxLineWidth
    );

    let cursorY = secoesCorreidas ? currentY + 20 : startY + 20;

    splitText.forEach((line) => {
      if (cursorY + lineHeight > pageHeight - marginX) {
        doc.addPage();
        cursorY = marginX;
      }
      doc.text(line, marginX, cursorY);
      cursorY += lineHeight;
    });

    // Atualiza a posição Y para a próxima seção (apenas para seções corridas)
    if (secoesCorreidas) {
      currentY = cursorY + lineHeight * 2; // Espaço extra entre seções
    }

    // Só adiciona nova página se não for seções corridas E não for a última seção
    if (!secoesCorreidas && !isLast && cursorY !== marginX) {
      doc.addPage();
    }
  };

  roteiroEmEdicao.obterSecoesRoteiro().forEach((secao, index, array) => {
    const isLast = index === array.length - 1;
    addSection(doc, secao, isLast, secoesCorreidas);
  });

  const jsonString = JSON.stringify(roteiroEmEdicao, null, 2);
  const pdfBase = doc.output('arraybuffer');
  const pdfDoc = await PDFDocument.load(pdfBase);
  const jsonBytes = new TextEncoder().encode(jsonString);

  pdfDoc.attach(jsonBytes, 'dados.json', {
    mimeType: 'application/json',
    description: 'Dados do roteiro em formato JSON',
    creationDate: new Date(),
  });

  const pdfBytes = await pdfDoc.save();

  const blob = new Blob([pdfBytes], {type: 'application/pdf'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = roteiroEmEdicao.roteiro.apelido.valor + '.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
