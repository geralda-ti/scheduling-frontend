<script>
import { getTeachingAssignments, createTeachingAssignment, getTeachingAssignment, updateTeachingAssignment, deletedTeachingAssignment } from '@/service/TeachingAssignmentService';
import { getTeacherSubjects } from '@/service/TeacherSubjectService';
import { getClasses } from '@/service/ClassService';
import { FilterMatchMode } from '@primevue/core/api';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, computed } from 'vue';

export default {
    setup() {
        const classes = ref([]);
        const all_teacher_subjects = ref([]); // Simpan semua data tanpa filter
        const teacher_subjects = ref([]);
        const teaching_assignments = ref([]);
        const teaching_assignment = ref({ teacherSubjectCode: '', teacherName: '', subjectName: '', classIds: [] });
        const toast = useToast();
        const submitted = ref(false);
        const filters = ref({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS } // Filter global untuk pencarian
        });
        const selectedAssignments = ref([]);
        const selectedClassesText = ref('');
        const usedTeacherSubjectCodes = ref([]);
        const unavailableClasses = ref([]);
        const isEditMode = ref(false);
        const deleteTeachmentDialog = ref(false);
        const deleteTeachmentsDialog = ref(false);
        const teachmentDialog = ref(false);
        const responsibilities = ref([
            { label: 'Lab IPA', value: 'Lab IPA' },
            { label: 'Perpustakaan', value: 'Perpustakaan' },
            { label: 'Wakil Kesiswaan', value: 'Wakil Kesiswaan' },
            { label: 'Wakil Kurikulum', value: 'Wakil Kurikulum' }
        ]);

        const openNew = () => {
            teaching_assignment.value = { teacherSubjectCode: '', teacherName: '', subjectName: '', classIds: [] };
            selectedClassesText.value = '';
            submitted.value = false; // Reset status submitted
            teachmentDialog.value = true; // Tampilkan dialog
        };

        const hideDialog = () => {
            teachmentDialog.value = false; // Menyembunyikan dialog
            submitted.value = false; // Mereset status form (belum disubmit)
            selectedClassesText.value = '';
        };

        const fetchTeacherSubjects = async () => {
            try {
                const response = await getTeacherSubjects();
                all_teacher_subjects.value = response.data.map((ts) => ({
                    label: ts.code,
                    value: ts.code,
                    teacherName: ts.teacherName,
                    subjectName: ts.subjectName
                }));

                filterAvailableTeacherSubjects();
            } catch (error) {
                console.error('Error fetching teacher subjects:', error);
            }
        };

        const fetchClasses = async () => {
            try {
                const response = await getClasses();
                classes.value = response.data.map((cls) => ({
                    label: cls.className,
                    value: cls.classId
                }));
            } catch (error) {
                console.error('Error fetching classes:', error);
            }
        };

        const fetchTeachingAssignments = async () => {
            teaching_assignments.value = [];

            try {
                // if (teacher_subjects.value.length === 0) {
                //     await fetchTeacherSubjects();
                // }
                // if (classes.value.length === 0) {
                //     await fetchClasses();
                // }

                const response = await getTeachingAssignments();
                teaching_assignments.value = response.data.map((assignment) => {
                    // Cari teacherName dan subjectName dari teacher_subjects
                    const found = all_teacher_subjects.value.find((ts) => ts.value === assignment.teacherSubjectCode);

                    const classNames = assignment.classIds.map((classId) => {
                        const cls = classes.value.find((c) => c.value === classId);
                        return cls ? cls.label : classId; // fallback ke classId jika nama tidak ditemukan
                    });

                    return {
                        ...assignment,
                        teacherName: found ? found.teacherName : '-',
                        subjectName: found ? found.subjectName : '-',
                        classNames: classNames
                    };
                });

                // Ambil semua kode teacherSubject yang sudah digunakan
                usedTeacherSubjectCodes.value = teaching_assignments.value.map((a) => a.teacherSubjectCode);
                filterAvailableTeacherSubjects();
            } catch (error) {
                console.error('Failed to fetch assignments:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data pembagian tugas' });
            }
        };

        const filterAvailableTeacherSubjects = () => {
            teacher_subjects.value = all_teacher_subjects.value
                .filter((ts) => {
                    return !usedTeacherSubjectCodes.value.includes(ts.value) || ts.value === teaching_assignment.value.teacherSubjectCode;
                })
                .sort((a, b) => {
                    if (a.subjectName !== b.subjectName) {
                        return a.subjectName.localeCompare(b.subjectName);
                    }
                    return a.value.localeCompare(b.value);
                });
        };

        const resetForm = () => {
            teaching_assignment.value = { teacherSubjectCode: '', teacherName: '', subjectName: '', classIds: [] };
            unavailableClasses.value = [];
            selectedClassesText.value = '';
            isEditMode.value = false;
        };

        const saveTeachingAssignment = async () => {
            submitted.value = true;

            if (teaching_assignment.value.teacherSubjectCode && teaching_assignment.value.classIds.length) {
                try {
                    const payload = {
                        teacherSubjectCode: teaching_assignment.value.teacherSubjectCode,
                        classIds: teaching_assignment.value.classIds
                    };

                    if (isEditMode.value && teaching_assignment.value.teachmentId) {
                        await updateTeachingAssignment(teaching_assignment.value.teachmentId, payload);
                        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Tugas mengajar berhasil diperbarui', life: 3000 });
                    } else {
                        await createTeachingAssignment(payload);
                        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Tugas mengajar berhasil disimpan', life: 3000 });
                    }

                    teachmentDialog.value = false;
                    resetForm();
                    fetchTeachingAssignments();
                } catch (error) {
                    console.error('Failed to save assignment:', error);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal menyimpan pembagian tugas', life: 3000 });
                }
            }
        };

        const updateTeacherSubjectInfo = () => {
            const selected = teacher_subjects.value.find((ts) => ts.value === teaching_assignment.value.teacherSubjectCode);
            if (selected) {
                teaching_assignment.value.teacherName = selected.teacherName;
                teaching_assignment.value.subjectName = selected.subjectName;
                updateUnavailableClasses();
            } else {
                teaching_assignment.value.teacherName = '';
                teaching_assignment.value.subjectName = '';
                unavailableClasses.value = [];
            }
        };

        const updateSelectedClasses = () => {
            if (!teaching_assignment.value.classIds || !Array.isArray(teaching_assignment.value.classIds)) {
                teaching_assignment.value.classIds = []; // Antisipasi data null
            }

            selectedClassesText.value = teaching_assignment.value.classIds
                .map((classId) => {
                    const cls = classes.value.find((c) => c.value === classId);
                    return cls ? cls.label : '';
                })
                .filter((name) => name !== '')
                .join(', ');
        };

        const updateUnavailableClasses = () => {
            const selectedSubjectName = teaching_assignment.value.subjectName;

            // Ambil semua classIds yang sudah dipakai oleh subjectName yang sama, kecuali class yang lagi diedit
            const usedClasses = new Set();

            teaching_assignments.value.forEach((assignment) => {
                if (assignment.subjectName === selectedSubjectName) {
                    assignment.classIds.forEach((clsId) => {
                        // Hanya tambahkan ke unavailable jika bukan kelas yang sedang diedit
                        if (!teaching_assignment.value.classIds.includes(clsId)) {
                            usedClasses.add(clsId);
                        }
                    });
                }
            });

            unavailableClasses.value = Array.from(usedClasses);
        };

        const availableClasses = computed(() => {
            if (isEditMode.value) {
                // Saat edit, izinkan kelas yang sedang diedit untuk tetap muncul
                return classes.value.filter((cls) => {
                    return !unavailableClasses.value.includes(cls.value) || teaching_assignment.value.classIds.includes(cls.value);
                });
            } else {
                // Saat tambah baru, filter normal (kelas unavailable disembunyikan)
                return classes.value.filter((cls) => !unavailableClasses.value.includes(cls.value));
            }
        });

        const editTeachingAssignment = async (teachmentData) => {
            isEditMode.value = true; // Form dalam mode edit
            try {
                const response = await getTeachingAssignment(teachmentData.teachmentId);

                if (response.data && typeof response.data === 'object') {
                    // Set data teaching_assignment dari response
                    teaching_assignment.value = {
                        teachmentId: response.data.teachmentId,
                        teacherSubjectCode: response.data.teacherSubjectCode,
                        teacherName: '',
                        subjectName: '',
                        classIds: response.data.classIds ? [...response.data.classIds] : []
                    };

                    // Pastikan teacher_subjects sudah di-load
                    if (all_teacher_subjects.value.length === 0) {
                        await fetchTeacherSubjects();
                    }

                    // Cari teacherName dan subjectName dari all_teacher_subjects
                    const selected = all_teacher_subjects.value.find((ts) => ts.value === response.data.teacherSubjectCode);
                    if (selected) {
                        teaching_assignment.value.teacherName = selected.teacherName;
                        teaching_assignment.value.subjectName = selected.subjectName;
                    } else {
                        teaching_assignment.value.teacherName = '-';
                        teaching_assignment.value.subjectName = '-';
                    }

                    // Update input text kelas yang terpilih
                    updateSelectedClasses();
                    // Update daftar kelas yang tidak bisa dipilih
                    updateUnavailableClasses();
                    // Filter ulang teacher_subjects agar kode yang sedang diedit tetap muncul
                    filterAvailableTeacherSubjects();

                    teachmentDialog.value = true;
                } else {
                    console.error('Invalid data format from API:', response.data);
                    toast.add({ severity: 'error', summary: 'Error', detail: 'Invalid data format from API.' });
                }
            } catch (error) {
                console.error('Failed to fetch class details:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mendapatkan informasi tugas mengajar' });
            }
        };

        const deleteTeachingAssignment = async (teacherSubjectCode) => {
            try {
                await deletedTeachingAssignment(teacherSubjectCode); // Panggil API delete berdasarkan kode

                // Hapus class dari daftar setelah berhasil dihapus dari server
                teaching_assignments.value = teaching_assignments.value.filter((assignment) => assignment.teacherSubjectCode !== teacherSubjectCode);

                await fetchTeacherSubjects();
                filterAvailableTeacherSubjects();

                deleteTeachmentDialog.value = false;
                teaching_assignment.value = {};
                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Tugas mengajar dihapus', life: 3000 });
            } catch (error) {
                console.error('Failed to delete class:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal menghapus tugas mengajar' });
            }
        };

        function confirmDeleteTeachment(selectedTeachingAssignment) {
            teaching_assignment.value = selectedTeachingAssignment;
            deleteTeachmentDialog.value = true; // Tampilkan modal dialog
        }

        function confirmDeleteSelected() {
            deleteTeachmentsDialog.value = true;
        }

        const deleteSelectedTeachments = async () => {
            try {
                // Looping dan hapus setiap class dari database
                await Promise.all(
                    selectedAssignments.value.map(async (teachment) => {
                        await deletedTeachingAssignment(teachment.teacherSubjectCode); // Hapus dari server
                    })
                );

                // Hapus class dari daftar di tampilan setelah berhasil dihapus di server
                teaching_assignments.value = teaching_assignments.value.filter((teachment) => !selectedAssignments.value.includes(teachment));

                await fetchTeacherSubjects();
                filterAvailableTeacherSubjects();

                // Reset data setelah penghapusan
                deleteTeachmentsDialog.value = false;
                selectedAssignments.value = null;

                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Tugas Mengajar Guru Dihapus', life: 3000 });
            } catch (error) {
                console.error('Failed to delete Teaching Assignment:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal Menghapus Tugas Mengajar Guru', life: 3000 });
            }
        };

        onMounted(async () => {
            await fetchTeacherSubjects();
            await fetchClasses();
            await fetchTeachingAssignments();
        });

        return {
            teacher_subjects,
            classes,
            teaching_assignments,
            teaching_assignment,
            toast,
            filters,
            saveTeachingAssignment,
            selectedAssignments,
            selectedClassesText,
            updateTeacherSubjectInfo,
            updateSelectedClasses,
            usedTeacherSubjectCodes,
            filterAvailableTeacherSubjects,
            availableClasses,
            editTeachingAssignment,
            deleteTeachingAssignment,
            confirmDeleteTeachment,
            confirmDeleteSelected,
            deleteSelectedTeachments,
            deleteTeachmentDialog,
            deleteTeachmentsDialog,
            teachmentDialog,
            openNew,
            hideDialog,
            responsibilities
        };
    }
};
</script>

