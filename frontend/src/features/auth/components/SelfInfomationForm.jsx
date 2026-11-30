import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';
import { Button } from '@/shared/components/Button';
import { Form } from '@/shared/components/Form';

export const SelfInfomationForm = () => {
  const [getInfo, setInfomation] = useState([]);
  const [changeInfo, setChangeInfo] = useState(null);
  const [onChangePass, setOnChangePass] = useState(null);

  const token = localStorage.getItem('accessToken');

  const getInformation = async (id) => {
    const response = await axios.get(`/v1/users/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    setInfomation(response.data.data);
  };

  const decoded = jwtDecode(token);
  const id = decoded.sub;
  useEffect(() => {
    getInformation(id);
  }, [id]);

  const updateInfomation = async (e) => {
    e.preventDefault();

    const editInformationField = e.target;
    const email = editInformationField.elements.email?.value;
    const username = editInformationField.elements.username?.value;
    const decoded = jwtDecode(token);
    const id = decoded.sub;

    const response = await axios.patch(
      `/v1/users/${id}`,
      {
        email,
        username,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );
    getInformation(id);
  };
  const updatePassword = async (e) => {
    e.preventDefault();

    const editPasswordField = e.target;
    const oldpassword = editPasswordField.elements.oldpassword?.value;
    const newpassword = editPasswordField.elements.newpassword?.value;
    const decoded = jwtDecode(token);
    const id = decoded.sub;

    const response = await axios.patch(
      `/v1/users/password/${id}`,
      {
        oldpassword,
        newpassword,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );
    getInformation(id);
  };

  return (
    <div className="h-screen bg-emerald-200">
      <main className="grid w-1/2 gap-2 border p-20">
        <b>Username: {getInfo.username}</b>

        {getInfo.email ? <p>Email: {getInfo.email}</p> : <p>Email: chưa có</p>}

        <p>Ngày tham gia: {getInfo.createdAt}</p>
      </main>
      <footer>
        <Button onClick={() => setChangeInfo(!changeInfo)}>Cập nhật thông tin</Button>

        {changeInfo && (
          <Form onSubmit={updateInfomation}>
            <input type="text" name="email" placeholder="Email" />
            <input type="text" name="username" placeholder="Username" />
            <Button type="submit">Cập nhật</Button>
          </Form>
        )}

        <Button onClick={() => setOnChangePass(!onChangePass)}>Đổi mật khẩu</Button>

        {onChangePass && (
          <Form onSubmit={updatePassword}>
            <input type="text" name="oldpassword" placeholder="Mật khẩu cũ" />
            <input type="text" name="newpassword" placeholder="Mật khẩu mới" />
            <Button type="submit">Cập nhật</Button>
          </Form>
        )}
      </footer>
    </div>
  );
};
