<script setup>
defineProps({
    modelValue: {
        type: String,
        default: '',
    },
    placeholder: {
        type: String,
        default: 'Buscar...',
    },
    rotulo: {
        type: String,
        default: '',
    },
    exibirLimpar: {
        type: Boolean,
        default: false,
    },
    autofocus: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue', 'limpar']);

function limparBusca() {
    emit('update:modelValue', '');
    emit('limpar');
}
</script>

<template>
    <label class="relative block">
        <span class="material-symbols-outlined pointer-events-none absolute inset-y-0 left-3 flex items-center text-[18px] text-ng-ink-subtle">
            search
        </span>
        <input
            :value="modelValue"
            type="search"
            autocomplete="off"
            :placeholder="placeholder"
            :aria-label="rotulo || placeholder"
            :autofocus="autofocus"
            class="ng-input block w-full rounded-xl py-2.5 pl-10 text-sm"
            :class="exibirLimpar && modelValue ? 'pr-10' : 'pr-3'"
            @input="emit('update:modelValue', $event.target.value)"
        >
        <button
            v-if="exibirLimpar && modelValue"
            type="button"
            class="absolute inset-y-0 right-2 flex items-center rounded-lg px-1.5 text-ng-ink-subtle transition hover:text-ng-ink"
            aria-label="Limpar busca"
            @click.prevent="limparBusca"
        >
            <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
    </label>
</template>
