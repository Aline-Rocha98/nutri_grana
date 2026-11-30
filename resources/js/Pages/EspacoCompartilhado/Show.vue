<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { Head, router } from '@inertiajs/vue3';
import AutenticadoLayout from '@/Layouts/AutenticadoLayout.vue';
import ModalNotificacao from '@/Components/ModalNotificacao.vue';
import BotaoAdicionarInline from '@/Components/Ui/BotaoAdicionarInline.vue';
import BotaoIcone from '@/Components/Ui/BotaoIcone.vue';
import CabecalhoSecao from '@/Components/Ui/CabecalhoSecao.vue';
import CampoBusca from '@/Components/Ui/CampoBusca.vue';
import CardIndicador from '@/Components/Ui/CardIndicador.vue';
import CardResumoEspacoCompartilhado from '@/Components/Ui/CardResumoEspacoCompartilhado.vue';
import GrupoSegmentado from '@/Components/Ui/GrupoSegmentado.vue';
import ListaLancamentos from '@/Components/Ui/ListaLancamentos.vue';
import MenuAcoes from '@/Components/Ui/MenuAcoes.vue';
import NavegadorPeriodo from '@/Components/Ui/NavegadorPeriodo.vue';
import PainelInferior from '@/Components/Ui/PainelInferior.vue';
import SecaoRecolhivel from '@/Components/Ui/SecaoRecolhivel.vue';
import CardResumoMembro from '@/Components/EspacoCompartilhado/CardResumoMembro.vue';
import ConviteMembroModal from '@/Components/EspacoCompartilhado/ConviteMembroModal.vue';
import ExclusaoLancamentoCompartilhadoModal from '@/Components/EspacoCompartilhado/ExclusaoLancamentoCompartilhadoModal.vue';
import FluxoBaixaLancamentoCompartilhado from '@/Components/EspacoCompartilhado/FluxoBaixaLancamentoCompartilhado.vue';
import FormularioEspacoCompartilhadoModal from '@/Components/EspacoCompartilhado/FormularioEspacoCompartilhadoModal.vue';
import FormularioLancamentoCompartilhadoModal from '@/Components/EspacoCompartilhado/FormularioLancamentoCompartilhadoModal.vue';
import HistoricoAtividadesEspaco from '@/Components/EspacoCompartilhado/HistoricoAtividadesEspaco.vue';
import ListaMembrosEspaco from '@/Components/EspacoCompartilhado/ListaMembrosEspaco.vue';
import {
    iconeStatusLancamentoCompartilhado,
    varianteStatusLancamentoCompartilhado,
} from '@/Helpers/espacoCompartilhado';
import { formatarDataDiaMes, navegarMes, nomeDoMes } from '@/Helpers/periodo';
import { estiloDaVariante } from '@/Helpers/varianteCor';

const ATRASO_BUSCA_EM_MS = 400;
const ABA_LANCAMENTOS = 'lancamentos';
const ABA_MEMBROS = 'membros';
const ABA_HISTORICO = 'historico';

const OPCOES_STATUS = [
    { valor: null, rotulo: 'Todos' },
    { valor: 'pendente', rotulo: 'Pendentes', variante: 'amber' },
    { valor: 'pago', rotulo: 'Pagos' },
];

const props = defineProps({
    espaco: { type: Object, required: true },
    ano: { type: Number, required: true },
    mes: { type: Number, required: true },
    filtros: { type: Object, default: () => ({}) },
    lancamentos: { type: Array, default: () => [] },
    resumo: { type: Object, default: () => ({}) },
    membros: { type: Array, default: () => [] },
    usuarioEhAdministrador: { type: Boolean, default: false },
    convitesPendentes: { type: Array, default: () => [] },
    historico: { type: Array, default: undefined },
    dadosLancamentoPessoal: { type: Object, default: undefined },
    frequencias: { type: Array, default: () => [] },
    urls: { type: Object, required: true },
});

