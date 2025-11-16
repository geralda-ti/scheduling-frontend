<script setup>
import { ref } from 'vue';

import AppMenuItem from './AppMenuItem.vue';

const model = ref([
    {
        label: 'Beranda',
        items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/' }]
    },
    {
        label: 'Menu',
        items: [
            { label: 'Mata Pelajaran', icon: 'pi pi-fw pi pi-book', to: '/menu/mata-pelajaran' },
            { label: 'Guru', icon: 'pi pi-fw pi pi-users', to: '/menu/guru' },
            { label: 'Kelas', icon: 'pi pi-fw pi pi-building', to: '/menu/kelas' },
            { label: 'Tugas Mengajar', icon: 'pi pi-fw pi pi-pencil', to: '/menu/tugas-mengajar' }
        ]
    },
    {
        label: 'Penjadwalan',
        items: [
            { label: 'Buat Jadwal', icon: 'pi pi-fw pi pi-calendar', to: '/penjadwalan/buat-jadwal' },
            { label: 'Arsip', icon: 'pi pi-fw pi pi-database', to: '/penjadwalan/arsip' }
        ]
    }
]);
</script>

<template>
    <ul class="layout-menu">
        <template v-for="(item, i) in model" :key="item">
            <app-menu-item v-if="!item.separator" :item="item" :index="i"></app-menu-item>
            <li v-if="item.separator" class="menu-separator"></li>
        </template>
    </ul>
</template>

<style lang="scss" scoped></style>
