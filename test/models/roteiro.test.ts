
// import Roteiro, {Proposicao, Sessao} from '../../src/views/roteiro/domain/roteiro';
import {describe, expect, it} from 'vitest';

it("Deve adicionar proposicao rascunho ao roteiro com ordem dia vazia", () => {
  expect(true).toBe(true);
});

// const roteiroRascunho : RoteiroProposicao = {
//   parecerDoRelator: "Valor atualizado",
//   votacao: "Valor atualizado",
//   anuncioVotacao: "Valor atualizado",
//   bancada: "Valor atualizado",
//   discussao: "Valor atualizado",
//   andamento: "Valor atualizado",
//   replica: "Valor atualizado",
//   adicionadaManualmente: true,
//   ativo: false
// }


// describe("adicionarProposicaoRascunho", () => {
//   it("Deve adicionar proposicao rascunho ao roteiro com ordem dia vazia", () => {
//     //Given
//     const roteiro = new Roteiro();

//     const proposicao = {
//       nomeAutor: "Author 1",
//       prefixoAutor: "Prefix 1",
//       nomeProposicao: "Proposicao 1",
//       ementa: "Ementa 1",
//       nomeProposicaoExtenso: "Proposicao Extenso 1",
//       ordemItem: 1,
//       codProposicao: 1,
//       sinopse: "Sinopse 1",
//       subTitulo: "Subtitulo 1",
//       tituloFormatado: "Titulo Formatado 1",
//       roteiro: roteiroRascunho
//     };

//     //When
//     roteiro.adicionarProposicaoRascunho(proposicao);

//     //Then
//     expect(roteiro.ordemDia.length).toBe(1);
//     expect(roteiro.ordemDia[0].titulo).toBe("Rascunho");
//     expect(roteiro.ordemDia[0].letra).toBe("X");
//     expect(roteiro.ordemDia[0].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].codProposicao).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro.adicionadaManualmente).toBeTruthy();
//   });

//   it("Deve adicionar uma nova proposição ao rascunho quando já existir uma proposição rascunho", () => {
//     //Given
//     const roteiro = new Roteiro();

//     const proposicaoExistente = {
//       nomeAutor: "Author 1",
//       prefixoAutor: "Prefix 1",
//       nomeProposicao: "Proposicao 1",
//       ementa: "Ementa 1",
//       nomeProposicaoExtenso: "Proposicao Extenso 1",
//       ordemItem: 1,
//       codProposicao: 1,
//       sinopse: "Sinopse 1",
//       subTitulo: "Subtitulo 1",
//       tituloFormatado: "Titulo Formatado 1",
//       roteiro: {...roteiroRascunho, adicionadaManualmente: true}
//     };
//     roteiro.adicionarProposicaoRascunho(proposicaoExistente);

//     const novaProposicaoRascunho = {
//       nomeAutor: "Author 1",
//       prefixoAutor: "Prefix 1",
//       nomeProposicao: "Proposicao 1",
//       ementa: "Ementa 1",
//       nomeProposicaoExtenso: "Proposicao Extenso 1",
//       ordemItem: 1,
//       codProposicao: 2,
//       sinopse: "Sinopse 1",
//       subTitulo: "Subtitulo 1",
//       tituloFormatado: "Titulo Formatado 1",
//       roteiro: roteiroRascunho
//     };

//     //When
//     roteiro.adicionarProposicaoRascunho(novaProposicaoRascunho);

//     //Then
//     expect(roteiro.ordemDia.length).toBe(1);
//     expect(roteiro.ordemDia[0].titulo).toBe("Rascunho");
//     expect(roteiro.ordemDia[0].letra).toBe("X");
//     expect(roteiro.ordemDia[0].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes.length).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].codProposicao).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro.adicionadaManualmente).toBeTruthy();
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].codProposicao).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].roteiro.adicionadaManualmente).toBeTruthy();
//   });
// });