const abaAtiva = ref(ABA_LANCAMENTOS);
const fluxoBaixa = ref(null);
const formularioLancamentoAberto = ref(false);
const lancamentoEmEdicao = ref(null);
const lancamentoParaExcluir = ref(null);
const modalConviteAberto = ref(false);
const modalRenomearAberto = ref(false);
const membroParaRemover = ref(null);
const confirmacaoSairAberta = ref(false);
const confirmacaoArquivarAberta = ref(false);
const processandoAcaoDoEspaco = ref(false);
const termoBusca = ref(props.filtros.busca ?? '');
const buscaAberta = ref(Boolean(props.filtros.busca));
const painelFiltrosAberto = ref(false);
const filtroAbaRascunho = ref(ABA_LANCAMENTOS);
const filtroStatusRascunho = ref(props.filtros.status ?? null);
const secaoMembrosAberta = ref(false);
let temporizadorBusca = null;

const rotuloPeriodo = computed(() => `${nomeDoMes(props.mes)} ${props.ano}`);

const opcoesAba = computed(() => [
    { valor: ABA_LANCAMENTOS, rotulo: 'Lançamentos', icone: 'receipt_long', contador: props.lancamentos.length },
    { valor: ABA_MEMBROS, rotulo: 'Membros', icone: 'group', contador: props.membros.length },
    { valor: ABA_HISTORICO, rotulo: 'Histórico', icone: 'history' },
]);

const rotuloAbaAtiva = computed(() => {
    const opcao = opcoesAba.value.find((item) => item.valor === abaAtiva.value);
    if (!opcao) {
        return '';
    }

    if (opcao.contador === undefined || opcao.contador === null) {
        return opcao.rotulo;
    }

    return `${opcao.rotulo} (${opcao.contador})`;
});

const historicoCarregado = computed(() => (Array.isArray(props.historico) ? props.historico : null));

const possuiFiltrosAvancados = computed(() => Boolean(props.filtros.status) || abaAtiva.value !== ABA_LANCAMENTOS);

const quantidadeResultadosFiltro = computed(() => {
    if (filtroStatusRascunho.value === 'pago') {
        return Number(props.resumo.quantidade_pagos ?? 0);
    }

    if (filtroStatusRascunho.value === 'pendente') {
        return Number(props.resumo.quantidade_a_vencer ?? 0) + Number(props.resumo.quantidade_vencidos ?? 0);
    }

    return Number(props.resumo.quantidade_total ?? 0);
});

const rotuloBotaoFiltro = computed(() => {
    if (filtroAbaRascunho.value === ABA_MEMBROS) {
        const quantidade = props.membros.length;
        return quantidade === 1 ? 'Ver 1 membro' : `Ver ${quantidade} membros`;
    }

    if (filtroAbaRascunho.value === ABA_HISTORICO) {
        return 'Ver histórico';
    }

    const quantidade = quantidadeResultadosFiltro.value;
    return quantidade === 1 ? 'Ver 1 lançamento' : `Ver ${quantidade} lançamentos`;
});

const lancamentosExibidos = computed(() => props.lancamentos.map((lancamento) => {
    const nomeResponsavel = lancamento.responsavel?.nome ?? 'Sem responsável';
    const dataVencimento = formatarDataDiaMes(
        lancamento.data_vencimento_formatada || lancamento.data_vencimento,
    );
    const dataPagamento = formatarDataDiaMes(
        lancamento.data_pagamento_formatada || lancamento.data_pagamento,
    );

    return {
        chave: lancamento.id,
        original: lancamento,
        descricao: lancamento.descricao,
        subtitulo: [
            dataVencimento,
            nomeResponsavel,
            lancamento.esta_pago && dataPagamento ? `pago em ${dataPagamento}` : null,
        ].filter(Boolean).join(' · '),
        subtituloMono: true,
        valor: lancamento.valor,
        icone: lancamento.categoria_icone || 'group',
        cor: lancamento.categoria_cor || estiloDaVariante('sky').hex,
        etiqueta: lancamento.eh_recorrente ? 'Recorrente' : '',
        etiquetaIcone: lancamento.eh_recorrente ? 'autorenew' : '',
        badgeTexto: lancamento.status_rotulo ?? '',
        badgeVariante: varianteStatusLancamentoCompartilhado(lancamento),
        badgeIcone: iconeStatusLancamentoCompartilhado(lancamento),
        badgeNaDescricao: false,
        negativo: true,
    };
}));

