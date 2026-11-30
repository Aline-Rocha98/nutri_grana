<script setup>
import TrilhaNavegacao from '@/Components/Ui/TrilhaNavegacao.vue';
import { useBarraLateral } from '@/Composables/useBarraLateral';
import { montarTrilhaDoMenuAtivo } from '@/Helpers/menuNavegacao';
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

const props = defineProps({
    titulo: {
        type: String,
        default: '',
    },
});

const pagina = usePage();
const { menuMobileAberto, alternarMenuMobile } = useBarraLateral();

const itensTrilha = computed(() => {
    const trilhaDoMenu = montarTrilhaDoMenuAtivo(pagina.props.menu?.itens ?? []);

    if (trilhaDoMenu.length) {
        return trilhaDoMenu;
    }

    return props.titulo ? [{ rotulo: props.titulo }] : [];
});
</script>

<template>
    <header
        class="ng-header sticky top-0 flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:gap-4 lg:px-6"
        :class="menuMobileAberto ? 'z-[60]' : 'z-30'"
    >
        <div class="flex min-w-0 items-center gap-2">
            <button
                type="button"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ng-line-strong bg-ng-header text-ng-ink-muted transition hover:border-ng-brand hover:text-ng-brand lg:hidden"
                :aria-label="menuMobileAberto ? 'Fechar menu' : 'Abrir menu'"
                :aria-expanded="menuMobileAberto"
                aria-controls="barra-lateral"
                @click="alternarMenuMobile"
            >
                <span class="material-icons text-xl leading-none">
                    {{ menuMobileAberto ? 'close' : 'menu' }}
                </span>
            </button>

            <TrilhaNavegacao :itens="itensTrilha" />
        </div>

        <div v-if="$slots.acoes" class="flex shrink-0 items-center gap-2">
            <slot name="acoes" />
        </div>
    </header>
</template>
