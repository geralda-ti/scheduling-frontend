<script>
import { getTeachers, createTeacher, getTeacher, updateTeacher, deletedTeacher } from '@/service/TeacherService';
import { getSubjects } from '@/service/SubjectService';
import { FilterMatchMode } from '@primevue/core/api';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, computed } from 'vue';
// import { useRouter } from 'vue-router';
// import API from '../service/API';

export default {
    setup() {
        const toast = useToast(); // Jika Anda menggunakan toast untuk menampilkan notifikasi
        const dt = ref(); // DataTable reference
        const teachers = ref([]); // Array untuk menyimpan mata pelajaran
        const subjects = ref([]); // Menyimpan daftar subject dari API
        const teacherDialog = ref(false); // Untuk kontrol visibilitas dialog tambah/edit mata pelajaran
        const deleteTeacherDialog = ref(false); // Untuk konfirmasi penghapusan mata pelajaran
        const deleteTeachersDialog = ref(false); // Untuk konfirmasi penghapusan beberapa mata pelajaran
        const teacher = ref({ teacherCode: '', nip: 0, teacherName: '', subjectCodes: [], status: '' }); // Data mata pelajaran
        const isEditMode = ref(false);
        const selectedTeachers = ref([]); // Data yang dipilih di DataTable
        const filters = ref({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS } // Filter global untuk pencarian
        });
        const submitted = ref(false); // Menandakan apakah form telah disubmit
        const isValidNIP = ref(true); // Status validasi NIP
        const statuses = ref([
            { label: 'PNS', value: 'PNS' },
            { label: 'PPK', value: 'PPK' },
            { label: 'Honorer', value: 'Honorer' }
        ]);

        const fetchTeachers = async () => {
            try {
                const response = await getTeachers();
                teachers.value = response.data; // Menyimpan data ke dalam ref
            } catch (error) {
                console.error('Error fetching teachers:', error);
            }
        };

        // Fungsi untuk mengambil data subjects
        const fetchSubjects = async () => {
            try {
                const response = await getSubjects();
                subjects.value = response.data.map((subject) => ({
                    label: subject.subjectName,
                    value: subject.subjectCode
                }));
            } catch (error) {
                console.error('Error fetching subjects:', error);
            }
        };

        const teachersWithSubjectNames = computed(() => {
            return teachers.value.map((teacher) => ({
                ...teacher,
                subjectNames: teacher.subjectCodes
                    .map((code) => {
                        const subject = subjects.value.find((subject) => subject.value === code);
                        return subject ? subject.label : null;
                    })
                    .filter((name) => name) // Menghapus nilai undefined/null jika ada
                    .join('\n') // Gabungkan jadi string untuk tampilan
            }));
        });

        const openNew = () => {
            teacher.value = {}; // Reset data teacher
            submitted.value = false; // Reset status submitted
            teacherDialog.value = true; // Tampilkan dialog
        };

        const editTeacher = async (teacherData) => {
            isEditMode.value = true; // Form dalam mode edit
            try {
                await fetchSubjects(); // Pastikan subjects sudah tersedia
                const response = await getTeacher(teacherData.teacherCode);
                if (response.data && typeof response.data === 'object') {
                    // teacher.value = response.data;
                    teacher.value = {
                        ...response.data,
                        subjectNames: [] // Tambahkan properti subjectNames agar tidak undefined
                    };

                    // Pastikan subjectCodes dari API ada
                    teacher.value.subjectCodes = response.data.subjectCodes || [];

                    // Konversi subjectCodes ke subjectNames untuk ditampilkan di form
                    teacher.value.subjectNames = teacher.value.subjectCodes
                        .map((code) => {
                            const subject = subjects.value.find((s) => s.value === code);
                            return subject ? subject.label : null;
                        })
                        .filter((name) => name); // Hapus null jika ada kode yang tidak ditemukan

                    isValidNIP.value = /^\d+$/.test(teacher.value.nip); // Cek validasi saat data di-load
                    teacherDialog.value = true;
                } else {
                    console.error('Invalid data format from API:', response.data);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Invalid data format from API.' });
                }
            } catch (error) {
                console.error('Failed to fetch teacher details:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Mendapatkan Informasi Guru' });
            }
        };

        const validateNIP = () => {
            if (teacher.value.status === 'Honorer') {
                isValidNIP.value = true; // Jika honorer, tidak perlu validasi NIP
            } else {
                isValidNIP.value = /^\d+$/.test(teacher.value.nip); // Validasi hanya angka jika status bukan honorer
            }
            // Cek apakah input hanya angka
            // isValidNIP.value = /^\d+$/.test(teacher.value.nip);
        };

        const saveTeacher = async () => {
            submitted.value = true;
            validateNIP(); // Pastikan NIP hanya angka sebelum menyimpan

            if (!teacher.value.teacherName?.trim() || !isValidNIP.value) {
                return; // Jika nama kosong atau NIP tidak valid, hentikan
            }
            // Validasi: pastikan nama mata pelajaran ada

            try {
                // const teacherData = {
                //     teacherCode: teacher.value.teacherCode,
                //     nip: teacher.value.nip,
                //     teacherName: teacher.value.teacherName,
                //     subjectCodes: teacher.value.subjectCodes,
                //     status: teacher.value.status
                // };

                if (teacher.value.teacherCode && isEditMode.value) {
                    // Jika mode edit, hanya update mata pelajaran (code tidak boleh diubah)
                    const updatedTeacher = {
                        nip: teacher.value.nip,
                        teacherName: teacher.value.teacherName,
                        status: teacher.value.status,
                        subjectCodes: teacher.value.subjectCodes
                    };

                    await updateTeacher(teacher.value.teacherCode, updatedTeacher);

                    // Update data pada tampilan
                    const index = teachers.value.findIndex((subj) => subj.teacherCode === teacher.value.teacherCode);
                    if (index !== -1) {
                        teachers.value[index] = { ...teacher.value };
                    }
                    toast.add({ severity: 'success', summary: 'Sukses', detail: 'Guru Diedit', life: 3000 });
                } else {
                    // Jika tidak ada `code`, maka buat data baru (code bisa diisi oleh pengguna)
                    const response = await createTeacher(teacher.value);
                    teachers.value.push(response.data);
                    toast.add({ severity: 'success', summary: 'Sukses', detail: 'Guru Ditambahkan', life: 3000 });
                }

                // Reset dialog dan data
                teacherDialog.value = false;
                teacher.value = { teacherCode: '', nip: 0, teacherName: '', subjectCodes: [], status: '' };
                isEditMode.value = false; // Reset mode edit
            } catch (error) {
                console.error('Error saving teacher:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menyimpan Guru', life: 3000 });
            }
        };

        const hideDialog = () => {
            teacherDialog.value = false; // Menyembunyikan dialog
            submitted.value = false; // Mereset status form (belum disubmit)
        };

        function confirmDeleteTeacher(selectedTeacher) {
            teacher.value = selectedTeacher; // Simpan data teacher yang akan dihapus
            deleteTeacherDialog.value = true; // Tampilkan modal dialog
        }

        const deleteTeacher = async (teacherData) => {
            try {
                await deletedTeacher(teacherData.teacherCode); // Panggil API delete berdasarkan kode

                // Hapus teacher dari daftar setelah berhasil dihapus dari server
                teachers.value = teachers.value.filter((teacher) => teacher.teacherCode !== teacherData.teacherCode);

                deleteTeacherDialog.value = false;
                teacher.value = {};
                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Guru Dihapus', life: 3000 });
            } catch (error) {
                console.error('Failed to delete teacher:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menghapus Guru' });
            }
        };

        function confirmDeleteSelected() {
            deleteTeachersDialog.value = true;
        }

        const deleteSelectedTeachers = async () => {
            try {
                // Looping dan hapus setiap teacher dari database
                await Promise.all(
                    selectedTeachers.value.map(async (teacher) => {
                        await deletedTeacher(teacher.teacherCode); // Hapus dari server
                    })
                );

                // Hapus teacher dari daftar di tampilan setelah berhasil dihapus di server
                teachers.value = teachers.value.filter((teacher) => !selectedTeachers.value.some((selected) => selected.teacherCode === teacher.teacherCode));

                // teachers.value = teachers.value.filter((teacher) => !selectedTeachers.value.includes(teacher));

                // Reset data setelah penghapusan
                deleteTeachersDialog.value = false;
                selectedTeachers.value = null;

                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Guru Dihapus', life: 3000 });
            } catch (error) {
                console.error('Failed to delete teachers:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menghapus Guru', life: 3000 });
            }
        };

        // Memanggil fetchTeachers saat komponen dimuat
        onMounted(() => {
            fetchTeachers();
            fetchSubjects(); // Panggil saat komponen dimuat
        });

        // Mengembalikan semua variabel agar bisa digunakan di template
        return {
            toast,
            dt,
            teachers,
            subjects,
            teacherDialog,
            deleteTeacherDialog,
            deleteTeachersDialog,
            teacher,
            selectedTeachers,
            filters,
            submitted,
            statuses,
            openNew,
            isEditMode,
            isValidNIP,
            saveTeacher,
            hideDialog,
            editTeacher,
            confirmDeleteTeacher,
            deleteTeacher,
            confirmDeleteSelected,
            deleteSelectedTeachers,
            validateNIP,
            teachersWithSubjectNames
        };
    }
};
</script>

