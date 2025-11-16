import AppLayout from '@/layout/AppLayout.vue';
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: AppLayout,
            children: [
                {
                    path: '/',
                    name: 'dashboard',
                    component: () => import('@/views/Dashboard.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/menu/mata-pelajaran',
                    name: 'matapelajaran',
                    component: () => import('@/views/Subjects.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/menu/guru',
                    name: 'guru',
                    component: () => import('@/views/Teachers.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/menu/kelas',
                    name: 'kelas',
                    component: () => import('@/views/Classes.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/menu/tugas-mengajar',
                    name: 'tugas_mengajar',
                    component: () => import('@/views/TeachingAssignment.vue'),
                    meta: { requiresAuth: true }
                },
                // {
                //     path: '/menu/tugas-tambahan',
                //     name: 'tugas_tambahan',
                //     component: () => import('@/views/TeacherDuty.vue')
                // },
                {
                    path: '/penjadwalan/buat-jadwal',
                    name: 'buat-jadwal',
                    component: () => import('@/views/GenerateSchedule.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/penjadwalan/arsip',
                    name: 'arsip',
                    component: () => import('@/views/Archive.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/arsip/:academicYear/:semester',
                    name: 'ArchiveDetail',
                    component: () => import('@/views/ArchiveDetail.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/profile/ubah-password',
                    name: 'ubah-password',
                    component: () => import('@/views/auth/UbahPassword.vue'),
                    meta: { requiresAuth: true }
                }
            ]
        },
        // {
        //     path: '/pages/notfound',
        //     name: 'notfound',
        //     component: () => import('@/views/pages/NotFound.vue')
        // },

        {
            path: '/login',
            name: 'login',
            component: () => import('@/views/auth/Login.vue')
        }
        // {
        //     path: '/auth/access',
        //     name: 'accessDenied',
        //     component: () => import('@/views/pages/auth/Access.vue')
        // },
        // {
        //     path: '/auth/error',
        //     name: 'error',
        //     component: () => import('@/views/pages/auth/Error.vue')
        // }
    ]
});

router.beforeEach((to, from, next) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (to.meta.requiresAuth && !isLoggedIn) {
        next('/login');
    } else {
        next();
    }
});

export default router;
