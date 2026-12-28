import { useCallback, useEffect, useState } from 'react';
import { getInformation, updateInfomation, updatePassword } from '../services/infomationServices';

export const useInfomation = (id) => {
  const [userInfomation, setInfomation] = useState([]);
  const [onChangeInfo, setOnChangeInfo] = useState(false);
  const [onChangePassword, setOnChangePassword] = useState(false);
  
  const fetchInformation = useCallback(async () => {
    if (!id) return;
    const result = await getInformation(id);
    setInfomation(result.data.data);
  }, [id]);

  useEffect(() => {
    fetchInformation();
  }, [fetchInformation]);

  const handleUpdateInfomation = async (e) => {
    e.preventDefault();
    const { elements } = e.target;
    const email = elements.email?.value;
    const username = elements.username?.value;

    const response = await updateInfomation(id, email, username);
    if (!response.success) {
      throw new Error("loi");
    }

    await fetchInformation();
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    const { elements } = e.target;
    const oldpassword = elements.oldpassword?.value;
    const newpassword = elements.newpassword?.value;

    const response = await updatePassword(id, oldpassword, newpassword);
    if (!response.success) {
      throw new Error("loi");
    }

    await fetchInformation();
  };

  return {
    handleUpdateInfomation,
    handleUpdatePassword,
    userInfomation,
    onChangeInfo,
    setOnChangeInfo,
    onChangePassword,
    setOnChangePassword
  };
};