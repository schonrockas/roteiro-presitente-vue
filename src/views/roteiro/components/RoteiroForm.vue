<script setup lang="ts">
import { useEstadoEdicaoSimultanea } from '@/composables/useEstadoEdicaoSimultanea';
import { SecaoRoteiro } from '@/core/secaoRoteiro';
import { PosSecaoAvulsaoRoteiro } from '@/views/roteiro/domain/roteiro';
import { Roteiro } from '../domain/roteiro';

export interface RoteiroFormProps {
    secaoRoteiroEmApresentacao: string | undefined;
    isEdicao: boolean;
    tituloEditavel?: boolean;
    processandoInversaoPauta?: boolean;
    processandoInversaoOrdemTrabalho?: boolean;
}

withDefaults(defineProps<RoteiroFormProps>(), {
    tituloEditavel: false,
    processandoInversaoPauta: false,
    processandoInversaoOrdemTrabalho: false,
});

const roteiro = defineModel<Roteiro>({ required: true });

export interface RoteiroFormEvents {
    (
        event: 'enviarAtualizacaoCampo',
        payload: { uuid: string; valor: string }
    ): void;
    (
        event: 'enviarMensagemAvancarSlide',
        payload: { uuidSecaoRoteiro: string }
    ): void;
    (event: 'enviarTerminoEdicaoCampo'): void;
    (
        event: 'enviarAtualizacaoSecaoAvulsa',
        payload: { secao: SecaoRoteiro; posSecaoAvulsa: PosSecaoAvulsaoRoteiro }
    ): void;
    (
        event: 'novaSecaoAvulsa',
        payload: { secao: SecaoRoteiro; posSecaoAvulsa: PosSecaoAvulsaoRoteiro }
    ): void;
    (
        event: 'exclusaoSecaoAvulsa',
        payload: {
            indiceSecao: number;
            uuid: string;
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro;
        }
    ): void;
}

const emit = defineEmits<RoteiroFormEvents>();

const { estadoSecoesRoteiro } = useEstadoEdicaoSimultanea();
</script>

