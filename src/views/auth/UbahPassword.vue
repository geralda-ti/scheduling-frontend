<script setup>
import { ref } from 'vue';
import { useToast } from 'primevue/usetoast';
import { changePassword } from '@/service/UserService';
import { useRouter } from 'vue-router';

const router = useRouter();
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const toast = useToast();

const handleChangePassword = async () => {
    if (newPassword.value !== confirmPassword.value) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Password baru tidak cocok', life: 3000 });
        return;
    }

    try {
        await changePassword(currentPassword.value, newPassword.value);
        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Password berhasil diubah', life: 3000 });

        currentPassword.value = '';
        newPassword.value = '';
        confirmPassword.value = '';

        localStorage.removeItem('token');
        router.push('/login');
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Gagal',
            detail: error.response?.data?.message || 'Terjadi kesalahan',
            life: 3000
        });
    }
};
</script>

<template>
    <div class="min-h-screen flex justify-center bg-white py-12">
        <div class="w-full max-w-[30rem] p-6">
            <div class="font-semibold text-xl text-center mb-4">Form Ubah Data</div>

            <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1">
                    <label for="currentPassword">Password Saat Ini</label>
                    <Password id="currentPassword" v-model="currentPassword" :feedback="false" toggleMask class="w-full" :inputStyle="{ width: '100%' }" />
                </div>
                <div class="flex flex-col gap-1">
                    <label for="newPassword">Password Baru</label>
                    <Password id="newPassword" v-model="newPassword" feedback toggleMask class="w-full" :inputStyle="{ width: '100%' }" />
                </div>
                <div class="flex flex-col gap-1">
                    <label for="confirmPassword">Konfirmasi Password Baru</label>
                    <Password id="confirmPassword" v-model="confirmPassword" feedback toggleMask class="w-full" :inputStyle="{ width: '100%' }" />
                </div>

                <Button label="Simpan" class="mt-4" @click="handleChangePassword" />
            </div>
        </div>
    </div>
</template>
