<script>
import { getSchedules } from '@/service/ScheduleService';
import { createArchive, getArchives } from '@/service/ArchiveService';
import { exportScheduleToExcel } from '@/service/ExportService';
import { FilterMatchMode } from '@primevue/core/api';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import { ref, computed, onMounted } from 'vue';
import { saveAs } from 'file-saver';
import { useRouter } from 'vue-router';
console.log(typeof saveAs);

export default {
    setup() {
        const schedules = ref([]); // Array untuk menyimpan schedule
        const loading = ref(false);
        const selectedDay = ref('Senin');
        const toast = useToast();
        const confirm = useConfirm();
        const router = useRouter();
        const filters = ref({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS } // Filter global untuk pencarian
        });
        const selectedClass = ref(null);
        const semester = ref([
            { label: 'Ganjil', value: 'Ganjil' },
            { label: 'Genap', value: 'Genap' }
        ]);
        const selectButtonValues = ref([
            { name: 'Semua', value: null },
            { name: 'Senin', value: 'Senin' },
            { name: 'Selasa', value: 'Selasa' },
            { name: 'Rabu', value: 'Rabu' },
            { name: 'Kamis', value: 'Kamis' },
            { name: 'Jumat', value: 'Jumat' }
        ]);
        const conflictedScheduleKeys = ref(new Set());
        const showConflictOnly = ref(false);
        const academicYear = ref('');
        const selectedSemester = ref(null);
        const currentAcademicYear = ref('');
        const currentSemester = ref(null);
        const conflictMode = ref('check'); // 'check' atau 'show'

        const scheduleTitle = computed(() => {
            if (currentAcademicYear.value && currentSemester.value) {
                return `Jadwal Pelajaran TP. ${currentAcademicYear.value}, Semester ${currentSemester.value}`;
            }
            return 'Jadwal';
        });

        const generateSchedules = async () => {
            loading.value = true;

            try {
                const response = await getSchedules();
                schedules.value = [...response.data];

                // Simpan ke localStorage setelah berhasil fetch
                localStorage.removeItem('schedules');
                localStorage.setItem('schedules', JSON.stringify(schedules.value));
                localStorage.setItem('academicYear', academicYear.value);
                localStorage.setItem('selectedSemester', selectedSemester.value);

                // await nextTick(); // Tunggu Vue merender sebelum update selectedDay
                // selectedDay.value = 'Senin'; // Set default ke Senin setelah generate
                currentAcademicYear.value = academicYear.value;
                currentSemester.value = selectedSemester.value;

                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Jadwal berhasil dibuat.', life: 3000 });
                academicYear.value = '';
                selectedSemester.value = null;
            } catch (error) {
                console.error('Error fetching teachers:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Terjadi kesalahan saat membuat jadwal.', life: 3000 });
            } finally {
                loading.value = false;
            }
        };

        const filteredSchedules = computed(() => {
            const baseSchedules = schedules.value.filter((schedule) => {
                const matchDay = selectedDay.value === null || selectedDay.value === 'Semua' || schedule.timeslot.day === selectedDay.value;
                const matchClass = selectedClass.value === null || schedule.className === selectedClass.value;
                return matchDay && matchClass;
            });

            if (showConflictOnly.value) {
                return baseSchedules.filter((schedule) => {
                    const key = `${schedule.teacherSubjectCode}-${schedule.className}-${schedule.timeslot.day}-${schedule.timeslot.period}`;
                    return conflictedScheduleKeys.value.has(key);
                });
            }

            return baseSchedules;
        });

        const classOptions = computed(() => {
            const classes = schedules.value.map((item) => item.className);
            const uniqueClasses = [...new Set(classes)];

            // Urutkan: ambil angka dulu (tingkat), lalu huruf (paralel)
            uniqueClasses.sort((a, b) => {
                const matchA = a.match(/^(\d+)([A-Za-z]*)$/);
                const matchB = b.match(/^(\d+)([A-Za-z]*)$/);

                if (!matchA || !matchB) return a.localeCompare(b);

                const gradeA = parseInt(matchA[1], 10);
                const gradeB = parseInt(matchB[1], 10);

                if (gradeA !== gradeB) {
                    return gradeA - gradeB; // sort berdasarkan angka kelas
                }

                const paralelA = matchA[2].toUpperCase();
                const paralelB = matchB[2].toUpperCase();
                return paralelA.localeCompare(paralelB); // sort berdasarkan huruf
            });

            return [{ name: 'Semua', value: null }, ...uniqueClasses.map((className) => ({ name: className, value: className }))];
        });

        // Pastikan SelectButton tetap aktif dengan reactive binding
        const activeButton = computed(() => {
            return selectButtonValues.value.find((button) => button.value === selectedDay.value);
        });

        const checkConflicts = (schedules) => {
            const conflictList = [];
            const conflictSet = new Set();

            const teacherMap = {}; // Untuk cek bentrok guru
            const classMap = {}; // Untuk cek bentrok kelas

            if (!Array.isArray(schedules)) {
                console.warn('schedules belum terisi atau bukan array');
                return conflictList;
            }

            schedules.forEach((schedule) => {
                const timeKey = `${schedule.timeslot.day}-${schedule.timeslot.period}`;

                // Cek bentrok guru
                const teacherKey = `${timeKey}-${schedule.teacherName}`;
                if (teacherMap[teacherKey]) {
                    const existing = teacherMap[teacherKey];
                    conflictList.push({
                        type: 'Guru',
                        teacherName: schedule.teacherName,
                        day: schedule.timeslot.day,
                        period: schedule.timeslot.period,
                        class1: existing.className,
                        class2: schedule.className
                    });

                    conflictSet.add(`${existing.teacherSubjectCode}-${existing.className}-${existing.timeslot.day}-${existing.timeslot.period}`);
                    conflictSet.add(`${schedule.teacherSubjectCode}-${schedule.className}-${schedule.timeslot.day}-${schedule.timeslot.period}`);
                } else {
                    teacherMap[teacherKey] = schedule;
                }

                // Cek bentrok kelas
                const classKey = `${timeKey}-${schedule.className}`;
                if (classMap[classKey]) {
                    const existing = classMap[classKey];
                    conflictList.push({
                        type: 'Kelas',
                        className: schedule.className,
                        day: schedule.timeslot.day,
                        period: schedule.timeslot.period,
                        teacher1: existing.teacherName,
                        teacher2: schedule.teacherName
                    });

                    conflictSet.add(`${existing.teacherSubjectCode}-${existing.className}-${existing.timeslot.day}-${existing.timeslot.period}`);
                    conflictSet.add(`${schedule.teacherSubjectCode}-${schedule.className}-${schedule.timeslot.day}-${schedule.timeslot.period}`);
                } else {
                    classMap[classKey] = schedule;
                }
            });

            conflictedScheduleKeys.value = conflictSet;
            return conflictList;
        };

        const toggleConflictMode = () => {
            if (conflictMode.value === 'check') {
                handleCheckConflicts();
                conflictMode.value = 'show';
            } else {
                resetConflictFilter();
                conflictMode.value = 'check';
            }
        };

        const handleCheckConflicts = () => {
            const conflicts = checkConflicts(schedules.value);
            showConflictOnly.value = true;

            if (conflicts.length === 0) {
                toast.add({ severity: 'success', summary: 'Tidak Ada Tabrakan', detail: 'Tidak ditemukan tabrakan jadwal.', life: 3000 });
            } else {
                const countGuru = conflicts.filter((c) => c.type === 'Guru').length;
                const countKelas = conflicts.filter((c) => c.type === 'Kelas').length;
                toast.add({
                    severity: 'warn',
                    summary: 'Tabrakan Ditemukan',
                    detail: `${conflicts.length} tabrakan terdeteksi: ${countGuru} guru, ${countKelas} kelas.`,
                    life: 4000
                });
            }
        };

        const resetConflictFilter = () => {
            showConflictOnly.value = false;
            conflictedScheduleKeys.value = new Set();
        };

        const getRowClass = (data) => {
            const key = `${data.teacherSubjectCode}-${data.className}-${data.timeslot.day}-${data.timeslot.period}`;
            return conflictedScheduleKeys.value.has(key) ? 'bg-red-100 text-red-900' : '';
        };

        const saveToArchive = async () => {
            const archivePayload = {
                academicYear: currentAcademicYear.value,
                semester: currentSemester.value,
                schedules: schedules.value
                    .filter((s) => s?.timeslot?.day && s?.timeslot?.period) // filter entri invalid
                    .map((schedule) => ({
                        day: schedule.timeslot.day,
                        period: schedule.timeslot.period,
                        teacherSubjectCode: schedule.teacherSubjectCode,
                        subjectName: schedule.subjectName,
                        teacherName: schedule.teacherName,
                        className: schedule.className
                    }))
            };

            if (archivePayload.schedules.length === 0) {
                toast.add({ severity: 'warn', summary: 'Gagal', detail: 'Tidak ada jadwal valid untuk disimpan.', life: 3000 });
                return;
            }

            try {
                console.log('Schedule yang akan diarsipkan:', archivePayload.schedules);

                const existingArchive = await getArchives(archivePayload.academicYear, archivePayload.semester);

                if (existingArchive && existingArchive.data) {
                    confirm.require({
                        message: `Arsip untuk TP. ${archivePayload.academicYear}, Semester ${archivePayload.semester} sudah ada. 
                Apakah Anda ingin menghapus arsip lama dan menggantinya dengan yang baru?`,
                        header: 'Konfirmasi',
                        icon: 'pi pi-exclamation-triangle',
                        acceptLabel: 'Ya',
                        rejectLabel: 'Tidak',
                        accept: async () => {
                            await doSave(archivePayload);
                        },
                        reject: () => {
                            toast.add({ severity: 'info', summary: 'Dibatalkan', detail: 'Penyimpanan arsip dibatalkan.', life: 3000 });
                        }
                    });
                } else {
                    await doSave(archivePayload);
                }
            } catch (error) {
                console.error('Gagal menyimpan arsip:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal menyimpan jadwal ke arsip.', life: 3000 });
            }
        };

        const doSave = async (archivePayload) => {
            await createArchive(archivePayload);

            localStorage.setItem(
                'lastSavedArchive',
                JSON.stringify({
                    academicYear: archivePayload.academicYear,
                    semester: archivePayload.semester
                })
            );

            localStorage.setItem('lastSavedSchedule', JSON.stringify(archivePayload.schedules));

            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Jadwal berhasil disimpan ke arsip!', life: 3000 });

            router.push({ name: 'dashboard' });
        };

        const handleExport = async () => {
            try {
                const lastSavedArchive = JSON.parse(localStorage.getItem('lastSavedArchive'));

                const exportData = schedules.value
                    .filter((item) => item.timeslot && item.timeslot.day && item.timeslot.period)
                    .map((item) => ({
                        academicYear: lastSavedArchive.academicYear,
                        semester: lastSavedArchive.semester,
                        teacherSubjectCode: item.teacherSubjectCode,
                        className: item.className,
                        day: item.timeslot.day,
                        period: item.timeslot.period
                    }));

                const response = await exportScheduleToExcel(exportData);
                const blob = new Blob([response.data], { type: response.headers['content-type'] });

                // Ambil nama file dari header Content-Disposition jika tersedia
                const contentDisposition = response.headers['content-disposition'];
                let filename = 'jadwal.xlsx';
                if (contentDisposition && contentDisposition.includes('filename=')) {
                    filename = contentDisposition.split('filename=')[1].replace(/"/g, '');
                }

                saveAs(blob, filename);
                toast.add({ severity: 'success', summary: 'Sukses', detail: 'Export jadwal berhasil.', life: 3000 });
            } catch (error) {
                console.error('Gagal export:', error);
                toast.add({ severity: 'error', summary: 'Gagal', detail: 'Terjadi kesalahan saat export jadwal.', life: 3000 });
            }
        };

        onMounted(() => {
            const savedSchedules = localStorage.getItem('schedules');
            if (savedSchedules) {
                schedules.value = JSON.parse(savedSchedules);

                // Restore academic year and semester if available
                academicYear.value = localStorage.getItem('academicYear') || '';
                selectedSemester.value = localStorage.getItem('selectedSemester') || null;
                currentAcademicYear.value = academicYear.value;
                currentSemester.value = selectedSemester.value;

                const savedYear = localStorage.getItem('currentAcademicYear');
                const savedSemester = localStorage.getItem('currentSemester');

                if (savedYear && savedSemester) {
                    currentAcademicYear.value = savedYear;
                    currentSemester.value = savedSemester;
                }

                // Form TIDAK diisi ulang, biar tetap kosong
                academicYear.value = '';
                selectedSemester.value = null;
            }

            selectedDay.value = null;
            selectedClass.value = null;
        });

        return {
            schedules,
            loading,
            selectedDay,
            toast,
            confirm,
            filters,
            semester,
            selectButtonValues,
            generateSchedules,
            filteredSchedules,
            activeButton,
            selectedClass,
            classOptions,
            conflictedScheduleKeys,
            checkConflicts,
            getRowClass,
            showConflictOnly,
            handleCheckConflicts,
            resetConflictFilter,
            academicYear,
            selectedSemester,
            scheduleTitle,
            currentAcademicYear,
            currentSemester,
            saveToArchive,
            doSave,
            handleExport,
            conflictMode,
            toggleConflictMode,
            router
        };
    }
};
</script>

