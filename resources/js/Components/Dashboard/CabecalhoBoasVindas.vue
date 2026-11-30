<script setup>
import { computed, ref } from 'vue';
import ChipsAlternancia from '@/Components/Ui/ChipsAlternancia.vue';
import PainelInferior from '@/Components/Ui/PainelInferior.vue';

const props = defineProps({
    nomeUsuario: {
        type: String,
        required: true,
    },
    modulos: {
        type: Object,
        required: true,
    },
    opcoesModulos: {
        type: Array,
        default: () => [],
    },
    modulosOcultos: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['alternar-modulo', 'alternar-visibilidade-modulos']);

const painelModulosAberto = ref(false);

const quantidadeModulosAtivos = computed(() => props.opcoesModulos.filter((opcao) => props.modulos[opcao.id]).length);

const possuiModulosInativos = computed(() => quantidadeModulosAtivos.value < props.opcoesModulos.length);

function abrirPainelModulos() {
    painelModulosAberto.value = true;
}

function fecharPainelModulos() {
    painelModulosAberto.value = false;
}
</script>

<template>
    <section class="ng-card relative overflow-hidden p-6">
        <div
            class="pointer-events-none absolute inset-0 bg-gradient-to-br from-ng-brand-soft via-transparent to-transparent"
            aria-hidden="true"
        />

        <div class="relative space-y-4">
            <div class="min-w-0">
                <p class="flex flex-wrap items-center gap-2 text-xs">
                    <span class="font-semibold text-ng-brand">Visão Geral das Finanças</span>
                </p>
                <h2 class="mt-2 text-xl font-bold text-ng-ink">Olá, {{ nomeUsuario }}!</h2>
                <p class="mt-1 text-sm text-ng-ink-muted">
                    Veja o panorama completo das suas finanças.
                </p>
            </div>

            <div class="flex items-center justify-start gap-2">
                <button
                    type="button"
                    class="ng-selecionavel inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-ng-ink-secondary hover:text-ng-ink"
                    :aria-expanded="!modulosOcultos"
                    @click="emit('alternar-visibilidade-modulos')"
                >
                    <span class="material-symbols-outlined text-[16px]">
                        {{ modulosOcultos ? 'visibility' : 'visibility_off' }}
                    </span>
                    {{ modulosOcultos ? 'Exibir' : 'Ocultar' }}
                </button>

                <button
                    v-if="!modulosOcultos"
                    type="button"
                    class="ng-selecionavel inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition"
                    :class="possuiModulosInativos || painelModulosAberto
                        ? 'ng-selecionavel--ativo text-ng-brand'
                        : 'text-ng-ink-secondary hover:text-ng-ink'"
                    aria-label="Exibir módulos"
                    :aria-expanded="painelModulosAberto"
                    @click="abrirPainelModulos"
                >
                    <span class="material-symbols-outlined text-[16px]">tune</span>
                    Módulos
                </button>
            </div>
        </div>
    </section>

    <PainelInferior
        :aberto="painelModulosAberto"
        titulo="Exibir módulos"
        @fechar="fecharPainelModulos"
    >
        <ChipsAlternancia
            :model-value="modulos"
            :opcoes="opcoesModulos"
            @alternar="(id) => emit('alternar-modulo', id)"
        />
    </PainelInferior>
</template>
