import * as pdfjsLib from 'pdfjs-dist/webpack';
import type Roteiro from "@/views/roteiro/domain/roteiro";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js`;

export const importPDF = async (file: File): Promise<Roteiro> => {
  try {
    const pdfBytes = await file.arrayBuffer();

    const pdfDoc = await pdfjsLib.getDocument({ data: pdfBytes }).promise;

    const attachments = await pdfDoc.getAttachments();

    if (!attachments) {
      throw new Error('Nenhum anexo encontrado no PDF.');
    }

    const jsonAttachment = attachments['dados.json'];

    if (!jsonAttachment) {
      throw new Error('Arquivo "dados.json" não encontrado no PDF.');
    }

    const jsonString = new TextDecoder().decode(jsonAttachment.content);

    const roteiroEmEdicao: Roteiro = JSON.parse(jsonString);

    return roteiroEmEdicao;
  } catch (error) {
    console.error('Erro ao importar o PDF:', error);
    throw new Error('Não foi possível importar o PDF. Verifique o arquivo e tente novamente.');
  }
};