<template>
    <div>
        <div class="card">
            <div class="flex flex-col md:flex-row items-center justify-between mb-4">
                <div class="font-semibold text-xl mb-2">Guru</div>
                <div class="flex gap-2 items-center">
                    <Button icon="pi pi-plus" severity="secondary" class="w-auto" @click="openNew" />
                    <Button icon="pi pi-trash" severity="secondary" @click="confirmDeleteSelected" :disabled="!selectedTeachers || !selectedTeachers.length" class="w-auto" />
                    <IconField>
                        <InputIcon>
                            <i class="pi pi-search" />
                        </InputIcon>
                        <InputText v-model="filters['global'].value" placeholder="Search..." />
                    </IconField>
                </div>
            </div>
            <!-- <Toolbar class="mb-6">
                <template #start>
                    <Button label="New" icon="pi pi-plus" severity="secondary" class="mr-2" @click="openNew" />
                    <Button label="Delete" icon="pi pi-trash" severity="secondary" @click="confirmDeleteSelected" :disabled="!selectedTeachers || !selectedTeachers.length" />
                </template>

                <template #end>
                    <Button label="Import" icon="pi pi-upload" severity="secondary" class="mr-2" />
                </template>
            </Toolbar> -->

            <DataTable
                ref="dt"
                v-model:selection="selectedTeachers"
                :value="teachersWithSubjectNames"
                dataKey="teacherCode"
                :paginator="true"
                :rows="10"
                :filters="filters"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} teachers"
            >
                <!-- <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Guru Mata Pelajaran</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters['global'].value" placeholder="Search..." />
                        </IconField>
                    </div>
                </template> -->

                <Column selectionMode="multiple" style="width: 3rem" :exportable="false"></Column>
                <Column field="teacherCode" header="Kode Guru" sortable style="min-width: 9rem"></Column>
                <Column field="nip" header="NIP/NIPPPK" sortable style="min-width: 12rem"></Column>
                <Column field="teacherName" header="Nama Guru" sortable style="min-width: 15rem"></Column>
                <Column field="subjectNames" header="Mata Pelajaran" sortable style="min-width: 11rem; white-space: pre-line"></Column>
                <Column field="status" header="Status" sortable style="min-width: 7rem"></Column>
                <Column :exportable="false" style="min-width: 8rem">
                    <template #body="slotProps">
                        <Button icon="pi pi-pencil" outlined rounded class="mr-2" @click="editTeacher(slotProps.data)" />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDeleteTeacher(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
        </div>

        <Dialog v-model:visible="teacherDialog" :style="{ width: '450px' }" header="Tambah Data" :modal="true">
            <div class="flex flex-col gap-6">
                <div>
                    <label for="teacherCode" class="block font-bold mb-3">Kode Guru</label>
                    <InputText id="teacherCode" v-model.trim="teacher.teacherCode" :readonly="isEditMode" required="true" autofocus :invalid="submitted && !teacher.teacherCode" fluid />
                    <small v-if="submitted && !teacher.teacherCode" class="text-red-500">Kode is required.</small>
                </div>
                <div>
                    <label for="nip" class="block font-bold mb-3">NIP/NIPPPK</label>
                    <InputText id="nip" v-model.trim="teacher.nip" @input="validateNIP" @blur="validateNIP" :invalid="submitted && (!teacher.nip || !isValidNIP) && teacher.status !== 'Honorer'" fluid :disabled="teacher.status === 'Honorer'" />
                    <small v-if="submitted && !teacher.nip && teacher.status !== 'Honorer'" class="text-red-500">NIP/NIPPPK is required.</small>
                    <small v-if="submitted && !isValidNIP && teacher.status !== 'Honorer'" class="text-red-500">NIP harus berupa angka.</small>
                </div>
                <div>
                    <label for="teacherName" class="block font-bold mb-3">Nama Guru</label>
                    <InputText id="teacherName" v-model.trim="teacher.teacherName" required="true" autofocus :invalid="submitted && !teacher.teacherName" fluid />
                    <small v-if="submitted && !teacher.teacherName" class="text-red-500">Nama Guru is required.</small>
                </div>
                <div>
                    <label for="subjectName" class="block font-bold mb-3">Mata Pelajaran</label>
                    <MultiSelect id="subjectName" v-model="teacher.subjectCodes" :options="subjects" optionLabel="label" optionValue="value" placeholder="Select a subjects" fluid />
                    <small v-if="submitted && !teacher.subjectCodes" class="text-red-500">Mata Pelajaran is required.</small>
                </div>
                <div>
                    <label for="status" class="block font-bold mb-3">Status</label>
                    <Select id="status" v-model="teacher.status" :options="statuses" optionLabel="label" optionValue="value" placeholder="Select a status" fluid></Select>
                </div>
            </div>

            <template #footer>
                <Button label="Cancel" icon="pi pi-times" text @click="hideDialog" />
                <Button label="Save" icon="pi pi-check" @click="saveTeacher" />
            </template>
        </Dialog>

        <Dialog v-model:visible="deleteTeacherDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="teacher"
                    >Are you sure you want to delete <b>{{ teacher.teacherName }}</b
                    >?</span
                >
            </div>
            <template #footer>
                <Button label="No" icon="pi pi-times" text @click="deleteTeacherDialog = false" />
                <Button label="Yes" icon="pi pi-check" @click="deleteTeacher(teacher)" />
            </template>
        </Dialog>

        <Dialog v-model:visible="deleteTeachersDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="teacher">Are you sure you want to delete the selected teachers?</span>
            </div>
            <template #footer>
                <Button label="No" icon="pi pi-times" text @click="deleteTeachersDialog = false" />
                <Button label="Yes" icon="pi pi-check" text @click="deleteSelectedTeachers" />
            </template>
        </Dialog>
    </div>
</template>
