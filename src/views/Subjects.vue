<script>
import { getSubjects, createSubject, getSubject, updateSubject, deletedSubject } from '@/service/SubjectService';
import { FilterMatchMode } from '@primevue/core/api';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
// import API from '../service/API';

export default {
    setup() {
        const toast = useToast(); // Jika Anda menggunakan toast untuk menampilkan notifikasi
        const dt = ref(); // DataTable reference
        const subjects = ref([]); // Array untuk menyimpan mata pelajaran
        const deleteSubjectDialog = ref(false); // Untuk konfirmasi penghapusan mata pelajaran
        const deleteSubjectsDialog = ref(false); // Untuk konfirmasi penghapusan beberapa mata pelajaran
        const subject = ref({ subjectCode: '', subjectName: '', creditHours: '' }); // Data mata pelajaran
        const isEditMode = ref(false);
        const selectedSubjects = ref([]); // Data yang dipilih di DataTable
        const filters = ref({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS } // Filter global untuk pencarian
        });
        const submitted = ref(false); // Menandakan apakah form telah disubmit

        const fetchSubjects = async () => {
            try {
                const response = await getSubjects();
                subjects.value = response.data; // Menyimpan data ke dalam ref
            } catch (error) {
                console.error('Error fetching subject:', error);
            }
        };

        const editSubject = async (subjectData) => {
            isEditMode.value = true; // Form dalam mode edit
            try {
                const response = await getSubject(subjectData.subjectCode);
                if (response.data && typeof response.data === 'object') {
                    subject.value = response.data;
                } else {
                    console.error('Invalid data format from API:', response.data);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Invalid data format from API.' });
                }
            } catch (error) {
                console.error('Failed to fetch subject details:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Mendapatkan Informasi Mata Pelajaran' });
            }
        };

        const saveSubject = async () => {
            submitted.value = true;

            // Validasi: pastikan nama mata pelajaran ada
            if (subject.value.subjectName?.trim()) {
                try {
                    if (subject.value.subjectCode && isEditMode.value) {
                        // Jika mode edit, hanya update mata pelajaran (code tidak boleh diubah)
                        const updatedSubject = {
                            subjectName: subject.value.subjectName,
                            creditHours: subject.value.creditHours
                        };

                        await updateSubject(subject.value.subjectCode, updatedSubject);

                        // Update data pada tampilan
                        const index = subjects.value.findIndex((subj) => subj.subjectCode === subject.value.subjectCode);
                        if (index !== -1) {
                            subjects.value[index] = { ...subject.value };
                        }

                        submitted.value = false; // Reset setelah form valid
                        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Mata Pelajaran Diedit', life: 3000 });
                    } else {
                        // Jika tidak ada `code`, maka buat data baru (code bisa diisi oleh pengguna)
                        const response = await createSubject(subject.value);
                        subjects.value.push(response.data);

                        submitted.value = false; // Reset setelah form valid
                        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Mata Pelajaran Ditambahkan', life: 3000 });
                    }

                    // Reset dialog dan data
                    subject.value = { subjectCode: '', subjectName: '', creditHours: '' };
                    isEditMode.value = false; // Reset mode edit
                } catch (error) {
                    console.error('Error saving subject:', error);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menyimpan Mata Pelajaran', life: 3000 });
                }
            }
        };

        function confirmDeleteSubject(selectedSubject) {
            subject.value = selectedSubject; // Simpan data subject yang akan dihapus
            deleteSubjectDialog.value = true; // Tampilkan modal dialog
        }

        const deleteSubject = async (subjectData) => {
            try {
                await deletedSubject(subjectData.subjectCode); // Panggil API delete berdasarkan kode

                // Hapus subject dari daftar setelah berhasil dihapus dari server
                subjects.value = subjects.value.filter((subject) => subject.subjectCode !== subjectData.subjectCode);

                deleteSubjectDialog.value = false;
                subject.value = {};
                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Mata Pelajaran Dihapus', life: 3000 });
            } catch (error) {
                console.error('Failed to delete subject:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menghapus Mata Pelajaran' });
            }
        };

        function confirmDeleteSelected() {
            deleteSubjectsDialog.value = true;
        }

        const deleteSelectedSubjects = async () => {
            try {
                // Looping dan hapus setiap subject dari database
                await Promise.all(
                    selectedSubjects.value.map(async (subject) => {
                        await deletedSubject(subject.subjectCode); // Hapus dari server
                    })
                );

                // Hapus subject dari daftar di tampilan setelah berhasil dihapus di server
                subjects.value = subjects.value.filter((subject) => !selectedSubjects.value.includes(subject));

                // Reset data setelah penghapusan
                deleteSubjectsDialog.value = false;
                selectedSubjects.value = null;

                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Mata Pelajaran Dihapus', life: 3000 });
            } catch (error) {
                console.error('Failed to delete subject:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menghapus Mata Pelajaran', life: 3000 });
            }
        };

        function exportCSV() {
            dt.value.exportCSV();
        }

        // Memanggil fetchSubjects saat komponen dimuat
        onMounted(() => {
            fetchSubjects();
        });

        // Mengembalikan semua variabel agar bisa digunakan di template
        return {
            toast,
            dt,
            subjects,
            deleteSubjectDialog,
            deleteSubjectsDialog,
            subject,
            selectedSubjects,
            filters,
            submitted,
            isEditMode,
            saveSubject,
            editSubject,
            confirmDeleteSubject,
            deleteSubject,
            confirmDeleteSelected,
            deleteSelectedSubjects,
            exportCSV
        };
    }
};
</script>

