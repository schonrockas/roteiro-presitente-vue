export default {
    calcularIndexUnico: (indexSessao, indexSubsessao, indexProposicao) => {
        if(indexSessao === undefined || indexSubsessao === undefined || indexProposicao === undefined) return -1;
        return indexSessao*100+indexSubsessao*10+indexProposicao;
    }
}