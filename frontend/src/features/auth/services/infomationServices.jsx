import api from '@/shared/services/api';

export const getInformation = async (id) => {
        const response = await api.get(`/v1/users/${id}`);
        return response;
    };

export const updateInfomation = async (id, email, username) => {
        const response = await api.patch(`/v1/users/${id}`,{email,username});
        return response;
      };

export const updatePassword = async (id, oldpassword, newpassword) => {
        const response = await api.patch(`/v1/users/password/${id}`,{oldpassword,newpassword});
        return response;
      };