<template>
    <Fluid>
        <div class="flex flex-col md:flex-row gap-4">
            <div class="md:w-[60%]">
                <div class="card flex flex-col gap-4">
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <div class="font-semibold text-xl">Mata Pelajaran</div>
                        <div class="flex md:flex-row flex-col gap-2 items-center">
                            <Button icon="pi pi-trash" severity="secondary" @click="confirmDeleteSelected" :disabled="!selectedSubjects || !selectedSubjects.length" class="w-auto" />
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search" />
                                </InputIcon>
                                <InputText v-model="filters['global'].value" placeholder="Search..." />
                            </IconField>
                        </div>
                    </div>
                    <DataTable
                        ref="dt"
                        v-model:selection="selectedSubjects"
                        :value="subjects"
                        dataKey="subjectCode"
                        :paginator="true"
                        :rows="10"
                        :filters="filters"
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        :rowsPerPageOptions="[5, 10, 25]"
                        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} subjects"
                    >
                        <Column selectionMode="multiple" style="width: 3rem" :exportable="false"></Column>
                        <Column field="subjectCode" header="Kode MAPEL" sortable style="min-width: 5rem"></Column>
                        <Column field="subjectName" header="Mata Pelajaran" sortable style="min-width: 10rem"></Column>
                        <Column field="creditHours" header="SKS" sortable style="min-width: 5rem"></Column>
                        <Column :exportable="false" style="min-width: 5rem">
                            <template #body="slotProps">
                                <Button icon="pi pi-pencil" outlined rounded class="mr-2" @click="editSubject(slotProps.data)" />
                                <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDeleteSubject(slotProps.data)" />
                            </template>
                        </Column>
                    </DataTable>
                </div>
            </div>
            <div class="md:w-[40%]">
                <div class="card flex flex-col gap-4">
                    <div class="font-semibold text-xl">Tambah Data Mata Pelajaran</div>
                    <div class="grid grid-cols-12 gap-2">
                        <label for="subjectCode" class="flex items-center col-span-12 mb-2 md:col-span-4 md:mb-0">Kode MAPEL</label>
                        <div class="col-span-12 md:col-span-8">
                            <InputText id="subjectCode" v-model.trim="subject.subjectCode" required="true" autofocus :invalid="submitted && !subject.subjectCode" fluid />
                            <small v-if="submitted && !subject.subjectCode" class="text-red-500">Kode MAPEL is required.</small>
                        </div>
                    </div>
                    <div class="grid grid-cols-12 gap-2">
                        <label for="subjectName" class="flex items-center col-span-12 mb-2 md:col-span-4 md:mb-0">Mata Pelajaran</label>
                        <div class="col-span-12 md:col-span-8">
                            <InputText id="subjectName" v-model.trim="subject.subjectName" required="true" autofocus :invalid="submitted && !subject.subjectName" fluid />
                            <small v-if="submitted && !subject.subjectName" class="text-red-500">Mata Pelajaran is required.</small>
                        </div>
                    </div>
                    <div class="grid grid-cols-12 gap-2">
                        <label for="creditHours" class="flex items-center col-span-12 mb-2 md:col-span-4 md:mb-0">SKS</label>
                        <div class="col-span-12 md:col-span-8">
                            <InputText id="creditHours" v-model.trim="subject.creditHours" required="true" autofocus :invalid="submitted && !subject.creditHours" fluid />
                            <small v-if="submitted && !subject.creditHours" class="text-red-500">SKS is required.</small>
                        </div>
                    </div>
                    <Button label="Save" icon="pi pi-check" @click="saveSubject" />
                </div>
            </div>
        </div>

        <Dialog v-model:visible="deleteSubjectDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="subject"
                    >Are you sure you want to delete <b>{{ subject.subjectName }}</b
                    >?</span
                >
            </div>
            <template #footer>
                <Button label="No" icon="pi pi-times" text @click="deleteSubjectDialog = false" />
                <Button label="Yes" icon="pi pi-check" @click="deleteSubject(subject)" />
            </template>
        </Dialog>

        <Dialog v-model:visible="deleteSubjectsDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="subject">Are you sure you want to delete the selected subject?</span>
            </div>
            <template #footer>
                <Button label="No" icon="pi pi-times" text @click="deleteSubjectsDialog = false" />
                <Button label="Yes" icon="pi pi-check" text @click="deleteSelectedSubjects" />
            </template>
        </Dialog>
    </Fluid>
</template>
