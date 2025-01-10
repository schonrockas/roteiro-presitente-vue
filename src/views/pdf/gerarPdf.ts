import { jsPDF } from "jspdf";
import type Roteiro from "@/views/roteiro/domain/roteiro";
import { SecaoRoteiro } from "@/core/secaoRoteiro";



export const generatePDF = async (roteiroEmEdicao: Roteiro): Promise<void> => {
  const doc = new jsPDF();


  const addCoverPage = (doc: jsPDF): void => {
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();


    const logoY = 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("CÂMARA DOS DEPUTADOS", 35, logoY + 20);

    const contentYStart = pageHeight / 2 - 40;

    doc.setTextColor(255, 0, 0);
    doc.setFontSize(18);
    doc.text("ROTEIRO PRESIDENTE", pageWidth / 2, contentYStart, {
      align: "center",
    });


    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text(
      "{numLegislatura}º Legislatura - {numSessaoLegislativa}º {nome reuniao}",
      pageWidth / 2,
      contentYStart + 20,
      { align: "center" }
    );

    doc.text(
      "{numSessaoLegislativa}º REUNIÃO DELIBERATIVA EXTRAORDINÁRIA",
      pageWidth / 2,
      contentYStart + 40,
      { align: "center" }
    );

    doc.setFontSize(12);
    doc.text("Data Reunião", pageWidth / 2, contentYStart + 60, {
      align: "center",
    });

    doc.addPage();
  };


  const addSection = (doc: jsPDF, secao: SecaoRoteiro): void => {
    if (secao.isVisivel) {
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
    }
  };

  addCoverPage(doc);
  addSection(doc, roteiroEmEdicao.roteiro.abertura);

  roteiroEmEdicao.roteiro.secoesAbertura.forEach((secao) => {
    addSection(doc, secao);
  });

  roteiroEmEdicao.roteiro.secoesAtas.forEach((secao) => {
    addSection(doc, secao);
  });
 
  addSection(doc, roteiroEmEdicao.roteiro.atas);
  if (roteiroEmEdicao.roteiro.brevesComunicacoes) {
    addSection(doc, roteiroEmEdicao.roteiro.brevesComunicacoes);
  }


  doc.setFont("helvetica", "normal");
  doc.setFontSize(20);
  doc.text("Roteiro", 10, 10);

  doc.setFontSize(16);
  doc.text(`Título: ${roteiroEmEdicao.roteiro.apelido.valor || 'Sem título'}`, 10, 20);

  doc.setFontSize(12);
  doc.text(
    `Código Presidente: ${roteiroEmEdicao.codRoteiroPresidente || 'N/A'}`,
    10,
    30
  );
  doc.text(
    `Reunião Selecionada: ${roteiroEmEdicao.reuniaoSelecionada || 'N/A'}`,
    10,
    40
  );

  doc.save("roteiro.pdf");
};

