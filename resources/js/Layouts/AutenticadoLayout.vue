<script setup>
import BarraLateral from '@/Components/BarraLateral.vue';
import BarraSuperior from '@/Components/BarraSuperior.vue';
import AvisoConvitesRecebidosModal from '@/Components/EspacoCompartilhado/AvisoConvitesRecebidosModal.vue';
import { useBarraLateral } from '@/Composables/useBarraLateral';

defineProps({
    titulo: {
        type: String,
        default: '',
    },
});

const { menuMobileAberto, fecharMenuMobile } = useBarraLateral();
</script>

<template>
    <div class="ng-page font-sans antialiased">
        <div class="flex min-h-screen">
            <BarraLateral />

            <button
                v-if="menuMobileAberto"
                type="button"
                class="fixed inset-0 z-40 lg:hidden"
                style="background-color: var(--ng-overlay)"
                aria-label="Fechar menu"
                @click="fecharMenuMobile"
            />

            <div class="flex min-w-0 flex-1 flex-col">
                <BarraSuperior :titulo="titulo">
                    <template v-if="$slots.acoes" #acoes>
                        <slot name="acoes" />
                    </template>
                </BarraSuperior>

                <div v-if="$slots.cabecalho" class="px-4 pt-4 sm:px-6 sm:pt-6">
                    <slot name="cabecalho" />
                </div>

                <slot />
            </div>
        </div>

        <AvisoConvitesRecebidosModal />
    </div>
</template>
