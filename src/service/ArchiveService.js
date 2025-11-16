import api from '@/service/AxiosInterceptor';

const REST_API_BASE = '/archives';

export const createArchive = async (archivePayload) => {
    return api.post(REST_API_BASE, JSON.stringify(archivePayload), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const getArchives = (academicYear, semester) => {
    const params = {};
    if (academicYear) params.academicYear = academicYear;
    if (semester) params.semester = semester;

    return api.get(REST_API_BASE, {
        params
    });
};

export const deleteArchives = async (academicYear, semester) => {
    return api.delete(REST_API_BASE, {
        params: {
            academicYear,
            semester
        }
    });
};

export const getArchiveOptions = () => {
    return api.get(REST_API_BASE + '/options');
};
