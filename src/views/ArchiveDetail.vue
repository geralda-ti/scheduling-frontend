<script>
import { ref, onMounted, computed } from 'vue';
import { getArchives } from '@/service/archiveService';
import { useRouter, useRoute } from 'vue-router';

export default {
    setup() {
        const archive = ref(null);
        const router = useRouter();
        const route = useRoute();
        const academicYearRaw = route.params.academicYear;
        const academicYear = academicYearRaw.replace('-', '/');
        const semester = route.params.semester;
        const selectedDay = ref('Senin');
        const selectedClass = ref(null);
        const selectButtonValues = ref([
            { name: 'Semua', value: null },
            { name: 'Senin', value: 'Senin' },
            { name: 'Selasa', value: 'Selasa' },
            { name: 'Rabu', value: 'Rabu' },
            { name: 'Kamis', value: 'Kamis' },
            { name: 'Jumat', value: 'Jumat' }
        ]);
        const filters = ref({
            global: { value: null, matchMode: 'contains' }
        });

        const fetchArchive = async () => {
            try {
                const response = await getArchives(academicYear, semester);
                // Asumsinya hanya satu data yang cocok
                archive.value = response.data[0];
            } catch (error) {
                console.error('Gagal memuat arsip:', error);
            }
        };

        const filteredSchedules = computed(() => {
            if (!archive.value || !archive.value.schedules) return [];

            const baseSchedules = archive.value.schedules.filter((schedule) => {
                const matchDay = selectedDay.value === null || selectedDay.value === 'Semua' || schedule.day === selectedDay.value;
                const matchClass = selectedClass.value === null || schedule.className === selectedClass.value;
                return matchDay && matchClass;
            });

            return baseSchedules;
        });

        const classOptions = computed(() => {
            if (!archive.value || !archive.value.schedules) return [{ name: 'Semua', value: null }];

            const classes = archive.value.schedules.map((item) => item.className);
            const uniqueClasses = [...new Set(classes)];
            return [{ name: 'Semua', value: null }, ...uniqueClasses.map((className) => ({ name: className, value: className }))];
        });

        const activeButton = computed(() => {
            return selectButtonValues.value.find((button) => button.value === selectedDay.value);
        });

        onMounted(() => {
            fetchArchive();
            selectedDay.value = null;
            selectedClass.value = null;
        });

        return {
            filters,
            archive,
            router,
            route,
            academicYearRaw,
            academicYear,
            semester,
            selectedDay,
            selectedClass,
            selectButtonValues,
            filteredSchedules,
            classOptions,
            activeButton
        };
    }
};
</script>

<template>
    <div class="flex flex-col">
        <div v-if="archive" class="card flex flex-col gap-4">
            <div class="font-semibold text-xl mb-2">Jadwal Pelajaran TP. {{ archive.academicYear }}, Semester {{ archive.semester }}</div>
            <DataTable
                ref="dt"
                :value="filteredSchedules"
                :rowClass="getRowClass"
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

                <Column field="day" header="Hari" style="min-width: 5rem"></Column>
                <Column field="period" header="Jam" style="min-width: 5rem"></Column>
                <Column field="teacherSubjectCode" header="Kode Guru-Mapel" style="min-width: 5rem"></Column>
                <Column field="subjectName" header="Mata Pelajaran" style="min-width: 12rem"></Column>
                <Column field="teacherName" header="Nama Guru" style="min-width: 14rem"></Column>
                <Column field="className" header="Kelas" style="min-width: 10rem"></Column>
            </DataTable>
        </div>
    </div>
</template>
