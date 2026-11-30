<script setup>
import { computed } from 'vue';
import { estiloDaVariante } from '@/Helpers/varianteCor';

const props = defineProps({
    dinheiroDisponivel: {
        type: String,
        default: '0,00',
    },
    dinheiroDisponivelNumero: {
        type: Number,
        default: 0,
    },
    dinheiroGuardado: {
        type: String,
        default: '0,00',
    },
    limiteLivre: {
        type: String,
        default: '0,00',
    },
    percentualLivre: {
        type: Number,
        default: 0,
    },
    faturasEmAberto: {
        type: String,
        default: '0,00',
    },
    proximoDiaVencimento: {
        type: [Number, String],
        default: null,
    },
    prefixoMoeda: {
        type: String,
        default: 'R$',
    },
});

const estiloDisponivel = computed(() => estiloDaVariante(
    Number(props.dinheiroDisponivelNumero) < 0 ? 'red' : 'brand',
));
const estiloGuardado = computed(() => estiloDaVariante('sky'));
const estiloFaturas = computed(() => estiloDaVariante('red'));
const percentualExibido = computed(() => Math.round(Number(props.percentualLivre) || 0));
const complementoVencimento = computed(() => (props.proximoDiaVencimento
    ? `Dia ${props.proximoDiaVencimento}`
    : '—'));
</script>

<template>
    <article class="ng-card overflow-hidden rounded-2xl">
        <div class="space-y-2 p-4">
            <div class="flex items-start justify-between gap-3">
                <p class="text-xs font-medium text-ng-ink-muted">Dinheiro Disponível</p>
                <p class="shrink-0 text-xs font-medium" :class="estiloDisponivel.texto">
                    Livre p/ uso
                </p>
            </div>

            <p class="font-mono text-2xl font-semibold tabular-nums" :class="estiloDisponivel.texto">
                {{ prefixoMoeda }} {{ dinheiroDisponivel }}
            </p>

            <p class="text-[11px] text-ng-ink-muted">Saldo livre nas contas</p>
        </div>

        <div class="grid grid-cols-2 border-t border-ng-line">
            <div class="space-y-1.5 border-r border-ng-line p-4">
                <p class="text-xs font-medium text-ng-ink-muted">Guardado</p>
                <p class="font-mono text-sm font-semibold tabular-nums" :class="estiloGuardado.texto">
                    {{ prefixoMoeda }} {{ dinheiroGuardado }}
                </p>
            </div>

            <div class="space-y-1.5 p-4">
                <div class="flex items-start justify-between gap-2">
                    <p class="text-xs font-medium text-ng-ink-muted">Limite livre</p>
                    <span class="font-mono text-[10px] text-ng-brand">{{ percentualExibido }}%</span>
                </div>
                <p class="font-mono text-sm font-semibold tabular-nums text-ng-ink">
                    {{ prefixoMoeda }} {{ limiteLivre }}
                </p>
            </div>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-ng-line px-4 py-3">
            <div class="min-w-0">
                <p class="text-xs font-medium text-ng-ink-muted">Faturas em aberto</p>
                <p class="mt-0.5 text-[11px] text-ng-ink-subtle">Próximo vencimento</p>
            </div>
            <div class="shrink-0 text-right">
                <p class="font-mono text-sm font-semibold tabular-nums" :class="estiloFaturas.texto">
                    {{ prefixoMoeda }} {{ faturasEmAberto }}
                </p>
                <p class="mt-0.5 text-[11px] font-medium text-ng-ink">{{ complementoVencimento }}</p>
            </div>
        </div>
    </article>
</template>
