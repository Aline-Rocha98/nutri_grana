<script setup>
import { computed } from 'vue';
import CabecalhoSecao from '@/Components/Ui/CabecalhoSecao.vue';

const aberto = defineModel('aberto', { type: Boolean, default: true });

const props = defineProps({
    titulo: {
        type: String,
        required: true,
    },
    subtitulo: {
        type: String,
        default: '',
    },
    icone: {
        type: String,
        default: '',
    },
    varianteIcone: {
        type: String,
        default: 'brand',
    },
    carregando: {
        type: Boolean,
        default: false,
    },
    vazio: {
        type: Boolean,
        default: false,
    },
    mensagemVazio: {
        type: String,
        default: 'Nada para exibir por aqui.',
    },
    recolhivel: {
        type: Boolean,
        default: false,
    },
});

const conteudoVisivel = computed(() => !props.recolhivel || aberto.value);

function alternarSecao() {
    aberto.value = !aberto.value;
}
</script>

<template>
    <section class="ng-card flex flex-col p-5">
        <div v-if="recolhivel" class="flex items-start gap-3">
            <div class="min-w-0 flex-1 space-y-3">
                <CabecalhoSecao
                    :titulo="titulo"
                    :subtitulo="subtitulo"
                    :icone="icone"
                    :variante-icone="varianteIcone"
                />
                <div v-if="$slots.acoes" class="flex flex-wrap items-center justify-start gap-2">
                    <slot name="acoes" />
                </div>
            </div>

            <button
                type="button"
                class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ng-ink-muted transition hover:bg-ng-brand-soft hover:text-ng-ink"
                :aria-label="aberto ? `Recolher ${titulo}` : `Expandir ${titulo}`"
                :aria-expanded="aberto"
                @click="alternarSecao"
            >
                <span
                    class="material-symbols-outlined text-[20px] transition"
                    :class="aberto ? 'rotate-180' : ''"
                >
                    expand_more
                </span>
            </button>
        </div>

        <CabecalhoSecao
            v-else
            :titulo="titulo"
            :subtitulo="subtitulo"
            :icone="icone"
            :variante-icone="varianteIcone"
        >
            <template v-if="$slots.acoes" #acoes>
                <slot name="acoes" />
            </template>
        </CabecalhoSecao>

        <div v-show="conteudoVisivel" class="mt-5 flex-1">
            <slot v-if="carregando" name="carregando" />
            <slot v-else-if="vazio" name="vazio">
                <p class="text-sm text-ng-ink-muted">{{ mensagemVazio }}</p>
            </slot>
            <slot v-else />
        </div>

        <div v-if="$slots.rodape && !carregando && !vazio && conteudoVisivel" class="mt-4 border-t border-ng-line pt-4">
            <slot name="rodape" />
        </div>
    </section>
</template>
