<script>
import { ref, onMounted } from 'vue';
import { getArchives, getArchiveOptions, deleteArchives } from '@/service/archiveService';
import { useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';

export default {
    setup() {
        const archives = ref([]);
        const activeIndex = ref(null);
        const selectedYear = ref('');
        const selectedSemester = ref('');
        const yearOptions = ref([]);
        const semesterOptions = ref([]);
        const router = useRouter();
        const toast = useToast();
        const deleteArchiveDialog = ref(false);
        const archiveToDelete = ref(null);

        const fetchArchives = async () => {
            try {
                const response = await getArchives(selectedYear.value, selectedSemester.value);
                archives.value = response.data;
            } catch (error) {
                console.error('Gagal mengambil data arsip:', error);
            }
        };

        const fetchOptions = async () => {
            try {
                const response = await getArchiveOptions();
                const data = response.data;

                const years = [...new Set(data.map((item) => item.academicYear))];
                const semesters = [...new Set(data.map((item) => item.semester))];

                yearOptions.value = years.map((y) => ({ label: y, value: y }));
                semesterOptions.value = semesters.map((s) => ({ label: s, value: s }));
            } catch (error) {
                console.error('Gagal mengambil opsi tahun/semester:', error);
            }
        };

        const goToArchiveDetail = (archive) => {
            const yearFormatted = archive.academicYear.replace('/', '-'); // e.g., "2025/2026" → "2025-2026"
            router.push(`/arsip/${yearFormatted}/${archive.semester}`);
        };

        const getSchedules = () => {
            fetchArchives();
        };

        const confirmDeleteArchive = (archive) => {
            archiveToDelete.value = archive;
            deleteArchiveDialog.value = true;
        };

        const deleteSelectedArchive = async () => {
            if (!archiveToDelete.value) return;
            try {
                await deleteArchives(archiveToDelete.value.academicYear, archiveToDelete.value.semester);
                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Arsip berhasil dihapus', life: 3000 });
                deleteArchiveDialog.value = false;
                archiveToDelete.value = null;
                fetchArchives();
            } catch (error) {
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal menghapus arsip', life: 3000 });
            }
        };

        onMounted(() => {
            fetchArchives();
            fetchOptions();
        });

        return {
            archives,
            activeIndex,
            selectedYear,
            selectedSemester,
            yearOptions,
            semesterOptions,
            getSchedules,
            router,
            goToArchiveDetail,
            toast,
            deleteArchiveDialog,
            archiveToDelete,
            confirmDeleteArchive,
            deleteSelectedArchive
        };
    }
};
</script>

<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">Arsip</div>
        <Toolbar class="mb-6">
            <template #start>
                <div>
                    <Dropdown v-model="selectedYear" :options="yearOptions" optionLabel="label" optionValue="value" placeholder="Pilih Tahun Pelajaran" class="mr-2 w-48" />
                    <Dropdown v-model="selectedSemester" :options="semesterOptions" optionLabel="label" optionValue="value" placeholder="Pilih Semester" class="mr-2 w-48" />
                </div>
                <div>
                    <Button label="Lihat Jadwal" severity="secondary" @click="getSchedules" />
                </div>
            </template>
        </Toolbar>
    </div>
    <div class="flex flex-col">
        <div v-for="(archive, index) in archives" :key="index" class="card p-4 flex justify-between items-center">
            <div class="cursor-pointer" @click="goToArchiveDetail(archive)">
                <div class="text-lg font-medium">Jadwal Pelajaran TP. {{ archive.academicYear }} Semester {{ archive.semester }}</div>
            </div>
            <Button icon="pi pi-trash" severity="danger" text @click="confirmDeleteArchive(archive)" />
        </div>
    </div>

    <Dialog v-model:visible="deleteArchiveDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true">
        <div class="flex items-center gap-4">
            <i class="pi pi-exclamation-triangle !text-3xl" />
            <span v-if="archiveToDelete">
                Apakah Anda yakin ingin menghapus arsip
                <b>{{ archiveToDelete.academicYear }}</b> Semester <b>{{ archiveToDelete.semester }}</b
                >?
            </span>
        </div>
        <template #footer>
            <Button label="Tidak" icon="pi pi-times" text @click="deleteArchiveDialog = false" />
            <Button label="Ya" icon="pi pi-check" @click="deleteSelectedArchive" />
        </template>
    </Dialog>

    <Toast />
</template>
