import { jsPDF } from "jspdf";
import type Roteiro from "@/views/roteiro/domain/roteiro";
import { SecaoRoteiro } from "@/core/secaoRoteiro";
import { PDFDocument } from 'pdf-lib';

export const generatePDF = async (roteiroEmEdicao: Roteiro): Promise<void> => {
  const doc = new jsPDF();
 
  const addSection = (doc: jsPDF, secao: SecaoRoteiro, isLast: boolean): void => {
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const marginX = 20;
    const startY = 40; 
    const lineHeight = 8;
    const maxLineWidth = pageWidth - marginX * 2;

    
    doc.setTextColor(255, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(secao.titulo.toUpperCase(), pageWidth / 2, startY, { align: "center" });

    
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    const splitText = doc.splitTextToSize(secao.valor.replace(/<.*?>/gi, '').toUpperCase(), maxLineWidth);

    let cursorY = startY + 20;

    splitText.forEach((line) => {
      if (cursorY + lineHeight > pageHeight - marginX) {
        doc.addPage();
        cursorY = marginX;
      }
      doc.text(line, marginX, cursorY);
      cursorY += lineHeight;
    });

    if (!isLast && cursorY !== marginX) {
      doc.addPage();
    }
  };

  console.log(roteiroEmEdicao.obterSecoesRoteiro());
    roteiroEmEdicao.obterSecoesRoteiro().forEach((secao, index, array) => {
      const isLast = index === array.length - 1;
      addSection(doc, secao, isLast);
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
  
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'roteiro.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

