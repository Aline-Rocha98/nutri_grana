<script setup>
import { computed } from 'vue';
import CardIndicador from '@/Components/Ui/CardIndicador.vue';
import CardResumoDashboard from '@/Components/Ui/CardResumoDashboard.vue';
import EsqueletoCarregamento from '@/Components/Ui/EsqueletoCarregamento.vue';

const props = defineProps({
    dados: {
        type: Object,
        default: null,
    },
    carregando: {
        type: Boolean,
        default: false,
    },
});

const complementoVencimento = computed(() => (props.dados?.proximo_dia_vencimento
    ? `Dia ${props.dados.proximo_dia_vencimento}`
    : '—'));
</script>

<template>
    <EsqueletoCarregamento
        v-if="carregando"
        :quantidade="4"
        altura="h-32"
        colunas="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
    />

    <template v-else-if="dados">
        <CardResumoDashboard
            class="lg:hidden"
            :dinheiro-disponivel="dados.dinheiro_disponivel"
            :dinheiro-disponivel-numero="Number(dados.dinheiro_disponivel_numero ?? 0)"
            :dinheiro-guardado="dados.dinheiro_guardado"
            :limite-livre="dados.limite_livre_cartoes"
            :percentual-livre="Number(dados.percentual_livre ?? 0)"
            :faturas-em-aberto="dados.faturas_em_aberto"
            :proximo-dia-vencimento="dados.proximo_dia_vencimento"
        />

        <div class="hidden gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-4">
            <CardIndicador
                rotulo="Dinheiro Disponível"
                :valor="dados.dinheiro_disponivel"
                :variante-valor="dados.dinheiro_disponivel_numero < 0 ? 'red' : 'brand'"
                descricao="Saldo livre nas contas"
                complemento="Livre p/ uso"
                variante-complemento="brand"
                icone="account_balance_wallet"
            />
            <CardIndicador
                rotulo="Dinheiro Guardado"
                :valor="dados.dinheiro_guardado"
                variante="sky"
                variante-valor="zinc"
                descricao="Separado pelo plano financeiro das rendas"
                complemento="Guardado"
                variante-complemento="sky"
                icone="savings"
            />
            <CardIndicador
                rotulo="Limite Livre em Cartões"
                :valor="dados.limite_livre_cartoes"
                variante="zinc"
                :descricao="`de R$ ${dados.limite_total_configurado} configurados`"
                :complemento="`${Math.round(dados.percentual_livre)}% livre`"
                variante-complemento="brand"
                icone="credit_card"
            />
            <CardIndicador
                rotulo="Faturas em Aberto"
                :valor="dados.faturas_em_aberto"
                variante="red"
                descricao="Próximo vencimento"
                :complemento="complementoVencimento"
                icone="trending_up"
            />
        </div>
    </template>
</template>