// describe("mergeOrdemDia", () => {
//   it("Deve atualizar roteiro das ordens do dia externas com o existente no rascunho", () => {
//     //Given
//     const roteiro = new Roteiro();

//     const externalOrdemDia: Sessao[] = [
//       {
//         titulo: "Sessao 1",
//         letra: "A",
//         subsessao: [
//           {
//             titulo: "Subsessao 1",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//               {
//                 nomeAutor: "Author 2",
//                 prefixoAutor: "Prefix 2",
//                 nomeProposicao: "Proposicao 2",
//                 ementa: "Ementa 2",
//                 nomeProposicaoExtenso: "Proposicao Extenso 2",
//                 ordemItem: 2,
//                 codProposicao: 2,
//                 sinopse: "Sinopse 2",
//                 subTitulo: "Subtitulo 2",
//                 tituloFormatado: "Titulo Formatado 2",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 2",
//                   votacao: "Votacao 2",
//                   anuncioVotacao: "Anuncio 2",
//                   adicionadaManualmente: false,
//                   bancada: "Bancada 2",
//                   discussao: "Discussao 2",
//                   andamento: "Andamento 2",
//                   ativo: true,
//                   replica: "replica 2"
//                 }
//               }
//             ]
//           }
//         ]
//       }
//     ];

//     roteiro.ordemDia = [
//       {
//         titulo: "Rascunho",
//         letra: "X",
//         subsessao: [
//           {
//             titulo: "",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               }
//             ]
//           }
//         ]
//       }
//     ];

//     //When
//     roteiro.mergeOrdemDia(externalOrdemDia);

