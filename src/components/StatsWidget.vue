<script setup>
import { getTeachers } from '@/service/TeacherService';
import { getSubjects } from '@/service/SubjectService';
import { getClasses } from '@/service/ClassService';
import { getArchives } from '@/service/archiveService';
import { ref, onMounted } from 'vue';

const stats = ref({
    subjects: 0,
    teachers: 0,
    classes: 0,
    schedules: 0
});

onMounted(async () => {
    try {
        const [teachers, subjects, classes, schedules] = await Promise.all([getTeachers(), getSubjects(), getClasses(), getArchives()]);

        stats.value.teachers = teachers.data.length;
        stats.value.subjects = subjects.data.length;
        stats.value.classes = classes.data.length;
        stats.value.schedules = schedules.data.length;
    } catch (error) {
        console.error('Gagal mengambil data:', error);
    }
});
</script>

<template>
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
        <div class="card relative h-32 p-4 mb-0">
            <div class="absolute bottom-6 left-9 flex flex-col">
                <span class="text-muted-color font-medium text-lg">Mata Pelajaran</span>
                <span class="text-surface-900 dark:text-surface-0 font-bold text-xl">
                    {{ stats.subjects }}
                </span>
            </div>
            <div class="absolute bottom-6 right-6">
                <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-border" style="width: 3.5rem; height: 3.5rem">
                    <i class="pi pi-book text-blue-500 !text-xl"></i>
                </div>
            </div>
        </div>
    </div>
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
        <div class="card relative h-32 p-4 mb-0">
            <div class="absolute bottom-6 left-9 flex flex-col">
                <span class="text-muted-color font-medium text-lg">Guru</span>
                <span class="text-surface-900 dark:text-surface-0 font-bold text-xl">
                    {{ stats.teachers }}
                </span>
            </div>
            <div class="absolute bottom-6 right-6">
                <div class="flex items-center justify-center bg-orange-100 dark:bg-orange-400/10 rounded-border" style="width: 3.5rem; height: 3.5rem">
                    <i class="pi pi-users text-orange-500 !text-xl"></i>
                </div>
            </div>
        </div>
    </div>
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
        <div class="card relative h-32 p-4 mb-0">
            <div class="absolute bottom-6 left-9 flex flex-col">
                <span class="text-muted-color font-medium text-lg">Kelas</span>
                <span class="text-surface-900 dark:text-surface-0 font-bold text-xl">
                    {{ stats.classes }}
                </span>
            </div>
            <div class="absolute bottom-6 right-6">
                <div class="flex items-center justify-center bg-cyan-100 dark:bg-cyan-400/10 rounded-border" style="width: 3.5rem; height: 3.5rem">
                    <i class="pi pi-building text-cyan-500 !text-xl"></i>
                </div>
            </div>
        </div>
    </div>
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
        <div class="card relative h-32 p-4 mb-0">
            <div class="absolute bottom-6 left-9 flex flex-col">
                <span class="text-muted-color font-medium text-lg">Jadwal</span>
                <span class="text-surface-900 dark:text-surface-0 font-bold text-xl">
                    {{ stats.schedules }}
                </span>
            </div>
            <div class="absolute bottom-6 right-6">
                <div class="flex items-center justify-center bg-purple-100 dark:bg-purple-400/10 rounded-border" style="width: 3.5rem; height: 3.5rem">
                    <i class="pi pi-calendar-plus text-purple-500 !text-xl"></i>
                </div>
            </div>
        </div>
    </div>
</template>
