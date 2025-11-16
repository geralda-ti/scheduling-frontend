import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/teachersubjects';

export const getTeacherSubjects = async () => {
    return api.get(REST_API_BASE);
};
