import { Button } from '@/shared/components/Button';
import { Form } from '@/shared/components/Form';

export const UserInfomationForm = ({
  userInfomation, changeInfo, setOnChangeInfo,onChangeInfo, onChangePass, setOnChangePass, handleUpdatePassword,handleUpdateInfomation,
}) => {
  const userId = localStorage.getItem('current_id');

  return (
    <div className="h-screen bg-emerald-200 p-2">
      <main className="grid w-1/2 gap-2 border p-20 bg-white">
        <b>Username: {userInfomation.username}</b>

        {userInfomation.email ? <p>Email: {userInfomation.email}</p> : <p>Email: chưa có</p>}

        <p>Ngày tham gia: {userInfomation.createdAt}</p>
      </main>
      {(String(userInfomation.id) === String(userId))&&
        <footer className="flex p-2 gap-5">
          <Button onClick={() => setOnChangeInfo(!changeInfo)}>Cập nhật thông tin</Button>

          {changeInfo && (
            <Form onSubmit={handleUpdateInfomation}>
              <input type="text" name="email" placeholder="Email" />
              <input type="text" name="username" placeholder="Username" />
              <Button type="submit">Cập nhật</Button>
            </Form>
          )}

          <Button onClick={() => setOnChangePass(!onChangePass)}>Đổi mật khẩu</Button>

          {onChangePass && (
            <Form onSubmit={handleUpdatePassword}>
              <input type="text" name="oldpassword" placeholder="Mật khẩu cũ" />
              <input type="text" name="newpassword" placeholder="Mật khẩu mới" />
              <Button type="submit">Cập nhật</Button>
            </Form>
          )}
        </footer>
      }
      
    </div>
  );
};
