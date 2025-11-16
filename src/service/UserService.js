import api from '@/service/AxiosInterceptor';

export const changePassword = async (currentPassword, newPassword) => {
    return api.post(`/change-password`, JSON.stringify({ currentPassword, newPassword }), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};