const mensagemListaVazia = computed(() => {
    if (props.filtros.busca || props.filtros.status) {
        return 'Nenhum lançamento encontrado com os filtros aplicados.';
    }

    return `Nenhum lançamento compartilhado em ${rotuloPeriodo.value}.`;
});

watch(termoBusca, (termo) => {
    clearTimeout(temporizadorBusca);
    temporizadorBusca = setTimeout(() => aplicarFiltros({ busca: termo || null }), ATRASO_BUSCA_EM_MS);
});

onBeforeUnmount(() => clearTimeout(temporizadorBusca));
function opcoesAcoesLancamentoCompartilhado(lancamento) {
    const opcoes = [];

    if (lancamento.status === 'pendente') {
        opcoes.push({ id: 'baixa', rotulo: 'Marcar como pago', icone: 'check_circle' });
    }

    if (lancamento.esta_pago && lancamento.eh_responsavel_usuario_atual) {
        opcoes.push({ id: 'estornar', rotulo: 'Estornar baixa', icone: 'undo' });
    }

    if (lancamento.pode_editar && lancamento.status === 'pendente') {
        opcoes.push({ id: 'editar', rotulo: 'Editar', icone: 'edit' });
    }

    if (lancamento.pode_excluir && !lancamento.esta_pago) {
        opcoes.push({ id: 'excluir', rotulo: 'Excluir', icone: 'delete', perigo: true });
    }

    return opcoes;
}

function executarAcaoLancamentoCompartilhado(opcao, lancamento) {
    if (opcao.id === 'baixa') {
        darBaixaNoLancamento(lancamento);
        return;
    }

    if (opcao.id === 'estornar') {
        estornarBaixaDoLancamento(lancamento);
        return;
    }

    if (opcao.id === 'editar') {
        abrirEdicaoDoLancamento(lancamento);
        return;
    }

    if (opcao.id === 'excluir') {
        lancamentoParaExcluir.value = lancamento;
    }
}

const mensagemRemoverMembro = computed(() => (membroParaRemover.value
    ? `${membroParaRemover.value.nome} deixará de ver os lançamentos deste espaço. Os lançamentos sob responsabilidade dele continuam no histórico.`
    : ''));

const mensagemSairDoEspaco = computed(
    () => `Você deixará de ver os lançamentos de "${props.espaco.nome}". Para voltar, será preciso um novo convite.`,
);

const mensagemArquivarEspaco = computed(
    () => `"${props.espaco.nome}" ficará oculto para todos os membros. Os lançamentos continuam guardados.`,
);

function montarParametrosDeFiltro(alteracoes = {}) {
    const filtrosAtuais = {
        status: props.filtros.status ?? null,
        busca: termoBusca.value || null,
        ...alteracoes,
    };

    return Object.fromEntries(Object.entries(filtrosAtuais).filter(([, valor]) => valor !== null && valor !== ''));
}

