<script setup>
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import BarraProgresso from '@/Components/BarraProgresso.vue';
import { formatarNumeroParaMoeda } from '@/Helpers/mascaraMoeda';
import { estiloDaVariante } from '@/Helpers/varianteCor';

const props = defineProps({
    saldo: {
        type: Number,
        default: 0,
    },
    receitas: {
        type: Number,
        default: 0,
    },
    despesas: {
        type: Number,
        default: 0,
    },
    quantidadeReceitas: {
        type: Number,
        default: 0,
    },
    quantidadeDespesas: {
        type: Number,
        default: 0,
    },
    percentualPoupado: {
        type: Number,
        default: 0,
    },
    destinadoMes: {
        type: Number,
        default: 0,
    },
    urlPlano: {
        type: String,
        default: '',
    },
});

const saldoPositivo = computed(() => Number(props.saldo) >= 0);
const varianteSaldo = computed(() => (saldoPositivo.value ? 'brand' : 'red'));
const estiloSaldo = computed(() => estiloDaVariante(varianteSaldo.value));
const percentualExibido = computed(() => Math.round(Number(props.percentualPoupado) || 0));
</script>

<template>
    <article class="ng-card overflow-hidden rounded-2xl">
        <div class="space-y-3 p-4">
            <div class="flex items-start justify-between gap-3">
                <p class="text-xs font-medium text-ng-ink-muted">Saldo Líquido</p>
                <p class="shrink-0 text-xs font-medium" :class="estiloSaldo.texto">
                    {{ percentualExibido }}% poupado
                </p>
            </div>

            <p class="font-mono text-2xl font-semibold tabular-nums" :class="estiloSaldo.texto">
                {{ saldoPositivo ? '+' : '-' }} R$ {{ formatarNumeroParaMoeda(Math.abs(saldo)) }}
            </p>

            <BarraProgresso :percentual="percentualPoupado" :cor="estiloSaldo.hex" />
        </div>

        <div class="grid grid-cols-2 border-t border-ng-line">
            <div class="space-y-1.5 border-r border-ng-line p-4">
                <div class="flex items-start justify-between gap-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Receitas</p>
                    <span class="font-mono text-[10px] text-ng-ink-subtle">{{ quantidadeReceitas }}</span>
                </div>
                <p class="font-mono text-sm font-semibold tabular-nums text-ng-brand">
                    + R$ {{ formatarNumeroParaMoeda(receitas) }}
                </p>
            </div>

            <div class="space-y-1.5 p-4">
                <div class="flex items-start justify-between gap-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Despesas</p>
                    <span class="font-mono text-[10px] text-ng-ink-subtle">{{ quantidadeDespesas }}</span>
                </div>
                <p class="font-mono text-sm font-semibold tabular-nums text-rose-500">
                    - R$ {{ formatarNumeroParaMoeda(despesas) }}
                </p>
            </div>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-ng-line px-4 py-3">
            <p class="text-xs font-medium text-ng-ink-muted">Separado pelo plano</p>
            <div class="flex items-center gap-1.5">
                <p class="font-mono text-sm font-semibold tabular-nums text-sky-500">
                    R$ {{ formatarNumeroParaMoeda(destinadoMes) }}
                </p>
                <Link
                    v-if="urlPlano"
                    :href="urlPlano"
                    class="inline-flex text-sky-500 transition hover:text-sky-400"
                    title="Gerenciar planos financeiros"
                    aria-label="Gerenciar planos financeiros"
                >
                    <span class="material-symbols-outlined text-[16px]">edit</span>
                </Link>
                <span
                    v-else
                    class="material-symbols-outlined text-[16px] text-sky-500"
                    aria-hidden="true"
                >
                    edit
                </span>
            </div>
        </div>
    </article>
</template>
