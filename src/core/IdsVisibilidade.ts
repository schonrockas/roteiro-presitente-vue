export const IdsVisibilidade = {
 procedimental: (uuid: string, nomeCampo?: string) => {
  if(!nomeCampo) {
   return `${uuid}`;
  }
  return `${uuid}:${nomeCampo}`;
 },
 proposicao: (codProposicao: number, nomeCampo?:string) => {
  if(!nomeCampo) {
   return `${codProposicao}`;
  }
  return `${codProposicao}:${nomeCampo}`;
 },
}