<template>
    <div>
        <slot name="secao-apelido" />

        <slot name="seletor-comissao" />

        <slot name="seletor-reuniao" />
        <div class="card mt-4 p-2">
            <h5 class="card-title">
                Seções do Documento
            </h5>

            <SecaoDocumento v-show="roteiro.abertura.isVisivel" :id="roteiro.abertura.uuid" key="abertura"
                v-model="roteiro.abertura" :ancora="roteiro.abertura.uuid"
                :is-apresentando="roteiro.abertura.uuid === secaoRoteiroEmApresentacao"
                :em-edicao="estadoSecoesRoteiro.get(roteiro.abertura.uuid)?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get(roteiro.abertura.uuid)?.msgEdicao"
                :titulo-editavel="tituloEditavel" @keyup="
                    () =>
                        emit('enviarAtualizacaoCampo', {
                            uuid: roteiro.abertura.uuid,
                            valor: roteiro.abertura.valor,
                        })
                " @apresentar-secao="
                    () =>
                        emit('enviarMensagemAvancarSlide', {
                            uuidSecaoRoteiro: roteiro.abertura.uuid,
                        })
                " @blur="() => emit('enviarTerminoEdicaoCampo')" />

            <SecaoAvulsa :key="roteiro.abertura.uuid"
                v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_ABERTURA]"
                @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                    (secaoAvulsa) =>
                        emit('enviarAtualizacaoSecaoAvulsa', {
                            secao: secaoAvulsa,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ABERTURA,
                        })
                " @nova-secao="
                    (secaoAvulsa) => {
                        emit('novaSecaoAvulsa', {
                            secao: secaoAvulsa,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ABERTURA,
                        });
                    }
                " @remove="
            ({ indiceSecao, uuid }) => {
                emit('exclusaoSecaoAvulsa', {
                    indiceSecao,
                    uuid,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ABERTURA,
                });
            }
        " />

            <slot name="ordem-trabalho" />

            <SecaoDocumento v-if="roteiro.ordemTrabalho" v-show="roteiro.ordemTrabalho.isVisivel"
                :id="roteiro.ordemTrabalho.uuid" v-model="roteiro.ordemTrabalho" :ancora="roteiro.ordemTrabalho?.uuid"
                :is-apresentando="roteiro.ordemTrabalho?.uuid === secaoRoteiroEmApresentacao
                    " :em-edicao="estadoSecoesRoteiro.get(roteiro.ordemTrabalho?.uuid)?.emEdicao
                        " :msg-edicao="estadoSecoesRoteiro.get(roteiro.ordemTrabalho?.uuid)?.msgEdicao
                " :is-loading="processandoInversaoOrdemTrabalho" :titulo-editavel="tituloEditavel" @keyup="
                () =>
                    emit('enviarAtualizacaoCampo', {
                        uuid: roteiro.ordemTrabalho?.uuid ?? '',
                        valor: roteiro.ordemTrabalho?.valor ?? '',
                    })
            " @apresentar-secao="
            () =>
                emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro: roteiro.ordemTrabalho?.uuid ?? '',
                })
        " @blur="() => emit('enviarTerminoEdicaoCampo')" />

            <SecaoDocumento v-show="roteiro.atas.isVisivel" :id="roteiro.atas.uuid" key="atas" v-model="roteiro.atas"
                :ancora="roteiro.atas.uuid" :is-apresentando="roteiro.atas.uuid === secaoRoteiroEmApresentacao"
                :em-edicao="estadoSecoesRoteiro.get(roteiro.atas.uuid)?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get(roteiro.atas.uuid)?.msgEdicao" :titulo-editavel="tituloEditavel"
                @keyup="
                    () =>
                        emit('enviarAtualizacaoCampo', {
                            uuid: roteiro.atas?.uuid,
                            valor: roteiro.atas?.valor,
                        })
                " @apresentar-secao="
                    () =>
                        emit('enviarMensagemAvancarSlide', {
                            uuidSecaoRoteiro: roteiro.atas?.uuid,
                        })
                " @blur="() => emit('enviarTerminoEdicaoCampo')" />

            <SecaoAvulsa :key="roteiro.atas.uuid" v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_ATAS]"
                @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                    (secaoAvulsa) =>
                        emit('enviarAtualizacaoSecaoAvulsa', {
                            secao: secaoAvulsa,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ATAS,
                        })
                " @nova-secao="
                    (secaoAvulsa) => {
                        emit('novaSecaoAvulsa', {
                            secao: secaoAvulsa,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ATAS,
                        });
                    }
                " @remove="
            ({ indiceSecao, uuid }) =>
                emit('exclusaoSecaoAvulsa', {
                    indiceSecao,
                    uuid,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ATAS,
                })
        " />

            <SecaoDocumento v-if="roteiro.expediente" v-show="roteiro.expediente.isVisivel"
                :id="roteiro.expediente.uuid" key="expediente" v-model="roteiro.expediente"
                :ancora="roteiro.expediente.uuid" :is-apresentando="roteiro.expediente.uuid === secaoRoteiroEmApresentacao
                    " :em-edicao="estadoSecoesRoteiro.get(roteiro.expediente.uuid)?.emEdicao" :msg-edicao="estadoSecoesRoteiro.get(roteiro.expediente.uuid)?.msgEdicao
                        " :titulo-editavel="tituloEditavel" @keyup="
                () =>
                    roteiro.expediente
                        ? emit('enviarAtualizacaoCampo', {
                            uuid: roteiro.expediente.uuid,
                            valor: roteiro.expediente.valor,
                        })
                        : null
            " @apresentar-secao="
            () =>
                roteiro.expediente
                    ? emit('enviarMensagemAvancarSlide', {
                        uuidSecaoRoteiro: roteiro.expediente.uuid,
                    })
                    : null
        " @blur="() => emit('enviarTerminoEdicaoCampo')" />

            <SecaoDocumento v-if="roteiro.brevesComunicacoes" v-show="roteiro.brevesComunicacoes.isVisivel"
                :id="roteiro.brevesComunicacoes.uuid" key="brevesComunicacoes" v-model="roteiro.brevesComunicacoes"
                :ancora="roteiro.brevesComunicacoes.uuid" :is-apresentando="roteiro.brevesComunicacoes.uuid === secaoRoteiroEmApresentacao
                    " :em-edicao="estadoSecoesRoteiro.get(roteiro.brevesComunicacoes.uuid)?.emEdicao
                        " :msg-edicao="estadoSecoesRoteiro.get(roteiro.brevesComunicacoes.uuid)?.msgEdicao
                " :titulo-editavel="tituloEditavel" @keyup="
                () =>
                    roteiro.brevesComunicacoes
                        ? emit('enviarAtualizacaoCampo', {
                            uuid: roteiro.brevesComunicacoes.uuid,
                            valor: roteiro.brevesComunicacoes.valor,
                        })
                        : null
            " @apresentar-secao="
            () =>
                roteiro.brevesComunicacoes
                    ? emit('enviarMensagemAvancarSlide', {
                        uuidSecaoRoteiro: roteiro.brevesComunicacoes?.uuid,
                    })
                    : null
        " @blur="() => emit('enviarTerminoEdicaoCampo')" />

            <SecaoAvulsa :key="roteiro.expediente?.uuid ?? roteiro.brevesComunicacoes?.uuid" v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE]
                " @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                    (secaoAvulsa) =>
                        emit('enviarAtualizacaoSecaoAvulsa', {
                            secao: secaoAvulsa,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE,
                        })
                " @nova-secao="
            (secaoAvulsa) => {
                emit('novaSecaoAvulsa', {
                    secao: secaoAvulsa,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE,
                });
            }
        " @remove="
            ({ indiceSecao, uuid }) => {
                emit('exclusaoSecaoAvulsa', {
                    indiceSecao,
                    uuid,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE,
                });
            }
        " />

            <slot name="inversao-pauta" />

            <SecaoDocumento v-if="roteiro.inversaoPauta" v-show="roteiro.inversaoPauta.isVisivel"
                :id="roteiro.inversaoPauta.uuid" key="inversaoPauta" v-model="roteiro.inversaoPauta"
                :ancora="roteiro.inversaoPauta.uuid" :is-apresentando="roteiro.inversaoPauta.uuid === secaoRoteiroEmApresentacao
                    " :em-edicao="estadoSecoesRoteiro.get(roteiro.inversaoPauta.uuid)?.emEdicao
                        " :msg-edicao="estadoSecoesRoteiro.get(roteiro.inversaoPauta.uuid)?.msgEdicao
                " :titulo-editavel="tituloEditavel" :is-loading="processandoInversaoPauta" @keyup="
                () =>
                    emit('enviarAtualizacaoCampo', {
                        uuid: roteiro.inversaoPauta?.uuid ?? '',
                        valor: roteiro.inversaoPauta?.valor ?? '',
                    })
            " @apresentar-secao="
            () =>
                emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro: roteiro.inversaoPauta?.uuid ?? '',
                })
        " @blur="() => emit('enviarTerminoEdicaoCampo')" />

            <SecaoAvulsa v-if="roteiro.inversaoPauta" :key="roteiro.inversaoPauta.uuid" v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA]
                " @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                    (secaoAvulsa) =>
                        emit('enviarAtualizacaoSecaoAvulsa', {
                            secao: secaoAvulsa,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA,
                        })
                " @nova-secao="
            (secaoAvulsa) => {
                emit('novaSecaoAvulsa', {
                    secao: secaoAvulsa,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA,
                });
            }
        " @remove="
            ({ indiceSecao, uuid }) => {
                emit('exclusaoSecaoAvulsa', {
                    indiceSecao,
                    uuid,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA,
                });
            }
        " />

            <SecaoDocumento v-if="roteiro.introducaoOrdemDia" v-show="roteiro.introducaoOrdemDia.isVisivel"
                :id="roteiro.introducaoOrdemDia.uuid" key="introducaoOrdemDia" v-model="roteiro.introducaoOrdemDia"
                :ancora="roteiro.introducaoOrdemDia.uuid" :row="3" :is-apresentando="roteiro.introducaoOrdemDia.uuid === secaoRoteiroEmApresentacao
                    " :em-edicao="estadoSecoesRoteiro.get(roteiro.introducaoOrdemDia.uuid)?.emEdicao
                        " :msg-edicao="estadoSecoesRoteiro.get(roteiro.introducaoOrdemDia.uuid)?.msgEdicao
                " :titulo-editavel="tituloEditavel" @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                () =>
                    emit('enviarAtualizacaoCampo', {
                        uuid: roteiro.introducaoOrdemDia?.uuid ?? '',
                        valor: roteiro.introducaoOrdemDia?.valor ?? '',
                    })
            " @apresentar-secao="
            () =>
                emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro: roteiro.introducaoOrdemDia?.uuid ?? '',
                })
        " />

            <SecaoDocumento v-if="roteiro.extraPauta" v-show="roteiro.extraPauta.isVisivel"
                :id="roteiro.extraPauta.uuid" key="extraPauta" v-model="roteiro.extraPauta"
                :ancora="roteiro.extraPauta.uuid" :row="3" :is-apresentando="roteiro.extraPauta.uuid === secaoRoteiroEmApresentacao
                    " :em-edicao="estadoSecoesRoteiro.get(roteiro.extraPauta.uuid)?.emEdicao
                        " :msg-edicao="estadoSecoesRoteiro.get(roteiro.extraPauta.uuid)?.msgEdicao
                " :titulo-editavel="tituloEditavel" @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                () =>
                    emit('enviarAtualizacaoCampo', {
                        uuid: roteiro.extraPauta?.uuid ?? '',
                        valor: roteiro.extraPauta?.valor ?? '',
                    })
            " @apresentar-secao="
            () =>
                emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro: roteiro.extraPauta?.uuid ?? '',
                })
        " />

            <slot name="ordem-dia" />

            <!-- Seções Pós Ordem do Dia -->
            <SecaoAvulsa :key="`pos-ordem-dia-${roteiro.encerramento.uuid}`" v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_POS_ORDEM_DIA]
                " @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                    (codigo) =>
                        emit('enviarAtualizacaoSecaoAvulsa', {
                            secao: codigo,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_POS_ORDEM_DIA,
                        })
                " @nova-secao="
            (secaoAvulsa) => {
                emit('novaSecaoAvulsa', {
                    secao: secaoAvulsa,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_POS_ORDEM_DIA,
                });
            }
        " @remove="
            ({ indiceSecao, uuid }) => {
                emit('exclusaoSecaoAvulsa', {
                    indiceSecao,
                    uuid,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_POS_ORDEM_DIA,
                });
            }
        " />

            <div v-show="roteiro.encerramento.isVisivel" id="div-secao-encerramento" key="encerramento">
                <slot name="motivo-cancelamento" />

                <SecaoDocumento :id="roteiro.encerramento.uuid" v-model="roteiro.encerramento" :row="3"
                    :is-apresentando="roteiro.encerramento.uuid === secaoRoteiroEmApresentacao
                        " :em-edicao="estadoSecoesRoteiro.get(roteiro.encerramento.uuid)?.emEdicao
                            " :msg-edicao="estadoSecoesRoteiro.get(roteiro.encerramento.uuid)?.msgEdicao
                " :titulo-editavel="tituloEditavel" @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                () =>
                    emit('enviarAtualizacaoCampo', {
                        uuid: roteiro.encerramento.uuid,
                        valor: roteiro.encerramento.valor,
                    })
            " @apresentar-secao="
            () =>
                emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro: roteiro.encerramento.uuid,
                })
        " />
            </div>
            <SecaoAvulsa :key="roteiro.encerramento.uuid" v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO]
                " @blur="() => emit('enviarTerminoEdicaoCampo')" @keyup="
                    (codigo) =>
                        emit('enviarAtualizacaoSecaoAvulsa', {
                            secao: codigo,
                            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO,
                        })
                " @nova-secao="
            (secaoAvulsa) => {
                emit('novaSecaoAvulsa', {
                    secao: secaoAvulsa,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO,
                });
            }
        " @remove="
            ({ indiceSecao, uuid }) => {
                emit('exclusaoSecaoAvulsa', {
                    indiceSecao,
                    uuid,
                    posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO,
                });
            }
        " />
        </div>
    </div>
</template>
