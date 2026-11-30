<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { Head, router, usePage } from '@inertiajs/vue3';
import AutenticadoLayout from '@/Layouts/AutenticadoLayout.vue';
import ModalNotificacao from '@/Components/ModalNotificacao.vue';
import BotaoAdicionarInline from '@/Components/Ui/BotaoAdicionarInline.vue';
import BotaoIcone from '@/Components/Ui/BotaoIcone.vue';
import CabecalhoSecao from '@/Components/Ui/CabecalhoSecao.vue';
import CampoBusca from '@/Components/Ui/CampoBusca.vue';
import CardIndicador from '@/Components/Ui/CardIndicador.vue';
import CardResumoFinanceiroMes from '@/Components/Ui/CardResumoFinanceiroMes.vue';
import AvisoInformativo from '@/Components/Formulario/AvisoInformativo.vue';
import GrupoSegmentado from '@/Components/Ui/GrupoSegmentado.vue';
import ListaLancamentos from '@/Components/Ui/ListaLancamentos.vue';
import MenuAcoes from '@/Components/Ui/MenuAcoes.vue';
import NavegadorPeriodo from '@/Components/Ui/NavegadorPeriodo.vue';
import Paginacao from '@/Components/Ui/Paginacao.vue';
import PainelInferior from '@/Components/Ui/PainelInferior.vue';
import FormularioLancamentoModal from '@/Components/Lancamento/FormularioLancamentoModal.vue';
import ConfirmarReceitaModal from '@/Pages/Lancamento/ConfirmarReceitaModal.vue';
import { varianteSituacaoLancamento } from '@/Helpers/badge';
import { formatarNumeroParaMoeda } from '@/Helpers/mascaraMoeda';
import { formatarDataDiaMes, navegarMes, nomeDoMes } from '@/Helpers/periodo';
import { estiloDaVariante } from '@/Helpers/varianteCor';

const ATRASO_BUSCA_EM_MS = 400;
const CAMPOS_SOMENTE_FILTRO = ['status', 'busca'];

const ICONE_PADRAO_POR_TIPO = {
    receita: { icone: 'attach_money', variante: 'brand' },
    despesa: { icone: 'shopping_bag', variante: 'red' },
};

const OPCOES_STATUS = [
    { valor: null, rotulo: 'Todos os status' },
    { valor: 'efetivados', rotulo: 'Efetivados' },
    { valor: 'pendentes', rotulo: 'Pendentes' },
];

const OPCOES_STATUS_MOBILE = [
    { valor: null, rotulo: 'Todos' },
    { valor: 'efetivados', rotulo: 'Efetivados' },
    { valor: 'pendentes', rotulo: 'Pendentes' },
];

const props = defineProps({
    ano: { type: Number, required: true },
    mes: { type: Number, required: true },
    lancamentos: { type: Object, default: () => ({ data: [], links: [], meta: {} }) },
    totais: { type: Object, default: () => ({}) },
    contadoresPorTipo: { type: Object, default: () => ({ todos: 0, receitas: 0, despesas: 0 }) },
    filtros: { type: Object, default: () => ({}) },
    contasBancarias: { type: Array, default: () => [] },
    cartoesCredito: { type: Array, default: () => [] },
    categorias: { type: Array, default: () => [] },
    situacoes: { type: Array, default: () => [] },
    frequencias: { type: Array, default: () => [] },
    urlCriar: { type: String, required: true },
    urlBase: { type: String, required: true },
});

const pagina = usePage();
const modalAberto = ref(false);
const lancamentoEmEdicao = ref(null);
const modalConfirmacaoAberto = ref(false);
const lancamentoParaConfirmar = ref(null);
const modalExclusaoAberto = ref(false);
const lancamentoParaExcluir = ref(null);
const excluindo = ref(false);
const termoBusca = ref(props.filtros.busca ?? '');
const buscaAberta = ref(Boolean(props.filtros.busca));
const painelFiltrosAberto = ref(false);
const filtroTipoRascunho = ref(props.filtros.tipo ?? null);
const filtroStatusRascunho = ref(props.filtros.status ?? null);
let temporizadorBusca = null;

const rotuloPeriodo = computed(() => `${nomeDoMes(props.mes)} ${props.ano}`);
const lista = computed(() => props.lancamentos?.data ?? []);
const links = computed(() => props.lancamentos?.links ?? []);
const possuiFiltrosAtivos = computed(() => Boolean(props.filtros.tipo || props.filtros.status || props.filtros.busca));

