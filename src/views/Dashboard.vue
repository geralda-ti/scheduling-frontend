<script setup>
import StatsWidget from '@/components/StatsWidget.vue';
import { ref, onMounted, computed } from 'vue';

const latestSchedules = ref([]);
const archive = ref(null);
const selectedClass = ref(null);
const selectedDay = ref(null);
const selectButtonValues = ref([
    { name: 'Semua', value: null },
    { name: 'Senin', value: 'Senin' },
    { name: 'Selasa', value: 'Selasa' },
    { name: 'Rabu', value: 'Rabu' },
    { name: 'Kamis', value: 'Kamis' },
    { name: 'Jumat', value: 'Jumat' }
]);

// Filter pencarian global
const filters = ref({
    global: { value: '', matchMode: 'contains' }
});

const filteredSchedules = computed(() => {
    return latestSchedules.value.filter((item) => {
        const matchClass = selectedClass.value ? item.className === selectedClass.value : true;
        const matchDay = selectedDay.value ? item.day === selectedDay.value : true;
        return matchClass && matchDay;
    });
});

const classOptions = computed(() => {
    if (!archive.value || !archive.value.schedules) return [{ name: 'Semua', value: null }];

    const classes = archive.value.schedules.map((item) => item.className);
    const uniqueClasses = [...new Set(classes)];
    return [{ name: 'Semua', value: null }, ...uniqueClasses.map((className) => ({ name: className, value: className }))];
});

onMounted(async () => {
    const lastArchive = JSON.parse(localStorage.getItem('lastSavedArchive'));
    const lastSchedules = JSON.parse(localStorage.getItem('lastSavedSchedule'));

    if (lastArchive?.academicYear && lastArchive?.semester && Array.isArray(lastSchedules)) {
        archive.value = {
            academicYear: lastArchive.academicYear,
            semester: lastArchive.semester,
            schedules: lastSchedules
        };
        latestSchedules.value = lastSchedules;
    } else {
        console.warn('Belum ada arsip atau jadwal yang tersimpan.');
    }
});
</script>

<template>
    <div class="grid grid-cols-12 gap-8">
        <!-- <div class="col-span-12 mt-4">
            <h2 class="text-4xl text-gray-500 mb-1" style="font-family: Georgia, serif">Selamat Datang di Aplikasi Penjadwalan Mata Pelajaran SMP Negeri 1 Tondano</h2>
        </div> -->

        <StatsWidget />

        <div class="col-span-12">
            <div v-if="archive" class="card flex flex-col gap-4">
                <div class="font-semibold text-xl mb-2">Jadwal Pelajaran TP. {{ archive.academicYear }}, Semester {{ archive.semester }}</div>

                <DataTable
                    ref="dt"
                    :value="filteredSchedules"
                    :paginator="true"
                    :rows="10"
                    :filters="filters"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    :rowsPerPageOptions="[5, 10, 25]"
                    currentPageReportTemplate="Showing {first} to {last} of {totalRecords} schedules"
                >
                    <template #header>
                        <div class="flex flex-wrap gap-2 items-center justify-between">
                            <div class="flex gap-2">
                                <Dropdown v-model="selectedClass" :options="classOptions" optionLabel="name" optionValue="value" placeholder="Pilih Kelas" />
                                <Dropdown v-model="selectedDay" :options="selectButtonValues" optionLabel="name" optionValue="value" placeholder="Pilih Hari" />
                            </div>
                            <div class="flex gap-2 items-center">
                                <IconField>
                                    <InputIcon>
                                        <i class="pi pi-search" />
                                    </InputIcon>
                                    <InputText v-model="filters['global'].value" placeholder="Search..." />
                                </IconField>
                            </div>
                        </div>
                    </template>

                    <Column field="day" header="Hari" style="min-width: 5rem" />
                    <Column field="period" header="Jam" style="min-width: 5rem" />
                    <Column field="teacherSubjectCode" header="Kode Guru-Mapel" style="min-width: 5rem" />
                    <Column field="subjectName" header="Mata Pelajaran" style="min-width: 12rem" />
                    <Column field="teacherName" header="Nama Guru" style="min-width: 14rem" />
                    <Column field="className" header="Kelas" style="min-width: 10rem" />
                </DataTable>
            </div>
        </div>
    </div>
</template>
