<script>
import { getClasses, createClass, getClass, updateClass, deletedClass } from '@/service/ClassService';
import { FilterMatchMode } from '@primevue/core/api';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
// import API from '../service/API';

export default {
    setup() {
        const toast = useToast(); // Jika Anda menggunakan toast untuk menampilkan notifikasi
        const dt = ref(); // DataTable reference
        const classes = ref([]); // Array untuk menyimpan mata pelajaran
        const classDialog = ref(false); // Untuk kontrol visibilitas dialog tambah/edit mata pelajaran
        const deleteClassDialog = ref(false); // Untuk konfirmasi penghapusan mata pelajaran
        const deleteClassesDialog = ref(false); // Untuk konfirmasi penghapusan beberapa mata pelajaran
        const kelas = ref({ className: '', tingkat: '' }); // Data mata pelajaran
        const isEditMode = ref(false);
        const selectedClasses = ref([]); // Data yang dipilih di DataTable
        const filters = ref({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS } // Filter global untuk pencarian
        });
        const submitted = ref(false); // Menandakan apakah form telah disubmit
        const tingkatan = ref([
            { label: 'VII', value: 'VII' },
            { label: 'VIII', value: 'VIII' },
            { label: 'IX', value: 'IX' }
        ]);

        const fetchClasses = async () => {
            try {
                const response = await getClasses();
                classes.value = response.data; // Menyimpan data ke dalam ref
            } catch (error) {
                console.error('Error fetching class:', error);
            }
        };

        const openNew = () => {
            kelas.value = {}; // Reset data kelas
            submitted.value = false; // Reset status submitted
            classDialog.value = true; // Tampilkan dialog
        };

        const editClass = async (classData) => {
            isEditMode.value = true; // Form dalam mode edit
            try {
                const response = await getClass(classData.classId);
                if (response.data && typeof response.data === 'object') {
                    kelas.value = response.data;
                    classDialog.value = true;
                } else {
                    console.error('Invalid data format from API:', response.data);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Invalid data format from API.' });
                }
            } catch (error) {
                console.error('Failed to fetch class details:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load class details.' });
            }
        };

        const saveClass = async () => {
            submitted.value = true;

            // Validasi: pastikan nama mata pelajaran ada
            if (kelas.value.className?.trim()) {
                try {
                    if (kelas.value.classId && isEditMode.value) {
                        // Jika mode edit, hanya update mata pelajaran (code tidak boleh diubah)
                        const updatedClass = {
                            className: kelas.value.className,
                            tingkat: kelas.value.tingkat
                        };

                        await updateClass(kelas.value.classId, updatedClass);

                        // Update data pada tampilan
                        const index = classes.value.findIndex((subj) => subj.classId === kelas.value.classId);
                        if (index !== -1) {
                            classes.value[index] = { ...kelas.value };
                        }
                        toast.add({ severity: 'success', summary: 'Successful', detail: 'Class Updated', life: 3000 });
                    } else {
                        // Jika tidak ada `code`, maka buat data baru (code bisa diisi oleh pengguna)
                        const response = await createClass(kelas.value);
                        classes.value.push(response.data);
                        toast.add({ severity: 'success', summary: 'Successful', detail: 'Class Created', life: 3000 });
                    }

                    // Reset dialog dan data
                    classDialog.value = false;
                    kelas.value = { className: '', tingkat: '' };
                    isEditMode.value = false; // Reset mode edit
                } catch (error) {
                    console.error('Error saving class:', error);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save class', life: 3000 });
                }
            }
        };

        const hideDialog = () => {
            classDialog.value = false; // Menyembunyikan dialog
            submitted.value = false; // Mereset status form (belum disubmit)
        };

        function confirmDeleteClass(selectedClass) {
            kelas.value = selectedClass; // Simpan data class yang akan dihapus
            deleteClassDialog.value = true; // Tampilkan modal dialog
        }

        const deleteClass = async (classData) => {
            try {
                await deletedClass(classData.classId); // Panggil API delete berdasarkan kode

                // Hapus class dari daftar setelah berhasil dihapus dari server
                classes.value = classes.value.filter((kelas) => kelas.classId !== classData.classId);

                deleteClassDialog.value = false;
                kelas.value = {};
                toast.add({ severity: 'success', summary: 'Successful', detail: 'Class Deleted', life: 3000 });
            } catch (error) {
                console.error('Failed to delete class:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete class' });
            }
        };

        function confirmDeleteSelected() {
            deleteClassesDialog.value = true;
        }

        const deleteSelectedClasses = async () => {
            try {
                // Looping dan hapus setiap class dari database
                await Promise.all(
                    selectedClasses.value.map(async (kelas) => {
                        await deletedClass(kelas.classId); // Hapus dari server
                    })
                );

                // Hapus class dari daftar di tampilan setelah berhasil dihapus di server
                classes.value = classes.value.filter((kelas) => !selectedClasses.value.includes(kelas));

                // Reset data setelah penghapusan
                deleteClassesDialog.value = false;
                selectedClasses.value = null;

                toast.add({ severity: 'success', summary: 'Successful', detail: 'Class Deleted', life: 3000 });
            } catch (error) {
                console.error('Failed to delete class:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete class', life: 3000 });
            }
        };

        function exportCSV() {
            dt.value.exportCSV();
        }

        // Memanggil fetchClasses saat komponen dimuat
        onMounted(() => {
            fetchClasses();
        });

        // Mengembalikan semua variabel agar bisa digunakan di template
        return {
            toast,
            dt,
            classes,
            classDialog,
            deleteClassDialog,
            deleteClassesDialog,
            kelas,
            selectedClasses,
            filters,
            submitted,
            tingkatan,
            openNew,
            isEditMode,
            saveClass,
            hideDialog,
            editClass,
            confirmDeleteClass,
            deleteClass,
            confirmDeleteSelected,
            deleteSelectedClasses,
            exportCSV
        };
    }
};
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <Button label="New" icon="pi pi-plus" severity="secondary" class="mr-2" @click="openNew" />
                    <Button label="Delete" icon="pi pi-trash" severity="secondary" @click="confirmDeleteSelected" :disabled="!selectedClasses || !selectedClasses.length" />
                </template>

                <template #end>
                    <Button label="Export" icon="pi pi-upload" severity="secondary" @click="exportCSV($event)" />
                </template>
            </Toolbar>

            <DataTable
                ref="dt"
                v-model:selection="selectedClasses"
                :value="classes"
                dataKey="classId"
                :paginator="true"
                :rows="10"
                :filters="filters"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} classes"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Mata Pelajaran</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters['global'].value" placeholder="Search..." />
                        </IconField>
                    </div>
                </template>

                <Column selectionMode="multiple" style="width: 3rem" :exportable="false"></Column>
                <Column field="className" header="Kelas" sortable style="min-width: 25rem"></Column>
                <Column field="tingkat" header="Tingkat" sortable style="min-width: 16rem"></Column>
                <Column :exportable="false" style="min-width: 12rem">
                    <template #body="slotProps">
                        <Button icon="pi pi-pencil" outlined rounded class="mr-2" @click="editClass(slotProps.data)" />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDeleteClass(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
        </div>

        <Dialog v-model:visible="classDialog" :style="{ width: '450px' }" header="Tambah Data" :modal="true">
            <div class="flex flex-col gap-6">
                <div>
                    <label for="className" class="block font-bold mb-3">Kelas</label>
                    <InputText id="className" v-model.trim="kelas.className" required="true" autofocus :invalid="submitted && !kelas.className" fluid />
                    <small v-if="submitted && !kelas.className" class="text-red-500">Mata Pelajaran is required.</small>
                </div>
                <div>
                    <label for="tingkat" class="block font-bold mb-3">Tingkat</label>
                    <Select id="tingkat" v-model="kelas.tingkat" :options="tingkatan" optionLabel="label" optionValue="value" placeholder="Select a tingkat" fluid></Select>
                </div>
            </div>

            <template #footer>
                <Button label="Cancel" icon="pi pi-times" text @click="hideDialog" />
                <Button label="Save" icon="pi pi-check" @click="saveClass" />
            </template>
        </Dialog>

        <Dialog v-model:visible="deleteClassDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="kelas"
                    >Are you sure you want to delete <b>{{ kelas.className }}</b
                    >?</span
                >
            </div>
            <template #footer>
                <Button label="No" icon="pi pi-times" text @click="deleteClassDialog = false" />
                <Button label="Yes" icon="pi pi-check" @click="deleteClass(kelas)" />
            </template>
        </Dialog>

        <Dialog v-model:visible="deleteClassesDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="kelas">Are you sure you want to delete the selected class?</span>
            </div>
            <template #footer>
                <Button label="No" icon="pi pi-times" text @click="deleteClassesDialog = false" />
                <Button label="Yes" icon="pi pi-check" text @click="deleteSelectedClasses" />
            </template>
        </Dialog>
    </div>
</template>
