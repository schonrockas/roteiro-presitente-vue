import { jsPDF } from "jspdf";
import type Roteiro from "@/views/roteiro/domain/roteiro";
import { SecaoRoteiro } from "@/core/secaoRoteiro";
import { Sessao } from "@/views/roteiro/domain/roteiro";
import { PDFDocument } from 'pdf-lib';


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

  const addOrdemDia = (doc: jsPDF, ordemDia: Sessao[]): void => {
    const pageWidth = doc.internal.pageSize.getWidth();
    let cursorY = 20; // Inicializa a posição no eixo Y
    
    doc.setTextColor(0, 128, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
  
    cursorY += 10;
  
    ordemDia.forEach((item) => {
      doc.setTextColor(0, 128, 0);
      doc.setFontSize(14);
      doc.text(item.letra + " - " + item.titulo, 10, cursorY);
      cursorY += 10;
  
      item.subsessao.forEach((subsessao) => {        
        doc.setTextColor(255, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text(subsessao.titulo, 10, cursorY);
        cursorY += 10;
  
        subsessao.proposicoes.forEach((proposicao) => {
          if (proposicao.roteiro.isVisivel) {
            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(12);
        
            // Substituir texto principal por proposicao.subtitulo
            const text = proposicao.subTitulo;
            const wrappedText = doc.splitTextToSize(text, pageWidth - 20);

            wrappedText.forEach((line) => {
              if (cursorY > doc.internal.pageSize.getHeight() - 20) {
                doc.addPage();
                cursorY = 20; // Reinicia o cursor no topo da nova página
              }
              doc.text(line, 10, cursorY);
              cursorY += 6; // Move o cursor para a próxima linha
            });

            cursorY = addSectionOrdemDoDia(doc, proposicao.roteiro.ementa, pageWidth, cursorY);

            proposicao.roteiro.secoesAvulsas.SECOES_EMENTA.forEach((secao) => {
              cursorY =  addSectionOrdemDoDia(doc, secao, pageWidth, cursorY);
            });             


            // Adicionar outras seções usando addSectionOrdemDoDia
            cursorY = addSectionOrdemDoDia(doc, proposicao.roteiro.anuncioVotacao, pageWidth, cursorY);
        
            cursorY += 6; // Espaçamento entre proposições
          }
        });
      });
      
    });
    doc.addPage();
  };

  const addSectionOrdemDoDia = (
    doc: jsPDF,
    secao: SecaoRoteiro,
    pageWidth: number,
    cursorY: number
  ): number => {    
    if(secao.isVisivel){
      // Adicionar título
      doc.setTextColor(184, 134, 11); 
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      if (cursorY > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        cursorY = 20; // Reinicia o cursor no topo da nova página
      }
      doc.text(secao.titulo.toUpperCase(), 10, cursorY);
      cursorY += 6;
    
      // Adicionar valor
      doc.setTextColor(0, 0, 0); // Cor preta
      doc.setFont("helvetica", "normal");
      const wrappedValue = doc.splitTextToSize(secao.valor, pageWidth - 20);
      wrappedValue.forEach((line) => {
        if (cursorY > doc.internal.pageSize.getHeight() - 20) {
          doc.addPage();
          cursorY = 20;
        }
        doc.text(line, 10, cursorY);
        cursorY += 6;
      });
    
      cursorY += 4; 
    }
      return cursorY; 
    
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
  
  //Adiciona abertura
  addSection(doc, roteiroEmEdicao.roteiro.abertura);

  //Adiciona seções avulsas a baixo de abertura
  roteiroEmEdicao.roteiro.secoesAbertura.forEach((secao) => {
    addSection(doc, secao);
  }); 
 
  //Adiciona atas
  addSection(doc, roteiroEmEdicao.roteiro.atas);

   //Adiciona seções avulsas a baixo de atas
  roteiroEmEdicao.roteiro.secoesAtas.forEach((secao) => {
    addSection(doc, secao);
  });

  //Adiciona breves comunicações
  if (roteiroEmEdicao.roteiro.brevesComunicacoes) {
    addSection(doc, roteiroEmEdicao.roteiro.brevesComunicacoes);
  }

  //Adiciona introdução a ordem do dia
  if (roteiroEmEdicao.roteiro.introducaoOrdemDia) {
    addSection(doc, roteiroEmEdicao.roteiro.introducaoOrdemDia);
  }

  addOrdemDia(doc, roteiroEmEdicao.roteiro.ordemDia)  
 

  addSection(doc, roteiroEmEdicao.roteiro.encerramento);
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