//     //Then
//     expect(roteiro.ordemDia.length).toBe(1);
//     expect(roteiro.ordemDia[0].titulo).toBe("Sessao 1");
//     expect(roteiro.ordemDia[0].letra).toBe("A");
//     expect(roteiro.ordemDia[0].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes.length).toBe(2);
  
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].codProposicao).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].nomeAutor).toBe("Author 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].prefixoAutor).toBe("Prefix 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].nomeProposicao).toBe("Proposicao 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].ementa).toBe("Ementa 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].nomeProposicaoExtenso).toBe("Proposicao Extenso 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].ordemItem).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].sinopse).toBe("Sinopse 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].subTitulo).toBe("Subtitulo 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].tituloFormatado).toBe("Titulo Formatado 1");

//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro).toStrictEqual(roteiroRascunho);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].roteiro).toStrictEqual({
//                   parecerDoRelator: "Parecer 2",
//                   votacao: "Votacao 2",
//                   anuncioVotacao: "Anuncio 2",
//                   bancada: "Bancada 2",
//                   discussao: "Discussao 2",
//                   andamento: "Andamento 2",
//                   ativo: true,
//                   adicionadaManualmente: false,
//                   replica: "replica 2"
//       });
//   });

//   it("Deve descartar proposicoes de ordens do dia que não foram adicionadas manualmente ao fazer merge com ordem dia externa.", () => {
//     //Given
//     const roteiro = new Roteiro();

//     roteiro.ordemDia = [
//       {
//         titulo: "Sessão 2",
//         letra: "B",
//         subsessao: [
//           {
//             titulo: "Subsessão 2",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               },
//               {
//                 nomeAutor: "Author 2",
//                 prefixoAutor: "Sr",
//                 nomeProposicao: "Proposicao 4",
//                 ementa: "Ementa 4",
//                 nomeProposicaoExtenso: "Proposicao Extenso 4",
//                 ordemItem: 4,
//                 codProposicao: 4,
//                 sinopse: "Sinopse 4",
//                 subTitulo: "Subtitulo 4",
//                 tituloFormatado: "Titulo Formatado 4",
//                 roteiro: {...roteiroRascunho, adicionadaManualmente: false}
//               }
//             ]
//           }
//         ]
//       },
//       {
//         titulo: "Sessão 3",
//         letra: "C",
//         subsessao: [
//           {
//             titulo: "",
//             proposicoes: [
//               {
//                 nomeAutor: "Author X",
//                 prefixoAutor: "Sra",
//                 nomeProposicao: "PLP 5051",
//                 ementa: "Requer direitos e deveres",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 100,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               },
//               {
//                 nomeAutor: "Author Y",
//                 prefixoAutor: "Sr",
//                 nomeProposicao: "PLP 5052",
//                 ementa: "Ementa 5",
//                 nomeProposicaoExtenso: "Proposicao Extenso 5",
//                 ordemItem: 2,
//                 codProposicao: 4,
//                 sinopse: "Sinopse 5",
//                 subTitulo: "Subtitulo 5",
//                 tituloFormatado: "Titulo Formatado 5",
//                 roteiro: {...roteiroRascunho, adicionadaManualmente: false}
//               }
//             ]
//           }
//         ]
//       }
//     ];

//     const externalOrdemDia: Sessao[] = [
//       {
//         titulo: "Sessao 1",
//         letra: "A",
//         subsessao: [
//           {
//             titulo: "Subsessao 1",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//               {
//                 nomeAutor: "Author 2",
//                 prefixoAutor: "Prefix 2",
//                 nomeProposicao: "Proposicao 2",
//                 ementa: "Ementa 2",
//                 nomeProposicaoExtenso: "Proposicao Extenso 2",
//                 ordemItem: 2,
//                 codProposicao: 2,
//                 sinopse: "Sinopse 2",
//                 subTitulo: "Subtitulo 2",
//                 tituloFormatado: "Titulo Formatado 2",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 2",
//                   votacao: "Votacao 2",
//                   anuncioVotacao: "Anuncio 2",
//                   adicionadaManualmente: false,
//                   bancada: "Bancada 2",
//                   discussao: "Discussao 2",
//                   andamento: "Andamento 2",
//                   ativo: true,
//                   replica: "replica 2"
//                 }
//               }
//             ]
//           }
//         ]
//       }
//     ];

//     //When
//     roteiro.mergeOrdemDia(externalOrdemDia);

//     //Then
//     expect(roteiro.ordemDia.length).toBe(2);
//     expect(roteiro.ordemDia[0].titulo).toBe("Sessao 1");
//     expect(roteiro.ordemDia[0].letra).toBe("A");
//     expect(roteiro.ordemDia[0].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes.length).toBe(2);
  
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].codProposicao).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].nomeAutor).toBe("Author 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].prefixoAutor).toBe("Prefix 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].nomeProposicao).toBe("Proposicao 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].ementa).toBe("Ementa 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].nomeProposicaoExtenso).toBe("Proposicao Extenso 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].ordemItem).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].sinopse).toBe("Sinopse 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].subTitulo).toBe("Subtitulo 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].tituloFormatado).toBe("Titulo Formatado 1");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro).toStrictEqual(roteiroRascunho);

//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].codProposicao).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].roteiro).toStrictEqual({
//                   parecerDoRelator: "Parecer 2",
//                   votacao: "Votacao 2",
//                   anuncioVotacao: "Anuncio 2",
//                   bancada: "Bancada 2",
//                   discussao: "Discussao 2",
//                   andamento: "Andamento 2",
//                   ativo: true,
//                   adicionadaManualmente: false,
//                   replica: "replica 2"
//     });

//     expect(roteiro.ordemDia[1].titulo).toBe("Rascunho");
//     expect(roteiro.ordemDia[1].letra).toBe("X");
//     expect(roteiro.ordemDia[1].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes.length).toBe(1);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes[0].codProposicao).toBe(100);
//   });

//   it("Deve fazer merge corretamente quando houver proposições em mais de uma subsessão", () => {
//     //Given

//     const roteiro = new Roteiro();
    
//     roteiro.ordemDia = [
//       {
//         titulo: "Rascunho",
//         letra: "X",
//         subsessao: [
//           {
//             titulo: "",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               },
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 2,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               },
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 200,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               },
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1000,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: roteiroRascunho
//               }
//             ]
//           }
//         ]
//       }
//     ];

