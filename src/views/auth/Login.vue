<script setup>
import logo from '@/assets/logo.ico';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import axios from 'axios';
import bgImage from '@/assets/image_login2.jpg';

const toast = useToast();
const router = useRouter();
const username = ref('');
const password = ref('');

const handleLogin = async () => {
    if (!username.value || !password.value) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Username dan Password tidak boleh kosong.' });
        return;
    }

    try {
        const response = await axios.post(
            'https://geralda.informatika.cc/api/login',
            {
                username: username.value,
                password: password.value
            },
            { withCredentials: true }
        );

        const { token, username: uname } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('username', uname);

        router.push('/');
    } catch (error) {
        console.log('Login error:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Login gagal. Periksa username atau password.' });
    }
};
</script>

<template>
    <div class="relative flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
        <!-- Background image -->
        <div class="absolute inset-0 bg-cover bg-center bg-no-repeat z-0" :style="{ backgroundImage: `url(${bgImage})` }">
            <!-- Overlay transparan -->
            <div class="absolute inset-0 bg-black/50"></div>
        </div>
        <div class="relative z-10 flex flex-col items-center justify-center">
            <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
                    <div class="text-center mb-8">
                        <img :src="logo" alt="Icon" class="mb-8 shrink-0 mx-auto" style="width: 70px" />
                        <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">SMP NEGERI 1 TONDANO</div>
                        <span class="text-muted-color font-medium">Sign in to continue</span>
                    </div>

                    <div>
                        <label for="username" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Username</label>
                        <InputText id="username" type="text" placeholder="Username" class="w-full md:w-[30rem] mb-8" v-model="username" />

                        <label for="password" class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">Password</label>
                        <Password id="password" v-model="password" placeholder="Password" :toggleMask="true" class="mb-4" fluid :feedback="false"></Password>

                        <!-- <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                            <div class="flex items-center">
                                <Checkbox v-model="checked" id="rememberme1" binary class="mr-2"></Checkbox>
                                <label for="rememberme1">Remember me</label>
                            </div>
                            <span class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">Forgot password?</span>
                        </div> -->
                        <Button label="Sign In" class="w-full" @click="handleLogin"></Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.pi-eye {
    transform: scale(1.6);
    margin-right: 1rem;
}

.pi-eye-slash {
    transform: scale(1.6);
    margin-right: 1rem;
}
</style>
