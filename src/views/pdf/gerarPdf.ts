import { jsPDF } from "jspdf";
import type Roteiro from "@/views/roteiro/domain/roteiro";
import { SecaoRoteiro } from "@/core/secaoRoteiro";
import { PDFDocument } from 'pdf-lib';

export const generatePDF = async (roteiroEmEdicao: Roteiro): Promise<void> => {
  const doc = new jsPDF();
 
  const addSection = (doc: jsPDF, secao: SecaoRoteiro): void => {
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setTextColor(255, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text(secao.titulo.toUpperCase(), pageWidth / 2, 40, { align: "center" });

      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);

      const marginX = 20;
      const startY = 60;
      const lineHeight = 8;
      const maxLineWidth = pageWidth - marginX * 2;

      const splitText = doc.splitTextToSize(secao.valor.toUpperCase(), maxLineWidth);
      splitText.forEach((line, index) => {
        doc.text(line, marginX, startY + index * lineHeight);
      });
      doc.addPage();
  };

  roteiroEmEdicao.obterSecoesRoteiro().forEach((secao) => {
    addSection(doc, secao);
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

