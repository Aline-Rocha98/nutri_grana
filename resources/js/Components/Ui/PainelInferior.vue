<script setup>
import { onBeforeUnmount, watch } from 'vue';

const props = defineProps({
    aberto: {
        type: Boolean,
        default: false,
    },
    titulo: {
        type: String,
        required: true,
    },
});

const emit = defineEmits(['fechar']);

function fecharPainel() {
    emit('fechar');
}

function aoPressionarTecla(evento) {
    if (evento.key === 'Escape' && props.aberto) {
        fecharPainel();
    }
}

watch(
    () => props.aberto,
    (aberto) => {
        document.body.classList.toggle('overflow-hidden', aberto);

        if (aberto) {
            document.addEventListener('keydown', aoPressionarTecla);
            return;
        }

        document.removeEventListener('keydown', aoPressionarTecla);
    },
);

onBeforeUnmount(() => {
    document.removeEventListener('keydown', aoPressionarTecla);

    if (props.aberto) {
        document.body.classList.remove('overflow-hidden');
    }
});
</script>

<template>
    <Teleport to="body">
        <div
            v-show="aberto"
            class="fixed inset-0 z-[60] flex items-end justify-center lg:items-center"
        >
            <button
                type="button"
                class="absolute inset-0"
                style="background-color: var(--ng-overlay)"
                aria-label="Fechar"
                @click="fecharPainel"
            />

            <div
                class="ng-card relative z-10 flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl shadow-2xl lg:mx-4 lg:max-w-md lg:rounded-2xl"
                role="dialog"
                aria-modal="true"
                :aria-label="titulo"
            >
                <div class="flex justify-center pt-3 lg:hidden">
                    <span class="h-1 w-10 rounded-full bg-ng-line-strong" aria-hidden="true" />
                </div>

                <header class="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-3">
                    <h2 class="text-base font-semibold text-ng-ink">{{ titulo }}</h2>
                    <button
                        type="button"
                        class="rounded-lg p-1.5 text-ng-ink-muted transition hover:bg-ng-brand-soft hover:text-ng-ink"
                        aria-label="Fechar"
                        @click="fecharPainel"
                    >
                        <span class="material-symbols-outlined text-[20px]">close</span>
                    </button>
                </header>

                <div class="ng-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-4">
                    <slot />
                </div>

                <footer v-if="$slots.rodape" class="shrink-0 border-t border-ng-line px-5 py-4">
                    <slot name="rodape" />
                </footer>
            </div>
        </div>
    </Teleport>
</template>
