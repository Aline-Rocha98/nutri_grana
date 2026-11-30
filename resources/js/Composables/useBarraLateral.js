import { router } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';

export const CHAVE_BARRA_LATERAL_EXPANDIDA = 'barraLateralExpandida';
const BREAKPOINT_DESKTOP_PX = 1024;

const expandida = ref(true);
const menuMobileAberto = ref(false);
const ehDesktop = ref(true);

let iniciado = false;

function lerExpandidaSalva() {
    try {
        return localStorage.getItem(CHAVE_BARRA_LATERAL_EXPANDIDA) !== 'false';
    } catch {
        return true;
    }
}

function salvarExpandida(valor) {
    try {
        localStorage.setItem(CHAVE_BARRA_LATERAL_EXPANDIDA, valor ? 'true' : 'false');
    } catch {
        // localStorage indisponível
    }
}

function sincronizarOverflowDoBody() {
    if (typeof document === 'undefined') {
        return;
    }

    document.body.classList.toggle('overflow-hidden', menuMobileAberto.value);
}

function aoMudarViewport(evento) {
    ehDesktop.value = evento.matches;

    if (evento.matches) {
        fecharMenuMobile();
    }
}

function abrirMenuMobile() {
    menuMobileAberto.value = true;
}

function fecharMenuMobile() {
    menuMobileAberto.value = false;
}

function alternarMenuMobile() {
    menuMobileAberto.value = !menuMobileAberto.value;
}

function alternarExpansao() {
    expandida.value = !expandida.value;
    salvarExpandida(expandida.value);
}

function inicializarBarraLateral() {
    if (iniciado || typeof window === 'undefined') {
        return;
    }

    iniciado = true;
    expandida.value = lerExpandidaSalva();

    const mediaQueryDesktop = window.matchMedia(`(min-width: ${BREAKPOINT_DESKTOP_PX}px)`);
    ehDesktop.value = mediaQueryDesktop.matches;
    mediaQueryDesktop.addEventListener('change', aoMudarViewport);

    router.on('navigate', () => {
        fecharMenuMobile();
    });

    watch(menuMobileAberto, () => {
        sincronizarOverflowDoBody();
    });
}

export function useBarraLateral() {
    inicializarBarraLateral();

    const menuVisivelComTextos = computed(() => {
        if (!ehDesktop.value) {
            return true;
        }

        return expandida.value;
    });

    return {
        expandida,
        menuMobileAberto,
        ehDesktop,
        menuVisivelComTextos,
        abrirMenuMobile,
        fecharMenuMobile,
        alternarMenuMobile,
        alternarExpansao,
    };
}