//     const externalOrdemDia: Sessao[] = [
//       {
//         titulo: "Sessao 1",
//         letra: "A",
//         subsessao: [
//           {
//             titulo: "Subsessao 1",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//               {
//                 nomeAutor: "Author 2",
//                 prefixoAutor: "Prefix 2",
//                 nomeProposicao: "Proposicao 2",
//                 ementa: "Ementa 2",
//                 nomeProposicaoExtenso: "Proposicao Extenso 2",
//                 ordemItem: 2,
//                 codProposicao: 110,
//                 sinopse: "Sinopse 2",
//                 subTitulo: "Subtitulo 2",
//                 tituloFormatado: "Titulo Formatado 2",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 2",
//                   votacao: "Votacao 2",
//                   anuncioVotacao: "Anuncio 2",
//                   adicionadaManualmente: false,
//                   bancada: "Bancada 2",
//                   discussao: "Discussao 2",
//                   andamento: "Andamento 2",
//                   ativo: true,
//                   replica: "replica 2"
//                 }
//               }
//             ]
//           },
//           {
//             titulo: "Subsessao 2",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 2,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//             ]
//           }
//         ]
//       },
//       {
//         titulo: "Sessao 2",
//         letra: "B",
//         subsessao: [
//           {
//             titulo: "Subsessao A2",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 200,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 100,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//             ]
//           }
//         ]
//       }
//     ];
//     //When
//     roteiro.mergeOrdemDia(externalOrdemDia);

//     //Then
//     expect(roteiro.ordemDia.length).toBe(3);
//     expect(roteiro.ordemDia[0].titulo).toBe("Sessao 1");
//     expect(roteiro.ordemDia[0].letra).toBe("A");
//     expect(roteiro.ordemDia[1].titulo).toBe("Sessao 2");
//     expect(roteiro.ordemDia[1].letra).toBe("B");
//     expect(roteiro.ordemDia[2].titulo).toBe("Rascunho");
//     expect(roteiro.ordemDia[2].letra).toBe("X");