<template>
    <div class="flex flex-col">
        <!-- <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl mb-4">Pembagian Tugas Mengajar</div>
            <div class="grid grid-cols-6 gap-3">
                <div class="col-span-1 flex flex-col grow basis-0 gap-2 pr-10">
                    <label for="teacherSubjectCode">Kode Guru-Mapel</label>
                    <Dropdown
                        v-model="teaching_assignment.teacherSubjectCode"
                        :options="teacher_subjects"
                        optionLabel="label"
                        optionValue="value"
                        placeholder="Pilih Kode Guru & Mata Pelajaran"
                        @change="updateTeacherSubjectInfo"
                        :class="{ 'p-invalid': submitted && !teaching_assignment.teacherSubjectCode }"
                    />
                    <small v-if="submitted && !teaching_assignment.teacherSubjectCode" class="p-error">Guru & mata pelajaran wajib dipilih</small>
                </div>
                <div class="col-span-2 flex flex-col grow basis-0 gap-2">
                    <label>Nama Guru</label>
                    <InputText v-model="teaching_assignment.teacherName" readonly fluid />
                </div>
                <div class="col-span-2 flex flex-col grow basis-0 gap-2">
                    <label>Mata Pelajaran</label>
                    <InputText v-model="teaching_assignment.subjectName" readonly fluid />
                </div>
            </div>

            <div class="grid grid-cols-6 gap-2">
                <div class="col-span-1 flex flex-col grow basis-0 gap-2 pr-11">
                    <label>Kelas</label>
                    <MultiSelect
                        v-model="teaching_assignment.classIds"
                        :options="availableClasses"
                        optionLabel="label"
                        optionValue="value"
                        placeholder="Pilih Kelas"
                        @change="updateSelectedClasses"
                        :class="{ 'p-invalid': submitted && !teaching_assignment.classIds.length }"
                    />
                    <small v-if="submitted && teaching_assignment.classIds.length === 0" class="p-error">Minimal pilih satu kelas</small>
                </div>
                <div class="col-span-4 flex flex-col grow basis-0 gap-2">
                    <label>Kelas</label>
                    <InputText id="classIds" v-model="selectedClassesText" readonly fluid />
                </div>
            </div>
            <div class="flex justify-start mt-4">
                <Button label="Save" @click="saveTeachingAssignment" class="md:w-fit" />
            </div>
        </div> -->
        <div class="card flex flex-col gap-4">
            <div class="flex flex-col md:flex-row items-center justify-between mb-4">
                <div class="font-semibold text-xl mb-2">Pembagian Tugas Mengajar</div>
                <div class="flex gap-2 items-center">
                    <Button icon="pi pi-plus" severity="secondary" class="w-auto" @click="openNew" />
                    <Button icon="pi pi-trash" severity="secondary" @click="confirmDeleteSelected" :disabled="!selectedAssignments || !selectedAssignments.length" class="w-auto" />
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
                v-model:selection="selectedAssignments"
                :value="teaching_assignments"
                dataKey="teachmentId"
                :paginator="true"
                :rows="10"
                :filters="filters"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} teaching assignments"
            >
                <Column selectionMode="multiple" style="width: 3rem"></Column>
                <Column field="teacherSubjectCode" header="Kode Guru-Mapel" style="min-width: 5rem"></Column>
                <Column field="teacherName" header="Nama Guru" style="min-width: 8rem"></Column>
                <Column field="subjectName" header="Mata Pelajaran" style="min-width: 8rem"></Column>
                <Column field="classNames" header="Kelas" sortable>
                    <template #body="slotProps">
                        {{ slotProps.data.classNames.join(', ') }}
                    </template>
                </Column>
                <Column :exportable="false" style="min-width: 5rem">
                    <template #body="slotProps">
                        <Button icon="pi pi-pencil" outlined rounded class="mr-2" @click="editTeachingAssignment(slotProps.data)" />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDeleteTeachment(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>

    <Dialog v-model:visible="teachmentDialog" :style="{ width: 'auto' }" header="Teaching Assignment" :modal="true">
        <div class="grid grid-cols-3 gap-3 mb-4">
            <div class="col-span-1 flex flex-col grow basis-0 gap-2 pr-6">
                <label for="teacherSubjectCode">Kode Guru-Mapel</label>
                <Dropdown
                    v-model="teaching_assignment.teacherSubjectCode"
                    :options="teacher_subjects"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Pilih Kode Guru & Mata Pelajaran"
                    @change="updateTeacherSubjectInfo"
                    :class="{ 'p-invalid': submitted && !teaching_assignment.teacherSubjectCode }"
                />
                <small v-if="submitted && !teaching_assignment.teacherSubjectCode" class="p-error">Guru & mata pelajaran wajib dipilih</small>
            </div>
            <div class="col-span-1 flex flex-col grow basis-0 gap-2">
                <label>Nama Guru</label>
                <InputText v-model="teaching_assignment.teacherName" readonly fluid />
            </div>
            <div class="col-span-1 flex flex-col grow basis-0 gap-2">
                <label>Mata Pelajaran</label>
                <InputText v-model="teaching_assignment.subjectName" readonly fluid />
            </div>
        </div>

        <div class="grid grid-cols-3 gap-3 mb-4">
            <div class="col-span-1 flex flex-col grow basis-0 gap-2 pr-6">
                <label>Kelas</label>
                <MultiSelect
                    v-model="teaching_assignment.classIds"
                    :options="availableClasses"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Pilih Kelas"
                    @change="updateSelectedClasses"
                    :class="{ 'p-invalid': submitted && !teaching_assignment.classIds.length }"
                />
                <small v-if="submitted && teaching_assignment.classIds.length === 0" class="p-error">Minimal pilih satu kelas</small>
            </div>
            <div class="col-span-2 flex flex-col grow basis-0 gap-2">
                <label>Kelas</label>
                <InputText id="classIds" v-model="selectedClassesText" readonly fluid />
            </div>
        </div>

        <template #footer>
            <Button label="Cancel" icon="pi pi-times" text @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" @click="saveTeachingAssignment" />
        </template>
    </Dialog>

    <Dialog v-model:visible="deleteTeachmentDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
        <div class="flex items-center gap-4">
            <i class="pi pi-exclamation-triangle !text-3xl" />
            <span v-if="teaching_assignment"
                >Are you sure you want to delete <b>{{ teaching_assignment.teacherSubjectCode }}</b> teaching assignment?</span
            >
        </div>
        <template #footer>
            <Button label="No" icon="pi pi-times" text @click="deleteTeachmentDialog = false" />
            <Button label="Yes" icon="pi pi-check" @click="deleteTeachingAssignment(teaching_assignment.teacherSubjectCode)" />
        </template>
    </Dialog>

    <Dialog v-model:visible="deleteTeachmentsDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
        <div class="flex items-center gap-4">
            <i class="pi pi-exclamation-triangle !text-3xl" />
            <span v-if="teaching_assignment">Are you sure you want to delete the selected teaching assignments?</span>
        </div>
        <template #footer>
            <Button label="No" icon="pi pi-times" text @click="deleteTeachmentsDialog = false" />
            <Button label="Yes" icon="pi pi-check" text @click="deleteSelectedTeachments" />
        </template>
    </Dialog>
</template>
