<script setup>
import { computed } from 'vue';
import BarraProgresso from '@/Components/BarraProgresso.vue';
import { estiloDaVariante } from '@/Helpers/varianteCor';

const props = defineProps({
    total: {
        type: String,
        default: '0,00',
    },
    pago: {
        type: String,
        default: '0,00',
    },
    aVencer: {
        type: String,
        default: '0,00',
    },
    vencido: {
        type: String,
        default: '0,00',
    },
    quantidadeTotal: {
        type: Number,
        default: 0,
    },
    quantidadePagos: {
        type: Number,
        default: 0,
    },
    quantidadeAVencer: {
        type: Number,
        default: 0,
    },
    quantidadeVencidos: {
        type: Number,
        default: 0,
    },
    percentualPago: {
        type: Number,
        default: 0,
    },
    prefixoMoeda: {
        type: String,
        default: 'R$',
    },
});

const estiloPago = computed(() => estiloDaVariante('brand'));
const estiloAVencer = computed(() => estiloDaVariante('amber'));
const estiloVencido = computed(() => estiloDaVariante('red'));
const percentualExibido = computed(() => Math.round(Number(props.percentualPago) || 0));
</script>

<template>
    <article class="ng-card overflow-hidden rounded-2xl">
        <div class="space-y-3 p-4">
            <div class="flex items-start justify-between gap-3">
                <p class="text-xs font-medium text-ng-ink-muted">Total do mês</p>
                <p class="shrink-0 text-xs font-medium" :class="estiloPago.texto">
                    {{ percentualExibido }}% quitado
                </p>
            </div>

            <p class="font-mono text-2xl font-semibold tabular-nums text-ng-ink">
                {{ prefixoMoeda }} {{ total }}
            </p>

            <BarraProgresso :percentual="percentualPago" :cor="estiloPago.hex" />

            <p class="text-[11px] text-ng-ink-muted">
                {{ quantidadeTotal }} lançamento(s)
            </p>
        </div>

        <div class="grid grid-cols-2 border-t border-ng-line">
            <div class="space-y-1.5 border-r border-ng-line p-4">
                <div class="flex items-start justify-between gap-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Pago</p>
                    <span class="font-mono text-[10px] text-ng-ink-subtle">{{ quantidadePagos }}</span>
                </div>
                <p class="font-mono text-sm font-semibold tabular-nums" :class="estiloPago.texto">
                    {{ prefixoMoeda }} {{ pago }}
                </p>
            </div>

            <div class="space-y-1.5 p-4">
                <div class="flex items-start justify-between gap-2">
                    <p class="text-xs font-medium text-ng-ink-muted">A vencer</p>
                    <span class="font-mono text-[10px] text-ng-ink-subtle">{{ quantidadeAVencer }}</span>
                </div>
                <p class="font-mono text-sm font-semibold tabular-nums" :class="estiloAVencer.texto">
                    {{ prefixoMoeda }} {{ aVencer }}
                </p>
            </div>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-ng-line px-4 py-3">
            <div class="min-w-0">
                <p class="text-xs font-medium text-ng-ink-muted">Vencido</p>
                <p class="mt-0.5 text-[11px] text-ng-ink-subtle">{{ quantidadeVencidos }} em atraso</p>
            </div>
            <p class="shrink-0 font-mono text-sm font-semibold tabular-nums" :class="estiloVencido.texto">
                {{ prefixoMoeda }} {{ vencido }}
            </p>
        </div>
    </article>
</template>
