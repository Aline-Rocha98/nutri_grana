<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
    opcoes: {
        type: Array,
        default: () => [],
    },
    rotulo: {
        type: String,
        default: 'Mais ações',
    },
    icone: {
        type: String,
        default: 'more_vert',
    },
    alinhar: {
        type: String,
        default: 'direita',
    },
    destacado: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['selecionar']);

const aberto = ref(false);
const raiz = ref(null);
const painel = ref(null);
const estiloPainel = ref({});

function fecharMenu() {
    aberto.value = false;
}

function alternarMenu() {
    aberto.value = !aberto.value;
}

function selecionarOpcao(opcao) {
    if (opcao.desabilitado) {
        return;
    }

    emit('selecionar', opcao);
    fecharMenu();
}

function rotuloDaOpcao(opcao) {
    return opcao.rotulo;
}

function tituloDaOpcao(opcao) {
    return opcao.dica || opcao.rotulo;
}

function posicionarPainel() {
    const botao = raiz.value;

    if (!botao) {
        return;
    }

    const retangulo = botao.getBoundingClientRect();
    const larguraPainel = 176;
    const espacoDireita = window.innerWidth - retangulo.right;
    const abrirParaEsquerda = props.alinhar === 'direita' || espacoDireita < larguraPainel;

    estiloPainel.value = {
        position: 'fixed',
        top: `${retangulo.bottom + 4}px`,
        left: abrirParaEsquerda
            ? `${Math.max(8, retangulo.right - larguraPainel)}px`
            : `${retangulo.left}px`,
        width: `${larguraPainel}px`,
    };
}

function aoClicarFora(evento) {
    if (raiz.value?.contains(evento.target) || painel.value?.contains(evento.target)) {
        return;
    }

    fecharMenu();
}

function aoTeclarEscape(evento) {
    if (evento.key === 'Escape') {
        fecharMenu();
    }
}

function aoRolarOuRedimensionar() {
    if (aberto.value) {
        posicionarPainel();
    }
}

watch(aberto, async (valor) => {
    if (!valor) {
        return;
    }

    await nextTick();
    posicionarPainel();
});

onMounted(() => {
    document.addEventListener('click', aoClicarFora, true);
    document.addEventListener('keydown', aoTeclarEscape);
    window.addEventListener('resize', aoRolarOuRedimensionar);
    window.addEventListener('scroll', aoRolarOuRedimensionar, true);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', aoClicarFora, true);
    document.removeEventListener('keydown', aoTeclarEscape);
    window.removeEventListener('resize', aoRolarOuRedimensionar);
    window.removeEventListener('scroll', aoRolarOuRedimensionar, true);
});
</script>

<template>
    <div ref="raiz" class="relative inline-flex">
        <button
            type="button"
            class="rounded-lg p-1.5 transition"
            :class="destacado || aberto
                ? 'border border-ng-brand text-ng-brand'
                : 'text-ng-ink-muted hover:bg-ng-brand-soft hover:text-ng-ink'"
            :aria-label="rotulo"
            :title="rotulo"
            :aria-expanded="aberto"
            @click.stop="alternarMenu"
        >
            <span class="material-symbols-outlined block text-[18px]">{{ icone }}</span>
        </button>

        <Teleport to="body">
            <div
                v-if="aberto"
                ref="painel"
                class="z-[70] overflow-hidden rounded-xl border border-ng-line-strong bg-ng-card py-1 shadow-lg"
                :style="estiloPainel"
                role="menu"
            >
                <button
                    v-for="opcao in opcoes"
                    :key="opcao.id"
                    type="button"
                    role="menuitem"
                    class="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
                    :class="opcao.perigo
                        ? 'text-red-400 hover:bg-red-500/10'
                        : opcao.ativo
                            ? 'bg-ng-brand-soft text-ng-brand'
                            : 'text-ng-ink-secondary hover:bg-ng-brand-soft hover:text-ng-ink'"
                    :disabled="opcao.desabilitado"
                    :title="tituloDaOpcao(opcao)"
                    @click.stop="selecionarOpcao(opcao)"
                >
                    <span v-if="opcao.icone" class="material-symbols-outlined shrink-0 text-[16px]">{{ opcao.icone }}</span>
                    <span class="min-w-0 flex-1 truncate">{{ rotuloDaOpcao(opcao) }}</span>
                    <span
                        v-if="opcao.ativo"
                        class="material-symbols-outlined shrink-0 text-[16px] text-ng-brand"
                    >
                        check
                    </span>
                </button>
            </div>
        </Teleport>
    </div>
</template>
