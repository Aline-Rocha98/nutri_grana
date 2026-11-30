<script setup>
import { nextTick, ref, watch } from 'vue';
import CampoBase from '@/Components/Formulario/CampoBase.vue';
import CarrosselComSetas from '@/Components/Ui/CarrosselComSetas.vue';

const props = defineProps({
    modelValue: {
        type: [String, Number],
        default: '',
    },
    rotulo: {
        type: String,
        default: '',
    },
    obrigatorio: {
        type: Boolean,
        default: false,
    },
    dica: {
        type: String,
        default: '',
    },
    erro: {
        type: String,
        default: '',
    },
    opcoes: {
        type: Array,
        default: () => [],
    },
    colunas: {
        type: Number,
        default: 4,
    },
    carrossel: {
        type: Boolean,
        default: false,
    },
    rotuloAnterior: {
        type: String,
        default: 'Anterior',
    },
    rotuloProximo: {
        type: String,
        default: 'Próximo',
    },
});

const emit = defineEmits(['update:modelValue']);
const carrosselRef = ref(null);

const classesColunas = {
    2: 'grid grid-cols-2',
    3: 'grid grid-cols-2 sm:grid-cols-3',
    4: 'grid grid-cols-2 sm:grid-cols-4',
};

watch(
    () => props.opcoes,
    () => nextTick(() => carrosselRef.value?.atualizarSetas()),
    { deep: true },
);
</script>

<template>
    <CampoBase :rotulo="rotulo" :obrigatorio="obrigatorio" :dica="dica" :erro="erro">
        <CarrosselComSetas
            v-if="carrossel"
            ref="carrosselRef"
            :rotulo-anterior="rotuloAnterior"
            :rotulo-proximo="rotuloProximo"
        >
            <div class="flex snap-x snap-mandatory gap-2 pb-1" role="radiogroup">
                <button
                    v-for="opcao in opcoes"
                    :key="opcao.valor"
                    type="button"
                    role="radio"
                    :aria-checked="modelValue === opcao.valor"
                    class="ng-selecionavel relative flex w-28 shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-xl px-3 py-3"
                    :class="{ 'ng-selecionavel--ativo': modelValue === opcao.valor }"
                    @click="emit('update:modelValue', opcao.valor)"
                >
                    <span
                        v-if="modelValue === opcao.valor"
                        class="material-symbols-outlined absolute right-1.5 top-1.5 text-[14px] text-ng-brand"
                    >
                        check
                    </span>
                    <slot name="icone" :opcao="opcao" :ativo="modelValue === opcao.valor" />
                    <span class="whitespace-nowrap text-xs font-medium text-ng-ink-secondary">{{ opcao.rotulo }}</span>
                </button>
            </div>
        </CarrosselComSetas>

        <div
            v-else
            class="gap-2"
            :class="classesColunas[colunas] ?? classesColunas[4]"
            role="radiogroup"
        >
            <button
                v-for="opcao in opcoes"
                :key="opcao.valor"
                type="button"
                role="radio"
                :aria-checked="modelValue === opcao.valor"
                class="ng-selecionavel relative flex flex-col items-center justify-center gap-1.5 rounded-xl px-3 py-3"
                :class="{ 'ng-selecionavel--ativo': modelValue === opcao.valor }"
                @click="emit('update:modelValue', opcao.valor)"
            >
                <span
                    v-if="modelValue === opcao.valor"
                    class="material-symbols-outlined absolute right-1.5 top-1.5 text-[14px] text-ng-brand"
                >
                    check
                </span>
                <slot name="icone" :opcao="opcao" :ativo="modelValue === opcao.valor" />
                <span class="whitespace-nowrap text-xs font-medium text-ng-ink-secondary">{{ opcao.rotulo }}</span>
            </button>
        </div>
    </CampoBase>
</template>
