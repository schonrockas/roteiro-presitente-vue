
export const utils = {
    /*
    baixarArquivo(nomeArquivo, conteudo) {
        const element = window.document.createElement('a')
        element.setAttribute('href',conteudo)
        element.setAttribute('download', nomeArquivo)
        element.style.display = 'none'
        window.document.body.appendChild(element)        
        element.click()
        window.document.body.removeChild(element)        
    },

    getProposicao(codProposicao){
        return new Promise((resolve, reject) => {
            axios.get(config.api_proposicao + '/' + codProposicao).then(res => {
                resolve(res.data)
            }).catch(err => reject(err.response))
        })
    },

    getListaParlamentaresAtivos(){
        return new Promise((resolve, reject)=>{
            if (!config.api_deputados) {
                resolve([])                
                return
            }
            axios.get(config.api_deputados).then(res =>{
                const deputadosAux = res.data
                deputadosAux.sort((p1,p2) => p1.nomeParlamentar.localeCompare(p2.nomeParlamentar))
                resolve(deputadosAux)
            }).catch(err => reject(err))
        })
    },

    getOrgaos() {
        return new Promise((resolve, reject)=>{
            axios.get(config.api_orgaos)
            .then(res =>{
                const orgaos = res.data.dados.orgaos
                    .filter(o => o.dataCriacao)
                    .map(orgao => {
                        return {
                            ...orgao, 
                            siglaEApelido: orgao.sigla + ' - ' + orgao.apelido
                        }
                    })
                orgaos.sort((o1,o2) => o1.tipoOrgao-o2.tipoOrgao)
                resolve(orgaos)
            }).catch(err => reject(err))    
        })
    },

    getMembrosLiderancas() {
        return new Promise((resolve, reject)=>{
            if (!config.api_membros_liderancas) {
                resolve([])
                return
            }
            axios.get(config.api_membros_liderancas)
            .then(res => resolve(res.data))
            .catch(err => reject(err))    
        })
    },
*/

 generateUniqueId(): string {
    let uuid = "id_" + `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    return uuid.replace(/-/g, '');
  }
}