watch(
    () => pagina.props.errors,
    (erros) => {
        const camposComErro = Object.keys(erros ?? {});

        if (camposComErro.length === 0 || camposComErro.every((campo) => CAMPOS_SOMENTE_FILTRO.includes(campo))) {
            return;
        }

        if (erros.valor_recebido || erros.data_recebimento) {
            modalConfirmacaoAberto.value = true;
            return;
        }

        modalAberto.value = true;
    },
    { deep: true, immediate: true },
);

watch(termoBusca, (termo) => {
    clearTimeout(temporizadorBusca);
    temporizadorBusca = setTimeout(() => aplicarFiltros({ busca: termo }), ATRASO_BUSCA_EM_MS);
});

onBeforeUnmount(() => clearTimeout(temporizadorBusca));

const opcoesTipo = computed(() => [
    { valor: null, rotulo: 'Todos', contador: props.contadoresPorTipo.todos },
    { valor: 'receita', rotulo: 'Receitas', contador: props.contadoresPorTipo.receitas },
    { valor: 'despesa', rotulo: 'Despesas', contador: props.contadoresPorTipo.despesas, variante: 'red' },
]);

const saldoPositivo = computed(() => Number(props.totais.saldo ?? 0) >= 0);

const possuiFiltrosAvancados = computed(() => Boolean(props.filtros.tipo || props.filtros.status));

const quantidadeResultadosFiltro = computed(() => {
    if (filtroTipoRascunho.value === 'receita') {
        return props.contadoresPorTipo.receitas ?? 0;
    }

    if (filtroTipoRascunho.value === 'despesa') {
        return props.contadoresPorTipo.despesas ?? 0;
    }

    return props.contadoresPorTipo.todos ?? 0;
});

const rotuloBotaoFiltro = computed(() => {
    const quantidade = quantidadeResultadosFiltro.value;
    return quantidade === 1 ? 'Ver 1 lançamento' : `Ver ${quantidade} lançamentos`;
});

function alternarBuscaMobile() {
    buscaAberta.value = !buscaAberta.value;

    if (!buscaAberta.value && termoBusca.value) {
        termoBusca.value = '';
        aplicarFiltros({ busca: null });
    }
}

function abrirPainelFiltros() {
    filtroTipoRascunho.value = props.filtros.tipo ?? null;
    filtroStatusRascunho.value = props.filtros.status ?? null;
    painelFiltrosAberto.value = true;
}

function fecharPainelFiltros() {
    painelFiltrosAberto.value = false;
}

function aplicarFiltrosDoPainel() {
    aplicarFiltros({
        tipo: filtroTipoRascunho.value,
        status: filtroStatusRascunho.value,
    });
    fecharPainelFiltros();
}

const lancamentosExibidos = computed(() =>
    lista.value.map((lancamento) => {
        const iconePadrao = ICONE_PADRAO_POR_TIPO[lancamento.tipo] ?? ICONE_PADRAO_POR_TIPO.despesa;
        const ehCompartilhado = lancamento.origem === 'compartilhado';

        return {
            chave: `${lancamento.origem ?? 'pessoal'}-${lancamento.id_referencia ?? lancamento.id}`,
            original: lancamento,
            descricao: lancamento.descricao,
            subtitulo: [
                formatarDataDiaMes(lancamento.data_vencimento_formatada || lancamento.data_vencimento),
                lancamento.categoria_nome,
                ehCompartilhado ? lancamento.nome_espaco : null,
                lancamento.conta_bancaria_nome ?? lancamento.cartao_credito_nome,
            ].filter(Boolean).join(' · '),
            subtituloMono: true,
            valor: lancamento.valor,
            icone: lancamento.categoria_icone ?? iconePadrao.icone,
            cor: lancamento.categoria_cor ?? estiloDaVariante(iconePadrao.variante).hex,
            ...montarEtiquetaDoLancamento(lancamento),
            badgeTexto: lancamento.situacao_rotulo
                || (lancamento.esta_efetivado ? 'Efetivado' : 'Previsto'),
            badgeVariante: varianteSituacaoLancamento(lancamento.situacao),
            badgeIcone: lancamento.esta_efetivado ? 'check_circle' : 'schedule',
            badgeNaDescricao: false,
            positivo: lancamento.tipo === 'receita',
            negativo: lancamento.tipo === 'despesa',
        };
    }),
);

