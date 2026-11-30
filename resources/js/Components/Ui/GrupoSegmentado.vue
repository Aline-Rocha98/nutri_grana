<script setup>
import { nextTick, ref, watch } from 'vue';
import CarrosselComSetas from '@/Components/Ui/CarrosselComSetas.vue';
import { estiloDaVariante } from '@/Helpers/varianteCor';

const props = defineProps({
    modelValue: {
        type: [String, Number],
        default: null,
    },
    opcoes: {
        type: Array,
        default: () => [],
    },
    separado: {
        type: Boolean,
        default: false,
    },
    expandido: {
        type: Boolean,
        default: false,
    },
    empilhado: {
        type: Boolean,
        default: false,
    },
    rotulo: {
        type: String,
        default: '',
    },
    contadorEmBadge: {
        type: Boolean,
        default: false,
    },
    desabilitado: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue']);
const carrossel = ref(null);

function selecionarOpcao(opcao) {
    if (props.desabilitado) {
        return;
    }

    emit('update:modelValue', opcao.valor ?? null);
}

function estaAtiva(opcao) {
    return (opcao.valor ?? null) === (props.modelValue ?? null);
}

function classesDaOpcao(opcao) {
    if (estaAtiva(opcao)) {
        const estilo = estiloDaVariante(opcao.variante);

        return [estilo.selecionavelAtivo, estilo.texto];
    }

    return props.separado
        ? 'border-ng-line-strong text-ng-ink-muted hover:border-ng-ink-subtle hover:text-ng-ink'
        : 'border-transparent text-ng-ink-muted hover:text-ng-ink';
}

function possuiContador(opcao) {
    return opcao.contador !== undefined && opcao.contador !== null;
}

watch(
    () => props.opcoes,
    () => nextTick(() => carrossel.value?.atualizarSetas()),
    { deep: true },
);
</script>

<template>
    <div v-if="empilhado" class="w-full">
        <div
            role="radiogroup"
            :aria-label="rotulo || undefined"
            class="flex w-full flex-col gap-1 rounded-xl border border-ng-line-strong bg-ng-card-muted p-1"
        >
            <button
                v-for="(opcao, indice) in opcoes"
                :key="opcao.valor ?? `opcao-${indice}`"
                type="button"
                role="radio"
                :aria-checked="estaAtiva(opcao)"
                :disabled="desabilitado"
                class="inline-flex w-full items-center justify-start gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
                :class="classesDaOpcao(opcao)"
                @click="selecionarOpcao(opcao)"
            >
                <span v-if="opcao.icone" class="material-symbols-outlined shrink-0 text-[16px]">{{ opcao.icone }}</span>
                <span class="min-w-0 flex-1 truncate text-left">{{ opcao.rotulo }}</span>
                <template v-if="possuiContador(opcao)">
                    <span
                        v-if="contadorEmBadge"
                        class="min-w-[1.25rem] shrink-0 rounded-md px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold"
                        :class="estaAtiva(opcao) ? 'border border-current' : 'border border-ng-line bg-ng-card text-ng-ink-subtle'"
                    >
                        {{ opcao.contador }}
                    </span>
                    <span v-else class="shrink-0">({{ opcao.contador }})</span>
                </template>
            </button>
        </div>
    </div>

    <div v-else-if="expandido" class="w-full">
        <div
            role="radiogroup"
            :aria-label="rotulo || undefined"
            class="flex w-full gap-1 rounded-xl border border-ng-line-strong bg-ng-card-muted p-1"
        >
            <button
                v-for="(opcao, indice) in opcoes"
                :key="opcao.valor ?? `opcao-${indice}`"
                type="button"
                role="radio"
                :aria-checked="estaAtiva(opcao)"
                :disabled="desabilitado"
                class="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 sm:gap-1.5 sm:px-3"
                :class="classesDaOpcao(opcao)"
                @click="selecionarOpcao(opcao)"
            >
                <span v-if="opcao.icone" class="material-symbols-outlined shrink-0 text-[16px]">{{ opcao.icone }}</span>
                <span class="truncate">{{ opcao.rotulo }}</span>
                <template v-if="possuiContador(opcao)">
                    <span
                        v-if="contadorEmBadge"
                        class="min-w-[1.25rem] shrink-0 rounded-md px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold"
                        :class="estaAtiva(opcao) ? 'border border-current' : 'border border-ng-line bg-ng-card text-ng-ink-subtle'"
                    >
                        {{ opcao.contador }}
                    </span>
                    <span v-else class="shrink-0">({{ opcao.contador }})</span>
                </template>
            </button>
        </div>
    </div>

    <div
        v-else-if="separado"
        role="radiogroup"
        :aria-label="rotulo || undefined"
        class="flex max-w-full flex-wrap gap-2"
    >
        <button
            v-for="(opcao, indice) in opcoes"
            :key="opcao.valor ?? `opcao-${indice}`"
            type="button"
            role="radio"
            :aria-checked="estaAtiva(opcao)"
            :disabled="desabilitado"
            class="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
            :class="classesDaOpcao(opcao)"
            @click="selecionarOpcao(opcao)"
        >
            <span v-if="opcao.icone" class="material-symbols-outlined text-[16px]">{{ opcao.icone }}</span>
            {{ opcao.rotulo }}
            <template v-if="possuiContador(opcao)">
                <span
                    v-if="contadorEmBadge"
                    class="min-w-[1.25rem] rounded-md px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold"
                    :class="estaAtiva(opcao) ? 'border border-current' : 'border border-ng-line bg-ng-card text-ng-ink-subtle'"
                >
                    {{ opcao.contador }}
                </span>
                <span v-else>({{ opcao.contador }})</span>
            </template>
        </button>
    </div>

    <CarrosselComSetas
        v-else
        ref="carrossel"
        somente-mobile
        class="max-w-full"
    >
        <div
            role="radiogroup"
            :aria-label="rotulo || undefined"
            class="inline-flex min-w-min gap-1 rounded-xl border border-ng-line-strong bg-ng-card-muted p-1"
        >
            <button
                v-for="(opcao, indice) in opcoes"
                :key="opcao.valor ?? `opcao-${indice}`"
                type="button"
                role="radio"
                :aria-checked="estaAtiva(opcao)"
                :disabled="desabilitado"
                class="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
                :class="classesDaOpcao(opcao)"
                @click="selecionarOpcao(opcao)"
            >
                <span v-if="opcao.icone" class="material-symbols-outlined text-[16px]">{{ opcao.icone }}</span>
                {{ opcao.rotulo }}
                <template v-if="possuiContador(opcao)">
                    <span
                        v-if="contadorEmBadge"
                        class="min-w-[1.25rem] rounded-md px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold"
                        :class="estaAtiva(opcao) ? 'border border-current' : 'border border-ng-line bg-ng-card text-ng-ink-subtle'"
                    >
                        {{ opcao.contador }}
                    </span>
                    <span v-else>({{ opcao.contador }})</span>
                </template>
            </button>
        </div>
    </CarrosselComSetas>
</template>
