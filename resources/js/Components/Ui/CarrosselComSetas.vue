<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import BotaoIcone from '@/Components/Ui/BotaoIcone.vue';

const props = defineProps({
    rotuloAnterior: {
        type: String,
        default: 'Anterior',
    },
    rotuloProximo: {
        type: String,
        default: 'Próximo',
    },
    somenteMobile: {
        type: Boolean,
        default: false,
    },
});

const trilho = ref(null);
const podeRolarParaAnterior = ref(false);
const podeRolarParaProximo = ref(false);
let observadorTamanho = null;

function atualizarSetas() {
    const elemento = trilho.value;

    if (!elemento) {
        return;
    }

    podeRolarParaAnterior.value = elemento.scrollLeft > 0;
    podeRolarParaProximo.value = elemento.scrollLeft + elemento.clientWidth < elemento.scrollWidth - 1;
}

function rolar(direcao) {
    const elemento = trilho.value;

    if (!elemento) {
        return;
    }

    elemento.scrollBy({ left: direcao * elemento.clientWidth * 0.8, behavior: 'smooth' });
}

onMounted(() => {
    if (!trilho.value) {
        return;
    }

    atualizarSetas();
    observadorTamanho = new ResizeObserver(() => atualizarSetas());
    observadorTamanho.observe(trilho.value);
});

onBeforeUnmount(() => {
    observadorTamanho?.disconnect();
});

watch(
    () => props.somenteMobile,
    () => nextTick(atualizarSetas),
);

defineExpose({
    atualizarSetas,
    trilho,
});
</script>

<template>
    <div class="flex min-w-0 items-center gap-1">
        <BotaoIcone
            v-show="podeRolarParaAnterior"
            class="shrink-0"
            :class="somenteMobile ? 'lg:hidden' : ''"
            icone="chevron_left"
            :rotulo="rotuloAnterior"
            @click="rolar(-1)"
        />

        <div
            ref="trilho"
            class="ng-scroll-oculto min-w-0 flex-1 overflow-x-auto scroll-smooth"
            @scroll.passive="atualizarSetas"
        >
            <slot />
        </div>

        <BotaoIcone
            v-show="podeRolarParaProximo"
            class="shrink-0"
            :class="somenteMobile ? 'lg:hidden' : ''"
            icone="chevron_right"
            :rotulo="rotuloProximo"
            @click="rolar(1)"
        />
    </div>
</template>