function montarEtiquetaDoLancamento(lancamento) {
    if (lancamento.origem === 'compartilhado') {
        return { etiqueta: lancamento.origem_rotulo || 'Compartilhado', etiquetaIcone: 'group' };
    }

    if (lancamento.eh_parcelado) {
        return { etiqueta: `${lancamento.parcela_atual}/${lancamento.total_parcelas}`, etiquetaIcone: 'repeat' };
    }

    if (lancamento.eh_recorrente) {
        return { etiqueta: 'Recorrente', etiquetaIcone: 'autorenew' };
    }

    return { etiqueta: '', etiquetaIcone: '' };
}

function ehLancamentoCompartilhado(lancamento) {
    return lancamento.origem === 'compartilhado';
}

function abrirEspacoDoLancamento(lancamento) {
    if (lancamento.url_espaco) {
        router.visit(lancamento.url_espaco);
    }
}

function montarParametrosDeFiltro(alteracoes = {}) {
    const filtrosAtuais = {
        tipo: props.filtros.tipo ?? null,
        status: props.filtros.status ?? null,
        busca: termoBusca.value || null,
        ...alteracoes,
    };

    return Object.fromEntries(Object.entries(filtrosAtuais).filter(([, valor]) => valor !== null && valor !== ''));
}

function visitarPeriodo(ano, mes, alteracoesDeFiltro = {}) {
    router.get(`${props.urlBase}/${ano}/${mes}`, montarParametrosDeFiltro(alteracoesDeFiltro), {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

function aplicarFiltros(alteracoes) {
    visitarPeriodo(props.ano, props.mes, alteracoes);
}

function filtrarPorTipo(tipo) {
    aplicarFiltros({ tipo });
}

function filtrarPorStatus(status) {
    aplicarFiltros({ status });
}

function abrirMesAdjacente(deslocamento) {
    const periodo = navegarMes(props.ano, props.mes, deslocamento);
    visitarPeriodo(periodo.ano, periodo.mes);
}

function irParaPagina(url) {
    router.get(url, {}, { preserveState: true, preserveScroll: true });
}

function abrirCriar() {
    lancamentoEmEdicao.value = null;
    modalAberto.value = true;
}

function ehReceitaPrevistaDeRenda(lancamento) {
    return lancamento.eh_renda && lancamento.situacao === 'previsto';
}

function abrirEditar(lancamento) {
    if (ehReceitaPrevistaDeRenda(lancamento)) {
        lancamentoParaConfirmar.value = lancamento;
        modalConfirmacaoAberto.value = true;
        return;
    }

    lancamentoEmEdicao.value = lancamento;
    modalAberto.value = true;
}

function fecharModal() {
    modalAberto.value = false;
    lancamentoEmEdicao.value = null;
}

function fecharConfirmacao() {
    modalConfirmacaoAberto.value = false;
    lancamentoParaConfirmar.value = null;
}

function podeAlternarSituacao(lancamento) {
    return !lancamento.eh_renda || ehReceitaPrevistaDeRenda(lancamento);
}

function rotuloAlternarSituacao(lancamento) {
    if (lancamento.eh_renda) {
        return 'Confirmar receita';
    }

    return lancamento.situacao === 'pago' ? 'Marcar como pendente' : 'Marcar como pago';
}

function opcoesAcoesLancamento(lancamento) {
    if (ehLancamentoCompartilhado(lancamento)) {
        if (!lancamento.url_espaco) {
            return [];
        }

        return [{ id: 'abrir-espaco', rotulo: 'Abrir espaço', icone: 'open_in_new' }];
    }

    const opcoes = [];

    if (podeAlternarSituacao(lancamento)) {
        opcoes.push({
            id: 'alternar-situacao',
            rotulo: rotuloAlternarSituacao(lancamento),
            icone: lancamento.situacao === 'pago' ? 'undo' : 'check_circle',
        });
    }

    opcoes.push(
        { id: 'editar', rotulo: 'Editar', icone: 'edit' },
        { id: 'excluir', rotulo: 'Excluir', icone: 'delete', perigo: true },
    );

    return opcoes;
}

function executarAcaoLancamento(opcao, lancamento) {
    if (opcao.id === 'abrir-espaco') {
        abrirEspacoDoLancamento(lancamento);
        return;
    }

    if (opcao.id === 'alternar-situacao') {
        alternarSituacaoLancamento(lancamento);
        return;
    }

    if (opcao.id === 'editar') {
        abrirEditar(lancamento);
        return;
    }

    if (opcao.id === 'excluir') {
        pedirExclusao(lancamento);
    }
}

function alternarSituacaoLancamento(lancamento) {
    if (lancamento.eh_renda) {
        abrirEditar(lancamento);
        return;
    }

    const situacao = lancamento.situacao === 'pago' ? 'pendente' : 'pago';
    router.patch(lancamento.url_situacao, { situacao }, { preserveScroll: true });
}

function pedirExclusao(lancamento) {
    lancamentoParaExcluir.value = lancamento;
    modalExclusaoAberto.value = true;
}

function fecharExclusao() {
    if (excluindo.value) {
        return;
    }

    modalExclusaoAberto.value = false;
    lancamentoParaExcluir.value = null;
}

function confirmarExclusao() {
    if (!lancamentoParaExcluir.value || excluindo.value) {
        return;
    }

    excluindo.value = true;

    router.delete(lancamentoParaExcluir.value.url_excluir, {
        preserveScroll: true,
        onFinish: () => {
            excluindo.value = false;
            modalExclusaoAberto.value = false;
            lancamentoParaExcluir.value = null;
        },
    });
}

const mensagemExclusao = computed(() => {
    const nome = lancamentoParaExcluir.value?.descricao;

    return nome ? `Deseja excluir "${nome}"?` : 'Deseja excluir este lançamento?';
});

const mensagemListaVazia = computed(() => (possuiFiltrosAtivos.value
    ? 'Nenhum lançamento encontrado com os filtros aplicados.'
    : `Nenhum lançamento em ${rotuloPeriodo.value}.`));
</script>

<template>
    <Head :title="`Lançamentos · ${rotuloPeriodo}`" />

    <AutenticadoLayout titulo="Lançamentos">
        <div class="space-y-6 p-6 lg:p-8">
            <CabecalhoSecao
                tamanho="pagina"
                titulo="Lançamentos Financeiros"
                subtitulo="Acompanhe fluxo de caixa, receitas previstas e despesas mensais."
            >
                <template #acoes>
                    <BotaoAdicionarInline rotulo="Novo Lançamento" @click="abrirCriar" />
                </template>
            </CabecalhoSecao>

            <CardResumoFinanceiroMes
                class="lg:hidden"
                :saldo="Number(totais.saldo ?? 0)"
                :receitas="Number(totais.receitas ?? 0)"
                :despesas="Number(totais.despesas ?? 0)"
                :quantidade-receitas="Number(totais.quantidade_receitas ?? 0)"
                :quantidade-despesas="Number(totais.quantidade_despesas ?? 0)"
                :percentual-poupado="Number(totais.percentual_poupado ?? 0)"
                :destinado-mes="Number(totais.destinado_mes ?? 0)"
                url-plano="/rendas/planos-financeiros"
            />

            <div class="hidden gap-4 lg:grid lg:grid-cols-3">
                <CardIndicador
                    rotulo="Receitas do Mês"
                    sinal="+"
                    :valor="formatarNumeroParaMoeda(totais.receitas)"
                    :descricao="`${totais.quantidade_receitas ?? 0} entrada(s) registrada(s)`"
                    icone="south_west"
                />
                <CardIndicador
                    rotulo="Despesas do Mês"
                    sinal="-"
                    variante="red"
                    :valor="formatarNumeroParaMoeda(totais.despesas)"
                    :descricao="`${totais.quantidade_despesas ?? 0} saída(s) registrada(s)`"
                    icone="north_east"
                />
                <CardIndicador
                    rotulo="Saldo Líquido"
                    :sinal="saldoPositivo ? '+' : '-'"
                    :variante="saldoPositivo ? 'brand' : 'red'"
                    :valor="formatarNumeroParaMoeda(Math.abs(totais.saldo ?? 0))"
                    :percentual="totais.percentual_poupado ?? 0"
                    rotulo-percentual="poupado"
                    icone="trending_up"
                    destacado
                />
            </div>

            <AvisoInformativo
                v-if="Number(totais.destinado_mes ?? 0) > 0"
                class="hidden lg:flex"
                variante="sky"
                rotulo="Separado no mês (guardado pelo plano financeiro das rendas):"
                :valor="`R$ ${formatarNumeroParaMoeda(totais.destinado_mes)}`"
            />

            <div class="space-y-3 lg:hidden">
                <div class="flex items-center gap-2">
                    <div class="min-w-0 flex-1">
                        <NavegadorPeriodo
                            class="!w-full"
                            :rotulo="rotuloPeriodo"
                            rotulo-anterior="Mês anterior"
                            rotulo-proximo="Próximo mês"
                            @anterior="abrirMesAdjacente(-1)"
                            @proximo="abrirMesAdjacente(1)"
                        />
                    </div>
                    <button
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
                        aria-label="Filtrar lançamentos"
                        :aria-expanded="painelFiltrosAberto"
                        @click="abrirPainelFiltros"
                    >
                        <span class="material-symbols-outlined text-[20px]">tune</span>
                    </button>
                </div>

                <CampoBusca
                    v-if="buscaAberta"
                    v-model="termoBusca"
                    class="w-full [&_input]:border-ng-brand"
                    placeholder="Buscar descrição, banco ou categoria..."
                    exibir-limpar
                    autofocus
                />
            </div>

            <section class="ng-card overflow-hidden rounded-2xl">
                <div class="hidden space-y-4 border-b border-ng-line p-4 sm:p-5 lg:block">
                    <div class="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
                        <NavegadorPeriodo
                            :rotulo="rotuloPeriodo"
                            rotulo-anterior="Mês anterior"
                            rotulo-proximo="Próximo mês"
                            @anterior="abrirMesAdjacente(-1)"
                            @proximo="abrirMesAdjacente(1)"
                        />
                        <GrupoSegmentado
                            :model-value="filtros.tipo"
                            :opcoes="opcoesTipo"
                            rotulo="Filtrar por tipo"
                            @update:model-value="filtrarPorTipo"
                        />
                    </div>

                    <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <CampoBusca
                            v-model="termoBusca"
                            class="w-full flex-1"
                            placeholder="Buscar por descrição, banco ou categoria..."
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

                <ListaLancamentos :itens="lancamentosExibidos" :mensagem-vazia="mensagemListaVazia" sem-moldura>
                    <template #acoes="{ item }">
                        <div class="hidden items-center lg:flex">
                            <template v-if="ehLancamentoCompartilhado(item.original)">
                                <BotaoIcone
                                    v-if="item.original.url_espaco"
                                    icone="open_in_new"
                                    rotulo="Abrir espaço"
                                    @click="abrirEspacoDoLancamento(item.original)"
                                />
                            </template>
                            <template v-else>
                                <BotaoIcone
                                    v-if="podeAlternarSituacao(item.original)"
                                    :icone="item.original.situacao === 'pago' ? 'undo' : 'check_circle'"
                                    :rotulo="rotuloAlternarSituacao(item.original)"
                                    @click="alternarSituacaoLancamento(item.original)"
                                />
                                <BotaoIcone icone="edit" rotulo="Editar" @click="abrirEditar(item.original)" />
                                <BotaoIcone icone="delete" rotulo="Excluir" variante="perigo" @click="pedirExclusao(item.original)" />
                            </template>
                        </div>
                        <MenuAcoes
                            v-if="opcoesAcoesLancamento(item.original).length"
                            class="lg:hidden"
                            :opcoes="opcoesAcoesLancamento(item.original)"
                            @selecionar="executarAcaoLancamento($event, item.original)"
                        />
                    </template>
                </ListaLancamentos>

                <div v-if="links.length > 3" class="border-t border-ng-line px-4 py-3">
                    <Paginacao :links="links" @navegar="irParaPagina" />
                </div>
            </section>
        </div>

        <PainelInferior
            :aberto="painelFiltrosAberto"
            titulo="Filtrar Lançamentos"
            @fechar="fecharPainelFiltros"
        >
            <div class="space-y-5">
                <div class="space-y-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Tipo de movimentação</p>
                    <GrupoSegmentado
                        v-model="filtroTipoRascunho"
                        :opcoes="opcoesTipo"
                        rotulo="Tipo de movimentação"
                        expandido
                    />
                </div>

                <div class="space-y-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Status</p>
                    <GrupoSegmentado
                        v-model="filtroStatusRascunho"
                        :opcoes="OPCOES_STATUS_MOBILE"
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

        <FormularioLancamentoModal
            :aberto="modalAberto"
            :lancamento="lancamentoEmEdicao"
            :ano="ano"
            :mes="mes"
            :contas-bancarias="contasBancarias"
            :cartoes-credito="cartoesCredito"
            :categorias="categorias"
            :situacoes="situacoes"
            :frequencias="frequencias"
            :url-criar="urlCriar"
            @fechar="fecharModal"
        />

        <ConfirmarReceitaModal
            :aberto="modalConfirmacaoAberto"
            :lancamento="lancamentoParaConfirmar"
            @fechar="fecharConfirmacao"
        />

        <ModalNotificacao
            :aberto="modalExclusaoAberto"
            titulo="Excluir lançamento"
            :mensagem="mensagemExclusao"
            texto-confirmar="Excluir"
            texto-cancelar="Cancelar"
            perigo
            :processando="excluindo"
            @confirmar="confirmarExclusao"
            @cancelar="fecharExclusao"
        />
    </AutenticadoLayout>
</template>
