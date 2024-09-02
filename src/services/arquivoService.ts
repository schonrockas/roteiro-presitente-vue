export default {
    baixarArquivo(nomeArquivo: string, conteudo: string) {
      const downloadLink = window.document.createElement('a');
      downloadLink.setAttribute('href', conteudo);
      downloadLink.setAttribute('download',  'roteiro');
      window.document.body.appendChild(downloadLink);
      downloadLink.click();
      window.document.body.removeChild(downloadLink);
      },
    
      async salvarArquivo(nomeArquivo: string, conteudo: string) {
        const element = window.document.createElement('a')
        element.setAttribute('href', conteudo)
        element.setAttribute('download', nomeArquivo)
        element.style.display = 'none'
        window.document.body.appendChild(element)
      },
    
      async getPdfBase(data: object) {
    
        var tstString = JSON.stringify(data);
        const configHeader = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data),
    
        };
        // return this.getPdfBase64(config.api_cdforms + '/gerarpdf-base64', configHeader)
      },
    
      async getPdfBase64(url: string, init?: RequestInit): Promise<string> {
        const response = await fetch(url, init)
          .then((response) => {
            if (!response.ok) {
              const message = `An error has occured: ${response.status}`;
              throw new Error(message);
            }
            return response.text();
          })
          .then((data) => {
            return data;
          });
        return response;
      }
}