<template>
    <div class="flex flex-col">
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl mb-4">Buat Jadwal</div>
            <div class="grid grid-cols-12 gap-2">
                <label for="name3" class="flex items-center col-span-12 mb-2 md:col-span-2 md:mb-0">Tahun Pelajaran</label>
                <div class="col-span-12 md:col-span-3">
                    <InputText id="name3" type="text" class="w-full" v-model="academicYear" />
                </div>
            </div>
            <div class="grid grid-cols-12 gap-2">
                <label for="email3" class="flex items-center col-span-12 mb-2 md:col-span-2 md:mb-0">Semester</label>
                <div class="col-span-12 md:col-span-3">
                    <Select v-model="selectedSemester" :options="semester" optionLabel="label" optionValue="value" placeholder="Pilih Semester" class="w-full" />
                </div>
            </div>
            <div class="flex justify-start mt-4 gap-2">
                <Button label="Buat Jadwal" @click="generateSchedules" class="md:w-fit" :disabled="!academicYear || !selectedSemester" />
                <Button
                    :label="conflictMode === 'check' ? 'Cek Tabrakan' : 'Tampilkan Semua'"
                    :severity="conflictMode === 'check' ? 'danger' : null"
                    :class="conflictMode !== 'check' ? 'bg-gray-300 hover:bg-gray-400 text-black border-none' : ''"
                    @click="toggleConflictMode"
                />
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl mb-2">{{ scheduleTitle }}</div>
            <DataTable
                ref="dt"
                :value="filteredSchedules"
                :loading="loading"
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
                            <Button icon="pi pi-save" severity="secondary" @click="saveToArchive" class="w-auto" />
                            <Button icon="pi pi-download" severity="secondary" @click="handleExport" class="w-auto" />
                        </div>
                    </div>
                </template>

                <Column field="timeslot.day" header="Hari" style="min-width: 5rem"></Column>
                <Column field="timeslot.period" header="Jam" style="min-width: 5rem"></Column>
                <Column field="teacherSubjectCode" header="Kode Guru-Mapel" style="min-width: 5rem"></Column>
                <Column field="subjectName" header="Mata Pelajaran" style="min-width: 12rem"></Column>
                <Column field="teacherName" header="Nama Guru" style="min-width: 14rem"></Column>
                <Column field="className" header="Kelas" style="min-width: 10rem"></Column>
            </DataTable>
        </div>
    </div>

    <ConfirmDialog />
</template>