function visitarPeriodo(ano, mes, alteracoesDeFiltro = {}) {
    router.get(`${props.urls.base}/${ano}/${mes}`, montarParametrosDeFiltro(alteracoesDeFiltro), {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

function abrirMesAdjacente(deslocamento) {
    const periodo = navegarMes(props.ano, props.mes, deslocamento);
    visitarPeriodo(periodo.ano, periodo.mes);
}

function aplicarFiltros(alteracoes) {
    visitarPeriodo(props.ano, props.mes, alteracoes);
}

function filtrarPorStatus(status) {
    aplicarFiltros({ status });
}

function alternarBuscaMobile() {
    buscaAberta.value = !buscaAberta.value;

    if (!buscaAberta.value && termoBusca.value) {
        termoBusca.value = '';
        aplicarFiltros({ busca: null });
    }
}

function abrirPainelFiltros() {
    filtroAbaRascunho.value = abaAtiva.value;
    filtroStatusRascunho.value = props.filtros.status ?? null;
    painelFiltrosAberto.value = true;
}

function fecharPainelFiltros() {
    painelFiltrosAberto.value = false;
}

function aplicarFiltrosDoPainel() {
    const abaSelecionada = filtroAbaRascunho.value;
    selecionarAba(abaSelecionada);

    if (abaSelecionada === ABA_LANCAMENTOS) {
        aplicarFiltros({ status: filtroStatusRascunho.value });
    }

    fecharPainelFiltros();
}

function selecionarAba(aba) {
    abaAtiva.value = aba;

    if (aba === ABA_HISTORICO) {
        router.reload({ only: ['historico'] });
    }
}

function abrirNovoLancamento() {
    lancamentoEmEdicao.value = null;
    formularioLancamentoAberto.value = true;
}

function abrirEdicaoDoLancamento(lancamento) {
    lancamentoEmEdicao.value = lancamento;
    formularioLancamentoAberto.value = true;
}

function fecharFormularioLancamento() {
    formularioLancamentoAberto.value = false;
    lancamentoEmEdicao.value = null;
}

function darBaixaNoLancamento(lancamento) {
    fluxoBaixa.value?.iniciarBaixaDoLancamento(lancamento);
}

function estornarBaixaDoLancamento(lancamento) {
    fluxoBaixa.value?.iniciarEstornoDaBaixa(lancamento);
}

function executarAcaoDoEspaco(metodo, url, aoFinalizar) {
    if (processandoAcaoDoEspaco.value) {
        return;
    }

    processandoAcaoDoEspaco.value = true;

    router.visit(url, {
        method: metodo,
        preserveScroll: true,
        onFinish: () => {
            processandoAcaoDoEspaco.value = false;
            aoFinalizar();
        },
    });
}

function confirmarRemocaoDoMembro() {
    if (!membroParaRemover.value) {
        return;
    }

    executarAcaoDoEspaco('delete', membroParaRemover.value.url_remover, () => {
        membroParaRemover.value = null;
    });
}

function confirmarSaidaDoEspaco() {
    executarAcaoDoEspaco('post', props.espaco.url_sair, () => {
        confirmacaoSairAberta.value = false;
    });
}

function confirmarArquivamentoDoEspaco() {
    executarAcaoDoEspaco('patch', props.espaco.url_arquivar, () => {
        confirmacaoArquivarAberta.value = false;
    });
}
</script>

<template>
    <Head :title="`${espaco.nome} · ${rotuloPeriodo}`" />

    <AutenticadoLayout titulo="Compartilhados">
        <div class="space-y-6 p-6 lg:p-8">
            <CabecalhoSecao
                tamanho="pagina"
                icone="group"
                :titulo="espaco.nome"
                subtitulo="Somente lançamentos deste espaço aparecem aqui. Seus dados pessoais continuam privados."
            >
                <template #acoes>
                    <BotaoAdicionarInline
                        v-if="usuarioEhAdministrador"
                        rotulo="Convidar"
                        icone="person_add"
                        @click="modalConviteAberto = true"
                    />
                    <BotaoAdicionarInline rotulo="Novo lançamento" @click="abrirNovoLancamento" />
                    <BotaoIcone
                        v-if="usuarioEhAdministrador"
                        icone="edit"
                        rotulo="Renomear espaço"
                        @click="modalRenomearAberto = true"
                    />
                    <BotaoIcone
                        v-if="usuarioEhAdministrador"
                        icone="archive"
                        rotulo="Arquivar espaço"
                        @click="confirmacaoArquivarAberta = true"
                    />
                    <BotaoIcone icone="logout" rotulo="Sair do espaço" variante="perigo" @click="confirmacaoSairAberta = true" />
                </template>
            </CabecalhoSecao>

            <CardResumoEspacoCompartilhado
                class="lg:hidden"
                :total="resumo.total ?? '0,00'"
                :pago="resumo.pago ?? '0,00'"
                :a-vencer="resumo.a_vencer ?? '0,00'"
                :vencido="resumo.vencido ?? '0,00'"
                :quantidade-total="Number(resumo.quantidade_total ?? 0)"
                :quantidade-pagos="Number(resumo.quantidade_pagos ?? 0)"
                :quantidade-a-vencer="Number(resumo.quantidade_a_vencer ?? 0)"
                :quantidade-vencidos="Number(resumo.quantidade_vencidos ?? 0)"
                :percentual-pago="Number(resumo.percentual_pago ?? 0)"
            />

            <div class="hidden gap-4 lg:grid lg:grid-cols-4">
                <CardIndicador
                    rotulo="Total do mês"
                    :valor="resumo.total"
                    :descricao="`${resumo.quantidade_total ?? 0} lançamento(s)`"
                    icone="receipt_long"
                    variante="zinc"
                />
                <CardIndicador
                    rotulo="Pago"
                    :valor="resumo.pago"
                    :descricao="`${resumo.quantidade_pagos ?? 0} pago(s)`"
                    :percentual="resumo.percentual_pago ?? 0"
                    rotulo-percentual="quitado"
                    icone="check_circle"
                    destacado
                />
                <CardIndicador
                    rotulo="A vencer"
                    :valor="resumo.a_vencer"
                    :descricao="`${resumo.quantidade_a_vencer ?? 0} pendente(s)`"
                    icone="schedule"
                    variante="amber"
                />
                <CardIndicador
                    rotulo="Vencido"
                    :valor="resumo.vencido"
                    :descricao="`${resumo.quantidade_vencidos ?? 0} em atraso`"
                    icone="error"
                    variante="red"
                />
            </div>

            <div v-if="resumo.por_membro?.length" class="space-y-4">
                <SecaoRecolhivel
                    v-model:aberto="secaoMembrosAberta"
                    class="lg:hidden"
                    titulo="Membros"
                    icone="group"
                    :contador="resumo.por_membro.length"
                >
                    <div class="grid grid-cols-1 gap-4">
                        <CardResumoMembro
                            v-for="resumoDoMembro in resumo.por_membro"
                            :key="resumoDoMembro.id_usuario ?? 'sem-responsavel'"
                            :resumo="resumoDoMembro"
                        />
                    </div>
                </SecaoRecolhivel>

                <div class="hidden space-y-4 lg:block">
                    <CabecalhoSecao titulo="Membros" icone="group" />
                    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        <CardResumoMembro
                            v-for="resumoDoMembro in resumo.por_membro"
                            :key="resumoDoMembro.id_usuario ?? 'sem-responsavel'"
                            :resumo="resumoDoMembro"
                        />
                    </div>
                </div>
            </div>

            <section class="ng-card overflow-hidden rounded-2xl">
                <div class="space-y-4 border-b border-ng-line p-4 sm:p-5">
                    <div class="hidden flex-wrap items-center justify-between gap-3 lg:flex">
                        <GrupoSegmentado
                            :model-value="abaAtiva"
                            :opcoes="opcoesAba"
                            rotulo="Seções do espaço"
                            @update:model-value="selecionarAba"
                        />
                        <NavegadorPeriodo
                            v-if="abaAtiva === 'lancamentos'"
                            :rotulo="rotuloPeriodo"
                            rotulo-anterior="Mês anterior"
                            rotulo-proximo="Próximo mês"
                            @anterior="abrirMesAdjacente(-1)"
                            @proximo="abrirMesAdjacente(1)"
                        />
                    </div>

                    <div class="space-y-3 lg:hidden">
                        <div class="flex items-center gap-2">
                            <div class="min-w-0 flex-1">
                                <NavegadorPeriodo
                                    v-if="abaAtiva === 'lancamentos'"
                                    class="!w-full"
                                    :rotulo="rotuloPeriodo"
                                    rotulo-anterior="Mês anterior"
                                    rotulo-proximo="Próximo mês"
                                    @anterior="abrirMesAdjacente(-1)"
                                    @proximo="abrirMesAdjacente(1)"
                                />
                                <p v-else class="truncate text-sm font-semibold text-ng-ink">
                                    {{ rotuloAbaAtiva }}
                                </p>
                            </div>
                            <button
                                v-if="abaAtiva === 'lancamentos'"
                                type="button"
                                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition"
                                :class="buscaAberta
                                    ? 'border-ng-brand text-ng-brand'
                                    : 'border-ng-line-strong text-ng-ink-muted hover:border-ng-brand hover:text-ng-brand'"
                                :aria-label="buscaAberta ? 'Fechar busca' : 'Abrir busca'"
                                :aria-expanded="buscaAberta"
                                @click="alternarBuscaMobile"
                            >
                                <span class="material-symbols-outlined text-[20px]">search</span>
                            </button>
                            <button
                                type="button"
                                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition"
                                :class="possuiFiltrosAvancados || painelFiltrosAberto
                                    ? 'border-ng-brand text-ng-brand'
                                    : 'border-ng-line-strong text-ng-ink-muted hover:border-ng-brand hover:text-ng-brand'"
                                aria-label="Filtrar"
                                :aria-expanded="painelFiltrosAberto"
                                @click="abrirPainelFiltros"
                            >
                                <span class="material-symbols-outlined text-[20px]">tune</span>
                            </button>
                        </div>

                        <CampoBusca
                            v-if="abaAtiva === 'lancamentos' && buscaAberta"
                            v-model="termoBusca"
                            class="w-full [&_input]:border-ng-brand"
                            placeholder="Buscar descrição, responsável ou categoria..."
                            exibir-limpar
                            autofocus
                        />
                    </div>

                    <div
                        v-if="abaAtiva === 'lancamentos'"
                        class="hidden gap-3 lg:flex lg:flex-row lg:items-center"
                    >
                        <CampoBusca
                            v-model="termoBusca"
                            class="w-full flex-1"
                            placeholder="Buscar por descrição, responsável ou categoria..."
                        />
                        <GrupoSegmentado
                            class="w-full lg:w-auto"
                            :model-value="filtros.status"
                            :opcoes="OPCOES_STATUS"
                            rotulo="Filtrar por status"
                            separado
                            @update:model-value="filtrarPorStatus"
                        />
                    </div>
                </div>

                <ListaLancamentos
                    v-if="abaAtiva === 'lancamentos'"
                    :itens="lancamentosExibidos"
                    :mensagem-vazia="mensagemListaVazia"
                    sem-moldura
                >
                    <template #acoes="{ item }">
                        <div class="hidden items-center lg:flex">
                            <BotaoIcone
                                v-if="item.original.status === 'pendente'"
                                icone="check_circle"
                                rotulo="Marcar como pago"
                                @click="darBaixaNoLancamento(item.original)"
                            />
                            <BotaoIcone
                                v-if="item.original.esta_pago && item.original.eh_responsavel_usuario_atual"
                                icone="undo"
                                rotulo="Estornar baixa"
                                @click="estornarBaixaDoLancamento(item.original)"
                            />
                            <BotaoIcone
                                v-if="item.original.pode_editar && item.original.status === 'pendente'"
                                icone="edit"
                                rotulo="Editar"
                                @click="abrirEdicaoDoLancamento(item.original)"
                            />
                            <BotaoIcone
                                v-if="item.original.pode_excluir && !item.original.esta_pago"
                                icone="delete"
                                rotulo="Excluir"
                                variante="perigo"
                                @click="lancamentoParaExcluir = item.original"
                            />
                        </div>
                        <MenuAcoes
                            v-if="opcoesAcoesLancamentoCompartilhado(item.original).length"
                            class="lg:hidden"
                            :opcoes="opcoesAcoesLancamentoCompartilhado(item.original)"
                            @selecionar="executarAcaoLancamentoCompartilhado($event, item.original)"
                        />
                    </template>
                </ListaLancamentos>

                <ListaMembrosEspaco
                    v-else-if="abaAtiva === 'membros'"
                    :membros="membros"
                    :pode-gerenciar="usuarioEhAdministrador"
                    @remover="membroParaRemover = $event"
                />

                <HistoricoAtividadesEspaco v-else :atividades="historicoCarregado" />
            </section>
        </div>

        <PainelInferior
            :aberto="painelFiltrosAberto"
            titulo="Filtrar"
            @fechar="fecharPainelFiltros"
        >
            <div class="space-y-5">
                <div class="space-y-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Seção</p>
                    <GrupoSegmentado
                        v-model="filtroAbaRascunho"
                        :opcoes="opcoesAba"
                        rotulo="Seção do espaço"
                        empilhado
                    />
                </div>

                <div v-if="filtroAbaRascunho === 'lancamentos'" class="space-y-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Status</p>
                    <GrupoSegmentado
                        v-model="filtroStatusRascunho"
                        :opcoes="OPCOES_STATUS"
                        rotulo="Status"
                        expandido
                    />
                </div>
            </div>

            <template #rodape>
                <button
                    type="button"
                    class="ng-btn-primary w-full rounded-full py-3 text-sm normal-case tracking-normal"
                    @click="aplicarFiltrosDoPainel"
                >
                    {{ rotuloBotaoFiltro }}
                </button>
            </template>
        </PainelInferior>

        <FormularioLancamentoCompartilhadoModal
            :aberto="formularioLancamentoAberto"
            :lancamento="lancamentoEmEdicao"
            :membros="membros"
            :frequencias="frequencias"
            :ano="ano"
            :mes="mes"
            :url-criar="urls.criarLancamento"
            @fechar="fecharFormularioLancamento"
        />

        <ExclusaoLancamentoCompartilhadoModal
            :aberto="Boolean(lancamentoParaExcluir)"
            :lancamento="lancamentoParaExcluir"
            @fechar="lancamentoParaExcluir = null"
        />

        <FluxoBaixaLancamentoCompartilhado ref="fluxoBaixa" :nome-espaco="espaco.nome" :ano="ano" :mes="mes" />

        <ConviteMembroModal
            v-if="usuarioEhAdministrador"
            :aberto="modalConviteAberto"
            :url-enviar-convite="urls.enviarConvite"
            :convites-pendentes="convitesPendentes"
            @fechar="modalConviteAberto = false"
        />

        <FormularioEspacoCompartilhadoModal
            :aberto="modalRenomearAberto"
            :espaco="espaco"
            @fechar="modalRenomearAberto = false"
        />

        <ModalNotificacao
            :aberto="Boolean(membroParaRemover)"
            titulo="Remover membro"
            :mensagem="mensagemRemoverMembro"
            texto-confirmar="Remover"
            perigo
            :processando="processandoAcaoDoEspaco"
            @confirmar="confirmarRemocaoDoMembro"
            @cancelar="membroParaRemover = null"
        />

        <ModalNotificacao
            :aberto="confirmacaoSairAberta"
            titulo="Sair do espaço"
            :mensagem="mensagemSairDoEspaco"
            texto-confirmar="Sair"
            perigo
            :processando="processandoAcaoDoEspaco"
            @confirmar="confirmarSaidaDoEspaco"
            @cancelar="confirmacaoSairAberta = false"
        />

        <ModalNotificacao
            :aberto="confirmacaoArquivarAberta"
            titulo="Arquivar espaço"
            :mensagem="mensagemArquivarEspaco"
            texto-confirmar="Arquivar"
            perigo
            :processando="processandoAcaoDoEspaco"
            @confirmar="confirmarArquivamentoDoEspaco"
            @cancelar="confirmacaoArquivarAberta = false"
        />
    </AutenticadoLayout>
</template>
