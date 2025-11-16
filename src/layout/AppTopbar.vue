<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useLayout } from '@/layout/composables/layout';
import logo from '@/assets/logo.ico';
import images from '@/assets/images.png';
import { useRouter } from 'vue-router';

const router = useRouter();
const { toggleMenu, toggleDarkMode, isDarkTheme } = useLayout();

const logout = () => {
    localStorage.removeItem('token');
    router.push('/login'); // redirect ke login page
};

const goToChangePassword = () => {
    router.push('/profile/ubah-password');
};

const showProfileMenu = ref(false);

function toggleProfileMenu() {
    showProfileMenu.value = !showProfileMenu.value;
}
function handleClickOutside(event) {
    const profileMenu = document.getElementById('profile-menu');
    if (profileMenu && !profileMenu.contains(event.target)) {
        showProfileMenu.value = false;
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside);
});
</script>

<template>
    <div class="layout-topbar">
        <div class="flex w-full items-center">
            <div class="layout-topbar-logo-container flex-grow min-w-0 flex items-center gap-2">
                <button class="layout-menu-button layout-topbar-action flex-shrink-0 w-[40px]" @click="toggleMenu">
                    <i class="pi pi-bars"></i>
                </button>
                <div class="layout-topbar-logo flex-grow min-w-0">
                    <div class="flex items-center gap-2 w-full">
                        <div class="flex-shrink-0 flex items-center">
                            <img :src="images" alt="Logo" class="w-[40px] h-[40px]" />
                            <img :src="logo" alt="Icon" class="w-[45px] h-[40px]" />
                        </div>
                        <span class="text-lg font-semibold whitespace-nowrap overflow-hidden text-ellipsis w-full"> Penjadwalan Mata Pelajaran SMP Negeri 1 Tondano </span>
                    </div>
                </div>
            </div>
        </div>

        <div class="layout-topbar-actions">
            <div class="layout-config-menu">
                <button type="button" class="layout-topbar-action" @click="toggleDarkMode">
                    <i :class="['pi', { 'pi-moon': isDarkTheme, 'pi-sun': !isDarkTheme }]"></i>
                </button>
            </div>

            <div class="layout-topbar-menu hidden lg:block">
                <div class="relative inline-block" id="profile-menu">
                    <button type="button" class="layout-topbar-action flex items-center gap-2" @click.stop="toggleProfileMenu">
                        <i class="pi pi-user"></i>
                        <span>Profile</span>
                    </button>

                    <div v-if="showProfileMenu" class="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-800 shadow-lg rounded-md py-2 z-50">
                        <button @click="goToChangePassword" class="w-full text-left px-4 py-2 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Ubah Password</button>
                        <button class="w-full text-left px-4 py-2 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" @click="logout">Logout</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