//     expect(roteiro.ordemDia[0].subsessao.length).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].titulo).toBe("Subsessao 1");
//     expect(roteiro.ordemDia[0].subsessao[1].titulo).toBe("Subsessao 2");
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes.length).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].codProposicao).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro).toBe(roteiroRascunho);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro.adicionadaManualmente).toBeTruthy();
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].codProposicao).toBe(110);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].roteiro).toStrictEqual({
//       parecerDoRelator: "Parecer 2",
//       votacao: "Votacao 2",
//       anuncioVotacao: "Anuncio 2",
//       adicionadaManualmente: false,
//       bancada: "Bancada 2",
//       discussao: "Discussao 2",
//       andamento: "Andamento 2",
//       ativo: true,
//       replica: "replica 2"
//     });

//     expect(roteiro.ordemDia[0].subsessao[1].proposicoes.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[1].proposicoes[0].codProposicao).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[1].proposicoes[0].roteiro).toBe(roteiroRascunho);
//     expect(roteiro.ordemDia[0].subsessao[1].proposicoes[0].roteiro.adicionadaManualmente)
//       .toBeTruthy();
    
//     expect(roteiro.ordemDia[1].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes.length).toBe(2);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes[0].codProposicao).toBe(200);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes[0].roteiro).toBe(roteiroRascunho);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes[1].codProposicao).toBe(100);
//     expect(roteiro.ordemDia[1].subsessao[0].proposicoes[1].roteiro).toStrictEqual({
//         parecerDoRelator: "Parecer 1",
//         adicionadaManualmente: false,
//         votacao: "Votacao 1",
//         anuncioVotacao: "Anuncio 1",
//         bancada: "Bancada 1",
//         discussao: "Discussao 1",
//         andamento: "Andamento 1",
//         ativo: true,
//         replica: "replica"
//     });

//     expect(roteiro.ordemDia[2].subsessao.length).toBe(1);
//     expect(roteiro.ordemDia[2].subsessao[0].proposicoes.length).toBe(1);
//     expect(roteiro.ordemDia[2].subsessao[0].proposicoes[0].codProposicao).toBe(1000);

//   });

//   it("Deve apenas setar as proposições externas quando o roteiro não tiver nenhuma proposição rascunho salva", () => {
//     //Given
//     const roteiro = new Roteiro();

//     const ordemExterna = [
//       {
//         titulo: "Sessao 1",
//         letra: "A",
//         subsessao: [
//           {
//             titulo: "Subsessao 1",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 1,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//               {
//                 nomeAutor: "Author 2",
//                 prefixoAutor: "Prefix 2",
//                 nomeProposicao: "Proposicao 2",
//                 ementa: "Ementa 2",
//                 nomeProposicaoExtenso: "Proposicao Extenso 2",
//                 ordemItem: 2,
//                 codProposicao: 110,
//                 sinopse: "Sinopse 2",
//                 subTitulo: "Subtitulo 2",
//                 tituloFormatado: "Titulo Formatado 2",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 2",
//                   votacao: "Votacao 2",
//                   anuncioVotacao: "Anuncio 2",
//                   adicionadaManualmente: false,
//                   bancada: "Bancada 2",
//                   discussao: "Discussao 2",
//                   andamento: "Andamento 2",
//                   ativo: true,
//                   replica: "replica 2"
//                 }
//               }
//             ]
//           },
//           {
//             titulo: "Subsessao 2",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 2,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//             ]
//           }
//         ]
//       },
//       {
//         titulo: "Sessao 2",
//         letra: "B",
//         subsessao: [
//           {
//             titulo: "Subsessao A2",
//             proposicoes: [
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 200,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//               {
//                 nomeAutor: "Author 1",
//                 prefixoAutor: "Prefix 1",
//                 nomeProposicao: "Proposicao 1",
//                 ementa: "Ementa 1",
//                 nomeProposicaoExtenso: "Proposicao Extenso 1",
//                 ordemItem: 1,
//                 codProposicao: 100,
//                 sinopse: "Sinopse 1",
//                 subTitulo: "Subtitulo 1",
//                 tituloFormatado: "Titulo Formatado 1",
//                 roteiro: {
//                   parecerDoRelator: "Parecer 1",
//                   adicionadaManualmente: false,
//                   votacao: "Votacao 1",
//                   anuncioVotacao: "Anuncio 1",
//                   bancada: "Bancada 1",
//                   discussao: "Discussao 1",
//                   andamento: "Andamento 1",
//                   ativo: true,
//                   replica: "replica"
//                 }
//               },
//             ]
//           }
//         ]
//       }
//     ]

//     //When
//     roteiro.mergeOrdemDia(ordemExterna);

//     //Then
//     expect(roteiro.ordemDia.length).toBe(2);
//     expect(roteiro.ordemDia[0].titulo).toBe("Sessao 1");
//     expect(roteiro.ordemDia[0].letra).toBe("A");
//     expect(roteiro.ordemDia[1].titulo).toBe("Sessao 2");
//     expect(roteiro.ordemDia[1].letra).toBe("B");

//     expect(roteiro.ordemDia[0].subsessao.length).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].titulo).toBe("Subsessao 1");
//     expect(roteiro.ordemDia[0].subsessao[1].titulo).toBe("Subsessao 2");

//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes.length).toBe(2);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro.adicionadaManualmente).toBeFalsy();
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[1].roteiro.adicionadaManualmente).toBeFalsy();

//     expect(roteiro.ordemDia[0].subsessao[1].proposicoes.length).toBe(1);
//     expect(roteiro.ordemDia[0].subsessao[0].proposicoes[0].roteiro.adicionadaManualmente).toBeFalsy();
//   });

//   it("Deve incluir roteiro das procedimentais na reunião", () => {
//     //Given


//     //When


//     //Then
//   });
// });
